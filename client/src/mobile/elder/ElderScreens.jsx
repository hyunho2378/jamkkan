// 어르신 휴대폰 화면 4개: 확인(붙여넣기, 화면 사진), 결과, 지난 확인, 이미 눌렀어요.
// 글자는 큰 글자 단계(셸에서 text-large 고정). 한 화면에 주 버튼 하나.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import clsx from 'clsx'
import { Bell, Camera, ClipboardPaste, Megaphone, MessageCircleReply, Phone, Send, Volume2, Square, ShieldAlert } from 'lucide-react'
import { AppBar, Button, List, ListRow, Sheet, BottomAction, EmptyState, useMobileToast, Progress } from '../ui.jsx'
import useJamStore, { personOf } from '../../store/useJamStore.js'
import { SAMPLES, DONE, defang } from '../../lib/jam/engine.js'
import { readImage } from '../../lib/jam/ocr.js'
import { STAFF } from '../../lib/jam/seed.js'

export const LEVEL_BG = { danger: 'bg-level-danger', doubt: 'bg-level-doubt', care: 'bg-level-care', ok: 'bg-level-ok' }
export const LEVEL_SHORT = { danger: '위험', doubt: '의심', care: '조심', ok: '안전' }

export function LevelTag({ level }) {
  return <span className={clsx('jt-level', level)}>{LEVEL_SHORT[level]}</span>
}

export function ago(at, now = Date.now()) {
  const m = Math.max(0, Math.round((now - at) / 60000))
  if (m < 1) return '방금'
  if (m < 60) return `${m}분 전`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}시간 전`
  return `${Math.round(h / 24)}일 전`
}

// 원문에 위험 부분 표시
export function MarkedText({ text, ranges = [] }) {
  const parts = useMemo(() => {
    const rs = [...ranges].sort((a, b) => a.s - b.s).filter((r, i, arr) => i === 0 || r.s >= arr[i - 1].e)
    const out = []
    let k = 0
    rs.forEach((r, i) => {
      if (r.s > k) out.push(<span key={`t${i}`}>{text.slice(k, r.s)}</span>)
      out.push(<mark key={`m${i}`} className={r.type === 'url' ? 'url' : ''}>{r.type === 'url' ? defang(text.slice(r.s, r.e)) : text.slice(r.s, r.e)}</mark>)
      k = r.e
    })
    if (k < text.length) out.push(<span key="end">{text.slice(k)}</span>)
    return out
  }, [text, ranges])
  return <p className="jt-msg">{parts}</p>
}

// 잠깐이(마스코트): 판정마다 표정이 다르다. 2025 대한민국디자인전람회 앱 수상작(솔티즈, 플러그)처럼 상태를 캐릭터 표정으로 보인다
export function Mascot({ level, size = 120, className = '' }) {
  return <img src={`${import.meta.env.BASE_URL}jam/mascot-${level}.webp`} width={size} height={size} alt="" aria-hidden="true" className={clsx('jt-mascot', className)} />
}

const ORDER = ['ok', 'care', 'doubt', 'danger']
export function Gauge({ level }) {
  const idx = ORDER.indexOf(level)
  return (
    <div className="jt-gauge" role="img" aria-label={`위험 단계 4단계 중 ${idx + 1}단계, ${LEVEL_SHORT[level]}`}>
      <div className="g-bar">{ORDER.map((l, i) => <span key={l} className={clsx(i <= idx && 'on', level)} />)}</div>
      <div className="g-lab">{ORDER.map((l, i) => <span key={l} className={clsx(i === idx && 'cur')}>{LEVEL_SHORT[l]}</span>)}</div>
    </div>
  )
}

export function clock(at) {
  const d = new Date(at)
  const h = d.getHours()
  return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`
}

// 판정 카드: 왼쪽 판정 글, 오른쪽 잠깐이, 아래 4단계 눈금
export function Verdict({ result }) {
  return (
    <section className={clsx('jt-card jt-hero jam-verdict', result.level)} aria-live="polite">
      <div className="h-top">
        <div className="h-text">
          <p className={clsx('h-label', result.level)}>{result.label}</p>
          <p className="h-inst">{result.inst}</p>
          {result.summary && <p className="h-sum">{result.summary}</p>}
        </div>
        <Mascot level={result.level} size={112} className="h-mascot" />
      </div>
      <Gauge level={result.level} />
    </section>
  )
}

