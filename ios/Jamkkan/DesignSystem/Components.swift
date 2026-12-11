import SwiftUI

// 화면 여러 곳에서 같이 쓰는 부품. 테두리와 그림자 없이 바탕색과 카드 면으로만 나눈다.
// 웹 client/src/mobile/jam.css 의 jt-card, jt-hero, mob-list, mob-btn 과 같은 값이다.

/// 흰 카드 면. 반경 16, 안쪽 20.
struct Card<Content: View>: View {
    var top: CGFloat = DS.Space.card
    var bottom: CGFloat = DS.Space.card
    var spacing: CGFloat = DS.Space.m
    @ViewBuilder var content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: spacing) { content }
            .padding(.horizontal, DS.Space.card)
            .padding(.top, top)
            .padding(.bottom, bottom)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(DS.Palette.bgSurface, in: RoundedRectangle(cornerRadius: DS.Radius.base, style: .continuous))
    }
}

/// 카드 안 제목(20/28 굵게)
struct CardTitle: View {
    let text: String

    var body: some View {
        Text(text)
            .jamText(DS.Font.cardTitle)
            .foregroundStyle(DS.Palette.textPrimary)
            .accessibilityAddTraits(.isHeader)
    }
}

/// 바탕 위 묶음 제목. 글자 시작선 32에 맞춘다.
struct SectionHeading: View {
    let text: String

    var body: some View {
        Text(text)
            .jamText(DS.Font.cardTitle)
            .foregroundStyle(DS.Palette.textPrimary)
            .padding(.horizontal, DS.Space.card)
            .padding(.top, DS.Space.s)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityAddTraits(.isHeader)
    }
}

/// 목록 카드. 제목이 있으면 카드 안 위쪽에 둔다. 행 사이 구분선은 없다.
struct ListCard<Content: View>: View {
    var title: String?
    @ViewBuilder var content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            if let title {
                CardTitle(text: title)
                    .padding(.horizontal, DS.Space.card)
                    .padding(.bottom, DS.Space.s)
            }
            content
        }
        .padding(.top, title == nil ? DS.Space.s : DS.Space.card)
        .padding(.bottom, DS.Space.s)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(DS.Palette.bgSurface, in: RoundedRectangle(cornerRadius: DS.Radius.base, style: .continuous))
    }
}

/// 목록 한 줄. 앞 아이콘은 파랑, 글자는 모두 글자색. 높이 64 이상.
struct ListRow<Trailing: View>: View {
    var icon: String?
    let title: String
    var subtitle: String?
    var chevron = false
    @ViewBuilder var trailing: Trailing

    var body: some View {
        HStack(spacing: DS.Space.l) {
            if let icon {
                Image(systemName: icon)
                    .font(.system(size: 20, weight: .semibold))
                    .foregroundStyle(DS.Palette.primary)
                    .frame(width: DS.Size.icon, height: DS.Size.icon)
                    .accessibilityHidden(true)
            }
            VStack(alignment: .leading, spacing: 0) {
                Text(title)
                    .jamText(DS.Font.rowTitle)
                    .foregroundStyle(DS.Palette.textPrimary)
                    .fixedSize(horizontal: false, vertical: true)
                if let subtitle {
                    Text(subtitle)
                        .jamText(DS.Font.sub)
                        .foregroundStyle(DS.Palette.textPrimary)
                        .lineLimit(2)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            trailing
            if chevron {
                Image(systemName: "chevron.right")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(DS.Palette.textPrimary)
                    .accessibilityHidden(true)
            }
        }
        .padding(.horizontal, DS.Space.card)
        .padding(.vertical, DS.Space.s)
        .frame(maxWidth: .infinity, minHeight: DS.Size.row, alignment: .leading)
        .contentShape(Rectangle())
    }
}

extension ListRow where Trailing == EmptyView {
    init(icon: String? = nil, title: String, subtitle: String? = nil, chevron: Bool = false) {
        self.init(icon: icon, title: title, subtitle: subtitle, chevron: chevron) { EmptyView() }
    }
}

/// 목록 행을 누를 때 살짝 옅게 한다.
struct RowPressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .opacity(configuration.isPressed ? 0.6 : 1)
    }
}

/// 목록 오른쪽 짧은 등급 글자(위험, 의심, 조심, 안전). 안전만 파랑.
struct LevelTag: View {
    let level: Level

    var body: some View {
        Text(level.short)
            .jamText(DS.Font.tag)
            .foregroundStyle(level.tagColor)
            .fixedSize()
    }
}

enum ButtonTone {
    /// 파랑 면, 밝은 글자
    case primary
    /// 흰 면, 파랑 글자
    case surface
    /// 흰 면, 글자색 글자, 왼쪽 정렬(가족 답장)
    case surfaceInk
}

