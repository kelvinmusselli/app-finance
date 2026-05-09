/**
 * Wrapper seguro para localStorage com tratamento de erros e versionamento.
 */
const STORAGE_KEY = 'meudin:state:v1'

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch (e) {
    console.warn('Erro lendo estado', e)
    return null
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch (e) {
    console.warn('Erro salvando estado', e)
    return false
  }
}

export function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    return true
  } catch (e) {
    return false
  }
}

export const STORAGE_KEY_NAME = STORAGE_KEY