export function Steps({ actions }) {
  if (!actions?.length) return null
  return (
    <section className="jt-card jam-steps">
      <h2>지금 할 일</h2>
      <ol className="jt-steps">{actions.map((x) => <li key={x}>{x}</li>)}</ol>
    </section>
  )
}

export function Evidence({ text, result, at, source }) {
  return (
    <section className="jt-card jam-msg">
      <div className="jt-head"><h2>받은 문자</h2>{at && <span className="jt-meta-r">{clock(at)}{source ? `, ${source}` : ''}</span>}</div>
      <MarkedText text={text} ranges={result.ranges} />
      {result.reasons.length > 0 && (<>
        <h3 className="jt-sub">수상한 점 {result.reasons.length}가지</h3>
        <ul className="jt-lines ev-reasons">{result.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
      </>)}
    </section>
  )
}

// 확인 화면(홈)
export function ElderHome() {
  const navigate = useNavigate()
  const toast = useMobileToast()
  const addRequest = useJamStore((s) => s.addRequest)
  const notice = useJamStore((s) => s.unreadNotice)
  const readNotice = useJamStore((s) => s.readNotice)
  const meId = useJamStore((s) => s.me)
  const allReq = useJamStore((s) => s.requests)
  const mine = useMemo(() => allReq.filter((r) => r.personId === meId), [allReq, meId])
  const meP = personOf(meId)
  const weekAgo = Date.now() - 7 * 864e5
  const week = mine.filter((r) => r.at >= weekAgo)
  const stats = [
    { k: '이번 주 확인', v: week.length },
    { k: '위험 문자', v: week.filter((r) => r.result.level === 'danger').length },
    { k: '가족 답장', v: week.filter((r) => r.family.status === 'replied').length }
  ]
  const [text, setText] = useState('')
  const [source, setSource] = useState('붙여넣기')
  const [ocr, setOcr] = useState(null) // null | 진행률(0~1)
  const [noticeOpen, setNoticeOpen] = useState(false)
  const fileRef = useRef(null)

  const paste = async () => {
    try {
      const t = await navigator.clipboard.readText()
      if (t) { setText(t); setSource('붙여넣기') } else toast('복사한 글자가 없어요.')
    } catch { toast('입력 칸을 길게 눌러 붙여 넣어 주세요.') }
  }
  const onFile = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setOcr(0)
    try {
      const t = await readImage(f, (p) => setOcr(p))
      if (t.trim()) { setText(t); setSource('화면 사진') } else toast('글자를 찾지 못했어요. 문자 부분만 크게 찍어 주세요.')
    } catch { toast('사진을 읽지 못했어요.') }
    setOcr(null)
  }
  const check = () => {
    const req = addRequest({ text, source })
    if (req) navigate(`/m/e/check/${req.id}`)
  }
  const pick = (s) => { setText(s.text); setSource('붙여넣기') }

  return (
    <>
      <header className="jt-brand">
        <h1 className="jt-logo"><Mascot level="ok" size={32} className="jt-logo-m" />잠깐</h1>
        <button type="button" className="jt-bell" aria-label={notice ? '새 주의 문자 1건' : '알림'} onClick={() => notice && setNoticeOpen(true)}>
          <Bell size={24} aria-hidden="true" />{notice && <span className="jt-bell-n">1</span>}
        </button>
      </header>
      <main id="main" className="mob-content jam-big">
        <section className="jt-card jt-greet">
          <div className="g-top">
            <p className="g-hi">{meP?.name ? `${meP.name}님,` : ''}<br />누르기 전에<br />먼저 보여 주세요</p>
            <Mascot level="danger" size={104} />
          </div>
          <dl className="jt-stats">
            {stats.map((x) => <div key={x.k}><dt>{x.k}</dt><dd>{x.v}<small>건</small></dd></div>)}
          </dl>
        </section>
        {notice && (
          <List label="새 주의 문자">
            <ListRow lead={<span className="jt-ico"><Megaphone size={20} /></span>} title={notice.title} subtitle={`${STAFF.role} ${STAFF.name}`} chevron onClick={() => setNoticeOpen(true)} />
          </List>
        )}
        <section className="jt-card">
          <label htmlFor="msg" className="jt-field-label">받은 문자</label>
          <textarea id="msg" className="jt-input" value={text} onChange={(e) => { setText(e.target.value); setSource('붙여넣기') }} rows={4} />
          <div className="jt-two">
            <button type="button" className="jt-chipbtn" onClick={paste}><ClipboardPaste size={20} aria-hidden="true" />붙여넣기</button>
            <button type="button" className="jt-chipbtn" onClick={() => fileRef.current?.click()} disabled={ocr !== null}><Camera size={20} aria-hidden="true" />사진으로</button>
            <input ref={fileRef} type="file" accept="image/*" className="mob-sr-only" tabIndex={-1} aria-hidden="true" onChange={onFile} />
          </div>
        </section>
        {ocr !== null && (
          <div className="mob-stack" role="status">
            <Progress value={Math.round(ocr * 100)} label="사진 속 글자 읽는 중" />
            <p className="jt-progress">AI가 사진 속 글자를 읽는 중이에요.</p>
          </div>
        )}
        <Button block onClick={check} disabled={!text.trim() || ocr !== null}>문자 확인</Button>
        <section className="jt-card list">
          <h2>연습용 문자</h2>
          <List label="연습용 문자">
            {SAMPLES.slice(0, 6).concat(SAMPLES.slice(10)).map((s) => (
              <ListRow key={s.id} title={s.title} subtitle={s.text.replace(/^\[Web발신\]\s*/, '').slice(0, 20) + '…'} chevron onClick={() => pick(s)} />
            ))}
          </List>
        </section>
      </main>
      <Sheet open={noticeOpen} onClose={() => setNoticeOpen(false)} title={notice?.title || '주의 문자'}>
        <p className="jt-msg">{notice?.body}</p>
        <Button block onClick={() => { readNotice(); setNoticeOpen(false) }}>알겠어요</Button>
      </Sheet>
    </>
  )
}

