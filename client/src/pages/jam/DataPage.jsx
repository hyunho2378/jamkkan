// 피해 통계. 경찰청 전화금융사기 피해자 연령별 현황 원값
import PageShell from '../../components/miri/PageShell.jsx'
import { PageHeader, StatusBand, Section, NumberFlow } from '../../components/console/index.js'
import BarChart from '../../components/dashboard/BarChart.jsx'
import { AGE_KEYS, AGE_ROWS, AGE_SOURCE } from '../../lib/jam/stats.js'

const fmt = (n) => n.toLocaleString('ko-KR')

export default function DataPage() {
  const first = AGE_ROWS[0]
  const last = AGE_ROWS[AGE_ROWS.length - 1]
  const s60 = last.v[4]
  const s70 = last.v[5]
  const total = last.v.reduce((a, b) => a + b, 0)
  const share = Math.round(((s60 + s70) / total) * 1000) / 10
  const times = Math.round((s60 / first.v[4]) * 10) / 10
  return (
    <PageShell title="피해 통계" hideHeader>
      <PageHeader title="피해 통계" meta="전화금융사기 피해자 연령별" />
      <div className="grid gap-8">
        <StatusBand tag={`60대 ${times}배`} tone="danger">60대 피해 {first.year}년 {fmt(first.v[4])}건에서 {last.year}년 {fmt(s60)}건, 모든 연령 중 가장 많음</StatusBand>
        <NumberFlow cards items={[
          { label: `${last.year}년 전체 피해`, value: fmt(total), unit: '건' },
          { label: '60대', value: fmt(s60), unit: '건', tone: 'danger' },
          { label: '70대 이상', value: fmt(s70), unit: '건' },
          { label: '60대 이상 비중', value: share, unit: '%', tone: 'danger' }
        ]} />
        <Section title="60대와 70대 이상 피해 건수">
          <BarChart height={280} ariaLabel="연도별 60대와 70대 이상 피해 건수" groups={AGE_ROWS.map((r) => ({
            label: String(r.year),
            bars: [
              { key: 's60', name: '60대', value: r.v[4], fill: 'fill-level-danger', dot: 'bg-level-danger' },
              { key: 's70', name: '70대 이상', value: r.v[5], fill: 'fill-text-sec', dot: 'bg-text-sec' }
            ]
          }))} />
        </Section>
        <Section title="연령별 원값" count="단위 건">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left tabular-nums">
              <thead><tr className="type-body-sm text-text-sec"><th className="py-2 pr-4 font-normal">연도</th>{AGE_KEYS.map((k) => <th key={k} className="py-2 pr-4 text-right font-normal">{k}</th>)}</tr></thead>
              <tbody>
                {AGE_ROWS.map((r) => (
                  <tr key={r.year} className="type-body text-text-pri odd:bg-subtle">
                    <td className="py-2 pl-2 pr-4">{r.year}</td>
                    {r.v.map((n, i) => <td key={i} className={`py-2 pr-4 text-right ${i === 4 ? 'font-bold text-danger-text' : ''}`}>{fmt(n)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 type-meta text-text-sec">출처: {AGE_SOURCE}</p>
        </Section>
      </div>
    </PageShell>
  )
}
