import '@fontsource-variable/plus-jakarta-sans';
import './studio.css';
import type { AgentInfo, FeedItem } from '../../../shared/types';
import type { UiContext } from './context';
import { createAvatar, updateAvatar } from './avatar';
import { h, KeyedList, setAttr, setText } from './dom';
import { FIVE_HOURS_MS, WEEK_MS, usageWindowView, formatClock, normalizeSearch, prettyModel, relativeTime } from './format';
import { MessageComposer } from './composer';
import { PROVIDER_NAME } from './provider';
import { focusPermission } from './permission';
import { action, flower, glyph, type SymbolName } from './studio-icons';
import { StudioBoard } from './studio-board';
import { assignment, sameSession, sendBlock } from './studio-tasks';

interface Shortcuts {
  count(): number;
  attention(anchor: HTMLElement): void;
  settings(anchor: HTMLElement): void;
  project(anchor: HTMLElement): void;
  integrations(anchor: HTMLElement): void;
  stats(): void;
  history(): void;
}
const status = { working: 'Trabalhando', waiting: 'Aguardando', idle: 'Disponível', shell: 'Executando', done: 'Concluído', offline: 'Offline' };
const active = (a: AgentInfo) => a.status === 'working' || a.status === 'shell';
const quickReplies = [
  ['Progresso', 'Resuma o que já foi feito, o que está pendente e se há algum bloqueio.'],
  ['Validação', 'Confira o resultado da última tarefa e me mostre as evidências dos testes, sem alterar arquivos.'],
  ['Próximo passo', 'Proponha o próximo passo e aguarde minha aprovação antes de fazer novas alterações.'],
];
const feedIcons: Partial<Record<FeedItem['activity']['kind'], SymbolName>> = {
  think: 'star', run: 'terminal', prompt: 'chat', communicate: 'send', done: 'check', edit: 'edit', write: 'edit',
  ask: 'bell', respond: 'chat', error: 'danger', delegate: 'team', plan: 'tasks', read: 'folder', wait: 'clock', search: 'search',
};

function agentInfo(a: AgentInfo, ctx: UiContext) {
  return PROVIDER_NAME[a.provider ?? 'claude'] + ' · ' + (ctx.store.room(a.roomId)?.name ?? 'Projeto');
}
function agentStatus(el: HTMLElement, a: AgentInfo) {
  setText(el, status[a.status]);
  setAttr(el, 'data-status', a.status);
}
function activityLabel(a: FeedItem['activity']) {
  if (a.text === 'cua_repl: js') return 'Interagindo com o navegador';
  if (a.text === 'Rodando pwsh.exe') return 'Executando um comando no PowerShell';
  return a.text;
}

function rowItem(a: FeedItem) {
  const icon = feedIcons[a.activity.kind] ?? 'code';
  const detail = a.activity.detail;
  const label = activityLabel(a.activity);
  const line = h('div', {}, h('strong', {}, a.agentName, h('small', { text: a.roomName })),
    detail ? h('details', {}, h('summary', { text: label, title: label }), h('pre', { text: detail })) : h('p', { text: label, title: label }));
  return h('li', { class: 'ip-event', attrs: { 'data-icon': icon } }, glyph(icon), line,
    h('time', { text: formatClock(a.activity.at, true), title: new Date(a.activity.at).toLocaleString('pt-BR') }));
}

export class Studio {
  readonly el = h('main', { class: 'ip-studio' });
  readonly detail = h('dialog', { class: 'ip-modal', attrs: { 'aria-label': 'Controle do agente' } });
  readonly board: StudioBoard;
  private projectCount = h('span');
  private statusCount = h('span', { class: 'ip-working' });
  private usage = h('div', { class: 'ip-usage' });
  private events = h('ol', { class: 'ip-events' });
  private usageKey = '';
  private online = h('span', { class: 'ip-live' });
  private notifications = h('small');
  private count = h('small');
  private people: KeyedList<AgentInfo, HTMLLIElement>;
  private all: KeyedList<FeedItem, HTMLLIElement>;
  private emptyTeam: HTMLElement;
  private noMatch = h('p', { class: 'ip-blank', text: 'Nenhum evento encontrado.' });
  private filter = h('select', { attrs: { 'aria-label': 'Filtrar agentes' } },
    ...['Todos', 'Em atividade', 'Aguardando', 'Disponíveis'].map(text => h('option', { text })));
  private search = h('input', { type: 'search', attrs: { placeholder: 'Buscar na atividade', 'aria-label': 'Buscar na atividade' } });
  private onlyErrors = h('input', { type: 'checkbox' });
  private composer: MessageComposer;
  private refreshDetail?: () => void;
  private agentRefs = new WeakMap<HTMLElement, (a: AgentInfo) => void>();

