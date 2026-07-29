import { db } from '../database';
import { addLog } from '../helpers/logger';
import { BroadcastJob } from '../types';

let activeTimers: Record<string, NodeJS.Timeout> = {};
let socketServerInstance: any = null;

export function setBroadcastSocket(io: any) {
  socketServerInstance = io;
}

export function createBroadcast(jobData: Omit<BroadcastJob, 'id' | 'sentCount' | 'failedCount' | 'status' | 'createdAt'>): BroadcastJob {
  const newJob: BroadcastJob = {
    id: `bc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    ...jobData,
    sentCount: 0,
    failedCount: 0,
    status: 'idle',
    createdAt: new Date().toISOString()
  };

  db.update(d => {
    d.broadcastJobs.unshift(newJob);
  });

  addLog('broadcast', `Broadcast job created: ${newJob.name} (${newJob.totalTargets} targets)`);
  return newJob;
}

export function startBroadcast(jobId: string, sendMessageFn: (target: string, type: string, content: string, mediaUrl?: string) => Promise<boolean>) {
  const job = db.get('broadcastJobs').find(j => j.id === jobId);
  if (!job) throw new Error('Broadcast job not found');

  db.update(d => {
    const item = d.broadcastJobs.find(j => j.id === jobId);
    if (item) item.status = 'running';
  });

  addLog('broadcast', `Started broadcast campaign "${job.name}"`);

  let currentIndex = job.sentCount + job.failedCount;

  const processNextTarget = async () => {
    const currentJob = db.get('broadcastJobs').find(j => j.id === jobId);
    if (!currentJob || currentJob.status !== 'running') {
      return;
    }

    if (currentIndex >= currentJob.targets.length) {
      db.update(d => {
        const item = d.broadcastJobs.find(j => j.id === jobId);
        if (item) {
          item.status = 'completed';
          item.completedAt = new Date().toISOString();
        }
      });
      addLog('success', `Broadcast campaign "${currentJob.name}" COMPLETED successfully! (${currentJob.sentCount} sent)`);
      if (socketServerInstance) {
        socketServerInstance.emit('broadcast_progress', { jobId, status: 'completed' });
      }
      delete activeTimers[jobId];
      return;
    }

    const target = currentJob.targets[currentIndex];
    let success = false;
    try {
      success = await sendMessageFn(target, currentJob.messageType, currentJob.messageContent, currentJob.mediaUrl);
    } catch (e) {
      success = false;
    }

    db.update(d => {
      const item = d.broadcastJobs.find(j => j.id === jobId);
      if (item) {
        if (success) item.sentCount++;
        else item.failedCount++;
      }
    });

    if (socketServerInstance) {
      const updated = db.get('broadcastJobs').find(j => j.id === jobId);
      socketServerInstance.emit('broadcast_progress', {
        jobId,
        sentCount: updated?.sentCount,
        failedCount: updated?.failedCount,
        totalTargets: updated?.totalTargets,
        status: updated?.status
      });
    }

    currentIndex++;

    // Random anti-spam delay calculation
    const delay = Math.floor(
      Math.random() * (currentJob.maxDelayMs - currentJob.minDelayMs + 1) + currentJob.minDelayMs
    );

    activeTimers[jobId] = setTimeout(processNextTarget, delay);
  };

  processNextTarget();
}

export function pauseBroadcast(jobId: string) {
  if (activeTimers[jobId]) {
    clearTimeout(activeTimers[jobId]);
    delete activeTimers[jobId];
  }
  db.update(d => {
    const item = d.broadcastJobs.find(j => j.id === jobId);
    if (item) item.status = 'paused';
  });
  addLog('broadcast', `Paused broadcast campaign ${jobId}`);
}

export function stopBroadcast(jobId: string) {
  if (activeTimers[jobId]) {
    clearTimeout(activeTimers[jobId]);
    delete activeTimers[jobId];
  }
  db.update(d => {
    const item = d.broadcastJobs.find(j => j.id === jobId);
    if (item) item.status = 'stopped';
  });
  addLog('broadcast', `Stopped broadcast campaign ${jobId}`);
}