function useSpeech() {
  const [on, setOn] = useState(false)
  useEffect(() => () => { try { window.speechSynthesis?.cancel() } catch { /* 없음 */ } }, [])
  const speak = (text) => {
    const ss = window.speechSynthesis
    if (!ss) return false
    if (on) { ss.cancel(); setOn(false); return true }
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ko-KR'; u.rate = 0.9
    u.onend = () => setOn(false)
    ss.cancel(); ss.speak(u); setOn(true)
    return true
  }
  return { on, speak }
}

// 결과 화면
export function ElderResult() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useMobileToast()
  const req = useJamStore((s) => s.requests.find((r) => r.id === id))
  const sendToFamily = useJamStore((s) => s.sendToFamily)
  const markSeen = useJamStore((s) => s.markReplySeen)
  const me = personOf(req?.personId || 'p01')
  const { on, speak } = useSpeech()
  useEffect(() => { if (req?.family.status === 'replied' && !req.seenReply) markSeen(req.id) }, [req, markSeen])
  if (!req) {
    return (
      <>
        <AppBar title="확인 결과" onBack={() => navigate('/m/e')} />
        <main id="main" className="mob-content"><EmptyState title="확인 기록이 없어요" action={<Button onClick={() => navigate('/m/e')}>문자 확인 화면으로</Button>} /></main>
      </>
    )
  }
  const r = req.result
  const risky = r.level === 'danger' || r.level === 'doubt'
  const speech = `${r.label}. ${r.inst} ${r.summary || ''} ${r.reasons.join(' ')}`
  const fam = me?.family
  const familyRow = fam && req.family.status !== 'none' && (
    <List label="가족 답장">
      <ListRow lead={<span className="jt-ico"><MessageCircleReply size={20} /></span>}
        title={req.family.status === 'replied' ? `${fam.rel}: ${req.family.reply}` : `${fam.rel}에게 보냈어요`}
        subtitle={req.family.status === 'replied' ? `${fam.name}님, ${ago(req.family.at)}` : '답장을 기다리는 중'} />
    </List>
  )
  return (
    <>
      <AppBar title="확인 결과" onBack={() => navigate('/m/e')} trailing={
        <Button variant="plain" size="sm" onClick={() => { if (!speak(speech)) toast('이 휴대폰은 소리로 읽기를 지원하지 않아요.') }} aria-pressed={on}>
          {on ? <Square size={20} aria-hidden="true" /> : <Volume2 size={22} aria-hidden="true" />} {on ? '멈춤' : '듣기'}
        </Button>
      } />
      <main id="main" className="mob-content no-nav jam-big">
        <Verdict result={r} />
        {familyRow}
        <Steps actions={r.actions} />
        <Evidence text={req.text} result={r} at={req.at} source={req.source} />
        <List label="전화와 신고">
          {risky && <ListRow lead={<span className="jt-ico"><Phone size={20} /></span>} title="118 상담 전화" subtitle="한국인터넷진흥원, 무료" href="tel:118" />}
          <ListRow lead={<span className="jt-ico"><ShieldAlert size={20} /></span>} title="이미 눌렀어요" subtitle="상황별로 할 일" chevron onClick={() => navigate('/m/e/done')} />
        </List>
      </main>
      <div className="mob-h-bottom mob-bottom-action">
        {fam && req.family.status === 'none'
          ? <Button block onClick={() => { sendToFamily(req.id); toast(`${fam.rel} ${fam.name}님에게 보냈어요.`) }}>{fam.rel}에게 보내기</Button>
          : <Button block onClick={() => navigate('/m/e')}>다른 문자 확인</Button>}
      </div>
    </>
  )
}