  constructor(private ctx: UiContext, storage: Storage | null, tools: Shortcuts) {
    this.board = new StudioBoard(ctx, storage, () => {
      this.board.el.scrollIntoView({ block: 'nearest' });
    }, a => this.openAgent(a));
    this.composer = new MessageComposer(ctx, 'drawer');
    const bell = action('bell', 'Pendências', tools.attention, 'ip-square');
    bell.append(this.notifications);
    const header = h('header', { class: 'ip-header' }, h('div', { class: 'ip-wrap' },
      h('h1', { class: 'ip-brand' }, flower(), 'Estúdio Ipê'),
      h('div', { class: 'ip-tools' }, this.online,
        action('pulse','Meu dia',tools.stats,'ip-square'), bell, action('gear','Configurações',tools.settings,'ip-square'),
        action('plus','Nova tarefa', () => this.board.edit(), 'ip-primary'))));
    const team = h('ul', { class: 'ip-people' });
    this.all = new KeyedList(this.events, { key: f => f.id, create: rowItem, update() {}, animate: false });
    this.people = new KeyedList(team, { key: a => a.id, create: a => this.makeRow(a), update: (el,a) => this.agentRefs.get(el)?.(a), animate: false });
    this.filter.onchange = this.search.oninput = this.onlyErrors.onchange = () => ctx.invalidate();
    this.emptyTeam = h('div', { class: 'ip-blank' }, h('p'), action('plus', 'Conectar ferramentas', tools.integrations));
    const roster = h('section', { class: 'ip-box ip-roster' },
      h('header', { class: 'ip-between' }, h('h2', {}, glyph('team'), 'Agentes', this.count),
        h('label', { class: 'ip-filter' }, glyph('filter'), this.filter)),
      h('div', { class: 'ip-team-scroll' }, team, this.emptyTeam), this.usage);
    const canvas = document.getElementById('world') as HTMLCanvasElement;
    canvas.setAttribute('aria-label', 'Planta do escritório com todos os projetos');
    const projects = action('folder','Projetos', tools.project, 'ip-projects');
    projects.replaceChildren(glyph('folder'), this.projectCount);
    const map = h('section', { class: 'ip-box ip-map' },
      h('header', { class: 'ip-between' }, h('h2', {}, glyph('building'), 'Escritório', this.statusCount), projects),
      h('div', { class: 'ip-floor' }, canvas));
    const timeline = h('section', { class: 'ip-box ip-timeline' },
      h('header', { class: 'ip-between' }, h('h2', {}, glyph('pulse'), 'Atividade'),
        h('div', { class: 'ip-row' }, h('label', { class: 'ip-row' }, this.onlyErrors, 'Só erros'),
          action('clock','Histórico de sessões', tools.history, 'ip-square'))),
      h('label', { class: 'ip-search' }, glyph('search'), this.search), this.events, this.noMatch);
    this.el.append(header, h('div', { class: 'ip-wrap ip-content' }, map, roster, this.board.el, timeline));
    this.tools = tools;
    this.detail.addEventListener('close', () => { this.refreshDetail = undefined; });
  }

  private tools: Shortcuts;

  focusAgents() {
    this.filter.focus();
  }

  focusSearch() {
    this.search.focus();
    this.search.select();
  }

  private showActivity(name: string) {
    this.search.value = name;
    this.onlyErrors.checked = false;
    this.events.scrollTop = 0;
    this.focusSearch();
    this.ctx.invalidate();
  }

  private locate(a: AgentInfo) {
    this.detail.close();
    if (a.permission) focusPermission(this.ctx, a.id);
    else this.ctx.select({ type: 'agent', id: a.id });
  }

