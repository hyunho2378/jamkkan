// 피해 통계. 경찰청 전화금융사기 피해자 연령별 현황 원값
import PageShell from '../../components/miri/PageShell.jsx'
import { PageHeader, StatusBand, Section } from '../../components/console/index.js'
import BarChart from '../../components/dashboard/BarChart.jsx'
import { AGE_KEYS, AGE_ROWS } from '../../lib/jam/stats.js'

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
    <PageShell title="연령별 피해 통계" hideHeader>
      <PageHeader title="전화금융사기 피해자 연령별" meta="2016년부터 2025년" />
      <div className="grid gap-8">
        <StatusBand tag={`60대 ${times}배`} tone="danger">60대 피해 {first.year}년 {fmt(first.v[4])}건에서 {last.year}년 {fmt(s60)}건, 모든 연령 중 가장 많음</StatusBand>
        <p className="type-body text-text-pri">{last.year}년 전체 피해는 {fmt(total)}건이고, 60대가 {fmt(s60)}건, 70대 이상이 {fmt(s70)}건이에요. 60대 이상이 전체의 {share}%예요.</p>
        <Section title="60대와 70대 이상 피해 건수">
          <BarChart height={280} ariaLabel="연도별 60대와 70대 이상 피해 건수" groups={AGE_ROWS.map((r) => ({
            label: String(r.year),
            bars: [
              { key: 's60', name: '60대', value: r.v[4], fill: 'fill-primary', dot: 'bg-primary' },
              { key: 's70', name: '70대 이상', value: r.v[5], fill: 'fill-[#B83A00]', dot: 'bg-[#B83A00]' }
            ]
          }))} />
        </Section>
        <Section title="연도별 연령대 피해 건수" count="단위 건">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left tabular-nums">
              <thead><tr className="type-body-sm text-text-sec"><th className="py-2 pr-4 font-normal">연도</th>{AGE_KEYS.map((k) => <th key={k} className="py-2 pr-4 text-right font-normal">{k}</th>)}</tr></thead>
              <tbody>
                {AGE_ROWS.map((r) => (
                  <tr key={r.year} className="type-body text-text-pri">
                    <td className="py-2 pl-2 pr-4">{r.year}</td>
                    {r.v.map((n, i) => <td key={i} className={`py-2 pr-4 text-right ${i === 4 ? 'font-bold text-primary-text' : ''}`}>{fmt(n)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
    </PageShell>
  )
}
