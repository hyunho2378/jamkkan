// 가족 휴대폰 화면 2개: 확인 요청 목록, 요청 상세와 한 번 눌러 답장.
import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Phone, Check, Ban, PhoneCall } from 'lucide-react'
import { AppBar, Button, List, ListRow, EmptyState, useMobileToast } from '../ui.jsx'
import useJamStore, { personOf } from '../../store/useJamStore.js'
import { LevelTag, MarkedText, Verdict, ago } from '../elder/ElderScreens.jsx'

const parentWord = (fam) => (fam?.rel === '손녀' ? '할머니' : '어머니')

export function FamilyHome() {
  const navigate = useNavigate()
  const meId = useJamStore((s) => s.me)
  const me = personOf(meId)
  const all = useJamStore((s) => s.requests)
  const list = useMemo(() => all.filter((r) => r.personId === meId && r.family.status !== 'none'), [all, meId])
  const waiting = list.filter((r) => r.family.status === 'waiting')
  const done = list.filter((r) => r.family.status === 'replied')
  const row = (r) => (
    <ListRow key={r.id} title={r.result.summary || r.result.label}
      subtitle={r.family.status === 'replied' ? `보낸 답장: ${r.family.reply}` : ago(r.at)}
      trailing={<LevelTag level={r.result.level} />} chevron onClick={() => navigate(`/m/g/r/${r.id}`)} />
  )
  return (
    <>
      <AppBar title={`${parentWord(me.family)} 확인 요청`} large />
      <main id="main" className="mob-content no-nav">
        {list.length === 0 && <EmptyState title="받은 요청이 없어요" />}
        {waiting.length > 0 && (<>
          <h2 className="mob-section-title mob-t-title">답장 기다리는 요청 {waiting.length}건</h2>
          <List label="답장 기다리는 요청">{waiting.map(row)}</List>
        </>)}
        {done.length > 0 && (<>
          <h2 className="mob-section-title mob-t-title">답장한 요청</h2>
          <List label="답장한 요청">{done.map(row)}</List>
        </>)}
        <List label="전화">
          <ListRow lead={<Phone size={22} />} title={`${parentWord(me.family)}께 전화`} subtitle={`${me.name}님 ${me.phone}`} href={`tel:${me.phone.replace(/-/g, '')}`} />
        </List>
      </main>
    </>
  )
}

const REPLIES = [
  { key: '누르지 마세요', icon: Ban, variant: 'danger' },
  { key: '전화할게요', icon: PhoneCall, variant: 'tonal' },
  { key: '괜찮아요', icon: Check, variant: 'gray' }
]

export function FamilyRequest() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useMobileToast()
  const req = useJamStore((s) => s.requests.find((r) => r.id === id))
  const reply = useJamStore((s) => s.familyReply)
  if (!req) return (<><AppBar title="확인 요청" onBack={() => navigate('/m/g')} /><main className="mob-content"><EmptyState title="요청을 찾지 못했어요" /></main></>)
  const p = personOf(req.personId)
  const r = req.result
  const send = (k) => {
    reply(req.id, k)
    toast(`${parentWord(p.family)}께 "${k}" 답장을 보냈어요`)
    if (k === '전화할게요') window.location.href = `tel:${p.phone.replace(/-/g, '')}`
  }
  return (
    <>
      <AppBar title="확인 요청" onBack={() => navigate('/m/g')} />
      <main id="main" className="mob-content no-nav">
        <p className="mob-t-callout mob-pad">{p.name}님, {ago(req.at)}, {req.source}</p>
        <Verdict result={r} />
        <h2 className="mob-section-title mob-t-title">받은 문자</h2>
        <MarkedText text={req.text} ranges={r.ranges} />
        {r.reasons.length > 0 && (<>
          <h2 className="mob-section-title mob-t-title">이렇게 보여요</h2>
          <ol className="jam-steps">{r.reasons.map((x) => <li key={x}>{x}</li>)}</ol>
        </>)}
        <h2 className="mob-section-title mob-t-title">{req.family.status === 'replied' ? `보낸 답장: ${req.family.reply}` : '답장 보내기'}</h2>
        <div className="mob-stack">
          {REPLIES.map(({ key, icon: Icon, variant }) => (
            <Button key={key} block variant={req.family.reply === key ? 'filled' : variant} className="jam-reply" onClick={() => send(key)} aria-pressed={req.family.reply === key}>
              <Icon size={22} aria-hidden="true" /> {key}
            </Button>
          ))}
        </div>
      </main>
    </>
  )
}
