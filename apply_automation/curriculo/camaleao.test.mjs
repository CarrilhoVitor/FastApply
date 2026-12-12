import { test as teste } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { nomeSeguro as nomeSeguroComum } from '../vagas/fontes/comum.mjs'
import {
  descricaoDaVaga,
  validar,
  termos,
  extrairTex,
  nomeSeguro,
  idiomaDaVaga,
  paraCompilar,
  caminhos,
  montarPrompt,
  NOME_PDF,
  distancia,
  anosPedidos,
} from './camaleao.mjs'

const PASTA = process.env.CURRICULO_DIR || join(fileURLToPath(new URL('.', import.meta.url)), '..', 'dados', 'curriculos')
// Os testes rodam contra o currículo real do usuário (dados/curriculos/base + fatos.txt); sem ele, ficam pulados.
const TEM = existsSync(join(PASTA, 'base', 'resume-en.tex')) && existsSync(join(PASTA, 'base', 'resume-ptbr.tex')) && existsSync(join(PASTA, 'fatos.txt'))
const test = TEM ? teste : teste.skip
const ler = (...p) => (TEM ? readFileSync(join(PASTA, ...p), 'utf8') : '')
// Todo camaleão leva a linha de ferramentas agênticas na tabela de skills; o base ganha a linha para os testes.
const comAgenticas = (tex) =>
  tex.replace(
    '\\begin{longtable}{p{4cm}p{12cm}}',
    '\\begin{longtable}{p{4cm}p{12cm}}\n        AI Coding Agents: & \\textbf{Claude}, \\textbf{Claude Code}, \\textbf{Claude Cowork}, \\textbf{Claude Projects}, \\textbf{Codex}. \\\\',
  )
const base = comAgenticas(ler('base', 'resume-en.tex'))
const basePt = comAgenticas(ler('base', 'resume-ptbr.tex'))
const fatos = ler('fatos.txt')

test('o currículo base passa na própria validação (en e pt)', () => {
  assert.deepEqual(validar(base, { base, fatos }), [])
  assert.deepEqual(validar(basePt, { base: basePt, fatos }), [])
})

test('recusa tecnologia, cargo e anos inventados', () => {
  const falso = base
    .replace('Full Stack Software Engineer specialized', 'Full Stack Software Engineer with 7 years of experience specialized')
    .replace('\\textbf{Docker}.', '\\textbf{Docker} and \\textbf{Kubernetes}.')
    .replace('\\textbf{Grupo Tombini} | \\textbf{Software Engineer}', '\\textbf{Grupo Tombini} | \\textbf{Senior Software Engineer}')
  const erros = validar(falso, { base, fatos }).join('\n')
  assert.match(erros, /Kubernetes/)
  assert.match(erros, /grupo tombini/)
  assert.match(erros, /7 years/)
})

test('aceita destaque de fatos verdadeiros e seção de certificações', () => {
  const adaptado = base
    .replace('\\header{Education}', '\\header{Certifications}\n    AWS Certified AI Practitioner\n\n    \\header{Education}')
    .replace('Frontend: & React.js', 'AI: & \\textbf{MCP}, FastAPI, Claude Code \\\\\n        Frontend: & React.js')
  assert.deepEqual(validar(adaptado, { base, fatos }), [])
})

test('recusa número inventado e formação alterada', () => {
  const falso = base.replace('\\textbf{2,500 active users}', '\\textbf{25,000 active users}').replace('Jan 2022 - Dec 2025', 'Jan 2021 - Dec 2025')
  const erros = validar(falso, { base, fatos }).join('\n')
  assert.match(erros, /25,000/)
  assert.match(erros, /universidade padre anchieta|bachelor/i)
})

test('recusa mais páginas que o base e preâmbulo mexido', () => {
  assert.match(validar(base, { base, fatos, paginas: 3, paginasBase: 2 }).join(), /3 páginas/)
  assert.match(validar(base.replace('\\input{preamble}', '\\input{preamble}\n\\usepackage{xcolor}'), { base, fatos }).join(), /preâmbulo/)
})

test('termos lê negrito e a tabela de skills', () => {
  const t = termos(base)
  assert.ok(t.includes('LangChain'))
  assert.ok(t.includes('Golang'))
  assert.ok(t.includes('PostgreSQL'))
})

test('extrairTex tira cercas e texto em volta', () => {
  assert.equal(
    extrairTex('Aqui está:\n```latex\n\\input{preamble}\n\\begin{document}\nx\n\\end{document}\n```'),
    '\\input{preamble}\n\\begin{document}\nx\n\\end{document}\n',
  )
  assert.equal(extrairTex('sem latex'), null)
})

test('nomes, caminhos, idioma e travessão', () => {
  assert.equal(nomeSeguro('ashby:Acme:ABC-1'), 'ashby-acme-abc-1')
  assert.ok(caminhos('lever:x:1').pdf.endsWith(`lever-x-1/${NOME_PDF}`))
  assert.ok(caminhos('lever:x:1').tex.endsWith('camaleoes/lever-x-1.tex'))
  assert.equal(idiomaDaVaga('Você vai trabalhar com Python e ter experiência em requisitos de desenvolvimento para nossa vaga'), 'pt')
  assert.equal(idiomaDaVaga('You will have experience with Python and the requirements of our development team'), 'en')
  assert.equal(paraCompilar('Feb 2026 – Present'), 'Feb 2026 -- Present')
})

