import type { AgentInfo } from '../../../shared/types';
import { MESSAGE_MAX } from '../../../shared/messages';
import type { UiContext } from './context';
import { h, setText } from './dom';
import { action, glyph } from './studio-icons';
import { StudioTasks, assignment, delivery, lane, sameSession, sendBlock, type Ticket } from './studio-tasks';
import { formatDateTime } from './format';
import { PROVIDER_NAME } from './provider';

const templates = [
  ['Planejar', 'Analise o contexto do projeto e proponha um plano em etapas. Identifique riscos e critérios de aceite. Aguarde minha aprovação antes de alterar arquivos.'],
  ['Revisar', 'Revise as alterações atuais sem editar arquivos. Liste problemas por gravidade, com evidências e sugestões de correção.'],
  ['Testar', 'Execute os testes relevantes do projeto e resuma o resultado. Se houver falhas, explique como reproduzi-las. Não altere o código.'],
];

export class StudioBoard {
  readonly el = h('section', { class: 'ip-box ip-board' });
  readonly modal = h('dialog', { class: 'ip-modal', attrs: { 'aria-label': 'Tarefa' } });
  readonly tasks: StudioTasks;
  private columns = h('div', { class: 'ip-lanes' });
  private note = h('p');
  private version = -1;
  private refreshForm?: () => void;

  constructor(private ctx: UiContext, storage: Storage | null, private show: () => void, private inspect: (a: AgentInfo) => void) {
    this.tasks = new StudioTasks(ctx.store, storage, ctx.invalidate);
    this.el.append(h('header', { class: 'ip-between' }, h('h2', {}, glyph('tasks'), 'Tarefas'), this.note), this.columns);
    this.modal.addEventListener('close', () => { this.refreshForm = undefined; });
  }

  render() {
    if (this.modal.open) this.refreshForm?.();
    if (this.version === this.tasks.version) return;
    this.version = this.tasks.version;
    setText(this.note, this.tasks.persistent ? 'Salvas neste navegador' :
      'Armazenamento indisponível. Alterações podem se perder ao recarregar.');
    const tickets = this.tasks.list();
    this.columns.replaceChildren(...['A fazer', 'Enviadas', 'Concluídas'].map((name, index) => {
      const list = tickets.filter(t => lane(t) === index);
      return h('section', { class: 'ip-lane', attrs: { 'data-col': index } },
        h('h3', {}, h('i'), name, h('small', { text: String(list.length) })),
        ...list.map(t => h('button', { type: 'button', class: 'ip-ticket', on: { click: () => this.edit(t) } },
          h('span', { class: 'ip-between' }, h('span', { class: 'ip-priority', text: t.priority, attrs: { 'data-level': t.priority } }),
            h('span', { text: t.complete ? 'Concluída' : delivery[t.state], class: t.state === 'failed' ? 'ip-error' : '' })),
          h('strong', { text: t.title }), t.instructions && h('p', { text: t.instructions }),
          h('span', { class: 'ip-row' }, glyph('team'), t.owner?.name ?? 'Sem responsável'))),
        !list.length && index > 0 && h('p', { class: 'ip-blank' }, glyph(index === 1 ? 'send' : 'check'), index === 1 ? 'Nenhuma enviada' : 'Nenhuma concluída'),
        index === 0 && action('plus', 'Adicionar', () => this.edit(), 'ip-dashed'));
    }));
  }

