import { describe, it, expect } from 'vitest'
import { formatCurrency, parseAmount, formatShortDate, formatDate } from './format.js'

describe('formatCurrency', () => {
  it('formata como BRL com duas casas', () => {
    expect(formatCurrency(1234.5)).toMatch(/R\$\s?1\.234,50/)
  })
  it('protege contra valores inválidos', () => {
    expect(formatCurrency(undefined)).toMatch(/R\$\s?0,00/)
    expect(formatCurrency(NaN)).toMatch(/R\$\s?0,00/)
  })
  it('aceita negativos', () => {
    expect(formatCurrency(-99.9)).toMatch(/-/)
  })
})

describe('parseAmount', () => {
  it('aceita vírgula como separador decimal', () => {
    expect(parseAmount('1.234,56')).toBe(1234.56)
    expect(parseAmount('25,9')).toBe(25.9)
  })
  it('aceita ponto como separador decimal', () => {
    expect(parseAmount('25.9')).toBe(25.9)
  })
  it('retorna 0 para entradas inválidas', () => {
    expect(parseAmount('abc')).toBe(0)
    expect(parseAmount('')).toBe(0)
    expect(parseAmount(null)).toBe(0)
  })
  it('passa pelos números diretamente', () => {
    expect(parseAmount(42)).toBe(42)
  })
})

describe('formatShortDate / formatDate', () => {
  it('formata DD/MM', () => {
    expect(formatShortDate('2026-05-08T12:00:00.000Z')).toMatch(/^\d{2}\/\d{2}$/)
  })
  it('formata por extenso', () => {
    expect(formatDate('2026-05-08T12:00:00.000Z')).toMatch(/^\d{2}\/\d{2}\/\d{4}$/)
  })
  it('retorna string vazia para data inválida', () => {
    expect(formatShortDate('not-a-date')).toBe('')
    expect(formatDate('not-a-date')).toBe('')
  })
})
