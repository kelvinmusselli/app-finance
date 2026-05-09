/**
 * Funções utilitárias de formatação.
 */

/**
 * Formata número como BRL.
 * @param {number} value
 * @returns {string}
 */
export function formatCurrency(value) {
  const v = Number.isFinite(value) ? value : 0
  return v.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2
  })
}

/**
 * Formata data ISO (YYYY-MM-DD) ou Date como dd/MM.
 */
export function formatShortDate(input) {
  const d = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

/**
 * Formata data por extenso (08/05/2026).
 */
export function formatDate(input) {
  const d = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('pt-BR')
}

/**
 * Aceita string com vírgula ou ponto e devolve número.
 * Suporta formato pt-BR ("1.234,56") e en-US ("1234.56").
 * Strings inválidas viram 0.
 */
export function parseAmount(input) {
  if (typeof input === 'number') return Number.isFinite(input) ? input : 0
  if (!input) return 0
  let s = String(input).replace(/\s/g, '')
  if (s.includes(',')) {
    // pt-BR: pontos são separadores de milhar e vírgula é decimal
    s = s.replace(/\./g, '').replace(',', '.')
  }
  // Sem vírgula: deixa o ponto como decimal natural
  const n = parseFloat(s)
  return Number.isFinite(n) ? n : 0
}