  edit(previous?: Ticket, agent?: AgentInfo) {
    const locked = !!previous && lane(previous) !== 0;
    const pending = previous && ['queued','sending','sent'].includes(previous.state);
    const owner = previous?.owner ?? (agent && assignment(agent));
    const title = h('input', { attrs: { maxlength: 140, placeholder: 'O que precisa ser feito?' } });
    const instructions = h('textarea', { attrs: { rows: 4, maxlength: MESSAGE_MAX - 142, placeholder: 'Contexto, arquivos e resultado esperado…' } });
    const priority = h('select', {}, ...['Normal', 'Alta', 'Baixa'].map(text => h('option', { text })));
    title.value = previous?.title ?? '';
    instructions.value = previous?.instructions ?? '';
    priority.value = previous?.priority ?? 'Normal';
    const choices = (this.ctx.store.snapshot?.agents ?? []).filter(a => a.kind === 'main' && !['done','offline'].includes(a.status));
    const select = h('select', {}, h('option', { text: 'Sem responsável', attrs: { value: '' } }),
      ...choices.map((a,i) => h('option', { text: a.name + ' · ' + PROVIDER_NAME[a.provider ?? 'claude'] + ' · ' + (this.ctx.store.room(a.roomId)?.name ?? a.roomId), attrs: { value: i } })));
    if (owner) {
      const match = choices.findIndex(a => sameSession(a, owner));
      if (match < 0) select.append(h('option', { text: owner.name + ' · sessão encerrada', attrs: { value: '-1', disabled: true } }));
      select.value = String(match);
    }
    title.readOnly = instructions.readOnly = select.disabled = priority.disabled = locked;
    const selected = () => select.value ? choices[Number(select.value)] : undefined;
    const liveAgent = () => {
      const chosen = selected();
      const current = chosen && this.ctx.agent(chosen.id);
      return chosen && sameSession(current, assignment(chosen)) ? current : undefined;
    };
    const note = h('p', { class: 'ip-note', role: 'status' });
    const buttons = h('footer', { class: 'ip-actions' });
    const leave = () => { this.modal.close(); this.show(); };
    const outdated = () => previous && this.tasks.get(previous.id) !== previous;
    const save = (dispatch: boolean) => {
      refresh();
      if (outdated() || !title.value.trim() || (dispatch && send.disabled)) return;
      const chosen = selected();
      const t: Ticket = {
        id: previous?.id ?? crypto.getRandomValues(new Uint32Array(4)).join('-'), title: title.value.trim(), instructions: instructions.value.trim(),
        owner: chosen ? assignment(chosen) : select.value === '-1' ? owner : undefined,
        priority: priority.value as Ticket['priority'], complete: false, updated: Date.now(), state: 'draft',
      };
      if (dispatch) void this.tasks.send(t, previous);
      else this.tasks.save(t);
      leave();
    };
    const draft = action('edit', 'Salvar rascunho', () => save(false));
    const send = action('send', 'Enviar tarefa', () => save(true), 'ip-primary');
    const view = action('chat', 'Ver agente', () => {
      const a = liveAgent();
      if (a) { this.modal.close(); this.inspect(a); }
    });
    const remove = action('bin', 'Excluir cartão', b => {
      if (!previous || outdated()) return;
      if (b.dataset.confirm) { this.tasks.save(previous, true); leave(); }
      b.dataset.confirm = 'true';
      b.classList.remove('ip-square');
      b.lastElementChild?.after('Confirmar exclusão');
      b.setAttribute('aria-label', 'Confirmar exclusão');
    }, 'ip-square ip-error');
    if (previous && !pending) buttons.append(remove);
    if (locked && previous) {
      buttons.append(view);
      if (!pending) buttons.append(action(previous.complete ? 'back' : 'check', previous.complete ? 'Reabrir' : 'Marcar como concluída', () => {
        if (outdated()) return;
        this.tasks.save({ ...previous, complete: !previous.complete, updated: Date.now() });
        leave();
      }, 'ip-primary'));
    } else buttons.append(draft, send);
    const refresh = () => {
      const current = liveAgent();
      const reason = current ? sendBlock(this.ctx.store, current) : select.value ? 'Sessão encerrada. Escolha outro agente.' :
        choices.length ? 'Selecione um agente para enviar ou salve um rascunho.' : 'Nenhuma sessão aberta. Salve o rascunho e atribua depois.';
      draft.disabled = !title.value.trim();
      send.disabled = draft.disabled || !!reason;
      view.disabled = !current;
      if (outdated()) {
        const next = previous && this.tasks.get(previous.id);
        if (next && locked) {
          this.edit(next);
          return;
        }
        for (const button of buttons.querySelectorAll('button')) button.disabled = true;
        setText(note, 'Este cartão mudou. Feche e reabra para ver a versão atual.');
        return;
      }
      setText(note, locked && previous ? (delivery[previous.state] + ' · ' + formatDateTime(previous.updated) + '. ' +
        (previous.state === 'unknown' ? 'Confira a sessão antes de criar outra tarefa.' :
          'Confira o resultado na conversa. Excluir o cartão não cancela a execução.')) :
        reason || (this.ctx.store.mock ? 'Demonstração. O envio será simulado.' :
          'O agente receberá o título e as instruções na sessão selecionada.' + (current?.provider === 'codex' ? ' O Codex processa a fila quando fica livre.' : '')));
    };
    const field = (text: string, input: HTMLElement) => h('label', {}, text, input);
    this.modal.replaceChildren(
      h('header', { class: 'ip-between' }, h('h2', { text: previous ? (locked ? 'Detalhes da tarefa' : 'Editar tarefa') : 'Nova tarefa' }),
        action('close', 'Fechar', () => this.modal.close(), 'ip-square')),
      field('Título', title), field('Instruções', instructions),
      h('div', { class: 'ip-templates', hidden: locked }, ...templates.map(([label, text]) =>
        action('star', label, () => {
          if (!title.value) title.value = label + ' o projeto';
          instructions.value = [instructions.value.trim(), text].filter(Boolean).join('\n\n').slice(0, instructions.maxLength);
          instructions.focus();
          refresh();
        }))),
      h('div', { class: 'ip-fields' }, field('Agente', select), field('Prioridade', priority)),
      h('p', { class: 'ip-error', hidden: !previous?.error, text: previous?.error }),
      note, buttons);
    title.oninput = select.onchange = refresh;
    this.refreshForm = refresh;
    refresh();
    if (!this.modal.open) this.modal.showModal();
    if (!locked) title.focus();
  }
}
