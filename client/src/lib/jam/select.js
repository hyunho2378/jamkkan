// 콘솔 화면 숫자 계산. 화면은 이 함수 값만 읽는다.
import { CATS } from './engine.js'
import { DONGS, PEOPLE } from './seed.js'

export const DAY = 24 * 3600 * 1000
export const isRisky = (r) => r.result.level === 'danger' || r.result.level === 'doubt'
export const startOfToday = (now = Date.now()) => { const d = new Date(now); d.setHours(0, 0, 0, 0); return d.getTime() }
export const personOf = (id) => PEOPLE.find((p) => p.id === id)

export function todo(requests) {
  return requests.filter((r) => r.staff.status === 'todo').sort((a, b) => (b.clicked ? 1 : 0) - (a.clicked ? 1 : 0) || b.at - a.at)
}

export function overview(requests, now = Date.now()) {
  const t0 = startOfToday(now)
  const today = requests.filter((r) => r.at >= t0)
  const risky = today.filter(isRisky)
  const replied = risky.filter((r) => r.family.status === 'replied')
  return { today: today.length, risky: risky.length, replied: replied.length, todo: todo(requests).length, clicked: requests.filter((r) => r.clicked && r.staff.status === 'todo').length }
}

export function byDong(requests, now = Date.now(), days = 7) {
  const from = now - days * DAY
  return DONGS.map((d) => {
    const rs = requests.filter((r) => r.at >= from && personOf(r.personId)?.dong === d)
    return { key: d, name: d, value: rs.filter(isRisky).length, total: rs.length, todo: rs.filter((r) => r.staff.status === 'todo').length }
  })
}

export function byCategory(requests, now = Date.now(), days = 7) {
  const from = now - days * DAY
  const m = {}
  requests.filter((r) => r.at >= from && isRisky(r) && r.result.category).forEach((r) => { m[r.result.category] = (m[r.result.category] || 0) + 1 })
  return Object.entries(m).map(([k, n]) => ({ key: k, name: CATS[k]?.scam || k, n })).sort((a, b) => b.n - a.n)
}

export function hm(at) {
  const d = new Date(at)
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}
export function when(at, now = Date.now()) {
  const t0 = startOfToday(now)
  if (at >= t0) return `오늘 ${hm(at)}`
  if (at >= t0 - DAY) return `어제 ${hm(at)}`
  const d = new Date(at)
  return `${d.getMonth() + 1}. ${d.getDate()}. ${hm(at)}`
}
export const LEVEL_TONE = { danger: 'danger', doubt: 'danger', care: 'primary', ok: 'neutral' }
export const LEVEL_WORD = { danger: '위험', doubt: '의심', care: '조심', ok: '안전' }
export function staffWord(r) {
  if (r.clicked === 'entered') return '정보 입력함'
  if (r.clicked === 'opened') return '링크 열어 봄'
  if (r.staff.status === 'todo') return '확인 필요'
  if (r.staff.status === 'done') return r.staff.action
  if (r.family.status === 'replied') return `가족 답장`
  if (r.family.status === 'waiting') return '가족 답 기다림'
  return '기록만'
}
