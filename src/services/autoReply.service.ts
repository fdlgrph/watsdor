import { db } from '../database';
import { AutoReplyRule } from '../types';

export function matchAutoReply(textMessage: string): AutoReplyRule | null {
  if (!textMessage) return null;
  const rules = db.get('autoReplies').filter(r => r.isActive);

  for (const rule of rules) {
    let sourceText = rule.caseSensitive ? textMessage : textMessage.toLowerCase();
    let keyword = rule.caseSensitive ? rule.keyword : rule.keyword.toLowerCase();

    let matched = false;

    switch (rule.matchType) {
      case 'exact':
        matched = sourceText.trim() === keyword.trim();
        break;
      case 'contains':
      case 'keyword':
        matched = sourceText.includes(keyword);
        break;
      case 'startsWith':
        matched = sourceText.startsWith(keyword);
        break;
      case 'endsWith':
        matched = sourceText.endsWith(keyword);
        break;
      case 'regex':
        try {
          const rx = new RegExp(rule.keyword, rule.caseSensitive ? '' : 'i');
          matched = rx.test(textMessage);
        } catch (e) {
          matched = false;
        }
        break;
    }

    if (matched) return rule;
  }

  return null;
}
