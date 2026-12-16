import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AgentInfo } from '../../../shared/types';
import type { OfficeStore } from '../net/store';
import { assignment, lane, parseTicket, sameSession, sendBlock, StudioTasks, ticketText, type Ticket } from './studio-tasks';

const agent = {
  id: 'acc:1', sessionId: 'sess', kind: 'main', status: 'idle', name: 'Ana', roomId: 'repo', canMessage: true,
} as AgentInfo;
const task: Ticket = {
  id: 'c', owner: assignment(agent), title: ' Revisar ', instructions: '  Módulo 1 ', priority: 'Alta',
  complete: false, updated: 1, state: 'draft',
};
const mock = () => {
  const sendMessage = vi.fn().mockResolvedValue({ message: { id: 'm', status: 'queued' } });
  const messageStatus = vi.fn().mockResolvedValue({ id: 'm', status: 'delivered' });
  const store = { mock: true, agent: () => agent, sendMessage, messageStatus } as unknown as OfficeStore;
  const tasks = new StudioTasks(store, null, vi.fn());
  return { tasks, store, sendMessage, messageStatus };
};

describe('tarefas do Estúdio Ipê', () => {
  afterEach(() => vi.useRealTimers());
  it('mantém metadados locais fora da instrução', () => {
    expect(ticketText(task)).toBe('Revisar\n\nMódulo 1');
  });
  it('ignora dados incompletos e estados inválidos', () => {
    expect(parseTicket(JSON.stringify(task))).toEqual(task);
    for (const invalid of ['{', null, '{}', JSON.stringify({ ...task, state: 'constructor' }), JSON.stringify({ ...task, owner: {} })]) {
      expect(parseTicket(invalid)).toBeUndefined();
    }
  });
  it('recusa sessão ou projeto substituído mesmo com o mesmo PID', async () => {
    const { tasks, sendMessage } = mock();
    const owner = { ...assignment(agent), session: 'outro' };
    expect(sameSession({ ...agent, roomId: 'outra' },task.owner)).toBe(false);
    await tasks.send({ ...task, owner });
    expect(sendMessage).not.toHaveBeenCalled();
  });
  it('bloqueia subagente, replay, sessão encerrada, desconexão e falta de integração', () => {
    const { store } = mock();
    expect(sendBlock(store, agent)).toBe('');
    for (const changes of [{ kind: 'sub' }, { status: 'offline' }, { status: 'done' }, { canMessage: false }] as const) {
      expect(sendBlock(store, { ...agent, ...changes })).toBeTruthy();
    }
    expect(sendBlock(Object.assign(store, { replaying: true }), agent)).toBeTruthy();
    expect(sendBlock(Object.assign(store, { mock:false, replaying:false, connection:'closed' }), agent)).toBeTruthy();
  });
  it('não duplica o envio e separa a entrega da conclusão humana', async () => {
    vi.useFakeTimers();
    const { tasks, sendMessage } = mock();
    tasks.save(task);
    await Promise.all([tasks.send(task,task), tasks.send(task,task)]);
    expect(sendMessage).toHaveBeenCalledTimes(1);
    expect(tasks.get('c')?.state).toBe('queued');
    await vi.advanceTimersByTimeAsync(1000);
    const delivered = tasks.get('c')!;
    expect(delivered.state).toBe('delivered');
    expect(lane(delivered)).toBe(1);
    expect(lane({ ...delivered, complete:true })).toBe(2);
  });
  it('rejeição explícita volta para edição, falha de rede exige conferência', async () => {
    const { tasks, sendMessage } = mock();
    sendMessage.mockResolvedValueOnce({ error: 'Recusado' });
    await tasks.send(task);
    expect(lane(tasks.get('c')!)).toBe(0);
    sendMessage.mockRejectedValueOnce(new Error());
    await tasks.send(task, tasks.get('c'));
    expect(tasks.get('c')?.state).toBe('unknown');
    await tasks.send(task,tasks.get('c'));
    expect(sendMessage).toHaveBeenCalledTimes(2);
  });
  it('perda do recibo não dispara novo envio', async () => {
    vi.useFakeTimers();
    const { tasks, messageStatus, sendMessage } = mock();
    messageStatus.mockResolvedValueOnce(null);
    await tasks.send(task);
    await vi.advanceTimersByTimeAsync(2500);
    expect(tasks.get('c')?.state).toBe('unknown');
    expect(sendMessage).toHaveBeenCalledTimes(1);
  });
});
