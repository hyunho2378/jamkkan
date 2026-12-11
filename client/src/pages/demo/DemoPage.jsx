// 자동 시연. 어르신 휴대폰, 가족 휴대폰, 생활지원사 콘솔 세 화면을 실제 앱 그대로 띄우고,
// 장면마다 실제 단추를 눌러 진행한다. 세 화면은 BroadcastChannel 로 이어져 한쪽 행동이 다른 쪽에 바로 뜬다.
// 코치마크는 볼 곳을 밝히고, 자막은 화면 아래에 한 줄로 띄운다.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { Pause, Play, RotateCcw, Captions, CaptionsOff, ExternalLink } from 'lucide-react'
import LogoMark from '../../components/nav/LogoMark.jsx'
import { prefersReducedMotion } from '../../components/motion/useReducedMotion.js'

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const PHONE = { w: 450, h: 920, hole: { x: 24, y: 23, w: 402, h: 874 } }
const CONSOLE = { w: 1440, h: 900 }
const GAP = 48
const LABEL_H = 56
const NATURAL_W = PHONE.w * 2 + CONSOLE.w + GAP * 2
const NATURAL_H = Math.max(PHONE.h, CONSOLE.h) + LABEL_H

const FRAMES = {
  elder: { label: '어르신 휴대폰', src: `${BASE}/m/e?frame=0&platform=ios&safetop=62` },
  family: { label: '딸 휴대폰', src: `${BASE}/m/g?frame=0&platform=ios&safetop=62` },
  console: { label: '생활지원사 콘솔', src: `${BASE}/console` }
}

// 틀 안 문서에서 글자로 요소 찾기
function find(doc, sel, text, exact = false) {
  if (!doc) return null
  const all = [...doc.querySelectorAll(sel)]
  if (!text) return all[0] || null
  return all.find((el) => {
    const t = (el.textContent || '').replace(/\s+/g, ' ').trim()
    return exact ? t === text : t.includes(text)
  }) || null
}

function go(win, path) {
  if (!win) return
  win.history.pushState({}, '', `${BASE}${path}`)
  win.dispatchEvent(new PopStateEvent('popstate'))
}

