import type { AgentInfo } from '../../../shared/types';

export const CODEX_COMPLETION_MS = 1350;

export function isCodexWorking(agent: AgentInfo): boolean {
  return agent.provider === 'codex' && (agent.status === 'working' || agent.status === 'shell');
}