  private renderUsage() {
    const rows = (this.ctx.store.snapshot?.accounts ?? []).flatMap(account => {
      const u = account.usage;
      if (!u) return [];
      const five = usageWindowView(u.fiveHour, u.fetchedAt, this.ctx.now(), FIVE_HOURS_MS);
      const week = usageWindowView(u.sevenDay, u.fetchedAt, this.ctx.now(), WEEK_MS);
      return [{ name: account.name, stale: account.usageStatus !== 'ok', five, week }];
    });
    const key = JSON.stringify(rows);
    if (key === this.usageKey) return;
    this.usageKey = key;
    this.usage.hidden = !rows.length;
    this.usage.replaceChildren(...rows.map(r => h('div', { class: 'ip-account' },
      h('strong', { text: r.name + (r.stale ? ' · antigo' : '') }),
      ...[r.five, r.week].map((view,i) => h('span', { title: view?.summary ?? 'Sem dados' },
        i ? 'Semana' : '5 h',
        h('i', {}, h('b', { style: 'width:' + (view?.pct ?? 0) + '%' })),
        view?.pct == null ? '—' : view.pct + '%')))));
  }

  private makeRow(a: AgentInfo) {
    const avatar = createAvatar(a, 'lg');
    const name = h('strong');
    const info = h('span', { class: 'ip-info' });
    const chip = h('span', { class: 'ip-status' });
    const activity = h('p');
    const current = () => this.ctx.agent(a.id);
    const main = h('button', { type: 'button', class: 'ip-identity', on: { click: () => {
      const agent = current();
      if (agent) this.openAgent(agent);
    } } }, avatar, h('span', {}, name, info));
    const chat = action('chat','Mensagem', () => {
      const agent = current();
      if (agent) this.openAgent(agent, true);
    }, 'ip-square ip-chat');
    chat.append(h('span', { text: 'Mensagem' }));
    const task = action('plus','Nova tarefa', () => this.board.edit(undefined, current()), 'ip-square');
    const map = action('up', 'Localizar', () => {
      const agent = current();
      if (agent) this.locate(agent);
    }, 'ip-square');
    const row = h('li', { class: 'ip-person' }, main, chip, activity, h('div', { class: 'ip-row' }, chat, task, map));
    this.agentRefs.set(row, agent => {
      updateAvatar(avatar,agent,'lg');
      setText(name, agent.name);
      setText(info, agentInfo(agent, this.ctx));
      setAttr(avatar, 'data-hue', String(Math.abs(agent.seed) % 5));
      agentStatus(chip, agent);
      const description = agent.waitingFor || (agent.activity && activityLabel(agent.activity)) || agent.title || agent.role;
      setText(activity, description);
      setAttr(activity,'title', description);
      task.hidden = agent.kind !== 'main' || ['done','offline'].includes(agent.status);
      for (const [button,label] of [[chat, 'Conversar com '], [task, 'Nova tarefa para '], [map, 'Detalhes de ']] as const) {
        setAttr(button, 'title', label + agent.name);
        setAttr(button, 'aria-label', label + agent.name);
      }
    });
    return row;
  }


