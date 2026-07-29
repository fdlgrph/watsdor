import { db } from '../database';
import { addLog } from '../helpers/logger';
import { WatsdorPlugin } from '../types';

export class PluginManager {
  public getPlugins(): WatsdorPlugin[] {
    return db.get('plugins');
  }

  public getPlugin(id: string): WatsdorPlugin | undefined {
    return db.get('plugins').find(p => p.id === id);
  }

  public togglePlugin(id: string): boolean {
    let newState = false;
    db.update(d => {
      const p = d.plugins.find(x => x.id === id);
      if (p) {
        p.enabled = !p.enabled;
        newState = p.enabled;
      }
    });
    addLog('info', `Plugin ${id} toggled: ${newState ? 'ENABLED' : 'DISABLED'}`);
    return newState;
  }

  public savePlugin(pluginData: Partial<WatsdorPlugin> & { id?: string }): WatsdorPlugin {
    let updatedPlugin: WatsdorPlugin;
    db.update(d => {
      if (pluginData.id) {
        const idx = d.plugins.findIndex(p => p.id === pluginData.id);
        if (idx !== -1) {
          d.plugins[idx] = { ...d.plugins[idx], ...pluginData };
          updatedPlugin = d.plugins[idx];
        } else {
          throw new Error('Plugin not found');
        }
      } else {
        const newId = `plg_${Date.now()}`;
        const newPlugin: WatsdorPlugin = {
          id: newId,
          name: pluginData.name || 'Custom Plugin',
          filename: pluginData.filename || `plugin-${Date.now()}.js`,
          version: pluginData.version || '1.0.0',
          description: pluginData.description || 'Custom Neoxr-style plugin',
          author: pluginData.author || 'User',
          command: pluginData.command || '.custom',
          events: pluginData.events || ['messages.upsert'],
          enabled: pluginData.enabled ?? true,
          code: pluginData.code || `module.exports = { name: 'Custom', run: async (m) => m.reply('Hello!') };`
        };
        d.plugins.push(newPlugin);
        updatedPlugin = newPlugin;
      }
    });
    addLog('success', `Plugin ${updatedPlugin!.name} saved and hot-reloaded.`);
    return updatedPlugin!;
  }

  public deletePlugin(id: string): void {
    db.update(d => {
      d.plugins = d.plugins.filter(p => p.id !== id);
    });
    addLog('warning', `Plugin ${id} deleted`);
  }

  public executeCommand(m: any): boolean {
    const text = m.content || '';
    if (!text.startsWith('.')) return false;

    const cmd = text.split(' ')[0].toLowerCase();
    const plugins = db.get('plugins').filter(p => p.enabled);

    for (const plugin of plugins) {
      if (plugin.command && (plugin.command === cmd || plugin.command.split(',').includes(cmd))) {
        addLog('info', `Executed plugin command: ${cmd} by ${plugin.name}`);
        return true;
      }
    }
    return false;
  }
}

export const pluginManager = new PluginManager();
