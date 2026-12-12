# AutoApply (core)

Núcleo da candidatura automática, extraído do Second Brain em 2026-10-27. Só o motor: sem LP, sem plataforma, sem tracker e sem nenhum dado do usuário (respostas, currículo, sessões e tokens ficam em `dados/`, fora do git).

## O que tem

| Pasta                       | Faz                                                                                                                                                      |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vagas/vagas.mjs`           | Busca vagas remotas nos ATS (Ashby, Greenhouse, Lever, Workable, SmartRecruiters, Recruitee, Teamtailor), filtra, deduplica e grava o dia em `VAGAS_DIR` |
| `vagas/fontes/linkedin.mjs` | LinkedIn: busca pública e envio pela Candidatura simplificada (navegador logado)                                                                         |
| `vagas/fontes/gupy.mjs`     | Gupy: busca pela API pública e envio pelo navegador logado                                                                                               |
| `vagas/fontes/comum.mjs`    | Normalização de empresa, bloqueio e leitura de descrições                                                                                                |
| `vagas/candidatar.mjs`      | Lê o formulário da vaga, sugere respostas de `respostas.json`, valida e envia; trava contra envio duplicado; captcha assistido                           |
| `vagas/adiar.mjs`           | Lista de vagas adiadas (captcha, pergunta aberta) com as respostas prontas                                                                               |
| `curriculo/camaleao.mjs`    | Currículo camaleão: reescreve o `.tex` base para a vaga com um agente, valida que nada foi inventado (contra `fatos.txt`) e compila o PDF com o Tectonic |
| `navegador/`                | `nav`: agent-browser com perfil persistente do Chrome por serviço; `tela-*`: tela remota (noVNC) para login e captcha                                    |
| `AGENTS.md`                 | O procedimento completo que o agente segue (rotina de busca e de candidatura)                                                                            |
| `docs/`                     | Notas do currículo camaleão e do navegador                                                                                                               |

## Rodar

Requisitos: Node 22+, [agent-browser](https://github.com/vercel-labs/agent-browser) + Chromium, [Tectonic](https://tectonic-typesetting.github.io/) e um agente de código no PATH (`claude` por padrão).

```sh
npm install             # ferramentas de desenvolvimento
cp .env.example .env    # ajuste os caminhos
npm test                # 107 testes; os 14 do camaleão só rodam quando houver dados/curriculos
node vagas/vagas.mjs buscar --dias 3 --limite 20
node vagas/candidatar.mjs envios
```

Dados do usuário em `dados/` (ignorado pelo git): `curriculos/base/*.tex`, `curriculos/fatos.txt`, `vagas/respostas.json`, `vagas/bloqueadas.json` e os perfis do navegador em `perfis/`.

## Herdado do uso pessoal (a generalizar)

- `vagas/fontes/comum.mjs`: `SEMPRE_BLOQUEADAS` traz a empresa atual do autor; vira configuração.
- Cargos e termos de busca (`CARGOS_EN` no LinkedIn, `TERMOS` na Gupy, filtros em `vagas.mjs`) são do perfil do autor (Software, Backend, AI Engineer).
- `curriculo/camaleao.mjs`: `FERRAMENTAS_AGENTICAS`, nome padrão do PDF e o agente (`claude -p`) ainda são fixos; o camaleão deveria aceitar qualquer agente ou chave de API.
- Captcha assistido e aviso usam SSH para um host (`AUTOAPPLY_SSH_HOST`); no local, trocar por abrir o navegador visível.
- Testes usam dados de exemplo do autor (nomes e empresa) como fixture.
- `AGENTS.md` é a skill original do Second Brain e cita caminhos e rotinas de lá (Applika, WhatsApp, `/dados`); reescrever para o produto.
