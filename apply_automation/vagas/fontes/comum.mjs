// Helpers comuns às fontes de vagas (vagas.mjs, candidatar.mjs e fontes/*.mjs).
// Regra do usuário (2026-10-25): nunca candidatar à empresa onde ele trabalha (Greenlegis), em nenhuma fonte.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// Sempre bloqueadas, mesmo sem bloqueadas.json.
export const SEMPRE_BLOQUEADAS = ['greenlegis']

// "GreenLégis Tecnologia Ltda." → "greenlegistecnologialtda": minúsculas, sem acento, sem espaço, hífen ou pontuação.
export function normalizarEmpresa(nome) {
  return String(nome ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '')
}

// true quando o nome (ou slug) da empresa contém "greenlegis" ou um slug de bloqueadas.json, normalizados.
// Slug curto (menos de 4 letras) só bloqueia se for igual, para não pegar empresas por acaso.
export function empresaBloqueada(nome, bloqueadas = []) {
  const alvo = normalizarEmpresa(nome)
  if (!alvo) return false
  return [...SEMPRE_BLOQUEADAS, ...(Array.isArray(bloqueadas) ? bloqueadas : [])]
    .map(normalizarEmpresa)
    .filter(Boolean)
    .some((bloqueada) => (bloqueada.length >= 4 ? alvo.includes(bloqueada) : alvo === bloqueada))
}

// A lista de slugs bloqueados em <dir>/bloqueadas.json (sem arquivo ou inválido: lista vazia; greenlegis vale sempre).
export function lerBloqueadas(dir = process.env.VAGAS_DIR || '/dados/vagas') {
  const caminho = join(dir, 'bloqueadas.json')
  if (!existsSync(caminho)) return []
  try {
    const lista = JSON.parse(readFileSync(caminho, 'utf8'))
    return Array.isArray(lista) ? lista.map(String) : []
  } catch {
    return []
  }
}

// Nome de arquivo seguro para o id da vaga (o mesmo do camaleao.mjs: "ashby:acme:x1" → "ashby-acme-x1").
export function nomeSeguro(id) {
  return String(id)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120)
}

// Descrição gravada da vaga (vagas.mjs buscar guarda a de cada vaga nova): o camaleão usa quando não há API do ATS.
export function caminhoDescricao(id, dir = process.env.VAGAS_DIR || '/dados/vagas') {
  return join(dir, 'descricoes', `${nomeSeguro(id)}.txt`)
}

export function lerDescricao(id, dir) {
  const caminho = caminhoDescricao(id, dir)
  return existsSync(caminho) ? readFileSync(caminho, 'utf8') : null
}
