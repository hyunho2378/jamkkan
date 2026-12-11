import SwiftUI

// 디자인 토큰. 웹 client tokens.js 와 같은 이름과 값을 쓴다(밝은 파랑 주색, 등급 네 가지 색).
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
        /// 화면 바탕(iOS grouped background)
        static let bgBase = Color(hex: 0xF2F2F7)
        /// 카드 면
        static let bgSurface = Color(hex: 0xFFFFFF)
        /// 누르기 전 보조 단추 면
        static let bgFill = Color(hex: 0xE6ECFF)
        static let textPrimary = Color(hex: 0x111114)
        /// 보조 글자. 흰 면 위 대비 9.7:1
        static let textSecondary = Color(hex: 0x3A3A44)
        static let textInverse = Color(hex: 0xFFFFFF)
        static let primary = Color(hex: 0x1F5BFF)
        static let primaryPressed = Color(hex: 0x0F43D6)

        // 판독 등급 색. 글자색은 각 면 위 대비 4.5:1 이상
        static let danger = Color(hex: 0xE5122E)
        static let doubt = Color(hex: 0xFFC400)
        static let care = Color(hex: 0xFF7A00)
        static let ok = Color(hex: 0x00873E)
        /// 문자 표시: 위험한 주소는 빨간 면에 흰 글자, 재촉하는 말은 노란 면에 검은 글자
        static let markWarn = Color(hex: 0xFFD21F)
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
        /// 화면 좌우 여백(iOS inset grouped 와 같음)
        static let page: CGFloat = 20
    }

    /// 손가락이 닿는 최소 크기와 큰 단추 높이
    enum Size {
        static let touch: CGFloat = 44
        static let button: CGFloat = 60
        static let icon: CGFloat = 24
    }

    /// 글자 단계. 어르신이 읽기 쉽게 본문 19pt 이상.
    enum Font {
        static let display = SwiftUI.Font.system(size: 36, weight: .heavy)
        static let title = SwiftUI.Font.system(size: 26, weight: .bold)
        static let headline = SwiftUI.Font.system(size: 21, weight: .bold)
        static let body = SwiftUI.Font.system(size: 19, weight: .regular)
        static let bodyBold = SwiftUI.Font.system(size: 19, weight: .semibold)
        static let input = SwiftUI.Font.system(size: 21, weight: .regular)
        static let button = SwiftUI.Font.system(size: 20, weight: .bold)
        static let caption = SwiftUI.Font.system(size: 16, weight: .medium)
    }

    /// 그림자 한 가지로 면을 띄운다(테두리 대신).
    enum Shadow {
        static let color = Color(hex: 0x0B1A4A, alpha: 0.08)
        static let radius: CGFloat = 12
        static let y: CGFloat = 4
    }

    /// 움직임. 웹 tokens.js motion 과 같은 곡선.
    enum Motion {
        static let standard = Animation.timingCurve(0.2, 0, 0, 1, duration: 0.3)
        static let emphasized = Animation.timingCurve(0.05, 0.7, 0.1, 1, duration: 0.45)
        static let press = Animation.timingCurve(0.2, 0, 0, 1, duration: 0.1)
    }
}

extension Level {
    var color: Color {
        switch self {
        case .danger: DS.Palette.danger
        case .doubt: DS.Palette.doubt
        case .care: DS.Palette.care
        case .ok: DS.Palette.ok
        }
    }

    /// 등급 면 위 글자색
    var onColor: Color {
        switch self {
        case .danger, .ok: DS.Palette.textInverse
        case .doubt, .care: DS.Palette.textPrimary
        }
    }

    var symbol: String {
        switch self {
        case .danger: "xmark.octagon.fill"
        case .doubt: "exclamationmark.triangle.fill"
        case .care: "exclamationmark.circle.fill"
        case .ok: "checkmark.shield.fill"
        }
    }
}
