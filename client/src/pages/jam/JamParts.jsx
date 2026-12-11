// 콘솔 공용 조각: 등급 표시, 원문 표시, 등급 면
import { useMemo } from 'react'
import clsx from 'clsx'
import { defang } from '../../lib/jam/engine.js'

export const LEVEL_BG = { danger: 'bg-level-danger', doubt: 'bg-level-doubt', care: 'bg-level-care', ok: 'bg-level-ok' }
export const LEVEL_TEXT = { danger: 'text-level-danger', doubt: 'text-level-doubt', care: 'text-level-care', ok: 'text-level-ok' }
export const LEVEL_WORD = { danger: '위험', doubt: '의심', care: '조심', ok: '안전' }
export const LEVEL_FG = { danger: 'text-text-inverse', doubt: 'text-text-pri', care: 'text-text-pri', ok: 'text-text-inverse' }

export function LevelChip({ level, className }) {
  return <span className={clsx('inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-[4px] px-2 type-caption', LEVEL_BG[level], LEVEL_FG[level], className)}>{LEVEL_WORD[level]}</span>
}

export function LevelIcon({ level }) {
  return <span aria-hidden="true" className={clsx('flex h-10 w-10 items-center justify-center rounded-lg type-strong', LEVEL_BG[level], LEVEL_FG[level])}>{LEVEL_WORD[level].slice(0, 1)}</span>
}

export function Marked({ text, ranges = [], className }) {
  const parts = useMemo(() => {
    const rs = [...ranges].sort((a, b) => a.s - b.s).filter((r, i, arr) => i === 0 || r.s >= arr[i - 1].e)
    const out = []
    let k = 0
    rs.forEach((r, i) => {
      if (r.s > k) out.push(<span key={`t${i}`}>{text.slice(k, r.s)}</span>)
      out.push(<mark key={`m${i}`} className={clsx('rounded-sm px-0.5 font-bold', r.type === 'url' ? 'bg-danger text-text-inverse' : 'bg-signal text-text-pri')}>{r.type === 'url' ? defang(text.slice(r.s, r.e)) : text.slice(r.s, r.e)}</mark>)
      k = r.e
    })
    if (k < text.length) out.push(<span key="end">{text.slice(k)}</span>)
    return out
  }, [text, ranges])
  return <p className={clsx('whitespace-pre-wrap break-keep rounded-lg bg-subtle p-5 type-body text-text-pri [overflow-wrap:anywhere]', className)}>{parts}</p>
}

export function VerdictBand({ result }) {
  return (
    <div className={clsx('rounded-lg px-6 py-6 shadow-sm', LEVEL_BG[result.level], LEVEL_FG[result.level])}>
      <p className="type-h2">{result.label}</p>
      <p className="mt-1 type-body-strong">{result.inst}</p>
      {result.summary && <p className="mt-1 type-body">{result.summary}</p>}
    </div>
  )
}