  private openAgent(agent: AgentInfo, focus = false) {
    const ctx = this.ctx;
    const owner = assignment(agent);
    const current = () => {
      const a = ctx.agent(owner.agentId);
      return sameSession(a,owner) ? a : undefined;
    };
    const chip = h('span', { class: 'ip-status' });
    const last = h('p', { class: 'ip-note' });
    const plan = h('ul', { class: 'ip-plan' });
    const reason = h('p', { class: 'ip-note' });
    const suggestions = h('div', { class: 'ip-templates', attrs: { 'aria-label': 'Sugestões de mensagem' } },
      ...quickReplies.map(([name, text]) => action('star', name, () => this.composer.suggest(text))));
    const input = this.composer.el.querySelector('textarea')!;
    input.oninput = () => { suggestions.hidden = !!input.value; };
    const map = action('building', 'Detalhes', () => {
      const a = current();
      if (a) this.locate(a);
    });
    const permission = action('bell', 'Ver pedido', () => {
      const a = current();
      if (a) this.locate(a);
    }, 'ip-primary');
    const create = action('plus','Nova tarefa', () => {
      this.detail.close();
      this.board.edit(undefined, current());
    });
    const history = action('terminal', 'Ver conversa', () => {
      const a = current();
      if (a) {
        this.detail.close();
        ctx.terminals?.open(a.id);
      }
    });
    this.detail.replaceChildren(
      h('header', { class: 'ip-between' }, h('div', { class: 'ip-identity' }, createAvatar(agent, 'lg'),
        h('span', {}, h('strong', { text: agent.name }), h('span', { class: 'ip-info', text: agentInfo(agent, ctx) }))),
        chip, action('close', 'Fechar', () => this.detail.close(), 'ip-square')),
      h('p', { class: 'ip-description', text: [prettyModel(agent.model), agent.title || agent.role].filter(Boolean).join(' · ') }),
      last, plan, h('div', { class: 'ip-actions' }, permission, create, history, map,
        action('pulse', 'Atividade de ' + agent.name, () => {
          this.detail.close();
          this.showActivity(agent.name);
        }, 'ip-square')),
      h('h3', { text: 'Mensagem direta' }), reason, suggestions, this.composer.el);
    let prevPlan = '';
    this.refreshDetail = () => {
      const a = current();
      if (a) agentStatus(chip,a);
      else setText(chip, 'Sessão encerrada');
      setText(last, a ? (a.waitingFor || (a.activity && activityLabel(a.activity)) || a.role) + ' · ' + relativeTime(a.lastEventAt,ctx.now()) : 'Agente indisponível');
      const key = JSON.stringify(a?.tasks);
      if (prevPlan !== key) {
        prevPlan = key;
        plan.hidden = !a?.tasks.length;
        plan.replaceChildren(...(a?.tasks ?? []).map(t => h('li', { class: 'ip-row' },
          glyph(t.status === 'completed' ? 'check' : t.status === 'in_progress' ? 'pulse' : 'clock'), t.title)));
      }
      history.disabled = !a || !ctx.terminals?.available;
      permission.hidden = !a?.permission;
      map.disabled = !a;
      create.hidden = !a || a.kind !== 'main' || ['done','offline'].includes(a.status);
      const block = sendBlock(ctx.store,a);
      this.composer.render(block ? undefined : a, owner.agentId);
      this.composer.el.hidden = !a || !!block;
      suggestions.hidden = !!block || !!input.value;
      reason.hidden = !block;
      setText(reason, block);
    };
    this.refreshDetail();
    this.detail.showModal();
    if (focus) this.composer.el.querySelector('textarea')?.focus();
  }

  render() {
    const { store } = this.ctx;
    const snap = store.snapshot;
    const agents = snap?.agents ?? [];
    const online = store.connection === 'open';
    setText(this.online, store.mock || snap?.meta.demo ? 'Demonstração' : online ? 'Ao vivo' : store.connection === 'closed' ? 'Offline' : 'Conectando');
    this.online.classList.toggle('is-on', online);
    const n = this.tools.count();
    this.notifications.hidden = !n;
    setText(this.notifications, String(n));
    this.board.render();
    if (this.detail.open) this.refreshDetail?.();
    this.renderUsage();
    const working = agents.filter(active).length;
    const projects = snap?.rooms.length ?? 0;
    setText(this.projectCount, projects + (projects === 1 ? ' projeto' : ' projetos'));
    setText(this.statusCount, working + ' em atividade');
    this.statusCount.classList.toggle('idle', !working);
    const index = this.filter.selectedIndex;
    const list = agents.filter(a => !index || (index === 1 ? active(a) : index === 2 ? a.status === 'waiting' : a.status === 'idle'));
    setText(this.count, String(list.length));
    this.people.sync(list);
    this.emptyTeam.hidden = !!list.length;
    this.emptyTeam.lastElementChild?.toggleAttribute('hidden', !!agents.length || !snap);
    setText(this.emptyTeam.firstElementChild!, !snap ? 'Conectando…' : agents.length ? 'Nenhum agente neste filtro.' : 'Abra uma sessão no Codex ou Claude Code para vê-la aqui.');
    const term = normalizeSearch(this.search.value.trim());
    const items = store.feed.filter(f => (!this.onlyErrors.checked || f.activity.kind === 'error' || f.activity.error)
      && (!term || normalizeSearch([f.agentName, f.roomName, f.activity.text, activityLabel(f.activity), f.activity.detail].join(' ')).includes(term)));
    const atTop = this.events.scrollTop < 2;
    this.all.sync(items.reverse());
    if (atTop && this.events.scrollTop) this.events.scrollTop = 0;
    this.noMatch.hidden = items.length > 0;
  }
}
