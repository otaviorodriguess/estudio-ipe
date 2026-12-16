# WORKLOG — AIOffice

[Histórico anterior](LOGS/worklog-2026-10.md)

## 2026-10-28 — Cotas de IA no painel Chrome e publicação da v2.4.7
- Mudança: corrigido o snapshot sanitizado que descartava contas; adicionados cartões de cota com barras, reinício, idade da leitura, estados stale/desconhecido e respeito a movimento reduzido. Manifesto Chrome subiu para 0.1.1 e produto para 2.4.7.
- Motivo: tornar visível o uso das contas conectadas sem inventar métricas nem expor dados de perfil.
- Verificação: npm ci, npm run desktop:verify, npm run release -- --dry-run, testes de extensão (23), validador, sintaxe JS e git diff --check aprovados.
- **Publicação**: commit 1e1b18e enviado em fast-forward a main; tag/release v2.4.7 publicada como latest. Workflow [40627113405](https://github.com/IAPro-Community/AIOffice/actions/runs/40627113405) concluiu com sucesso para desktop:verify, builds/smokes Windows/Linux e validação dos cinco assets. QA visual do Chrome ainda pendente.

## 2026-10-27 — Release AIOffice v2.4.6 publicada
- **Escopo**: consolidar desde a v2.4.4 o mapa V2 como cenário padrão com V1 selecionável, novas artes pixel art e logos vetoriais de Claude, Codex, OMP e OpenCode nas referências do painel e mapa.
- **Versão**: `package.json` e lockfile em `2.4.6`; `CHANGELOG.md` registra todas as mudanças desde a última release publicada. A prévia ilustrativa da extensão também mostra 2.4.6.
- **Validação local**: root/web typechecks, build, `npm run release -- --dry-run` e `git diff --check` passaram. O build mantém o aviso conhecido de chunk acima de 500 kB.
- **Publicação**: tag `v2.4.6` no commit `d04d4b1`; workflow [40508543768](https://github.com/IAPro-Community/AIOffice/actions/runs/40508543768) aprovou `desktop:verify`, Windows/Linux, smokes e hashes dos cinco assets. Release publicada como latest.
- **Tentativa v2.4.5**: tag não reutilizada; workflow [40507831663](https://github.com/IAPro-Community/AIOffice/actions/runs/40507831663) falhou em `desktop:verify` por mocks DOM mínimos. A correção entrou na v2.4.6; nenhum asset/release foi publicado sob v2.4.5.

## 2026-10-27 — Logos dos provedores no painel
- **Mudança**: substituí os marcadores de conta por letras por logos locais de Claude, Codex, OMP e OpenCode em chips, tags, filtros, histórico, ajuda, integrações, uso e mapa. Registrei as fontes dos vetores e a licença do ícone OMP junto aos assets.
- **Motivo**: identificar cada ferramenta pelo próprio símbolo nas referências do painel.
- **Verificação**: typecheck raiz e web, build, `i18n:check`, diff sem whitespace inválido e inspeção visual da prévia local aprovados. `i18n:check` ainda lista quatro traduções de configurações V2 do mapa ausentes, anteriores a esta mudança. Testes automatizados não executados.
- **Publicação**: commit inicial enviado a `main`; depois incluído na release `v2.4.6` com o mapa V2. Não houve tag na etapa inicial.

## 2026-10-26 — Tema V2 e organização do mapa
- **Mudança**: tornei V2 o padrão, mantive V1 selecionável e reorganizei recepção, copa, lounge e salas de projeto. Separei o pingue-pongue do sofá e cada posto de trabalho; adicionei 17 variantes de quadros/pôsteres derivadas dos assets originais.
- **Verificação**: gerador das artes, build e typecheck aprovados; comparação visual V1/V2 com bonequinhos ativos. Testes automatizados não executados.
- **Distribuição**: alteração de código; não foi criada uma release.

## 2026-10-15 — Release v2.4.4 publicada: extensão Chrome
- **Pedido:** melhorar a extensão instalada para refletir o escritório AIOffice, separar agentes por projeto, habilitar filtros, personagens 2D, terminal e envio de comandos/instruções; documentar e entregar ZIP pelo GitHub.
- **Produto:** painel lateral com agrupamento por projeto, filtros por projeto/tipo, avatares sem imagens quebradas, feed de atividades, preferências por tipo de notificação, visualização de terminal e envio à fila local do agente.
- **Integração:** Native Messaging host Go incluído pelo instalador Windows, registro por usuário, conexão ao serviço ativo ou inicialização em segundo plano do Desktop. A extensão é distribuída separadamente e requer Chrome aberto para notificações.
- **Documentação/distribuição:** tutorial no AIOffice Configurações; README e `DEV/DESKTOP.md` descrevem instalação, privacidade e limites. Prévia SVG fictícia está rotulada como ilustrativa. ZIP publicado na release; Chrome Web Store não incluída.
- **Versão:** `2.4.4`; `CHANGELOG.md` registra as mudanças. Release v2.4.3 permanece intacta.
- **Verificação local:** `npm run desktop:verify` passou (22 testes raiz, 1.279 web/10 ignorados, 36 desktop, 23 extensão, Go host, typechecks, build e i18n). Empacotamento Windows e smoke do app passaram; ZIP validado com 18 arquivos. Evidências e hashes locais em `DEV/VERIFY.md`.
- **Publicação:** commit `6720cc69` enviado a `main`; tag/release `v2.4.4` publicada como latest. Actions [38818251334](https://github.com/IAPro-Community/AIOffice/actions/runs/38818251334) passou em verificação, builds e smokes nativos, e comparação de nomes/tamanhos/SHA-256 dos cinco assets. Hashes remotos em `DEV/VERIFY.md`.

## 2026-10-15 — Refresh temporário Windows/Linux sem tag
- **Pedido**: retirar os downloads macOS enquanto a conta Apple não permite emitir Developer ID e atualizar a distribuição sem criar tag/versão.
- **Limites**: manter `v2.4.3` intocada; confirmar que fontes empacotadas seguem idênticas à tag; publicar somente `.exe`, `.AppImage`, `.deb` e `latest-linux.yml`; sem assets/macOS ou manifesto Mac.
- **Implementação**: workflow manual `refresh-windows-linux.yml`, manifesto Linux-only, teste focado e notas/documentação atualizadas. Recompila nos runners nativos e valida o conjunto remoto por nomes, tamanho e SHA-256.
- **Risco comunicado**: manter `2.4.3` atualiza os downloads da release, mas não dispara o updater interno, que só oferece versão superior.
- **Publicação concluída**: Actions [run 38772157012](https://github.com/IAPro-Community/AIOffice/actions/runs/38772157012) passou. `v2.4.3` continua apontando para `8393eaeb88c9fa658231499695e407ac4d575bb2`; não houve tag nova. API confirmou os quatro assets Windows/Linux e seus tamanhos/digests em `DEV/VERIFY.md`; os cinco assets macOS estão ausentes. O run preliminar `38772030092` parou no guard de origem antes de alterar a release e foi corrigido antes da publicação bem-sucedida.
- **Próximo contexto**: uma mudança de produto requer nova versão/tag para o updater reconhecer; para voltar a oferecer macOS, configurar assinatura Developer ID/notarização e publicar builds validados.

## 2026-10-15 — Gatekeeper rejeita os pacotes macOS v2.4.3
- **Causa:** job `38676380641` não recebeu credenciais Apple; o Electron Builder reportou zero identidades e pulou assinatura. Os assets foram publicados unsigned, e o Gatekeeper os apresenta como danificados/modificados.
- **Proteção publicada:** commit `944b831` em `main` exige os cinco secrets e valida `codesign`, `spctl` e `stapler` em ambos `.dmg`/`.zip`; README público deixa de oferecer os links macOS até haver uma build assinada.
- **Aviso remoto:** notas da release pública `v2.4.3` atualizadas para orientar que os assets macOS não sejam instalados.
- **Validação/pendência:** `git diff --check`, `bash -n scripts/verify-macos-release.sh` e parse YAML passaram. A checagem funcional exige runner macOS. Não há credenciais Apple disponíveis; geração e publicação de nova versão continuam bloqueadas até cadastrá-las no GitHub.

## 2026-10-15 — Release multiplataforma v2.4.3 publicada
- **Escopo**: consolidar os deltas locais posteriores à v2.3.0 em um clone de publicação limpo, preservando o checkout original com merge aberto.
- **Desktop instalado**: oferecer instalar/atualizar CLIs oficiais Codex, Claude Code e OMP em pasta privada do AIOffice; progresso/cancelamento pela UI; autenticação em terminal oficial e reinício somente após confirmação.
- **Antigravity**: registrar sessões App/IDE/CLI, ler histórico com validação de caminhos e entregar mensagem na próxima invocação via hook local validado, sem sobrepor decisões nativas de permissão.
- **Produto e distribuição**: integrar a arte oficial completa aos ícones do app e do instalador; documentar os CLIs e downloads Windows/macOS/Linux; workflow gera e testa os builds nativos e só publica a release depois de validar os nove assets e seus hashes.
- **Diagnóstico e UX**: bootstrap Electron captura erros anteriores à inicialização do `main.mjs`; estado de atualizações é comunicado em background, sem refresh integral automático. O smoke agora isola perfil/log e configura sandbox e GPU por runner.
- **Falha v2.4.0**: Actions falhou no typecheck por caracteres literais no fim de cinco fontes; nenhuma release foi criada. A tag permanece intacta.
- **Falha v2.4.1**: source verification e builds dos quatro targets passaram, mas os smokes Windows/macOS/Linux falharam por restrições do runner e caminho do log; a release foi cancelada antes da montagem dos assets. Não mover nem reutilizar essa tag.
- **Falha v2.4.2**: origem, quatro builds e quatro smokes passaram. O job final enviou os nove arquivos para um draft; `GET /releases/tags/{tag}` respondeu 404 porque a API não expõe drafts nesse endpoint. A release permaneceu oculta e não foi publicada.
- **Correção v2.4.3**: o workflow seleciona o draft pela lista autenticada de releases, confirma que continua draft e compara nomes, tamanhos e SHA-256 antes de publicar.
- **Verificação de código**: `npm run desktop:verify` passou (22 testes raiz, 1.279 web/10 ignorados, 31 desktop, i18n 2.430/2.430 em en/es/fr, typechecks, build e sintaxe); smoke local Windows v2.4.2 passou com perfil temporário; `git diff --check` e `npm run release -- --dry-run` passaram.
- **Publicação**: tag `v2.4.3` no commit `8393eaeb88c9fa658231499695e407ac4d575bb2`; workflow `38676380641` completou com sucesso. Release API e `/releases/latest` confirmam v2.4.3 como latest, estável e com exatamente nove assets; tamanhos e hashes estão em `DEV/VERIFY.md`.
- **Verificação do instalador publicado**: setup baixado do GitHub, 122.835.769 bytes, SHA-256 `50a3f5337c92b82f13df94c374a87cbd1bd2112c3239de2e5aef1e749f2d90eb`, ProductVersion/FileVersion `2.4.3`, Authenticode `NotSigned`; ícone extraído corresponde à arte atual. Setup local também passou no smoke Windows.
- **Próximo contexto**: release estável atual v2.4.3. O draft oculto v2.4.2 registra uma tentativa anterior que falhou apenas no endpoint de busca por tag; a validação corrigida publicou v2.4.3.

## 2026-10-14 — Publicação v2.3.0 concluída
- **Mudança**: release estável publicada no GitHub a partir de `762a500bbde264f241dabd16c2e40b107ec4c7f8`, com os nove assets Windows, macOS Intel/Apple silicon, Linux x64 e manifestos de atualização.
- **Motivo**: distribuir as melhorias acumuladas desde a `v2.2.1`, incluindo suporte a mensagens no desktop instalado, distribuição multiplataforma e interface móvel.
- **Verificação**: preflight `38659997554` e workflow de tag/publicação `38660712556` concluíram com sucesso. Release API confirmou os nove nomes, tamanhos e SHA-256; valores estão em `DEV/VERIFY.md`.
- **Limites**: macOS unsigned, sem notarização e sem updater automático; CLI e autenticação do provedor continuam externas. Nenhuma mensagem foi enviada a sessões reais do usuário.
- **Próximo contexto**: a v2.3.0 executa `codex queue` pelo serviço local e não exige a ponte npm no desktop; determinar se a próxima alteração deve oferecer instalação dos CLIs oficiais ausentes, além das pontes AIOffice que já são automatizadas.

## 2026-10-14 — Mensagens funcionais no desktop instalado
- **Falha**: a interface orientava manter `npm run codex:bridge` ativo no host quando Habblaud rodava em Docker; no Windows, a CLI Codex também podia ficar invisível atrás dos shims NPM.
- **Correção**: no desktop/Node local, descobrir o executável nativo do Codex nas instalações globais oficiais do NPM para Windows/macOS/Linux e executar sem shell. Instalar/atualizar no boot somente as pontes próprias do AIOffice para Claude Code e OMP em perfis existentes, preservando extensões de terceiros e criando backup ao atualizar. Melhorar erros e instruções; o auxiliar externo continua necessário só no Docker.
- **Por quê**: a distribuição instalada deve entregar suas integrações sem scripts npm/PowerShell à parte em execução; login e CLIs dos fornecedores continuam sendo pré-requisitos próprios.
- **Interface móvel**: melhorias responsivas compatíveis do workspace, login com botão para colar o código e envio automático aos seis caracteres; a página não ganhou reload integral.
- **Verificação**: `npm run desktop:verify` passou (typechecks, build, 22 testes raiz, 1.268 testes web com 10 ignorados, 16 desktop, i18n 2.402/2.402 e sintaxe); 49 testes focados passaram e 6 foram ignorados; a CLI Codex local respondeu a `--help` e `queue --help`. A entrega real não foi disparada para não enviar mensagem a uma conversa do usuário. Nenhum reload integral/polling novo foi adicionado.
- **Preflight atualizado**: execução 38659549147 identificou um teste de matriz que simulava PATH POSIX usando o separador do Windows; o resolvedor agora usa o delimitador do sistema que executa o servidor. Repetir CI após este commit.
- **Release**: concluído em `v2.3.0`; detalhes, IDs dos workflows e assets publicados estão na seção inicial deste arquivo e em `DEV/VERIFY.md`.

## 2026-10-14 — Distribuição nativa macOS/Linux (v2.3.0)
- **Mudança**: matriz de release adiciona macOS Intel/Apple silicon e Linux x64, manifestos para updater, downloads estáveis no README e assinatura Apple opcional.
- **Verificação**: `npm run desktop:verify` aprovado localmente; instalador Windows x64 2.3.0 empacotado localmente (118.453.440 bytes, SHA-256 `65622CD3AD4F2B39BD6431BD3B0CD5E05A872009EFEBD59C106C4A3F0269F1E2`, `NotSigned`). CI manual `38653090528`: verificação, Windows e os dois builds macOS passaram. Build Linux produziu os pacotes, mas a checagem expôs os nomes nativos `x86_64.AppImage` e `amd64.deb` em vez dos aliases x64 do README.
- **Correção**: usar nome de asset x64 explícito para ambos os formatos Linux e definir `desktopName=aioffice` com sincronização do arquivo `.desktop`, alinhando launcher e WM_CLASS.
- **Revalidação**: CI `38653586066` aprovou os quatro builds; `38654072400` repetiu o gate e os quatro builds com ações de artifacts v7/Node 24. O log Linux confirmou os aliases x64.
- **Preflight final**: CI `38654902095` aprovou o gate, os quatro runners, a montagem dos artifacts, `latest-mac.yml`, `latest-linux.yml`, os nove arquivos exigidos e as notas de release. A publicação foi corretamente ignorada por ser `workflow_dispatch`.
- **Estado**: ainda sem tag/release `v2.3.0`; a publicação está pronta para `npm run release -- --publish` em `main` limpa e sincronizada. Os builds macOS continuam sem assinatura/notarização Apple configurada.

## 2026-12-16 — Gestão do Estúdio Ipê
- Spec: DEV/SPECS/ACTIVE.md
- Changed: painel responsivo, filtros ao vivo, mensagens e quadro local. Tarefas acessíveis também pelo mapa.
- Verified: typecheck, build do cliente, 1.287 testes web e navegação. O envio foi testado em modo simulado.
- Next context: conferir uma entrega real apenas quando houver uma instrução autorizada para uma sessão de teste.
- Atualização de 16/12/2026. Removidas fachada e abas da interface, com planta fixa e quatro blocos simultâneos. Repetidos build, tipos, suíte web e inspeção visual em desktop e celular. Ver DEV/VERIFY.md.
- Distribuição web em otaviorodriguess/estudio-ipe. O README inclui três capturas do simulador, instruções locais e créditos ao AIOffice. Na cópia limpa passaram instalação, build, tipos e 1.309 testes, com 13 pulados.
