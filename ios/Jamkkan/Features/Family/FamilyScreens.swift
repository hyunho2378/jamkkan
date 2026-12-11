import SwiftUI

// 가족 화면: 부모님이 보낸 확인 요청 목록과 한 번 눌러 답장하는 상세.

struct FamilyListView: View {
    @Environment(Router.self) private var router

    var body: some View {
        let waiting = router.requests.filter { $0.reply == nil }
        let answered = router.requests.filter { $0.reply != nil }
        List {
            if !waiting.isEmpty {
                Section {
                    ForEach(waiting) { row($0) }
                } header: {
                    Text("답장 기다리는 요청").font(DS.Font.caption)
                }
            }
            if !answered.isEmpty {
                Section {
                    ForEach(answered) { row($0) }
                } header: {
                    Text("답한 요청").font(DS.Font.caption)
                }
            }
        }
        .groupedList()
        .navigationTitle("가족 요청")
    }

    private func row(_ r: FamilyRequest) -> some View {
        NavigationLink(value: Route.familyDetail(r.id)) {
            FamilyRow(r: r)
        }
    }
}

struct FamilyRow: View {
    let r: FamilyRequest

    var body: some View {
            HStack(alignment: .top, spacing: DS.Space.l) {
                LevelBadge(level: r.analysis.level)
                VStack(alignment: .leading, spacing: DS.Space.xs) {
                    HStack(alignment: .firstTextBaseline) {
                        Text(r.from)
                            .font(DS.Font.bodyBold)
                            .foregroundStyle(DS.Palette.textPrimary)
                        Spacer(minLength: DS.Space.s)
                        Text(r.time)
                            .font(DS.Font.caption)
                            .foregroundStyle(DS.Palette.textSecondary)
                    }
                    Text(r.analysis.text)
                        .font(DS.Font.caption)
                        .foregroundStyle(DS.Palette.textSecondary)
                        .lineLimit(2)
                    Text(r.reply.map { "보낸 답장: \($0.text)" } ?? "답장 전")
                        .font(DS.Font.caption.weight(.bold))
                        .foregroundStyle(r.reply == nil ? DS.Palette.danger : DS.Palette.primary)
                }
            }
            .padding(.vertical, DS.Space.s)
    }
}

struct FamilyDetailView: View {
    let id: UUID
    @Environment(Router.self) private var router

    var body: some View {
        ScrollView { FamilyDetailContent(id: id) }
            .background(DS.Palette.bgBase)
            .navigationTitle("확인 요청")
            .inlineTitle()
    }
}

struct FamilyDetailContent: View {
    let id: UUID
    @Environment(Router.self) private var router

    var body: some View {
        if let r = router.request(id: id) {
                VStack(alignment: .leading, spacing: DS.Space.l) {
                    HStack(alignment: .firstTextBaseline) {
                        Text("\(r.from)가 물어봤어요")
                            .font(DS.Font.title)
                            .foregroundStyle(DS.Palette.textPrimary)
                        Spacer(minLength: DS.Space.s)
                        Text(r.time)
                            .font(DS.Font.caption)
                            .foregroundStyle(DS.Palette.textSecondary)
                    }
                    .padding(.top, DS.Space.s)

                    VerdictCard(analysis: r.analysis, compact: true)

                    SectionTitle(text: "받은 문자")
                    Card {
                        Text(Highlight.attributed(r.analysis))
                            .font(DS.Font.body)
                            .lineSpacing(6)
                            .fixedSize(horizontal: false, vertical: true)
                    }

                    SectionTitle(text: "받은 문자에서 수상한 부분")
                    Card { NumberedList(items: Array(r.analysis.reasons.prefix(3))) }

                    SectionTitle(text: "답장")
                    VStack(spacing: DS.Space.m) {
                        ForEach(Reply.allCases, id: \.self) { reply in
                            Button {
                                withAnimation(DS.Motion.standard) { router.answer(r.id, with: reply) }
                            } label: {
                                HStack(spacing: DS.Space.s) {
                                    Image(systemName: "checkmark")
                                        .opacity(r.reply == reply ? 1 : 0)
                                    Text(reply.text)
                                    Image(systemName: "checkmark").opacity(0)
                                }
                            }
                            .buttonStyle(BigButtonStyle(tone: tone(reply, selected: r.reply)))
                        }
                    }
                }
                .padding(.horizontal, DS.Space.page)
                .padding(.bottom, DS.Space.xxl)
        }
    }

    /// 고른 답장은 진한 색, 나머지는 옅은 파랑 면.
    private func tone(_ reply: Reply, selected: Reply?) -> ButtonTone {
        guard let selected else { return reply == .stop ? .danger : .secondary }
        if reply != selected { return .secondary }
        return reply == .stop ? .danger : .primary
    }
}
