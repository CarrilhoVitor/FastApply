<div align="center">

<img src="docs/assets/logo.svg" width="88" alt="Logo do FastApply" />

# O produto e os times

O que é o FastApply, com o que ele é feito e quem cuida de cada parte.

[A ideia](#a-ideia) · [Como funciona](#como-funciona) · [Stacks](#stacks) · [MCP](#o-mcp-do-fastapply) · [Squads](#squads) · [Fluxo de trabalho](#fluxo-de-trabalho) · [Roteiro](#roteiro)

</div>

> [!NOTE]
> Itens marcados com 🟡 são **propostas**: valem como ponto de partida, mas o time ainda precisa confirmar. O resto já está decidido ou já existe no repositório.


## A ideia

Procurar emprego virou trabalho repetitivo: achar a vaga, ajustar o currículo, preencher o mesmo formulário e anotar tudo numa planilha.

O FastApply faz essa parte. Ele **acha vagas, adapta o currículo para cada uma, envia a candidatura e mostra o andamento num portal**. A pessoa fica com o que só ela pode fazer: conversar, se preparar e escolher.

**Para quem é:** 🟡 pessoas de tecnologia no Brasil que procuram vaga remota, aqui ou fora.

### Princípios

| Princípio | Na prática |
|---|---|
| **A pessoa no controle** | Dá para ver o que foi enviado, pausar o robô e mudar os limites. |
| **Qualidade antes de volume** | Vaga com pouca aderência não vale o envio. |
| **Respeitar limites** | LinkedIn e Gupy têm teto diário de envios, para proteger a conta. Captcha quem resolve é a pessoa. |
| **Dado pessoal é sagrado** | Currículo, respostas e logins nunca entram no git nem em log. |

## Como funciona

```mermaid
flowchart LR
  A[Buscar vagas] --> B[Dar nota de aderência]
  B --> C[Adaptar o currículo]
  C --> D[Enviar a candidatura]
  D --> E[Acompanhar no portal]
  E --> F[Aprender com as respostas]
  F -.-> B
```

| Parte | O que entrega | Hoje |
|---|---|---|
| **Busca** | Vagas do LinkedIn, da Gupy e de sites de carreira (Ashby, Greenhouse, Lever e outros) | Funciona na linha de comando |
| **Currículo camaleão** | Um PDF por vaga, gerado do currículo em LaTeX e conferido contra os fatos | Funciona na linha de comando |
| **Candidatura** | Formulário preenchido e enviado, sem envio repetido | Funciona na linha de comando, em parte das plataformas |
| **Portal** | Candidaturas, fila do robô, agenda, análises e nota de ATS | Protótipo com dados de exemplo |
| **Mentor** | Gaps do currículo e o que estudar primeiro | Simulado, com respostas prontas |
| **API** | Contas, dados e a ligação entre portal e robô | Não começou |
| **MCP** | FastApply dentro de assistentes de IA | Não começou |

> **ATS** é o sistema que as empresas usam para receber e filtrar currículos.

## Stacks

| Parte | Pasta | Stack | Situação |
|---|---|---|---|
| **API** | `backend/` | **Go** | Decidido |
| **MCPs** | `backend/` 🟡 | **Go** | Decidido |
| **Portal** | `frontend/` | React, TypeScript, Vite, Tailwind, Motion e Zustand | Em uso |
| **Robô** | `apply_automation/` | Node.js 22+, agent-browser e Chromium | Em uso |
| **Currículo** | `apply_automation/curriculo/` | LaTeX, Tectonic e um agente de IA | Em uso |
| **Banco de dados** | `backend/` | PostgreSQL | 🟡 Proposta |
| **Contrato da API** | `backend/` | REST descrito em OpenAPI | 🟡 Proposta |
| **SDK do MCP** | `backend/` | SDK oficial de MCP para Go | 🟡 Proposta |

**Por que Go:** a API e os MCPs compartilham as mesmas regras e os mesmos tipos, viram um executável simples de publicar e lidam bem com muitas tarefas ao mesmo tempo.

### Como as partes se ligam

```mermaid
flowchart TB
  P[Portal<br/>React] --> API
  IA[Assistente de IA] --> MCP[MCP do FastApply<br/>Go]
  MCP --> API[API<br/>Go]
  API --> DB[(Banco de dados)]
  API <--> R[Robô<br/>Node.js]
  R --> V[LinkedIn, Gupy e sites de carreira]
```

Este é o desenho alvo. Hoje o portal e o robô ainda não conversam.

A regra que segura o desenho: **tudo passa pela API**. Portal e MCP não acessam o banco direto. Assim, permissão e limite ficam num lugar só.

## O MCP do FastApply

MCP é um padrão que deixa um assistente de IA usar ferramentas de fora. Com o nosso, a pessoa conversa com o assistente dela e o FastApply executa.

> "Quais vagas novas combinam comigo?"
>
> "Prepara meu currículo para a segunda."
>
> "Como estão minhas entrevistas desta semana?"

🟡 Primeiras ferramentas propostas:

| Ferramenta | Faz | Muda algo? |
|---|---|---|
| `buscar_vagas` | Lista vagas com nota de aderência | Não |
| `listar_candidaturas` | Mostra candidaturas e etapas | Não |
| `analisar_curriculo` | Dá a nota de ATS e aponta os gaps | Não |
| `adaptar_curriculo` | Gera o currículo para uma vaga | Cria um arquivo |
| `enviar_candidatura` | Envia a candidatura | **Sim, pede confirmação** |

Regras do MCP: cada pessoa só enxerga os próprios dados, e os tetos de envio valem igual aos do portal.

## Squads

São **3 squads com 4 pessoas cada**, 12 no total. Cada squad tem uma label no GitHub.

| Squad | Label | Missão | Stack principal |
|---|---|---|---|
| **IA** | `squad: IA` | Escolher bem as vagas, adaptar o currículo e orientar a pessoa | Node.js, LaTeX e agentes de IA |
| **Backend** | `squad: backend` | Guardar os dados com segurança e ligar todas as partes | Go |
| **Frontend** | `squad: frontend` | Deixar tudo claro e fácil de usar | React e TypeScript |

### Quem cuida do quê

🟡 Divisão proposta:

| Squad | Cuida de |
|---|---|
| **IA** | Busca e nota das vagas, currículo camaleão, robô de candidatura, Mentor e a definição das ferramentas do MCP (o que cada uma faz e como é descrita para o assistente) |
| **Backend** | API, contas e permissões, banco de dados, fila de tarefas e a construção do servidor MCP |
| **Frontend** | Portal, componentes, acessibilidade, estados de erro e de espera, e a troca dos dados de exemplo pela API |

### Pessoas

Preencham com o usuário do GitHub.

| Squad | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **IA** | [@lucasmarujo](https://github.com/lucasmarujo) | [@AmrmDev](https://github.com/AmrmDev) | _a definir_ | _a definir_ |
| **Backend** | [@MauricioAraujo1](https://github.com/MauricioAraujo1) | [@LucasTrombiniBatista](https://github.com/LucasTrombiniBatista) (também ajuda no DevOps) | _a definir_ | _a definir_ |
| **Frontend** | [@willradoux](https://github.com/willradoux) | _a definir_ | _a definir_ | _a definir_ |

### Quando a tarefa cruza squads

1. Abra **uma issue por squad**, cada uma com a sua label, e ligue uma à outra.
2. Combinem o contrato primeiro: o que entra, o que sai e o que acontece no erro.
3. Com o contrato fechado, cada squad segue sem esperar a outra.

## Fluxo de trabalho

Toda tarefa é uma **issue** do repositório. O **GitHub Project** vai mostrar essas issues em um quadro kanban.

> [!IMPORTANT]
> O quadro **ainda não foi criado**. Até lá, acompanhe as tarefas pela lista de [issues](https://github.com/lucasmarujo/FastApply/issues).

🟡 Colunas propostas:

```mermaid
flowchart LR
  A[Backlog] --> B[Pronta]
  B --> C[Em andamento]
  C --> D[Em revisão]
  D --> E[Concluída]
```

| Coluna | A issue está aqui quando |
|---|---|
| **Backlog** | É uma ideia ou um problema ainda sem detalhe |
| **Pronta** | Dá para começar sem perguntar nada |
| **Em andamento** | Alguém assumiu e está fazendo |
| **Em revisão** | O trabalho está pronto e outra pessoa está conferindo |
| **Concluída** | Está na `main` e funcionando |

### Da ideia à entrega

1. **Abra a issue** com a label do squad e coloque no Project.
2. **Detalhe** até ela poder ir para Pronta.
3. **Assuma:** coloque seu nome e mova para Em andamento. 🟡 Uma tarefa por pessoa de cada vez.
4. **Faça e teste.** Rode os testes da pasta em que mexeu.
5. **Entregue.** Push direto na `main` ou PR com a label do squad e 2 aprovações. Escreva `Closes #12` (com o número da issue) no commit ou no PR para ela fechar sozinha.

### O que uma boa issue tem

```md
## Problema
O que está ruim ou faltando, e para quem.

## Resultado esperado
Como vai ficar quando estiver pronto.

## Pronto quando
- [ ] Um critério que dá para conferir
- [ ] Testes cobrindo a mudança
```

Se não cabe em poucos dias, quebre em issues menores.

## Roteiro

🟡 Ordem proposta, sem datas. Cada fase só começa quando a anterior estiver de pé.

| Fase | Objetivo | IA | Backend | Frontend |
|---|---|---|---|---|
| **1. Base** | Dados reais no portal | Tirar do robô o que é fixo de uma pessoa só | API em Go, contas e candidaturas | Trocar os dados de exemplo pela API |
| **2. Robô ligado** | Portal comanda o robô | Robô recebe tarefas e devolve o resultado | Fila, limites e histórico | Fila e estado do robô ao vivo |
| **3. MCP** | FastApply dentro do assistente | Definir e avaliar as ferramentas | Servidor MCP em Go | Tela para conectar e desconectar |
| **4. Inteligência** | Aprender com as respostas | Mentor de verdade e nota melhor | Dados para análise | Análises e recomendações |

### Como saber se está dando certo

🟡 Número principal: **quantas candidaturas viram conversa**. Enviar muito sem resposta não conta como sucesso.

Também vale olhar a taxa de resposta por plataforma, o tempo até a primeira resposta e os envios que falharam.

## Ainda falta decidir

- [ ] Quem entra em cada squad
- [ ] Banco de dados e formato da API
- [ ] Onde o robô roda: na máquina da pessoa ou no nosso servidor
- [ ] Como guardar o login das plataformas com segurança
- [ ] Como o produto ganha dinheiro