/// 큰 단추. 높이 56, 반경 16. 누를 수 없을 때는 #B0B8C1.
struct BigButtonStyle: ButtonStyle {
    var tone: ButtonTone = .primary
    /// 아이콘과 글자를 왼쪽에 붙인다(가족 답장)
    var leading = false
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        let leading = self.leading || tone == .surfaceInk
        configuration.label
            .font(DS.Font.button.font)
            .foregroundStyle(foreground)
            .frame(maxWidth: .infinity, minHeight: DS.Size.button, alignment: leading ? .leading : .center)
            .padding(.horizontal, leading ? DS.Space.card : DS.Space.m)
            .background(background(configuration.isPressed), in: RoundedRectangle(cornerRadius: DS.Radius.base, style: .continuous))
            .opacity(configuration.isPressed && tone != .primary ? 0.7 : 1)
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.98 : 1)
            .animation(DS.Motion.press, value: configuration.isPressed)
            .contentShape(Rectangle())
    }

    private var foreground: Color {
        switch tone {
        case .primary: DS.Palette.textInverse
        case .surface: isEnabled ? DS.Palette.primary : DS.Palette.disabled
        case .surfaceInk: isEnabled ? DS.Palette.textPrimary : DS.Palette.disabled
        }
    }

    private func background(_ pressed: Bool) -> Color {
        switch tone {
        case .primary: isEnabled ? (pressed ? DS.Palette.primaryPressed : DS.Palette.primary) : DS.Palette.disabled
        case .surface, .surfaceInk: DS.Palette.bgSurface
        }
    }
}

/// 번호 붙은 줄(할 일). 번호는 파랑 굵게.
struct NumberedList: View {
    let items: [String]
    /// 글자 단계. 번호는 같은 크기 굵게.
    var style: DS.TextStyle = DS.Font.body
    var spacing: CGFloat = DS.Space.s
    var numberWidth: CGFloat = DS.Space.l

