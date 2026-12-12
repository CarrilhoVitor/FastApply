---

tipo: ferramenta
via: script
prefixo: camaleao
estado: ativo
risco: interno
---

# Currículo camaleão

Gera, para cada vaga, um currículo em LaTeX no formato exato do repositório `lucasmarujo/resume`, adaptado aos requisitos da vaga e só com fatos verdadeiros, e compila o PDF usado na candidatura. Pedido do usuário em 2026-10-23 ([[2026-10-23-curriculo-camaleao]]); usado pela [[buscar-vagas]].

## Peças

- Script: `04-Bracos/scripts/curriculo/camaleao.mjs` (testes em `camaleao.test.mjs`; uso no cabeçalho). Comandos: `sincronizar`, `gerar <id>`, `fila --paralelo N`, `pdf <id>`, `validar <arquivo.tex>`, `distancia <id>`, `testar <descricao.txt> --titulo X`.
- Base: `04-Bracos/curriculos/base/` (`preamble.tex`, `resume-en.tex`, `resume-ptbr.tex`), cópia do repositório, atualizada pelo `sincronizar` (clone público).
- Fatos: `04-Bracos/curriculos/fatos.txt`, o que é verdade além do currículo (Second Brain, certificações, FastAPI, MCP...). É o limite do que o currículo pode dizer.
- Camaleões: `04-Bracos/curriculos/camaleoes/<ats>-<empresa>-<id>.tex`, um por vaga, com a vaga no cabeçalho. PDF em `/dados/curriculo/pdf/<mesmo nome>/Lucas_Marujo_Resume.pdf` (fora do vault).
- LaTeX: Tectonic 0.15 em `/dados/bin/tectonic`, cache em `/dados/cache/tectonic`.
- Adaptação: `claude -p --model sonnet --tools ""`, rodado em `/tmp` (sem o contexto do vault), até 2 tentativas.

## Travas

- Empresas, cargos, datas e formação idênticos ao base (as linhas com `\hfill` de Experience e Education).
- Todo termo em negrito ou na tabela de skills e todo número precisam existir no base ou nos fatos; nenhum tempo de experiência em anos ("N years"), nem o real.
- Distância (`perto`/`esticada`/`longe`) só informa: nenhuma vaga é pulada por stack ou anos.
- A tabela de skills sempre tem a linha de ferramentas agênticas (Claude, Claude Code, Claude Cowork, Claude Projects, Codex) em negrito.
- Mesmas seções do base (mais "Certifications"), mesmo preâmbulo, compila e não passa das páginas do base.

## Cuidados

- O PDF tem e-mail e telefone do usuário: fica em `/dados`, nunca em lugar público.
- Fato novo entra em `fatos.txt` só se for verdade; nunca por causa de uma vaga.

Camada: [[Bracos]]
