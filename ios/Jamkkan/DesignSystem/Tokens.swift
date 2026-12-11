import SwiftUI

// 디자인 토큰. 웹 client/src/mobile/jam.css 와 같은 값을 쓴다.
// 실측 기준: 토스 앱스토어 화면(2026. 12.). 바탕 #EEF0F2, 카드 #FCFDFD, 카드 반경 16, 화면 끝과 카드 사이 12, 카드 사이 12, 카드 안 여백 20.
// 글자 시작선은 화면 끝에서 32(12 + 20). 색은 파랑 하나와 글자색 하나, 빨강은 위험 판정과 문자 속 주소에만 쓴다.
// 화면 코드에서는 숫자나 색을 직접 쓰지 않고 이 이름만 쓴다.

extension Color {
    init(hex: UInt32, alpha: Double = 1) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255,
            opacity: alpha
        )
    }
}

enum DS {
    enum Palette {
        /// 화면 바탕
        static let bgBase = Color(hex: 0xEEF0F2)
        /// 카드 면과 흰 단추 면
        static let bgSurface = Color(hex: 0xFCFDFD)
        /// 모든 글자
        static let textPrimary = Color(hex: 0x191F28)
        /// 파랑 면 위 글자
        static let textInverse = Color(hex: 0xFCFDFD)
        /// 누를 수 없는 단추
        static let disabled = Color(hex: 0xB0B8C1)
        /// 단추, 목록 앞 아이콘, 할 일 번호, 안전 표시
        static let primary = Color(hex: 0x1F4FFF)
        static let primaryPressed = Color(hex: 0x1A42D9)
        /// 위험 사이렌 아이콘과 위험해요 글자, 목록의 위험 표시, 문자 속 주소에만 쓴다
        static let danger = Color(hex: 0xDB1A24)
    }

    /// 반경은 한 단계만 쓴다.
    enum Radius {
        static let base: CGFloat = 16
    }

    enum Space {
        static let xs: CGFloat = 4
        static let s: CGFloat = 8
        static let m: CGFloat = 12
        static let l: CGFloat = 16
        static let xl: CGFloat = 24
        static let xxl: CGFloat = 32
        /// 화면 끝과 카드 사이, 카드와 카드 사이
        static let page: CGFloat = 12
        /// 카드 안 여백
        static let card: CGFloat = 20
        /// 판정 카드 위, 아래 여백
        static let heroTop: CGFloat = 28
        static let heroBottom: CGFloat = 24
        /// 판정 요약과 할 일 사이
        static let heroSteps: CGFloat = 20
        /// 화면 끝에서 글자 시작선까지(page + card)
        static let content: CGFloat = 32
    }

    /// 손가락이 닿는 크기와 단추, 목록 행 높이
    enum Size {
        static let touch: CGFloat = 44
        static let button: CGFloat = 56
        static let row: CGFloat = 64
        static let icon: CGFloat = 24
        static let heroIcon: CGFloat = 36
    }

    /// 글자 단계(크기, 줄 높이, 굵기). 크기는 짝수, 굵기는 보통과 굵게(판정 글자만 더 굵게).
    struct TextStyle {
        let size: CGFloat
        let line: CGFloat
        let weight: SwiftUI.Font.Weight
        var font: SwiftUI.Font { .system(size: size, weight: weight) }
    }

    enum Font {
        static let largeTitle = TextStyle(size: 28, line: 36, weight: .bold)
        static let heroLabel = TextStyle(size: 32, line: 40, weight: .heavy)
        static let heroInst = TextStyle(size: 26, line: 34, weight: .bold)
        static let heroStep = TextStyle(size: 20, line: 28, weight: .bold)
        static let pageTitle = TextStyle(size: 24, line: 32, weight: .bold)
        static let cardTitle = TextStyle(size: 20, line: 28, weight: .bold)
        static let body = TextStyle(size: 18, line: 28, weight: .regular)
        static let bodyBold = TextStyle(size: 18, line: 28, weight: .bold)
        static let rowTitle = TextStyle(size: 18, line: 24, weight: .regular)
        static let sub = TextStyle(size: 16, line: 24, weight: .regular)
        static let tag = TextStyle(size: 16, line: 24, weight: .bold)
        static let button = TextStyle(size: 18, line: 24, weight: .bold)
    }

    /// 움직임. 웹 tokens.js motion 과 같은 곡선.
    enum Motion {
        static let standard = Animation.timingCurve(0.2, 0, 0, 1, duration: 0.3)
        static let emphasized = Animation.timingCurve(0.05, 0.7, 0.1, 1, duration: 0.45)
        static let press = Animation.timingCurve(0.2, 0, 0, 1, duration: 0.1)
    }
}

extension View {
    /// 글자 단계 적용. 시스템 글꼴 줄 높이(크기의 1.193배)와 단계 줄 높이 차이를 줄 사이와 위아래에 나눠 준다.
    func jamText(_ s: DS.TextStyle) -> some View {
        let extra = max(0, s.line - s.size * 1.193)
        return font(s.font)
            .lineSpacing(extra)
            .padding(.vertical, extra / 2)
    }
}

extension Level {
    /// 판정 글자와 아이콘 색: 위험은 빨강, 안전은 파랑, 나머지는 글자색
    var color: Color {
        switch self {
        case .danger: DS.Palette.danger
        case .ok: DS.Palette.primary
        case .doubt, .care: DS.Palette.textPrimary
        }
    }

    var symbol: String {
        switch self {
        case .danger: "light.beacon.max"
        case .doubt, .care: "shield.lefthalf.filled"
        case .ok: "checkmark.shield"
        }
    }

    /// 목록 오른쪽 짧은 등급 글자
    var short: String {
        switch self {
        case .danger: "위험"
        case .doubt: "의심"
        case .care: "조심"
        case .ok: "안전"
        }
    }

    /// 목록 등급 글자색: 위험은 빨강, 안전은 파랑, 의심과 조심은 글자색(웹 jt-level 과 같음)
    var tagColor: Color {
        switch self {
        case .danger: DS.Palette.danger
        case .ok: DS.Palette.primary
        case .doubt, .care: DS.Palette.textPrimary
        }
    }
}