// 장면 목록. target 은 밝힐 곳, act 는 장면 시작 때 하는 행동, after 는 장면 끝 행동, dur 은 장면 길이(ms)
const SCENES = [
  { title: 'PAUSE', sub: '퍼즈(PAUSE)는 어르신이 받은 문자를 누르기 전에 사기 문자인지 판정해 주는 서비스예요.', card: true, dur: 10300 },
  { view: ['elder'], sub: '묵호동에 혼자 사는 박순자 어르신이 자녀를 사칭한 문자를 받았어요. 받은 문자를 복사해 입력 칸에 붙여 넣어요.',
    act: (d) => find(d.elder, 'button.mob-row', '엄마 나야 폰 고장')?.click(), target: { frame: 'elder', sel: 'textarea' }, dur: 10000 },
  { view: ['elder'], sub: '문자 확인 버튼을 누르면 위험과 의심, 조심, 안전 중 하나로 판정해요.', target: { frame: 'elder', sel: 'button', text: '문자 확인', exact: true }, dur: 3600,
    after: (d) => find(d.elder, 'button', '문자 확인', true)?.click() },
  { view: ['elder'], sub: '위험 판정이면 퍼즈 캐릭터가 두 손을 들고 "누르지 말고 지우세요."를 크게 띄워요. 그 아래 지금 할 일이 나와요.', target: { frame: 'elder', sel: '.jam-verdict' }, dur: 7700 },
  { view: ['elder'], sub: '문자 속 인터넷 주소와 돈이나 급한 일을 재촉하는 말은 굵은 글씨에 밑줄로 표시해요.', target: { frame: 'elder', sel: '.jt-msg' }, dur: 7700 },
  { view: ['elder', 'family'], sub: '딸에게 보내기 버튼을 누르면 판정 결과와 받은 문자가 딸 휴대폰으로 가요.', target: { frame: 'elder', sel: '.mob-bottom-action' }, dur: 5500,
    after: (d) => find(d.elder, '.mob-bottom-action button')?.click() },
  { view: ['family'], sub: '딸 휴대폰의 퍼즈 화면에 어머니가 보낸 확인 요청이 떠요.', target: { frame: 'family', sel: '.mob-list' }, dur: 5500,
    after: (d) => find(d.family, '.mob-list button.mob-row')?.click() },
  { view: ['family'], sub: '딸은 판정 결과와 받은 문자를 보고 "누르지 마세요"와 "전화할게요", "괜찮아요" 중 하나로 답해요.', target: { frame: 'family', sel: 'button', text: '누르지 마세요' }, dur: 6000,
    after: (d) => find(d.family, 'button', '누르지 마세요')?.click() },
  { view: ['elder'], sub: '어머니 휴대폰에 딸이 보낸 답장 "누르지 마세요"가 떠요.', target: { frame: 'elder', sel: '.mob-list' }, dur: 4500 },
  { view: ['console'], sub: '가족이 답하지 않은 위험 문자와 어르신이 이미 누른 문자는 동해시 생활지원사 화면으로 넘어가요.', target: { frame: 'console', sel: 'main section' }, dur: 5800 },
  { view: ['console'], sub: '생활지원사는 어르신께 전화하거나 집에 찾아가 확인하고, 확인한 방법을 기록해요.',
    act: (d, w) => go(w.console, '/console/requests'), target: { frame: 'console', sel: 'h3', text: '생활지원사 할 일', up: 'section' }, dur: 7300 },
  { view: ['console'], sub: '동별 지도는 동해시 지형 위에 지난 7일 동안 동마다 받은 위험 문자 건수를 막대 높이로 보여 줘요.', act: (d, w) => go(w.console, '/console/map'), target: { frame: 'console', sel: 'aside[aria-label="동별 위험 문자"]' }, dur: 6000 },
  { view: ['console'], sub: '생활지원사는 사기 문자 종류를 하나 고르고, 담당 어르신 24명의 휴대폰에 주의 문자를 보내요.', act: (d, w) => go(w.console, '/console/notice'), target: { frame: 'console', sel: 'button', text: '명에게 보내기' }, dur: 7300,
    after: (d) => find(d.console, 'button', '명에게 보내기')?.click() },
  { view: ['elder'], sub: '보낸 주의 문자는 어르신 휴대폰의 퍼즈 첫 화면 맨 위에 떠요.', act: (d, w) => go(w.elder, '/m/e'), target: { frame: 'elder', sel: '.mob-list' }, dur: 5400 },
  { view: ['elder'], sub: '받은 문자를 화면 캡처하고 캡처 사진 고르기 버튼으로 올리면, AI 글자 인식이 사진 속 글자를 읽고 같은 기준으로 판정해요.', target: { frame: 'elder', sel: 'button', text: '캡처 사진 고르기' }, dur: 9500 },
  { view: ['console'], sub: '경찰청 통계에서 60대 전화금융사기 피해는 2016년 1,261건, 2025년 5,801건이에요.', act: (d, w) => go(w.console, '/console/data'), target: { frame: 'console', sel: 'main section' }, dur: 10400 },
  { title: 'PAUSE', sub: '어르신은 받은 문자를 판정받고, 가족은 답장하고, 생활지원사는 가족 답이 없는 위험 문자를 확인해요.', card: true, end: true, dur: 10200 }
]
const REC = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('rec')
const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0)
const startOf = (i) => SCENES.slice(0, i).reduce((a, x) => a + x.dur, 0)