// 지난 확인
export function ElderHistory() {
  const navigate = useNavigate()
  const me = useJamStore((s) => s.me)
  const all = useJamStore((s) => s.requests)
  const list = useMemo(() => all.filter((r) => r.personId === me), [all, me])
  const fam = personOf(me)?.family
  return (
    <>
      <AppBar title="지난 확인" large />
      <main id="main" className="mob-content jam-big">
        {list.length === 0 ? <EmptyState title="확인한 문자가 없어요" /> : (
          <List label="지난 확인">
            {list.map((r) => (
              <ListRow key={r.id} lead={<Mascot level={r.result.level} size={44} />} title={r.result.summary || r.result.label} subtitle={r.family.status === 'replied' ? `${fam?.rel}: ${r.family.reply}` : ago(r.at)}
                trailing={<LevelTag level={r.result.level} />} chevron onClick={() => navigate(`/m/e/check/${r.id}`)} />
            ))}
          </List>
        )}
      </main>
    </>
  )
}

// 이미 눌렀어요
export function ElderDone() {
  const [sel, setSel] = useState(null)
  const d = DONE.find((x) => x.id === sel)
  return (
    <>
      <AppBar title="이미 눌렀어요" large />
      <main id="main" className="mob-content jam-big">
        <List label="어디까지 했나요">
          {DONE.map((x) => (
            <ListRow key={x.id} lead={<span className="jt-ico">{x.tel === '112' ? <Phone size={20} /> : <Send size={20} />}</span>} title={x.title} chevron onClick={() => setSel(x.id)} />
          ))}
        </List>
        <List label="전화 연결">
          <ListRow lead={<span className="jt-ico"><Phone size={20} /></span>} title="112 경찰" subtitle="돈을 보냈을 때" href="tel:112" />
          <ListRow lead={<span className="jt-ico"><Phone size={20} /></span>} title="118 한국인터넷진흥원" subtitle="링크를 눌렀거나 앱을 깔았을 때" href="tel:118" />
        </List>
      </main>
      <Sheet open={!!d} onClose={() => setSel(null)} title={d?.title || ''}>
        {d && <ol className="jt-steps">{d.steps.map((x) => <li key={x}>{x}</li>)}</ol>}
        {d && <a className="mob-btn v-filled size-md block" href={`tel:${d.tel}`}>{d.telLabel}</a>}
        <Button block variant="plain" onClick={() => setSel(null)}>닫기</Button>
      </Sheet>
    </>
  )
}
