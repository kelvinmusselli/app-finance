import { describe, it, expect, beforeEach } from 'vitest'
import { loadState, saveState, clearState, STORAGE_KEY_NAME } from './storage.js'

beforeEach(() => localStorage.clear())

describe('storage', () => {
  it('saveState/loadState ida e volta', () => {
    const data = { startDay: 5, transactions: [{ id: '1' }] }
    expect(saveState(data)).toBe(true)
    expect(loadState()).toEqual(data)
    expect(localStorage.getItem(STORAGE_KEY_NAME)).toBeTruthy()
  })

  it('loadState retorna null quando vazio', () => {
    expect(loadState()).toBeNull()
  })

  it('loadState tolera JSON inválido', () => {
    localStorage.setItem(STORAGE_KEY_NAME, '{not-json')
    expect(loadState()).toBeNull()
  })

  it('clearState remove a chave', () => {
    saveState({ x: 1 })
    clearState()
    expect(loadState()).toBeNull()
  })
})
