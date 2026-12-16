<p align="center">
  <img src="apps/office-web/docs/screenshots/ipe.svg" width="64" height="64" alt="Flor de ipê em pixel art">
</p>

<h1 align="center">Estúdio Ipê</h1>

<p align="center">
  <strong>Um escritório em pixel art para acompanhar seus agentes de IA.</strong><br>
  Veja quem está trabalhando, envie uma tarefa e confira a entrega na mesma tela.
</p>

<p align="center">
  <img alt="Node.js 22.12 ou superior" src="https://img.shields.io/badge/Node.js-22.12%2B-26734D?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&amp;logo=typescript&amp;logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6149B6?style=flat-square&amp;logo=vite&amp;logoColor=white">
  <a href="LICENSE"><img alt="Licença MIT" src="https://img.shields.io/badge/Licen%C3%A7a-MIT-FFBB27?style=flat-square&amp;labelColor=482F23"></a>
</p>

<p align="center">
  <a href="#primeiros-passos">Experimentar</a> ·
  <a href="#da-tarefa-ao-resultado">Criar uma tarefa</a> ·
  <a href="#agentes-locais">Conectar agentes</a> ·
  <a href="#desenvolvimento">Desenvolver</a>
</p>

![Painel do Estúdio Ipê com os projetos no mapa, agentes à direita e o quadro de tarefas ao lado da atividade recente](apps/office-web/docs/screenshots/estudio-ipe.png)

<p align="center"><sub>Captura do simulador com projetos, agentes e cartões fictícios.</sub></p>

O **Estúdio Ipê** é uma edição web do [AIOffice](https://github.com/IAPro-Community/AIOffice). Cada sala na planta representa um projeto. Clique em um personagem para ver a sessão correspondente ou use a lista de agentes para encontrar quem está aguardando uma resposta. No celular, os quatro blocos ficam um abaixo do outro.

## Primeiros passos

Com **Git**, **Node.js 22.12+** e **npm**, rode os comandos abaixo. A demonstração usa o simulador do navegador e funciona sem contas de IA ou chaves de API.

```bash
git clone https://github.com/otaviorodriguess/estudio-ipe.git
cd estudio-ipe
npm ci
npm --prefix apps/office-web run dev:client
```

Abra [a demonstração local](http://localhost:5173/?mock=1&sessions=4&seed=42). Se o Vite indicar outra porta, use o endereço exibido no terminal com `?mock=1&sessions=4&seed=42` no final.

> [!TIP]
> Experimente `?mock=1&sessions=0` para ver o escritório vazio ou `?mock=1&sessions=6&speed=2` para acompanhar uma equipe maior em ritmo acelerado. Os envios também são simulados.

## Da tarefa ao resultado

Imagine que você acabou de alterar o cadastro do site e quer uma segunda leitura antes de publicar.

1. Em **Agentes**, clique no **+** ao lado da sessão do projeto. O formulário já abre com o responsável selecionado.
2. Dê o título **Revisar o cadastro**, escolha o modelo **Revisar** e acrescente o que precisa de atenção. Você também pode usar **Planejar** ou **Testar**.
3. Escolha a prioridade e clique em **Salvar rascunho** ou **Enviar tarefa**. A sessão recebe o título e as instruções.
4. Abra **Mensagem** e escolha **Validação** para preparar uma pergunta sobre os testes. Edite o texto antes de enviar.
5. Confira o resultado na conversa e use **Marcar como concluída** no cartão. Se precisar voltar ao assunto, clique em **Reabrir**.

<table>
  <tr>
    <th width="50%">Prepare a tarefa</th>
    <th width="50%">Peça evidências ao agente</th>
  </tr>
  <tr>
    <td valign="top"><img src="apps/office-web/docs/screenshots/estudio-ipe-tarefa.png" alt="Formulário com instruções de revisão, agente selecionado e prioridade alta"></td>
    <td valign="top"><img src="apps/office-web/docs/screenshots/estudio-ipe-agente.png" alt="Ficha do agente com plano de trabalho e rascunho de uma mensagem de validação"></td>
  </tr>
</table>

| Coluna | O que acompanhar |
| --- | --- |
| **A fazer** | Rascunhos e envios que falharam. Você pode editar a tarefa e trocar o responsável. |
| **Enviadas** | A fila e o recibo da sessão. **Entregue** confirma que a instrução chegou ao agente. Se aparecer **Entrega incerta**, confira a conversa antes de repetir o pedido. |
| **Concluídas** | Tarefas que você marcou como finalizadas depois de avaliar o trabalho. |

Excluir um cartão remove o registro do quadro. Se o agente já recebeu a tarefa, ele pode continuar executando o pedido.

## Agentes locais

Para trabalhar com sessões reais de **Codex**, **Claude Code** ou **oh-my-pi**, instale e autentique a ferramenta que pretende usar. Depois de executar `npm ci` na raiz, rode os comandos abaixo.

> [!IMPORTANT]
> Ao iniciar, o servidor verifica o Orquestrador-Maestro e pode instalar a CLI globalmente pelo npm. Também pode configurar integrações de mensagens nas ferramentas detectadas. Use o modo de demonstração acima se quiser conhecer apenas a interface.

```bash
npm run build
npm run start:office
```

Acesse [o escritório local](http://127.0.0.1:4747/) e abra uma sessão na sua ferramenta. Uma sessão iniciada antes da instalação de uma integração pode precisar ser reaberta.

- **Envio de instruções** funciona em sessões principais compatíveis, com a integração ativa e o escritório aberto no computador local. O Codex processa a fila quando fica livre.
- **Pedidos de permissão** aparecem no sino. Abra cada pedido para decidir como responder.
- **Atividade** permite buscar eventos por projeto ou agente e filtrar **Só erros**.
- **Privacidade** — o quadro usa o armazenamento local do navegador. Demonstração e uso real têm cartões separados. Não inclua credenciais nas tarefas nem compartilhe capturas de conversas privadas.

### Atalhos

| Tecla | Ação |
| --- | --- |
| <kbd>/</kbd> | Buscar na atividade |
| <kbd>[</kbd> | Ir à lista de agentes |
| <kbd>P</kbd> | Localizar o próximo pedido pendente, sem aprová-lo |
| <kbd>M</kbd> | Abrir ou fechar o resumo **Meu dia** |
| <kbd>?</kbd> | Consultar a ajuda |

## Desenvolvimento

A interface usa TypeScript, Canvas e Vite. O servidor local reúne as sessões e entrega os eventos ao navegador. Para explorar o código, comece pelo [painel](apps/office-web/client/src/ui/studio.ts), pelo [quadro](apps/office-web/client/src/ui/studio-board.ts) ou pelo [controle de entrega](apps/office-web/client/src/ui/studio-tasks.ts).

```bash
npm --prefix apps/office-web run typecheck
npm --prefix apps/office-web test
npm test
npm run build
```

Encontrou um problema? [Abra uma issue](https://github.com/otaviorodriguess/estudio-ipe/issues/new) com o modo usado, os passos para reproduzir e o resultado esperado. Retire dados privados dos exemplos.

## Origem e licença

Personalização web de [@otaviorodriguess](https://github.com/otaviorodriguess) sobre o [AIOffice da IAPro Community](https://github.com/IAPro-Community/AIOffice/tree/8e1be70b81892359f7b605133e1ce4ca1778717e), que integra o [Habblaud](https://github.com/marmottajr/habblaud). O histórico original e a [licença MIT](LICENSE) foram preservados.

As versões desktop e o atualizador do AIOffice seguem o projeto de origem. Para usar esta edição do Estúdio Ipê, execute o código deste repositório.