test('o prompt leva fatos, base, vaga e os erros da tentativa anterior', () => {
  const p = montarPrompt({
    base: 'BASE',
    fatos: 'FATOS',
    vaga: { empresa: 'Acme', titulo: 'AI Engineer' },
    descricao: 'DESC',
    idioma: 'en',
    erros: ['termo X'],
    anterior: 'ANT',
  })
  for (const parte of ['BASE', 'FATOS', 'Acme', 'AI Engineer', 'DESC', 'termo X', 'ANT', 'NUNCA']) assert.ok(p.includes(parte), parte)
})

test('contraexemplos do Crivo: empresa extra, termos por pedaço, texto comum, título e anos por extenso', () => {
  const extra = base.replace(
    '\\textbf{Rede Boa Supermercados}',
    '\\textbf{Acme Corp} | \\textbf{Software Engineer} \\hfill Jan 2019 - Dec 2019\n\\begin{itemize}\n\\item x\n\\end{itemize}\n    \\textbf{Rede Boa Supermercados}',
  )
  assert.match(validar(extra, { base, fatos }).join(), /acme corp/)
  for (const termo of ['Java', 'Scala', 'ML', 'Go']) {
    const falso = base.replace('\\textbf{Docker}.', `\\textbf{Docker} and \\textbf{${termo}}.`)
    assert.ok(validar(falso, { base, fatos }).length, termo)
  }
  assert.match(validar(base.replace('Passionate about', 'Deep Kubernetes and Kafka expertise. Passionate about'), { base, fatos }).join(), /kubernetes, kafka/)
  assert.match(validar(base.replace('\\ {Full-Stack Developer}', '\\ {Senior Staff MLOps Engineer}'), { base, fatos }).join(), /subtítulo/)
  assert.match(validar(base.replace('Passionate about', 'Ten years of experience. Passionate about'), { base, fatos }).join(), /ten years/)
  assert.deepEqual(validar(base.replace('\\ {Full-Stack Developer}', '\\ {AI Engineer | Backend}'), { base, fatos }), [])
})

test('não declara tempo de experiência em anos, nem o real', () => {
  for (const frase of ['with 3 years of experience', 'with 2+ years building AI', 'with three years of experience', 'over a decade of experience']) {
    const erros = validar(base.replace('Full Stack Software Engineer specialized', `Full Stack Software Engineer ${frase} specialized`), { base, fatos }).join(
      '\n',
    )
    assert.match(erros, /anos|decade/, frase)
  }
})

test('distância: anos pedidos e tecnologia principal que ele não tem', () => {
  const corpus = `${base}\n${fatos}`
  assert.equal(anosPedidos('You have 6+ years of professional experience with Java.'), 6)
  assert.equal(anosPedidos('Requisitos: 10 anos de experiência com machine learning'), 10)
  assert.equal(anosPedidos('Founded 12 years ago, we are a remote team.'), 0)
  assert.equal(distancia({ titulo: 'Senior Java Engineer', descricao: '6+ years of experience with Java and Spring Boot' }, corpus).nivel, 'longe')
  assert.equal(distancia({ titulo: 'ML Engineer', descricao: '10+ years of experience in machine learning, Python' }, corpus).nivel, 'longe')
  assert.equal(distancia({ titulo: 'AI Engineer', descricao: '5+ years of experience building with Python, LangChain and RAG' }, corpus).nivel, 'esticada')
  assert.equal(
    distancia({ titulo: 'Backend Engineer (Python)', descricao: '2+ years of experience with Python, Django, PostgreSQL and AWS' }, corpus).nivel,
    'perto',
  )
  assert.equal(distancia({ titulo: 'Software Engineer', descricao: 'JavaScript and TypeScript, 3 years of experience' }, corpus).nivel, 'perto')
})

test('exige a linha de ferramentas agênticas na tabela de skills', () => {
  const semLinha = ler('base', 'resume-en.tex')
  assert.match(validar(semLinha, { base: semLinha, fatos }).join(), /ferramentas agênticas.*faltou: Claude, Claude Code, Claude Cowork, Claude Projects, Codex/)
  assert.match(validar(base.replace('\\textbf{Codex}', 'Kodex'), { base, fatos }).join(), /faltou: Codex/)
})

test('vaga de qualquer fonte: API do ATS, senão a descrição gravada pelo buscar, senão os requisitos', async () => {
  const semApi = async () => null
  assert.equal(await descricaoDaVaga('ashby:acme:1', {}, { daApi: async () => 'da API', gravada: () => 'gravada' }), 'da API')
  assert.equal(await descricaoDaVaga('linkedin:acme:1', { requisitos: 'trecho' }, { daApi: semApi, gravada: () => 'gravada' }), 'gravada')
  assert.equal(await descricaoDaVaga('gupy:acme:1', { requisitos: 'trecho' }, { daApi: semApi, gravada: () => null }), 'trecho')
  assert.equal(await descricaoDaVaga('teamtailor:x:1', {}, { daApi: semApi, gravada: () => null }), null)
  // O nome do arquivo da descrição gravada é o mesmo do camaleão.
  assert.equal(nomeSeguroComum('linkedin:Acme Co:123'), nomeSeguro('linkedin:Acme Co:123'))
})
