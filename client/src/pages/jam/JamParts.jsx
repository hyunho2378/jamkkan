// 콘솔 공용 조각: 등급 표시, 원문 표시, 등급 면
import { useMemo } from 'react'
import clsx from 'clsx'
import { Siren, ShieldAlert, ShieldCheck } from 'lucide-react'
import { defang } from '../../lib/jam/engine.js'

export const LEVEL_BG = { danger: 'bg-level-danger', doubt: 'bg-level-doubt', care: 'bg-level-care', ok: 'bg-level-ok' }
export const LEVEL_TEXT = { danger: 'text-level-danger', doubt: 'text-level-doubt', care: 'text-level-care', ok: 'text-level-ok' }
export const LEVEL_WORD = { danger: '위험', doubt: '의심', care: '조심', ok: '안전' }

// 등급은 바탕 없이 글자색만. 위험은 빨강, 안전은 파랑, 나머지는 검정
export function LevelChip({ level, className }) {
  return <span className={clsx('inline-flex w-8 shrink-0 whitespace-nowrap type-strong', LEVEL_TEXT[level], className)}>{LEVEL_WORD[level]}</span>
}

export function LevelIcon({ level }) {
  return <span aria-hidden="true" className={clsx('flex h-10 w-10 items-center justify-center type-strong', LEVEL_TEXT[level])}>{LEVEL_WORD[level]}</span>
}

export function Marked({ text, ranges = [], className }) {
  const parts = useMemo(() => {
    const rs = [...ranges].sort((a, b) => a.s - b.s).filter((r, i, arr) => i === 0 || r.s >= arr[i - 1].e)
    const out = []
    let k = 0
    rs.forEach((r, i) => {
      if (r.s > k) out.push(<span key={`t${i}`}>{text.slice(k, r.s)}</span>)
      out.push(<mark key={`m${i}`} className={clsx('bg-transparent font-bold', r.type === 'url' ? 'text-danger-text' : 'text-text-pri underline decoration-2 underline-offset-4')}>{r.type === 'url' ? defang(text.slice(r.s, r.e)) : text.slice(r.s, r.e)}</mark>)
      k = r.e
    })
    if (k < text.length) out.push(<span key="end">{text.slice(k)}</span>)
    return out
  }, [text, ranges])
  return <p className={clsx('whitespace-pre-wrap break-keep type-body text-text-pri [overflow-wrap:anywhere]', className)}>{parts}</p>
}

const LEVEL_ICON = { danger: Siren, doubt: ShieldAlert, care: ShieldAlert, ok: ShieldCheck }

export function VerdictBand({ result }) {
  const Icon = LEVEL_ICON[result.level]
  return (
    <div className="flex items-start gap-4">
      <Icon size={40} strokeWidth={2} aria-hidden="true" className={clsx('shrink-0', LEVEL_TEXT[result.level])} />
      <div>
        <p className={clsx('type-h2', LEVEL_TEXT[result.level])}>{result.label}</p>
        <p className="mt-1 type-title text-text-pri">{result.inst}</p>
        {result.summary && <p className="mt-1 type-body text-text-sec">{result.summary}</p>}
      </div>
    </div>
  )
}
