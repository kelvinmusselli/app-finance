import { describe, it, expect } from 'vitest'
import {
  clampStartDay,
  getCurrentPeriod,
  isInPeriod,
  formatPeriodLabel,
  toDayKey,
  eachDayKey
} from './period.js'

describe('clampStartDay', () => {
  it('limita entre 1 e 28', () => {
    expect(clampStartDay(0)).toBe(1)
    expect(clampStartDay(31)).toBe(28)
    expect(clampStartDay('foo')).toBe(1)
    expect(clampStartDay(15)).toBe(15)
  })
})

describe('getCurrentPeriod', () => {
  it('retorna janela [dia atual do mês, próximo mesmo dia)', () => {
    const now = new Date(2026, 4, 8) // 08/05/2026
    const period = getCurrentPeriod(5, now)
    expect(period.start.getDate()).toBe(5)
    expect(period.start.getMonth()).toBe(4) // maio (0-index)
    expect(period.end.getMonth()).toBe(5) // junho
    expect(period.end.getDate()).toBe(5)
  })

  it('volta para o mês anterior se hoje for antes do dia de início', () => {
    const now = new Date(2026, 4, 3) // 03/05
    const period = getCurrentPeriod(5, now)
    expect(period.start.getMonth()).toBe(3) // abril
    expect(period.start.getDate()).toBe(5)
    expect(period.end.getMonth()).toBe(4) // maio
  })

  it('lida com virada de ano', () => {
    const now = new Date(2026, 0, 3) // 03/01/2026
    const period = getCurrentPeriod(10, now)
    expect(period.start.getFullYear()).toBe(2025)
    expect(period.start.getMonth()).toBe(11) // dezembro
    expect(period.start.getDate()).toBe(10)
  })
})

describe('isInPeriod', () => {
  it('detecta datas dentro da janela', () => {
    const period = getCurrentPeriod(1, new Date(2026, 4, 15))
    expect(isInPeriod('2026-05-05T12:00:00.000Z', period)).toBe(true)
    expect(isInPeriod('2026-04-30T12:00:00.000Z', period)).toBe(false)
  })

  it('rejeita datas inválidas', () => {
    const period = getCurrentPeriod(1, new Date(2026, 4, 15))
    expect(isInPeriod('not-a-date', period)).toBe(false)
  })
})

describe('formatPeriodLabel / eachDayKey', () => {
  it('rótulo no formato dd/MM – dd/MM', () => {
    const period = getCurrentPeriod(1, new Date(2026, 4, 15))
    expect(formatPeriodLabel(period)).toMatch(/^\d{2}\/\d{2}\s+–\s+\d{2}\/\d{2}$/)
  })
  it('eachDayKey retorna chaves no formato YYYY-MM-DD', () => {
    const period = getCurrentPeriod(1, new Date(2026, 4, 15))
    const days = eachDayKey(period)
    expect(days[0]).toMatch(/^2026-05-01$/)
    expect(days.length).toBe(31)
  })
  it('toDayKey é estável', () => {
    expect(toDayKey(new Date(2026, 4, 8))).toBe('2026-05-08')
  })
})