function useStageScale(ref) {
  const [scale, setScale] = useState(0.5)
  const [area, setArea] = useState({ w: 1200, h: 700 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const on = () => {
      const r = el.getBoundingClientRect()
      setScale(Math.max(0.2, Math.min((r.width - 48) / NATURAL_W, (r.height - 24) / NATURAL_H)))
      setArea({ w: r.width, h: r.height })
    }
    on()
    const ro = new ResizeObserver(on)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return { scale, area }
}

// 장면이 보여 줄 화면만 크게 잡는 카메라. 휴대폰 장면은 휴대폰만, 콘솔 장면은 콘솔만, 둘이 이어지는 장면은 둘을 함께
const BOXES = {
  elder: { x: 0, w: PHONE.w },
  family: { x: PHONE.w + GAP, w: PHONE.w },
  console: { x: PHONE.w * 2 + GAP * 2, w: CONSOLE.w }
}
function camera(view, scale, area) {
  if (!view) return { z: 1, dx: 0, dy: 0 }
  const x0 = Math.min(...view.map((k) => BOXES[k].x))
  const x1 = Math.max(...view.map((k) => BOXES[k].x + BOXES[k].w))
  const bw = (x1 - x0) * scale
  const bh = NATURAL_H * scale
  const z = Math.min((area.w - 48) / bw, (area.h - (REC ? 150 : 96)) / bh)
  const dx = ((x0 + x1) / 2 - NATURAL_W / 2) * scale
  return { z, dx, dy: -(REC ? 60 : 24) / z }
}

export default function DemoPage() {
  const stageRef = useRef(null)
  const { scale, area } = useStageScale(stageRef)
  const frames = useRef({})
  const [runKey, setRunKey] = useState(0)
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [subs, setSubs] = useState(true)
  const [ready, setReady] = useState(0)
  const [spot, setSpot] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const reduced = prefersReducedMotion()
  const scene = SCENES[idx]

  useEffect(() => { document.title = '시연 | PAUSE' }, [])

  const docs = () => ({
    elder: frames.current.elder?.contentDocument,
    family: frames.current.family?.contentDocument,
    console: frames.current.console?.contentDocument
  })
  const wins = () => ({
    elder: frames.current.elder?.contentWindow,
    family: frames.current.family?.contentWindow,
    console: frames.current.console?.contentWindow
  })
  const targetEl = (t) => {
    let el = find(docs()[t.frame], t.sel, t.text, t.exact)
    if (el && t.up) el = el.closest(t.up) || el
    return el
  }

  // 밝힐 곳 계산(틀 안 좌표를 무대 좌표로)
  const measure = useCallback(() => {
    const t = SCENES[idx]?.target
    if (!t || !stageRef.current) { setSpot(null); return }
    const iframe = frames.current[t.frame]
    const el = targetEl(t)
    if (!el || !iframe) { setSpot(null); return }
    const ir = iframe.getBoundingClientRect()
    const er = el.getBoundingClientRect()
    const sr = stageRef.current.getBoundingClientRect()
    const k = ir.width / iframe.offsetWidth
    const top = Math.max(er.top, 0)
    const bottom = Math.min(er.bottom, iframe.offsetHeight)
    const x = ir.left - sr.left + er.left * k
    const y = ir.top - sr.top + top * k
    setSpot({ x: x - 6, y: y - 6, w: er.width * k + 12, h: Math.max(24, (bottom - top) * k + 12) })
  }, [idx]) // eslint-disable-line react-hooks/exhaustive-deps

  // 장면 시작: 행동, 스크롤, 밝히기
  useEffect(() => {
    if (ready < 3) return
    const s = SCENES[idx]
    setSpot(null)
    try { s.act?.(docs(), wins()) } catch { /* 틀이 아직 준비 중 */ }
    const t1 = setTimeout(() => {
      if (s.target) targetEl(s.target)?.scrollIntoView?.({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
      setTimeout(measure, reduced ? 50 : 500)
    }, 800)
    return () => clearTimeout(t1)
  }, [idx, ready, runKey]) // eslint-disable-line react-hooks/exhaustive-deps

  // 진행 시계
  useEffect(() => {
    if (!playing || ready < 3) return
    const id = setInterval(() => {
      const s = SCENES[idx]
      setElapsed((e) => Math.min(e + 100, startOf(idx) + s.dur))
      if (elapsedRef.current + 100 - startOf(idx) >= s.dur) {
        try { s.after?.(docs(), wins()) } catch { /* 무시 */ }
        if (idx < SCENES.length - 1) setIdx(idx + 1)
        else setPlaying(false)
      }
      measure()
    }, 100)
    return () => clearInterval(id)
  }, [playing, idx, ready, measure]) // eslint-disable-line react-hooks/exhaustive-deps
  const elapsedRef = useRef(0)
  elapsedRef.current = elapsed

  const restart = () => { setReady(0); setIdx(0); setElapsed(0); setSpot(null); setPlaying(true); setRunKey((k) => k + 1) }
  const jump = (i) => {
    // 앞 장면 행동이 쌓이는 시연이라 뒤로 가면 처음부터 다시 돈다
    if (i < idx) { restart(); return }
    for (let j = idx; j < i; j++) { try { SCENES[j].act?.(docs(), wins()); SCENES[j].after?.(docs(), wins()) } catch { /* 무시 */ } }
    setIdx(i); setElapsed(startOf(i))
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('button')) return
      if (e.key === ' ') { e.preventDefault(); setPlaying((p) => !p) }
      else if (e.key === 'c' || e.key === 'C') setSubs((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const cam = camera(scene.view, scale, area)
  if (typeof window !== 'undefined') window.__demoScene = idx
  const px = (v) => v * scale
  const stageW = NATURAL_W * scale
  const stageH = NATURAL_H * scale
  const sec = Math.floor(elapsed / 1000)
  const totalSec = Math.round(TOTAL / 1000)
  const mmss = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
  const onLoad = () => setTimeout(() => setReady((r) => r + 1), 900)

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-canvas">
      <header className={clsx(REC && 'hidden', 'flex h-16 shrink-0 items-center justify-between gap-4 px-6')}>
        <div className="flex items-center gap-3">
          <LogoMark size={32} />
          <h1 className="type-h3 text-text-pri">PAUSE 시연</h1>
        </div>
        <nav aria-label="바로 가기" className="flex items-center gap-1">
          <a href={`${BASE}/console`} className="inline-flex h-11 items-center gap-1.5 rounded-md px-3 type-body-sm font-bold text-text-pri hover:bg-mute">콘솔 <ExternalLink size={14} aria-hidden="true" /></a>
          <a href={`${BASE}/m`} className="inline-flex h-11 items-center gap-1.5 rounded-md px-3 type-body-sm font-bold text-text-pri hover:bg-mute">휴대폰 화면 <ExternalLink size={14} aria-hidden="true" /></a>
        </nav>
      </header>

      <main ref={stageRef} className="relative min-h-0 flex-1" aria-label="시연 무대">
        <div className={clsx('absolute left-1/2 top-1/2', !reduced && 'transition-transform duration-700 ease-in-out')} style={{ width: stageW, height: stageH, transform: `translate(-50%, -50%) scale(${cam.z}) translate(${-cam.dx}px, ${cam.dy}px)` }}>
          {['elder', 'family', 'console'].map((key, i) => {
            const isPhone = key !== 'console'
            const left = i === 0 ? 0 : i === 1 ? PHONE.w + GAP : PHONE.w * 2 + GAP * 2
            const w = isPhone ? PHONE.w : CONSOLE.w
            const h = isPhone ? PHONE.h : CONSOLE.h
            const top = LABEL_H + (NATURAL_H - LABEL_H - h) / 2
            const on = scene.target?.frame === key
            return (
              <section key={`${key}-${runKey}`} aria-label={FRAMES[key].label} className={clsx('absolute', !reduced && 'transition-opacity duration-500')} style={{ left: px(left), top: 0, width: px(w), height: stageH, opacity: scene.view && !scene.view.includes(key) ? 0 : 1 }}>
                <p className={clsx('absolute inset-x-0 text-center type-title', on ? 'text-text-pri' : 'text-text-meta')} style={{ top: Math.max(0, px(top) - 36) }}>{FRAMES[key].label}</p>
                <div className="absolute left-0 origin-top-left" style={{ top: px(top), width: w, height: h, transform: `scale(${scale})` }}>
                  {isPhone ? (
                    <div className="relative" style={{ width: PHONE.w, height: PHONE.h }}>
                      <iframe ref={(el) => { frames.current[key] = el }} title={FRAMES[key].label} src={FRAMES[key].src} onLoad={onLoad} tabIndex={-1}
                        className="absolute bg-page" style={{ left: PHONE.hole.x, top: PHONE.hole.y, width: PHONE.hole.w, height: PHONE.hole.h, borderRadius: 52 }} />
                      <img src={`${BASE}/device/iphone.png`} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0" width={PHONE.w} height={PHONE.h} />
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-xl bg-page shadow-lg" style={{ width: CONSOLE.w, height: CONSOLE.h }}>
                      <iframe ref={(el) => { frames.current[key] = el }} title={FRAMES[key].label} src={FRAMES[key].src} onLoad={onLoad} tabIndex={-1} className="h-full w-full" />
                    </div>
                  )}
                </div>
              </section>
            )
          })}
        </div>

        {spot && !scene.card && (
          <div aria-hidden="true" className={clsx('pointer-events-none absolute rounded-lg', !reduced && 'transition-all duration-300')}
            style={{ left: spot.x, top: spot.y, width: spot.w, height: spot.h, boxShadow: '0 0 0 4px #FF6A13' }} />
        )}

        {scene.card && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-canvas">
            <LogoMark size={96} />
            <p className="type-display text-text-pri">{scene.title}</p>
            {scene.end && (
              <div className="flex flex-wrap justify-center gap-3">
                <a href={`${BASE}/console`} className="inline-flex h-12 items-center rounded-md bg-primary px-6 type-body-strong text-text-inverse">콘솔 직접 써 보기</a>
                <a href={`${BASE}/m`} className="inline-flex h-12 items-center rounded-md bg-subtle px-6 type-body-strong text-text-pri">휴대폰 화면 직접 써 보기</a>
              </div>
            )}
          </div>
        )}

        {subs && (
          <div className="pointer-events-none absolute flex justify-center px-6" style={{ left: 0, right: 0, bottom: 20, top: 'auto' }} aria-live="polite">
            <p className={clsx('max-w-[56rem] break-keep rounded-lg px-6 py-3 text-center text-text-inverse', REC ? 'max-w-[72rem] text-[30px] font-bold leading-[42px] [text-wrap:balance]' : 'type-title [text-wrap:balance]')} style={{ backgroundColor: 'rgba(0,0,0,0.82)' }}>{scene.sub}</p>
          </div>
        )}

        {ready < 3 && (
          <div className="absolute inset-0 flex items-center justify-center bg-canvas" role="status">
            <p className="type-title text-text-sec">화면 준비 중</p>
          </div>
        )}
      </main>

      <footer className={clsx('flex h-16 shrink-0 items-center gap-3 px-6', REC && 'pointer-events-none absolute opacity-0')}>
        <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? '일시 정지' : '재생'} className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-text-pri text-text-inverse">
          {playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
        </button>
        <button type="button" onClick={restart} aria-label="처음부터" className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-mute text-text-pri"><RotateCcw size={20} aria-hidden="true" /></button>
        <button type="button" onClick={() => setSubs((v) => !v)} aria-pressed={subs} aria-label={subs ? '자막 끄기' : '자막 켜기'} className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-mute text-text-pri">
          {subs ? <Captions size={20} aria-hidden="true" /> : <CaptionsOff size={20} aria-hidden="true" />}
        </button>
        <ol className="flex min-w-0 flex-1 items-center gap-1" aria-label="장면">
          {SCENES.map((s, i) => (
            <li key={i} className="min-w-0" style={{ flex: s.dur }}>
              <button type="button" onClick={() => jump(i)} aria-label={`장면 ${i + 1}`} aria-current={i === idx ? 'step' : undefined} className="flex h-11 w-full items-center">
                <span className={clsx('block h-1.5 w-full rounded-sm', i <= idx ? 'bg-primary' : 'bg-line-strong')} />
              </button>
            </li>
          ))}
        </ol>
        <p className="w-24 shrink-0 text-right type-body-sm tabular-nums text-text-sec">{mmss(sec)} / {mmss(totalSec)}</p>
      </footer>
    </div>
  )
}
