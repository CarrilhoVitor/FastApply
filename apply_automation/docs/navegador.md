---

tipo: ferramenta
via: cli
prefixo: nav
estado: ativo
risco: externo
---

# Navegador

`nav <servico> <comando do agent-browser...>`: o agent-browser da ponte da VPS com um **perfil persistente do Chrome por serviço** e sem as marcas de robô. Cada serviço com login no navegador ([[Flow]], [[Paper]], [[Gupy]]) tem a própria sessão e o próprio diretório em `/dados/perfis/<servico>`, e o login sobrevive ao `close`, ao tempo ocioso (`AGENT_BROWSER_IDLE_TIMEOUT_MS`, 5 min) e ao reinício do container.

## Quando usar

- Todo site que precisa de login na VPS: `nav flow open https://flow.google.com/`, `nav paper ...`, `nav gupy ...`.
- Navegação sem login continua com o `agent-browser` puro (sessão `principal`).
- Não vale para o [[LinkedIn]]: ele tem MCP próprio com perfil em `/dados/linkedin-mcp/profile`.

## Como funciona

- `nav` roda `agent-browser --session <servico> --profile /dados/perfis/<servico>` (Chrome com `--user-data-dir` próprio). Cookies, localStorage e IndexedDB ficam gravados no diretório, então não é preciso `state save`/`state load` nem reaplicar cookies.
- Args fixos: `--no-sandbox,--disable-blink-features=AutomationControlled,--lang=pt-BR` (`navigator.webdriver` false) e user agent de Chrome normal com a versão principal do Chromium instalado (`Chrome/155.0.0.0`, lida de `chromium --version`), sem `HeadlessChrome`.
- Nome do serviço: só `a-z`, `0-9` e `-`. O diretório nasce com `chmod 700` (e `/dados/perfis` também).
- Trava órfã: se o Chrome morreu ou o container reiniciou, sobra `SingletonLock` e o Chrome recusa abrir. O `nav` apaga os `Singleton*` quando nenhum processo usa aquele perfil.
- Um perfil só abre num Chrome por vez: use sempre o `nav` (sessão = serviço). Abrir o mesmo diretório por outra sessão falha com "SingletonLock: File exists".
- Tela remota em uso: se a `SingletonLock` do perfil for `tela-remota-*`, o `nav` sai com código 3 sem mexer no perfil (sem isso, apagaria a trava "órfã" de outro container e abriria o mesmo perfil em dois Chromes).
- `NAV_PERFIS=<dir>` troca a pasta base (testes).
- Para importar um estado salvo antigo: `nav <servico> open about:blank`, depois `nav <servico> state load <arquivo.json>`. Os cookies entram no perfil e ficam.

## Perfis

| Serviço | Perfil                                                 | Como entrou                                                                                                                                                                                  |
| ------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `flow`  | `/dados/perfis/flow`                                   | cookies do export do usuário por `importar-cookies.mjs` (o `fb` é atalho para `nav flow`)                                                                                                    |
| `gupy`  | `/dados/perfis/gupy` → link para `/dados/gupy-profile` | perfil copiado do LinkedIn (ver [[Gupy]])                                                                                                                                                    |
| `paper` | `/dados/perfis/paper` (ainda não criado)               | migrar: `nav paper open about:blank`, `nav paper state load /dados/paper/estado.json`, `nav paper open https://app.paper.design`; se a sessão estiver caída, login de novo como em [[Paper]] |

## Login manual (tela remota)

Para serviços que recusam login headless ou export de cookies (Google do [[Flow]]): `sh /opt/second-brain/vault/04-Bracos/scripts/navegador/tela-remota.sh <servico> [url]` no host. Sobe o container `tela-remota` da mesma imagem da ponte (mesmo Chrome, mesmo user agent, `--password-store=basic`) com Xvfb + x11vnc + noVNC só em `127.0.0.1:6080`, fecha antes a sessão do `nav` e abre o Chrome com `/dados/perfis/<servico>`. O usuário entra por túnel SSH (`ssh -L 6080:localhost:6080 lucas@76.13.167.76` → http://localhost:6080/vnc.html), sem porta aberta na internet e sem senha no VNC. Depois: `tela-remota.sh parar`.

## Tela do captcha

Para o captcha assistido das candidaturas ([[buscar-vagas]], [[0008-candidatura-automatica]]): `ssh vps sh /opt/second-brain/vault/04-Bracos/scripts/navegador/tela-captcha.sh subir|link|parar|estado`. Sobe o container `captcha-tela` (imagem `second-brain-tela`, rede `proxy`, Xvfb 900×1500 em pé + x11vnc + noVNC na 6080, sem porta no host) e devolve o link `https://tela.marujo.dev/<token>/vnc.html?...`. O Caddy só responde no caminho com o token (o resto dá 404); o token fica em `/dados/conectores/tela/token` (`chmod 600`). `nav-tela <servico> ...` (da ponte) roda o `nav` dentro desse container com o Chrome visível e maximizado (`NAV_ARGS_EXTRA=--start-maximized`); o `candidatar.mjs --assistido` usa o serviço `vagas-tela`. Testado em 2026-10-20 na Jeeves (Lever): formulário inteiro preenchido, envio clicado e o hCaptcha visível no celular. O container usa ociosidade de 2 h (`AGENT_BROWSER_IDLE_TIMEOUT_MS=7200000` no `docker run` e no `nav-tela`): com os 5 min herdados da ponte, o Chrome fechava antes de a pessoa abrir o link e o noVNC mostrava só a tela vazia (falha do primeiro teste do usuário, 2026-10-20 19h).

## Cuidados

- Perfil = sessão logada = credencial. Fica só na VPS, em `/dados/perfis/` com `chmod 700`; nunca copie para o vault, para o host fora de `/dados` nem para outro lugar, e nunca imprima cookies.
- `risco: externo`: o que se faz logado (gerar no Flow, editar o currículo na Gupy, mexer no Paper) segue os cuidados da nota de cada serviço.
- Não apague um perfil para "consertar": perde o login. Se ele estragar, renomeie e peça um login novo.

## Configuração

- Script: `04-Bracos/scripts/navegador/nav` (sh). Na ponte, cópia em `/dados/flow/bin/nav` ao lado do `fb`.
- Teste de persistência (2026-10-18): `cookies set` num cookie com validade em `example.com`, `close`, reabrir: cookie presente. O mesmo depois do fechamento pelo tempo ocioso (8 s no teste) e com uma `SingletonLock` órfã de outro host: cookie presente. `navigator.userAgent` sem `HeadlessChrome` e `navigator.webdriver` false.

## Histórico

- 2026-10-18: criado no item E3 do [[Roadmap]] ([[2026-10-18-roadmap-segunda-rodada]]). Flow migrado para `nav flow`; Gupy apontada por link; Paper documentado. A sessão do Google do Flow já tinha caído (tanto `/dados/flow/cookies.json` quanto o `estado.json` caem no login): falta um export novo do usuário, que agora fica gravado no perfil.

Camada: [[Bracos]]
