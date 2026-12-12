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

O FastApply faz essa parte. Ele **acha vagas, adapta o currículo para cada uma, envia a candidatura, fala com o recrutador e mostra o andamento num portal**. A pessoa fica com o que só ela pode fazer: conversar, se preparar e escolher.

**Para quem é:** 🟡 pessoas de tecnologia no Brasil que procuram vaga remota, aqui ou fora.

**Modelo:** o FastApply é **open source** e não tem fins lucrativos. Qualquer pessoa pode usar, estudar e contribuir.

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
  D --> E[Falar com o recrutador]
  E --> F[Acompanhar no portal]
  F --> G[Aprender com as respostas]
  G -.-> B
```

| Parte | O que entrega | Hoje |
|---|---|---|
| **Busca** | Vagas do LinkedIn, da Gupy e de sites de carreira (Ashby, Greenhouse, Lever e outros) | Funciona na linha de comando |
| **Currículo camaleão** | Um PDF por vaga, gerado do currículo em LaTeX e conferido contra os fatos | Funciona na linha de comando |
| **Candidatura** | Formulário preenchido e enviado, sem envio repetido | Funciona na linha de comando, em parte das plataformas |
| **Contato com o recrutador** | Mensagem ou e-mail sobre a vaga, com o currículo camaleão em PDF | Não começou |
| **Portal** | Candidaturas, fila do robô, agenda, análises e nota de ATS | Protótipo com dados de exemplo |
| **Mentor** | Gaps do currículo e o que estudar primeiro | Simulado, com respostas prontas |
| **API** | Contas, dados e a ligação entre portal e robô | Não começou |
| **MCP** | FastApply dentro de assistentes de IA | Não começou |

> **ATS** é o sistema que as empresas usam para receber e filtrar currículos.

### Contato com o recrutador

Só preencher o formulário deixa a pessoa no meio de centenas de currículos. Por isso, a automação também **manda uma mensagem ou um e-mail para o recrutador da vaga**.

Todo contato leva:

- **Muito interesse na vaga:** cita o cargo e a empresa e diz por que a pessoa quer aquela vaga.
- **Por que ela combina:** um ou dois pontos do currículo que respondem ao que a vaga pede.
- **Tom educado e formal:** saudação, texto curto, agradecimento e despedida. Sem gíria, sem emoji e sem cobrança.
- **O currículo camaleão em PDF:** em anexo, o mesmo que foi feito para aquela vaga.

**A mensagem sai direto**, sem a pessoa aprovar cada uma. Por isso, o robô confere o texto antes de enviar. Se algo estiver errado, ele não envia e registra o motivo.

🟡 Regras propostas:

| Regra | Por quê |
|---|---|
| Um contato por vaga, sem repetir | Insistir parece spam e queima a pessoa |
| Texto próprio para cada vaga | Mensagem copiada não mostra interesse |
| Só o que está no currículo da pessoa | O recrutador vai perguntar na entrevista |
| Teto diário de mensagens | Protege a conta e o e-mail da pessoa |
| Tudo registrado no portal | A pessoa sabe o que foi dito em nome dela |
| Sem recrutador identificado, sem contato | Melhor não enviar do que enviar para a pessoa errada |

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
  R --> M[Recrutador<br/>e-mail ou mensagem]
```

**O robô roda na máquina da pessoa.** A API manda as tarefas e recebe os resultados.

Este é o desenho alvo. Hoje o portal e o robô ainda não conversam.

A regra que segura o desenho: **tudo passa pela API**. Portal e MCP não acessam o banco direto. Assim, permissão e limite ficam num lugar só.

### Login e segurança

O login nas plataformas fica guardado como **sessão (cookie ou token JWT), sempre com criptografia**.

🟡 Regras propostas:

| Regra | Na prática |
|---|---|
| Senha nunca é guardada | A pessoa entra no site uma vez e o robô usa só a sessão |
| A sessão da plataforma fica na máquina da pessoa | LinkedIn, Gupy e e-mail não passam pelo nosso servidor |
| Criptografia forte, com a chave separada | AES-256-GCM, com a chave no cofre do sistema operacional |
| Sessão vence e pode ser apagada | A pessoa desconecta quando quiser, e o robô pede um novo login |
| Nada de sessão em log, git ou mensagem de erro | Vale para cookie, token e chave |

> Um JWT comum é **assinado, não criptografado**: quem pega o token consegue ler o que tem dentro. Por isso ele também precisa ser criptografado ao ser guardado.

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
| **IA** | Busca e nota das vagas, currículo camaleão, robô de candidatura, contato com o recrutador, Mentor e a definição das ferramentas do MCP (o que cada uma faz e como é descrita para o assistente) |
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

### Modelo do card

