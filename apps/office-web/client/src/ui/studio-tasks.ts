import type { AgentInfo, OutboxStatus } from '../../../shared/types';
import type { OfficeStore } from '../net/store';
import { canSend, composerMode, pollDelay, POLL_LIMIT_MS } from './composer-model';
import { isLocalHostname } from './permission';

export const delivery = {
  draft: 'Rascunho', sending: 'Enviando…', queued: 'Na fila', sent: 'Aguardando confirmação',
  delivered: 'Entregue', failed: 'Falha no envio', unknown: 'Entrega incerta',
} as const satisfies Record<OutboxStatus | 'draft' | 'sending' | 'unknown', string>;

export interface Assignment {
  agentId: string;
  session: string;
  room: string;
  name: string;
}

export interface Ticket {
  id: string;
  title: string;
  instructions: string;
  priority: 'Normal' | 'Alta' | 'Baixa';
  owner?: Assignment;
  state: keyof typeof delivery;
  messageId?: string;
  error?: string;
  complete: boolean;
  updated: number;
}

export function assignment(a: AgentInfo): Assignment {
  return { agentId: a.id, session: a.sessionId, room: a.roomId, name: a.name };
}

export function sameSession(a: AgentInfo | undefined, owner?: Assignment): a is AgentInfo {
  return !!a && !!owner && owner.agentId === a.id && owner.session === a.sessionId && owner.room === a.roomId;
}

export function sendBlock(store: OfficeStore, a?: AgentInfo): string {
  if (!store.mock && store.connection !== 'open') return 'Aguardando conexão com o escritório.';
  const mode = composerMode(a, {
    enabled: store.mock || !!store.snapshot?.meta.messages,
    local: store.mock || isLocalHostname(location.hostname),
    replaying: store.replaying,
  });
  return mode.kind === 'ready' ? '' : mode.text;
}

export function ticketText(t: Ticket): string {
  return [t.title.trim(), t.instructions.trim()].filter(Boolean).join('\n\n');
}

export function lane(t: Ticket): number {
  return t.complete ? 2 : t.state === 'draft' || t.state === 'failed' ? 0 : 1;
}

export function parseTicket(raw: string | null): Ticket | undefined {
  if (!raw) return;
  try {
    const t = JSON.parse(raw);
    if (!t || typeof t.id !== 'string' || typeof t.title !== 'string' || !t.title.trim() ||
        typeof t.instructions !== 'string' || typeof t.complete !== 'boolean' || !Number.isFinite(t.updated) ||
        typeof t.state !== 'string' || !Object.hasOwn(delivery, t.state) ||
        !['Normal', 'Alta', 'Baixa'].includes(t.priority) ||
        (t.error !== undefined && typeof t.error !== 'string') ||
        (t.messageId !== undefined && typeof t.messageId !== 'string')) return;
    if (t.owner !== undefined && (!t.owner || !['agentId','session','room','name'].every(k => typeof t.owner[k] === 'string'))) return;
    return t;
  } catch { return; }
}

// Um registro por cartão. Só um clique explícito pode gerar um POST, nunca a hidratação.
export class StudioTasks {
  private readonly prefix: string;
  private readonly items = new Map<string, Ticket>();
  private readonly polling = new Set<string>();
  private readonly volatile = new Set<string>();
  persistent = true;
  version = 0;

  constructor(private store: OfficeStore, private storage: Storage | null, private invalidate: () => void) {
    this.prefix = store.mock ? 'ipe:demo:task:' : 'ipe:task:';
    this.persistent = !!storage;
    if (!storage) return;
    try {
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (!key?.startsWith(this.prefix)) continue;
        const item = parseTicket(storage.getItem(key));
        if (item && key === this.prefix + item.id) this.receive(item);
      }
    } catch { this.persistent = false; }
    window.addEventListener('storage', e => {
      if (e.storageArea !== storage) return;
      if (e.key === null) {
        for (const id of this.items.keys()) if (!this.volatile.has(id)) this.items.delete(id);
      } else if (e.key.startsWith(this.prefix)) {
        const id = e.key.slice(this.prefix.length);
        if (this.volatile.has(id)) return;
        const t = parseTicket(storage.getItem(e.key));
        if (t?.id === id) this.receive(t);
        else this.items.delete(id);
      } else return;
      this.version++;
      this.invalidate();
    });
  }

  private receive(item: Ticket): void {
    this.items.set(item.id, item);
    if (item.state === 'sending') {
      setTimeout(() => {
        if (this.items.get(item.id) === item) this.save({ ...item, state: 'unknown' });
      }, Math.max(0, item.updated + POLL_LIMIT_MS - Date.now()));
    } else if (item.messageId && ['queued', 'sent'].includes(item.state)) {
      this.poll(item.id, item.messageId);
    }
  }

  list(): Ticket[] {
    const rank = { Alta: 0, Normal: 1, Baixa: 2 };
    return [...this.items.values()].sort((a,b) => rank[a.priority] - rank[b.priority] || b.updated - a.updated);
  }

  get(id: string): Ticket | undefined { return this.items.get(id); }

  save(t: Ticket, remove = false): void {
    const key = this.prefix + t.id;
    if (remove) this.items.delete(t.id);
    else this.items.set(t.id, t);
    try {
      if (remove) this.storage?.removeItem(key);
      else this.storage?.setItem(key, JSON.stringify(t));
      this.volatile.delete(t.id);
    } catch {
      this.volatile.add(t.id);
      this.persistent = false;
    }
    this.version++;
    this.invalidate();
  }

  // Revalida a sessão (IDs de processo podem ser reutilizados) e a revisão aberta no formulário.
  async send(t: Ticket, previous?: Ticket): Promise<void> {
    const a = t.owner && this.store.agent(t.owner.agentId);
    const body = ticketText(t);
    if (previous !== this.items.get(t.id) || (previous && lane(previous) !== 0) ||
        !sameSession(a, t.owner) || sendBlock(this.store, a) || !canSend(body)) return;
    this.save({ ...t, state: 'sending' });
    try {
      const result = await this.store.sendMessage(a.id, body);
      if ('error' in result) {
        this.save({ ...t, state: 'failed', error: result.error });
        return;
      }
      const m = result.message;
      this.save({ ...t, state: m.status, messageId: m.id, error: m.error });
      if (m.status === 'queued' || m.status === 'sent') this.poll(t.id, m.id);
    } catch {
      this.save({ ...t, state: 'unknown', error: 'Confira a sessão antes de tentar novamente.' });
    }
  }

  private poll(id: string, messageId: string): void {
    if (this.polling.has(messageId)) return;
    this.polling.add(messageId);
    const start = Date.now();
    const step = async () => {
      const m = await this.store.messageStatus(messageId).catch(() => undefined);
      const t = this.items.get(id);
      if (t?.messageId === messageId && (t.state === 'queued' || t.state === 'sent')) {
        const age = Date.now() - start;
        if (m?.status === 'delivered' || m?.status === 'failed') {
          this.save({ ...t, state: m.status, error: m.error });
        } else if (m === null || age >= POLL_LIMIT_MS) {
          this.save({ ...t, state: 'unknown' });
        } else {
          if (m && m.status !== t.state) this.save({ ...t, state: m.status });
          setTimeout(step, pollDelay(age));
          return;
        }
      }
      this.polling.delete(messageId);
    };
    setTimeout(step, pollDelay(0));
  }
}
