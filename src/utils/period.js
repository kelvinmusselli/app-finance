/**
 * Cálculo do período corrente baseado no dia configurado como início do mês.
 * Ex.: startDay=5 e hoje=08/05 → período começa em 05/05 e termina em 04/06.
 *      startDay=5 e hoje=03/05 → período começa em 05/04 e termina em 04/05.
 */

/**
 * Garante um dia válido (1..28). Acima de 28 não é seguro porque alguns meses
 * (fev) podem não ter o dia. Truncamos em 28 para previsibilidade.
 */
export function clampStartDay(day) {
  const n = Number(day)
  if (!Number.isFinite(n)) return 1
  return Math.min(28, Math.max(1, Math.floor(n)))
}

/**
 * Retorna {start, end} do período atual contendo `now`.
 * Datas são instâncias Date no fuso local. `end` é exclusivo.
 */
export function getCurrentPeriod(startDay, now = new Date()) {
  const day = clampStartDay(startDay)
  const y = now.getFullYear()
  const m = now.getMonth()
  const d = now.getDate()

  let start
  if (d >= day) {
    start = new Date(y, m, day, 0, 0, 0, 0)
  } else {
    start = new Date(y, m - 1, day, 0, 0, 0, 0)
  }
  const end = new Date(start.getFullYear(), start.getMonth() + 1, start.getDate(), 0, 0, 0, 0)
  return { start, end }
}

/**
 * Verifica se uma data (ISO string ou Date) está dentro de [start, end).
 */
export function isInPeriod(date, period) {
  const d = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(d.getTime())) return false
  return d.getTime() >= period.start.getTime() && d.getTime() < period.end.getTime()
}

/**
 * Rótulo curto: "05/05 - 04/06"
 */
export function formatPeriodLabel(period) {
  const fmt = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  const inclusiveEnd = new Date(period.end.getTime() - 24 * 60 * 60 * 1000)
  return `${fmt(period.start)} – ${fmt(inclusiveEnd)}`
}

/**
 * Lista de dias dentro do período no formato YYYY-MM-DD.
 */
export function eachDayKey(period) {
  const out = []
  const cursor = new Date(period.start)
  while (cursor.getTime() < period.end.getTime()) {
    out.push(toDayKey(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }
  return out
}

export function toDayKey(d) {
  const date = d instanceof Date ? d : new Date(d)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
