import { Checkin, BurnoutRisk } from '@/types'

function average(arr: number[]): number {
  if (!arr.length) return 0
  return arr.reduce((a, b) => a + b, 0) / arr.length
}

function trend(arr: number[]): number {
  if (arr.length < 2) return 0
  const first = average(arr.slice(0, Math.floor(arr.length / 2)))
  const last  = average(arr.slice(Math.floor(arr.length / 2)))
  return (first - last) / 10  // normalized decline
}

function variance(arr: number[]): number {
  if (arr.length < 2) return 0
  const mean = average(arr)
  const sq   = arr.map(n => Math.pow(n - mean, 2))
  const flatVariance = average(sq)
  // Low variance in mood = emotional flatness = detachment
  return 1 - Math.min(flatVariance / 9, 1)
}

export function calculateBurnoutRisk(checkins: Checkin[]): BurnoutRisk {
  if (checkins.length < 3) {
    return { score: 0, level: 'low', factors: [] }
  }

  const last14 = checkins.slice(-14)

  const exhaustionScore = trend(last14.map(c => c.energy))     // energy declining
  const detachmentScore = variance(last14.map(c => c.mood))    // mood flattening
  const inefficacyScore = trend(last14.map(c => c.focus))      // focus declining
  const stressScore = Math.max(0, (average(last14.map(c => c.stress)) - 5) / 5) // high stress

  const riskScore = Math.min(1,
    exhaustionScore * 0.35 +
    detachmentScore * 0.25 +
    inefficacyScore * 0.20 +
    stressScore     * 0.20
  )

  const factors: string[] = []
  if (exhaustionScore > 0.3) factors.push('energy_declining')
  if (detachmentScore > 0.3) factors.push('emotional_flatness')
  if (inefficacyScore > 0.3) factors.push('focus_declining')
  if (stressScore > 0.4)     factors.push('sustained_stress')

  return {
    score: riskScore,
    level: riskScore > 0.65 ? 'high' : riskScore > 0.35 ? 'moderate' : 'low',
    factors,
  }
}

export function getMoodTrend(checkins: Checkin[]) {
  return checkins.slice(-14).map(c => ({
    date: new Date(c.checked_in_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    mood:    c.mood,
    energy:  c.energy,
    focus:   c.focus,
    stress:  c.stress,
  }))
}

export function getPeakFocusWindow(checkins: Checkin[]): string {
  // Group by hour of day and find average focus
  const hourly: Record<number, number[]> = {}
  checkins.forEach(c => {
    const hour = new Date(c.checked_in_at).getHours()
    if (!hourly[hour]) hourly[hour] = []
    hourly[hour].push(c.focus)
  })

  let bestHour = -1
  let bestFocus = 0
  Object.entries(hourly).forEach(([hour, focuses]) => {
    const avg = average(focuses)
    if (avg > bestFocus) {
      bestFocus = avg
      bestHour = parseInt(hour)
    }
  })

  if (bestHour < 0) return 'Not enough data'
  const start = new Date(0, 0, 0, bestHour)
  const end   = new Date(0, 0, 0, bestHour + 3)
  return `${start.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true })}–${end.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true })}`
}
