// 잠깐 로고 기호: 말풍선 안에 멈춤 표시(세로 막대 둘). 바탕은 주색 토큰을 따른다
export default function LogoMark({ size = 32, className }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <path d="M14 20a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H30l-10 8v-8a6 6 0 0 1-6-6Z" fill="#FFFFFF" />
      <rect x="25" y="22" width="5" height="14" rx="2" className="fill-primary" />
      <rect x="34" y="22" width="5" height="14" rx="2" className="fill-primary" />
    </svg>
  )
}
