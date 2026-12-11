// 잠깐 공용 상태. 메모리에만 두고(새로고침하면 처음 자료로 돌아감) 같은 브라우저의 다른 탭과 BroadcastChannel 로 맞춘다.
// 휴대폰 화면에서 보낸 확인 요청이 콘솔에 바로 뜨고, 가족 답장이 어르신 화면에 바로 뜬다.
import { create } from 'zustand'
import { analyze } from '../lib/jam/engine.js'
import { buildSeed, ME, PEOPLE } from '../lib/jam/seed.js'

const chan = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('jamkkan') : null
let seq = 1000
const newId = (p) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`

const useJamStore = create((set, get) => {
  const seed = buildSeed()
  const apply = (fn, broadcast = true, msg) => {
    set(fn)
    if (broadcast && chan && msg) chan.postMessage(msg)
  }
  const api = {
    people: PEOPLE,
    me: ME,
    requests: seed.requests,
    notices: seed.notices,
    // 어르신 휴대폰이 받은 주의 안내 중 아직 안 본 것
    unreadNotice: null,

    // 어르신이 문자를 확인하면 요청이 생긴다. 가족에게 보내면 family.status 가 waiting
    addRequest({ text, source = '붙여넣기', personId = ME, sendFamily = false }, broadcast = true) {
      const result = analyze(text)
      if (!result) return null
      const p = PEOPLE.find((x) => x.id === personId)
      const req = {
        id: newId('r'), personId, at: Date.now(), text: result.text, source, result,
        family: p?.family && sendFamily ? { status: 'waiting' } : { status: 'none' },
        staff: { status: (result.level === 'danger' || result.level === 'doubt') ? 'todo' : 'none' },
        clicked: null
      }
      apply((s) => ({ requests: [req, ...s.requests] }), broadcast, { t: 'add', req })
      return req
    },
    sendToFamily(id, broadcast = true) {
      apply((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, family: { status: 'waiting' } } : r)) }), broadcast, { t: 'sendFamily', id })
    },
    familyReply(id, reply, broadcast = true) {
      const at = Date.now()
      apply((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, family: { status: 'replied', reply, at }, staff: r.staff.status === 'todo' && reply !== '전화할게요' ? { status: 'none' } : r.staff } : r)) }), broadcast, { t: 'reply', id, reply })
    },
    staffAction(id, action, broadcast = true) {
      const at = Date.now()
      apply((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, staff: { status: 'done', action, at } } : r)) }), broadcast, { t: 'staff', id, action })
    },
    reportClicked(id, stage, broadcast = true) {
      apply((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, clicked: stage, staff: r.staff.status === 'done' ? r.staff : { status: 'todo' } } : r)) }), broadcast, { t: 'clicked', id, stage })
    },
    sendNotice({ title, body, to = 'all' }, broadcast = true) {
      const n = { id: newId('n'), at: Date.now(), title, body, to, count: to === 'all' ? PEOPLE.length : PEOPLE.filter((p) => p.dong === to).length }
      apply((s) => ({ notices: [n, ...s.notices], unreadNotice: n }), broadcast, { t: 'notice', n })
      return n
    },
    markReplySeen(id) {
      set((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, seenReply: true } : r)) }))
    },
    readNotice(broadcast = true) {
      apply(() => ({ unreadNotice: null }), broadcast, { t: 'readNotice' })
    },
    reset() {
      const s = buildSeed()
      set({ requests: s.requests, notices: s.notices, unreadNotice: null })
    }
  }
  return api
})

// 새로 연 탭은 이미 열린 탭에게 지금 상태를 물어 이어받는다(시연 중 가족 화면을 새로 열어도 같은 요청이 보임)
const bornAt = Date.now()
if (chan) {
  chan.onmessage = ({ data }) => {
    const s = useJamStore.getState()
    if (!data) return
    if (data.t === 'hello') { chan.postMessage({ t: 'state', requests: s.requests, notices: s.notices, unreadNotice: s.unreadNotice }); return }
    if (data.t === 'state') { if (Date.now() - bornAt < 3000) useJamStore.setState({ requests: data.requests, notices: data.notices, unreadNotice: data.unreadNotice }); return }
    if (data.t === 'add') {
      if (!s.requests.some((r) => r.id === data.req.id)) useJamStore.setState({ requests: [data.req, ...s.requests] })
    } else if (data.t === 'sendFamily') s.sendToFamily(data.id, false)
    else if (data.t === 'reply') s.familyReply(data.id, data.reply, false)
    else if (data.t === 'staff') s.staffAction(data.id, data.action, false)
    else if (data.t === 'clicked') s.reportClicked(data.id, data.stage, false)
    else if (data.t === 'notice') useJamStore.setState({ notices: [data.n, ...s.notices], unreadNotice: data.n })
    else if (data.t === 'readNotice') useJamStore.setState({ unreadNotice: null })
  }
}

if (chan) chan.postMessage({ t: 'hello' })

export const personOf = (id) => PEOPLE.find((p) => p.id === id)
export const isRisky = (r) => r.result.level === 'danger' || r.result.level === 'doubt'
export default useJamStore
