import SwiftUI

// 가족 화면: 부모님이 보낸 확인 요청 목록과 한 번 눌러 답장하는 상세.
// 배치는 웹 client/src/mobile/family/FamilyScreens.jsx 와 같다.

struct FamilyListView: View {
    var body: some View {
        ScrollView { FamilyListContent() }
            .rootChrome("가족 요청")
    }
}

struct FamilyListContent: View {
    @Environment(Router.self) private var router

    var body: some View {
        let waiting = router.requests.filter { $0.reply == nil }
        let answered = router.requests.filter { $0.reply != nil }
        VStack(alignment: .leading, spacing: 0) {
            LargeTitleHeader(title: "가족 요청")
            PageStack {
                if !waiting.isEmpty {
                    SectionHeading(text: "답장 기다리는 요청")
                    ListCard { ForEach(waiting) { row($0) } }
                }
                if !answered.isEmpty {
                    SectionHeading(text: "답한 요청")
                    ListCard { ForEach(answered) { row($0) } }
                }
            }
        }
    }

    private func row(_ r: FamilyRequest) -> some View {
        NavigationLink(value: Route.familyDetail(r.id)) {
            FamilyRow(r: r)
        }
        .buttonStyle(RowPressStyle())
    }
}

struct FamilyRow: View {
    let r: FamilyRequest

    var body: some View {
        let a = r.analysis
        ListRow(title: a.summary.isEmpty ? a.label : a.summary,
                subtitle: r.reply.map { "보낸 답장: \($0.text)" } ?? "\(r.from), \(r.ago())",
                chevron: true) {
            LevelTag(level: a.level)
        }
    }
}

struct FamilyDetailView: View {
    let id: UUID

    var body: some View {
        ScrollView {
            FamilyDetailContent(id: id)
                .padding(.top, DS.Space.s)
        }
        .detailChrome("확인 요청")
    }
}

extension Reply {
    var symbol: String {
        switch self {
        case .stop: "nosign"
        case .call: "phone.arrow.up.right"
        case .fine: "checkmark"
        }
    }
}

/// 요청 상세: 머리줄, 판정(할 일 없음), 수상한 부분, 답장 단추 세 개
struct FamilyDetailContent: View {
    let id: UUID
    @Environment(Router.self) private var router

    var body: some View {
        if let r = router.request(id: id) {
            PageStack {
                Text("\(r.name)님이 \(r.ago()) 보낸 확인 요청")
                    .jamText(DS.Font.sub)
                    .foregroundStyle(DS.Palette.textPrimary)
                    .padding(.horizontal, DS.Space.card)

                VerdictCard(analysis: r.analysis)
                EvidenceCard(analysis: r.analysis)

                SectionHeading(text: r.reply.map { "보낸 답장: \($0.text)" } ?? "\(r.from)께 답장")

                VStack(spacing: DS.Space.s) {
                    ForEach(Reply.allCases, id: \.self) { reply in
                        let on = r.reply == reply
                        Button {
                            withAnimation(DS.Motion.standard) { router.answer(r.id, with: reply) }
                        } label: {
                            HStack(spacing: DS.Space.m) {
                                Image(systemName: reply.symbol)
                                    .font(.system(size: 20, weight: .semibold))
                                    .frame(width: DS.Size.icon)
                                    .accessibilityHidden(true)
                                Text(reply.text)
                            }
                        }
                        .buttonStyle(BigButtonStyle(tone: on ? .primary : .surfaceInk, leading: true))
                        .accessibilityAddTraits(on ? .isSelected : [])
                    }
                }
            }
        }
    }
}
