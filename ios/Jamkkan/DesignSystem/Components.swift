import SwiftUI

// 화면 여러 곳에서 같이 쓰는 부품. 테두리 없이 면과 그림자로만 나눈다.

/// 흰 카드 면
struct Card<Content: View>: View {
    var padding: CGFloat = DS.Space.l
    @ViewBuilder var content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: DS.Space.m) { content }
            .padding(padding)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(DS.Palette.bgSurface, in: RoundedRectangle(cornerRadius: DS.Radius.base, style: .continuous))
            .shadow(color: DS.Shadow.color, radius: DS.Shadow.radius, y: DS.Shadow.y)
    }
}

/// 카드 위 제목
struct SectionTitle: View {
    let text: String

    var body: some View {
        Text(text)
            .font(DS.Font.headline)
            .foregroundStyle(DS.Palette.textPrimary)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.top, DS.Space.s)
            .accessibilityAddTraits(.isHeader)
    }
}

enum ButtonTone {
    case primary, secondary, danger
}

/// 큰 단추. 높이 60, 반경 한 단계.
struct BigButtonStyle: ButtonStyle {
    var tone: ButtonTone = .primary
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(DS.Font.button)
            .foregroundStyle(foreground)
            .frame(maxWidth: .infinity, minHeight: DS.Size.button)
            .padding(.horizontal, DS.Space.m)
            .background(background(configuration.isPressed), in: RoundedRectangle(cornerRadius: DS.Radius.base, style: .continuous))
            .opacity(isEnabled ? 1 : 0.45)
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.98 : 1)
            .animation(DS.Motion.press, value: configuration.isPressed)
            .contentShape(Rectangle())
    }

    private var foreground: Color {
        switch tone {
        case .primary, .danger: DS.Palette.textInverse
        case .secondary: DS.Palette.primary
        }
    }

    private func background(_ pressed: Bool) -> Color {
        switch tone {
        case .primary: pressed ? DS.Palette.primaryPressed : DS.Palette.primary
        case .secondary: DS.Palette.bgFill
        case .danger: DS.Palette.danger
        }
    }
}

/// 번호 붙은 줄(할 일, 이유)
struct NumberedList: View {
    let items: [String]
    var tint: Color = DS.Palette.primary

    var body: some View {
        VStack(alignment: .leading, spacing: DS.Space.m) {
            ForEach(Array(items.enumerated()), id: \.offset) { i, item in
                HStack(alignment: .firstTextBaseline, spacing: DS.Space.m) {
                    Text("\(i + 1)")
                        .font(DS.Font.bodyBold)
                        .foregroundStyle(tint)
                        .frame(width: 22, alignment: .leading)
                    Text(item)
                        .font(DS.Font.body)
                        .foregroundStyle(DS.Palette.textPrimary)
                        .fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
    }
}

/// 등급 표시 사각(목록 왼쪽)
struct LevelBadge: View {
    let level: Level
    var size: CGFloat = 44

    var body: some View {
        Image(systemName: level.symbol)
            .font(.system(size: size * 0.5, weight: .bold))
            .foregroundStyle(level.onColor)
            .frame(width: size, height: size)
            .background(level.color, in: RoundedRectangle(cornerRadius: DS.Radius.base * size / 60, style: .continuous))
            .accessibilityHidden(true)
    }
}

/// 문자 원문에 판독이 표시한 부분을 칠한다.
enum Highlight {
    static func attributed(_ a: Analysis) -> AttributedString {
        var out = AttributedString(a.text)
        out.foregroundColor = DS.Palette.textPrimary
        // 재촉하는 말을 먼저 칠하고 주소를 위에 덮는다.
        for m in a.marks where m.kind == .warn {
            if let r = range(m.range, in: out, text: a.text) { out[r].backgroundColor = DS.Palette.markWarn }
        }
        for m in a.marks where m.kind != .warn {
            guard let r = range(m.range, in: out, text: a.text) else { continue }
            if m.kind == .url {
                out[r].backgroundColor = DS.Palette.danger
                out[r].foregroundColor = DS.Palette.textInverse
            } else {
                out[r].foregroundColor = DS.Palette.ok
            }
        }
        return out
    }

    private static func range(_ ns: NSRange, in out: AttributedString, text: String) -> Range<AttributedString.Index>? {
        guard let r = Range(ns, in: text),
              let lo = AttributedString.Index(r.lowerBound, within: out),
              let hi = AttributedString.Index(r.upperBound, within: out) else { return nil }
        return lo ..< hi
    }
}

extension View {
    /// 작은 제목 막대(iOS). 다른 플랫폼에서는 그대로 둔다.
    @ViewBuilder
    func inlineTitle() -> some View {
        #if os(iOS)
        navigationBarTitleDisplayMode(.inline)
        #else
        self
        #endif
    }

    /// iOS 설정 앱과 같은 모서리 둥근 목록
    @ViewBuilder
    func groupedList() -> some View {
        #if os(iOS)
        listStyle(.insetGrouped)
        #else
        self
        #endif
    }
}