Ao [abrir uma issue](https://github.com/lucasmarujo/FastApply/issues/new/choose), escolha **Tarefa**. O formulário já vem com estes campos:

| Campo | O que responde |
|---|---|
| **Título** | `[Área] Verbo + resultado` |
| **Squad, tipo, prioridade e tamanho** | Quem faz, o que é, qual a urgência e quanto trabalho dá |
| **Contexto** | Qual é o problema e por que resolver agora |
| **Objetivo** | Quem quer, o que quer e para quê |
| **Escopo** | O que entra e o que **não** entra |
| **Critérios de aceite** | O que precisa ser verdade para aceitar a entrega |
| **Notas técnicas e dependências** | Contratos, arquivos e o que trava ou destrava |
| **Definição de pronto** | O que vale para toda tarefa: testes, documentação e segurança |

**Critério de aceite bom dá para testar com sim ou não.** Use "dado, quando, então":

| Evite | Prefira |
|---|---|
| A busca tem que ser rápida | Dado 1.000 candidaturas, quando a pessoa busca, então a lista aparece em até 1 segundo |
| Tratar erros | Dado que a API caiu, quando a tela abre, então aparece um aviso e o botão "Tentar de novo" |

O card só vai para **Pronta** com os critérios de aceite escritos. Só vai para **Concluída** com todos marcados.

<details>
<summary><strong>Ver um card preenchido</strong></summary>

<br />

**[Robô] Enviar e-mail ao recrutador com o currículo camaleão**

`squad: IA` · Funcionalidade · P1 · M

**Contexto**

Hoje a automação só preenche o formulário. A pessoa fica no meio de muitos currículos e o recrutador não sabe do interesse dela.

**Objetivo**

**Como** pessoa candidata, **quero** que o recrutador receba um e-mail sobre a vaga, **para** aumentar a chance de uma conversa.

**Escopo**

- **Entra:** escrever o texto em tom educado e formal, conferir, anexar o PDF, enviar direto e registrar o envio.
- **Não entra:** mensagem pelo LinkedIn e resposta automática ao recrutador.

**Critérios de aceite**

- [ ] **Caminho feliz:** dado que a candidatura foi enviada e o e-mail do recrutador é conhecido, quando o robô faz o contato, então o e-mail cita o cargo e a empresa e leva o currículo camaleão daquela vaga em PDF.
- [ ] **Tom:** dado que o texto foi escrito, quando o robô confere, então ele tem saudação, agradecimento e despedida, sem gíria nem emoji. Se não passar, não é enviado.
- [ ] **Sem repetir:** dado que o recrutador já recebeu um e-mail sobre a vaga, quando o robô roda de novo, então nada é enviado.
- [ ] **Sem contato:** dado que não há e-mail do recrutador, quando o robô chega nessa etapa, então ele pula o contato e registra o motivo.
- [ ] **Erro:** dado que o PDF não foi gerado, quando o robô tenta enviar, então o e-mail não sai e a falha fica registrada.

**Dependências**

Decidir de onde sai o e-mail: da conta da pessoa ou de um endereço nosso.

</details>

## Roteiro

🟡 Ordem proposta, sem datas. Cada fase só começa quando a anterior estiver de pé.

| Fase | Objetivo | IA | Backend | Frontend |
|---|---|---|---|---|
| **1. Base** | Dados reais no portal | Tirar do robô o que é fixo de uma pessoa só | API em Go, contas e candidaturas | Trocar os dados de exemplo pela API |
| **2. Robô ligado** | Portal comanda o robô | Robô recebe tarefas, devolve o resultado e fala com o recrutador | Fila, limites e histórico, com os contatos feitos | Fila e estado do robô ao vivo, com as mensagens enviadas |
| **3. MCP** | FastApply dentro do assistente | Definir e avaliar as ferramentas | Servidor MCP em Go | Tela para conectar e desconectar |
| **4. Inteligência** | Aprender com as respostas | Mentor de verdade e nota melhor | Dados para análise | Análises e recomendações |

### Como saber se está dando certo

🟡 Número principal: **quantas candidaturas viram conversa**. Enviar muito sem resposta não conta como sucesso.

Também vale olhar a taxa de resposta por plataforma, o tempo até a primeira resposta e os envios que falharam.

## Já decidido

| Assunto | Decisão |
|---|---|
| **API e MCPs** | Go |
| **Onde o robô roda** | Na máquina da pessoa |
| **Login das plataformas** | Cookie ou token JWT, guardado com criptografia |
| **Mensagem ao recrutador** | Sai direto, sem aprovação, em tom educado e formal |
| **Modelo do produto** | Open source, sem fins lucrativos |

## Ainda falta decidir

- [ ] Quem ocupa as vagas que faltam nos squads
- [ ] Banco de dados e formato da API
- [ ] Como achar o recrutador de cada vaga e o contato dele
- [ ] De onde sai o e-mail: da conta da pessoa ou de um endereço nosso
- [ ] Qual licença open source usar
