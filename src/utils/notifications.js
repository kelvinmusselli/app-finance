/**
 * Helpers para Notification API local + Service Worker.
 */
export async function ensureNotificationPermission() {
  if (typeof Notification === 'undefined') return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  if (Notification.permission === 'denied') return 'denied'
  try {
    const result = await Notification.requestPermission()
    return result
  } catch (_) {
    return 'denied'
  }
}

export function showLocalNotification(title, body) {
  if (typeof Notification === 'undefined') return false
  if (Notification.permission !== 'granted') return false
  try {
    new Notification(title, { body, icon: '/icon.svg', badge: '/icon.svg' })
    return true
  } catch (_) {
    return false
  }
}

/**
 * Tenta agendar via SW. Retorna true se delegou para o SW.
 * Caso contrário fará o fallback com setTimeout no `scheduleInPage`.
 */
export async function scheduleNotificationViaSW(title, body, when) {
  if (!('serviceWorker' in navigator)) return false
  try {
    const reg = await navigator.serviceWorker.ready
    if (!reg.active) return false
    reg.active.postMessage({
      type: 'SCHEDULE_NOTIFICATION',
      payload: { title, body, when }
    })
    return true
  } catch (_) {
    return false
  }
}
