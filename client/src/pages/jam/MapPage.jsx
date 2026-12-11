// 동네 현황. 미리 상황판의 3D 지형(동해시 실제 지형과 행정동 경계)을 그대로 쓰고, 행정복지센터 자리에 동별 위험 문자 수를 세운다
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageShell from '../../components/miri/PageShell.jsx'
import { Section, LinkRow, SummaryRows } from '../../components/console/index.js'
import Map3D from '../../components/map/Map3D.jsx'
import Button from '../../components/ui/Button.jsx'
import useJamStore from '../../store/useJamStore.js'
import { byDong, isRisky, personOf, when, DAY, staffWord } from '../../lib/jam/select.js'
import { REGION } from '../../regions/index.js'
import { CATS } from '../../lib/jam/engine.js'

const sev = (n) => (n >= 6 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0)
const LAYERS = { shortage: true, dongs: true, fire: false, shelters: false, vehicles: false, ltc: false, aging: false, spread: false }

export default function MapPage() {
  const requests = useJamStore((s) => s.requests)
  const navigate = useNavigate()
  const [selected, setSelected] = useState(null)
  const rows = byDong(requests)
  const codeOf = (name) => REGION.dongs.find((d) => d.name === name)?.code
  const villages = useMemo(() => rows.map((r) => {
    const code = codeOf(r.name)
    const c = REGION.data.DONG_CENTERS.find((x) => x.dong === code)
    return {
      code, dongCode: code, label: r.name, dongName: r.name, lngLat: c?.lngLat, inScope: true, unit: '건',
      waiting: r.value, level: sev(r.value), target: r.total, shortage: r.value,
      tipLine: `위험이나 의심 ${r.value}건, 전체 확인 ${r.total}건`, ariaLabel: `${r.name}, 지난 7일 위험이나 의심 판정 문자 ${r.value}건`
    }
  }).filter((v) => v.lngLat), [rows]) // eslint-disable-line react-hooks/exhaustive-deps
  const dongStats = useMemo(() => {
    const out = {}
    for (const v of villages) out[v.code] = { name: v.label, aging: 0, targets: v.target, shortage: v.waiting, level: v.level }
    return out
  }, [villages])
  const sel = villages.find((v) => v.code === selected)
  const from = Date.now() - 7 * DAY
  const selReqs = sel ? requests.filter((r) => r.at >= from && isRisky(r) && personOf(r.personId)?.dong === sel.label) : []
  const cats = {}
  selReqs.forEach((r) => { if (r.result.category) cats[r.result.category] = (cats[r.result.category] || 0) + 1 })
  const ordered = [...villages].sort((a, b) => b.waiting - a.waiting)
  return (
    <PageShell title="동별 지도" hideHeader className="!p-0 h-full">
      <div className="relative h-[calc(100dvh-64px)] min-h-[560px] w-full overflow-hidden">
        <div className="absolute inset-0">
          <Map3D theme="light" layers={LAYERS} villages={villages} vehicles={[]} shelters={[]} ltc={[]} fire={null}
            selected={selected} onSelect={setSelected} dongStats={dongStats} padding={{ left: 380, right: 40, top: 40, bottom: 40 }} />
        </div>
        <aside aria-label="동별 위험 문자" className="absolute left-4 top-4 z-raised flex max-h-[calc(100%-32px)] w-[340px] max-w-[calc(100%-32px)] flex-col overflow-hidden rounded-lg bg-page p-5 shadow-md">
          {sel ? (
            <>
              <h1 className="type-h3 text-text-pri">{sel.label}</h1>
              <p className="mt-1 type-body text-text-sec">지난 7일 위험이나 의심 판정 {sel.waiting}건</p>
              <SummaryRows className="mt-3" rows={Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ key: k, label: CATS[k]?.scam || k, value: `${n}건` }))} />
              <ul className="-mx-3 mt-3 min-h-0 flex-1 overflow-y-auto">
                {selReqs.map((r) => { const p = personOf(r.personId); return <li key={r.id}><LinkRow dense to={`/console/requests/${r.id}`} title={p.name} sub={when(r.at)} value={staffWord(r)} /></li> })}
              </ul>
              <div className="mt-3 flex gap-2">
                <Button variant="secondary" onClick={() => setSelected(null)}>모든 동</Button>
                <Button onClick={() => navigate(`/console/notice?to=${encodeURIComponent(sel.label)}`)}>{sel.label}에 주의 문자 발송</Button>
              </div>
            </>
          ) : (
            <Section title="동별 위험 문자" count="지난 7일" className="flex min-h-0 flex-1 flex-col">
              <ul className="-mx-3 min-h-0 flex-1 overflow-y-auto">
                {ordered.map((v) => <li key={v.code}><LinkRow dense onClick={() => setSelected(v.code)} title={v.label} sub={`전체 ${v.target}건`} value={`${v.waiting}건`} tone={v.level >= 2 ? 'danger' : undefined} /></li>)}
              </ul>
            </Section>
          )}
        </aside>
      </div>
    </PageShell>
  )
}