    var body: some View {
        VStack(alignment: .leading, spacing: spacing) {
            ForEach(Array(items.enumerated()), id: \.offset) { i, item in
                HStack(alignment: .firstTextBaseline, spacing: DS.Space.s) {
                    Text("\(i + 1)")
                        .jamText(DS.TextStyle(size: style.size, line: style.line, weight: .bold))
                        .monospacedDigit()
                        .foregroundStyle(DS.Palette.primary)
                        .frame(width: numberWidth, alignment: .leading)
                    Text(item)
                        .jamText(style)
                        .foregroundStyle(DS.Palette.textPrimary)
                        .fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
    }
}

/// 번호 없는 줄(수상한 이유). 줄 사이 8.
struct PlainLines: View {
    let items: [String]

    var body: some View {
        VStack(alignment: .leading, spacing: DS.Space.s) {
            ForEach(Array(items.enumerated()), id: \.offset) { _, item in
                Text(item)
                    .jamText(DS.Font.body)
                    .foregroundStyle(DS.Palette.textPrimary)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
    }
}

/// 판정 카드(가장 큰 단계). 한 줄에 아이콘과 판정, 아래에 할 일 한 문장과 요약, 그 아래 지금 할 일 번호 목록(제목 없음).
struct VerdictCard: View {
    let analysis: Analysis
    /// 지금 할 일. 가족 화면처럼 비우면 카드에 넣지 않는다.
    var steps: [String] = []

    var body: some View {
        let l = analysis.level
        Card(top: DS.Space.heroTop, bottom: DS.Space.heroBottom, spacing: DS.Space.xs) {
            HStack(spacing: DS.Space.s) {
                Image(systemName: l.symbol)
                    .resizable()
                    .scaledToFit()
                    .fontWeight(.semibold)
                    .foregroundStyle(l.color)
                    .frame(width: DS.Size.heroIcon, height: DS.Size.heroIcon)
                    .accessibilityHidden(true)
                Text(analysis.label)
                    .jamText(DS.Font.heroLabel)
                    .foregroundStyle(l.color)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
            }
            Text(analysis.inst)
                .jamText(DS.Font.heroInst)
                .foregroundStyle(DS.Palette.textPrimary)
                .fixedSize(horizontal: false, vertical: true)
                .padding(.top, DS.Space.s)
            if !analysis.summary.isEmpty {
                Text(analysis.summary)
                    .jamText(DS.Font.body)
                    .foregroundStyle(DS.Palette.textPrimary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            if !steps.isEmpty {
                NumberedList(items: steps, style: DS.Font.heroStep, spacing: DS.Space.m, numberWidth: DS.Space.card)
                    .padding(.top, DS.Space.heroSteps)  // 웹과 같게: 카드 간격 4 + 20 = 24
            }
        }
        .accessibilityElement(children: .combine)
    }
}

/// 수상한 부분 카드: 표시한 받은 문자, 그 아래 이유 줄. 수상한 말은 굵게 밑줄, 위험한 주소는 빨간 굵은 글자로 가려 보여 준다.
struct EvidenceCard: View {
    let analysis: Analysis

    var body: some View {
        Card {
            CardTitle(text: "수상한 부분")
            VStack(alignment: .leading, spacing: DS.Space.card) {  // 웹과 같게: 문자와 이유 사이 20
                Text(Highlight.attributed(analysis))
                    .jamText(DS.Font.body)
                    .fixedSize(horizontal: false, vertical: true)
                    .textSelection(.enabled)
                if !analysis.reasons.isEmpty {
                    PlainLines(items: analysis.reasons)
                }
            }
        }
    }
}

/// 문자 원문에 판독이 표시한 부분을 칠한다. 웹 MarkedText 와 같은 규칙.
enum Highlight {
    static func attributed(_ a: Analysis) -> AttributedString {
        let ns = a.text as NSString
        let sorted = a.marks.sorted { $0.range.location < $1.range.location }
        // 앞 표시와 겹치는 표시는 뺀다(웹과 같이 정렬한 바로 앞 표시와 비교).
        let kept = sorted.enumerated().filter { i, m in i == 0 || m.range.location >= NSMaxRange(sorted[i - 1].range) }.map(\.element)
        var out = AttributedString()
        var k = 0
        for m in kept {
            if m.range.location > k {
                out += run(ns.substring(with: NSRange(location: k, length: m.range.location - k)), weight: .regular, color: DS.Palette.textPrimary)
            }
            let piece = ns.substring(with: m.range)
            if m.kind == .url {
                out += run(Engine.defang(piece), weight: .bold, color: DS.Palette.danger)
            } else {
                var x = run(piece, weight: .bold, color: DS.Palette.textPrimary)
                x.underlineStyle = Text.LineStyle(pattern: .solid, color: DS.Palette.textPrimary)
                out += x
            }
            k = NSMaxRange(m.range)
        }
        if k < ns.length {
            out += run(ns.substring(from: k), weight: .regular, color: DS.Palette.textPrimary)
        }
        return out
    }

    private static func run(_ s: String, weight: Font.Weight, color: Color) -> AttributedString {
        var x = AttributedString(s)
        x.font = .system(size: DS.Font.body.size, weight: weight)
        x.foregroundColor = color
        return x
    }
}

/// 탭 첫 화면 틀: 큰 제목(글자 시작선 32)과 카드 목록. 앱 바는 숨긴다.
struct LargeTitleHeader<Trailing: View>: View {
    let title: String
    @ViewBuilder var trailing: Trailing

    var body: some View {
        HStack(alignment: .center) {
            Text(title)
                .jamText(DS.Font.largeTitle)
                .foregroundStyle(DS.Palette.textPrimary)
                .accessibilityAddTraits(.isHeader)
            Spacer(minLength: DS.Space.s)
            trailing
        }
        .padding(.leading, DS.Space.content)
        .padding(.trailing, DS.Space.card)
        .padding(.top, DS.Space.s)
        .padding(.bottom, DS.Space.m)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

extension LargeTitleHeader where Trailing == EmptyView {
    init(title: String) {
        self.init(title: title) { EmptyView() }
    }
}

/// 카드를 쌓는 본문. 화면 끝 12, 카드 사이 12.
struct PageStack<Content: View>: View {
    @ViewBuilder var content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: DS.Space.m) { content }
            .padding(.horizontal, DS.Space.page)
            .padding(.bottom, DS.Space.xxl)
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}

extension View {
    /// 탭 첫 화면: 큰 제목은 화면 안에 직접 그리고 앱 바는 숨긴다.
    @ViewBuilder
    func rootChrome(_ title: String) -> some View {
        #if os(iOS)
        background(DS.Palette.bgBase)
            .navigationTitle(title)
            .toolbar(.hidden, for: .navigationBar)
        #else
        background(DS.Palette.bgBase).navigationTitle(title)
        #endif
    }

    /// 상세 화면 앱 바: 뒤로 단추(꺾쇠)만 두고 가운데 제목은 감춘다. 제목은 화면 읽기에만 남긴다.
    @ViewBuilder
    func detailChrome(_ title: String) -> some View {
        #if os(iOS)
        background(DS.Palette.bgBase)
            .navigationTitle(title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbarRole(.editor)
            .toolbar(.visible, for: .navigationBar)
            .toolbarBackground(DS.Palette.bgBase, for: .navigationBar)
            .toolbarBackground(.visible, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .principal) {
                    Color.clear
                        .frame(width: 1, height: 1)
                        .accessibilityElement()
                        .accessibilityLabel(title)
                        .accessibilityAddTraits(.isHeader)
                }
            }
        #else
        background(DS.Palette.bgBase).navigationTitle(title)
        #endif
    }
}
