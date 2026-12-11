import PhotosUI
import SwiftUI

// 어르신 화면: 문자 확인 홈, 판독 결과, 이미 눌렀어요, 지난 확인.

// MARK: 문자 확인 홈

struct CheckHomeView: View {
    @Environment(Router.self) private var router
    @State private var photo: PhotosPickerItem?
    @State private var reading = false

    var body: some View {
        ScrollView {
            CheckHomeContent(photo: $photo, reading: reading)
        }
        .scrollDismissesKeyboard(.interactively)
        .background(DS.Palette.bgBase)
        .navigationTitle("문자 확인")
        .toolbar {
            if !router.draft.isEmpty {
                Button("지우기") { router.draft = "" }
                    .font(DS.Font.bodyBold)
            }
        }
        .onChange(of: photo) { _, item in
            guard let item else { return }
            reading = true
            Task {
                #if canImport(UIKit)
                if let data = try? await item.loadTransferable(type: Data.self) {
                    let text = await PhotoReader.recognize(data)
                    if !text.isEmpty { router.draft = text }
                }
                #endif
                reading = false
                photo = nil
            }
        }
    }
}

/// 홈 화면 안쪽(입력 칸, 단추, 예시 문자)
struct CheckHomeContent: View {
    @Environment(Router.self) private var router
    @Binding var photo: PhotosPickerItem?
    var reading: Bool
    @FocusState private var focused: Bool

    private let quick = ["family", "traffic", "parcel", "real-parcel"]

    var body: some View {
        @Bindable var router = router
            VStack(spacing: DS.Space.l) {
                Card {
                    ZStack(alignment: .topLeading) {
                        if router.draft.isEmpty {
                            Text("받은 문자를 여기에 붙여 넣어요")
                                .font(DS.Font.input)
                                .foregroundStyle(DS.Palette.textSecondary)
                                .padding(.top, 8)
                                .padding(.leading, 5)
                                .allowsHitTesting(false)
                        }
                        TextEditor(text: $router.draft)
                            .font(DS.Font.input)
                            .foregroundStyle(DS.Palette.textPrimary)
                            .scrollContentBackground(.hidden)
                            .focused($focused)
                            .frame(height: 200)
                            .accessibilityLabel("받은 문자")
                    }
                }

                HStack(spacing: DS.Space.m) {
                    Button {
                        #if os(iOS)
                        if let s = UIPasteboard.general.string { router.draft = s }
                        #endif
                    } label: {
                        Label("붙여넣기", systemImage: "doc.on.clipboard")
                    }
                    .buttonStyle(BigButtonStyle(tone: .secondary))

                    PhotosPicker(selection: $photo, matching: .images) {
                        Label("AI로 사진 읽기", systemImage: "camera.viewfinder")
                    }
                    .buttonStyle(BigButtonStyle(tone: .secondary))
                }

                Button {
                    focused = false
                    router.check(router.draft)
                } label: {
                    ZStack {
                        Text("확인하기").opacity(reading ? 0 : 1)
                        HStack(spacing: DS.Space.s) {
                            ProgressView().tint(DS.Palette.textInverse)
                            Text("사진 글자를 읽고 있어요")
                        }
                        .opacity(reading ? 1 : 0)
                    }
                }
                .buttonStyle(BigButtonStyle())
                .disabled(router.draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || reading)

                SectionTitle(text: "예시 문자")
                Card(padding: 0) {
                    VStack(spacing: 0) {
                        ForEach(quick, id: \.self) { id in
                            if let s = Samples.all.first(where: { $0.id == id }) {
                                Button {
                                    router.draft = s.text
                                } label: {
                                    HStack {
                                        Text(s.title)
                                            .font(DS.Font.body)
                                            .foregroundStyle(DS.Palette.textPrimary)
                                        Spacer()
                                        Image(systemName: "arrow.up.doc")
                                            .font(.system(size: 18, weight: .semibold))
                                            .foregroundStyle(DS.Palette.primary)
                                    }
                                    .padding(.horizontal, DS.Space.l)
                                    .frame(minHeight: 56)
                                    .contentShape(Rectangle())
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                    .padding(.vertical, DS.Space.xs)
                }
            }
            .padding(.horizontal, DS.Space.page)
            .padding(.bottom, DS.Space.xxl)
    }
}

// MARK: 판독 결과

struct ResultView: View {
    let analysis: Analysis

    var body: some View {
        ScrollViewReader { proxy in
            ScrollView {
                ResultContent(analysis: analysis)
            }
            .onAppear {
                if let anchor = Router.launchAnchor() {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { proxy.scrollTo(anchor, anchor: .top) }
                }
            }
        }
        .background(DS.Palette.bgBase)
        .navigationTitle("판독 결과")
        .inlineTitle()
        .onDisappear { Speaker.shared.stop() }
    }
}

/// 결과 화면 안쪽(등급 카드, 표시한 문자, 이유, 확인 방법, 할 일)
struct ResultContent: View {
    let analysis: Analysis
    @Environment(Router.self) private var router
    @State private var speaker = Speaker.shared

    var body: some View {
        let a = analysis
        let sent = router.request(for: a)
                VStack(spacing: DS.Space.l) {
                    VerdictCard(analysis: a)

                    HStack(spacing: DS.Space.m) {
                        Button { speaker.toggle(a) } label: {
                            Label(speaker.speaking ? "그만 듣기" : "소리로 듣기", systemImage: speaker.speaking ? "stop.fill" : "speaker.wave.2.fill")
                        }
                        .buttonStyle(BigButtonStyle(tone: .secondary))

                        Button { router.sendToFamily(a) } label: {
                            Label(sent == nil ? "가족에게 묻기" : "가족에게 보냈어요", systemImage: sent == nil ? "paperplane.fill" : "checkmark")
                        }
                        .buttonStyle(BigButtonStyle())
                        .disabled(sent != nil)
                    }

                    if let reply = sent?.reply {
                        Card {
                            Text("가족 답장")
                                .font(DS.Font.caption)
                                .foregroundStyle(DS.Palette.textSecondary)
                            Text(reply.text)
                                .font(DS.Font.title)
                                .foregroundStyle(reply == .fine ? DS.Palette.ok : DS.Palette.danger)
                        }
                    }

                    SectionTitle(text: "문자에서 표시한 부분")
                    Card {
                        Text(Highlight.attributed(a))
                            .font(DS.Font.body)
                            .lineSpacing(6)
                            .fixedSize(horizontal: false, vertical: true)
                            .textSelection(.enabled)
                    }

                    SectionTitle(text: "이렇게 보여요").id("reasons")
                    Card { NumberedList(items: a.reasons) }

                    SectionTitle(text: "진짜인지 확인하는 방법").id("verify")
                    Card {
                        Text(a.verify)
                            .font(DS.Font.body)
                            .foregroundStyle(DS.Palette.textPrimary)
                            .fixedSize(horizontal: false, vertical: true)
                    }

                    SectionTitle(text: "지금 할 일").id("actions")
                    Card { NumberedList(items: a.actions) }

                    VStack(spacing: DS.Space.m) {
                        if a.tel, let url = URL(string: "tel:118") {
                            Link(destination: url) {
                                Label("118에 물어보기", systemImage: "phone.fill")
                            }
                            .buttonStyle(BigButtonStyle())
                        }
                        ShareLink(item: shareText(a)) {
                            Label("문자로 가족에게 보내기", systemImage: "square.and.arrow.up")
                        }
                        .buttonStyle(BigButtonStyle(tone: .secondary))
                        Button { router.select(.done) } label: {
                            Label("이미 눌렀어요", systemImage: "hand.tap.fill")
                        }
                        .buttonStyle(BigButtonStyle(tone: .secondary))
                    }
                    .padding(.top, DS.Space.s)
                    .id("end")
                }
                .padding(.horizontal, DS.Space.page)
                .padding(.top, DS.Space.s)
                .padding(.bottom, DS.Space.xxl)
    }

    private func shareText(_ a: Analysis) -> String {
        "[잠깐 확인] \(a.label)\n\(a.summary)\n\n받은 문자\n\(Engine.defang(a.text))"
    }
}

/// 등급 카드. 등급 색 면 위에 판정과 할 일을 크게 쓴다.
struct VerdictCard: View {
    let analysis: Analysis
    var compact = false

    var body: some View {
        let l = analysis.level
        VStack(alignment: .leading, spacing: DS.Space.s) {
            HStack(spacing: DS.Space.m) {
                Image(systemName: l.symbol)
                    .font(.system(size: compact ? 26 : 34, weight: .bold))
                    .accessibilityHidden(true)
                Text(analysis.label)
                    .font(compact ? DS.Font.title : DS.Font.display)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
            }
            Text(analysis.inst)
                .font(DS.Font.headline)
                .fixedSize(horizontal: false, vertical: true)
            Text(analysis.summary)
                .font(DS.Font.body)
                .fixedSize(horizontal: false, vertical: true)
        }
        .foregroundStyle(l.onColor)
        .padding(compact ? DS.Space.l : DS.Space.xl)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(l.color, in: RoundedRectangle(cornerRadius: DS.Radius.base, style: .continuous))
        .shadow(color: DS.Shadow.color, radius: DS.Shadow.radius, y: DS.Shadow.y)
        .accessibilityElement(children: .combine)
    }
}

// MARK: 이미 눌렀어요

struct DoneListView: View {
    var body: some View {
        List {
            Section {
                ForEach(Samples.done) { c in
                    NavigationLink(value: Route.doneDetail(c.id)) {
                        DoneRow(c: c)
                    }
                }
            }
        }
        .groupedList()
        .navigationTitle("이미 눌렀어요")
    }
}

struct DoneRow: View {
    let c: DoneCase

    var body: some View {
                        HStack(spacing: DS.Space.l) {
                            Image(systemName: symbol(c.id))
                                .font(.system(size: 20, weight: .bold))
                                .foregroundStyle(DS.Palette.textInverse)
                                .frame(width: 40, height: 40)
                                .background(c.id == "sent" ? DS.Palette.danger : DS.Palette.primary,
                                            in: RoundedRectangle(cornerRadius: DS.Radius.base * 0.6, style: .continuous))
                            Text(c.title)
                                .font(DS.Font.bodyBold)
                                .foregroundStyle(DS.Palette.textPrimary)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                        .frame(minHeight: 64)
    }

    private func symbol(_ id: String) -> String {
        switch id {
        case "received": "envelope.fill"
        case "opened": "link"
        case "entered": "keyboard.fill"
        default: "wonsign"
        }
    }
}

struct DoneDetailView: View {
    let id: String

    var body: some View {
        ScrollView { DoneDetailContent(id: id) }
            .background(DS.Palette.bgBase)
            .navigationTitle("할 일")
            .inlineTitle()
    }
}

struct DoneDetailContent: View {
    let id: String

    var body: some View {
        let c = Samples.done.first { $0.id == id } ?? Samples.done[0]
            VStack(alignment: .leading, spacing: DS.Space.l) {
                Text(c.title)
                    .font(DS.Font.title)
                    .foregroundStyle(DS.Palette.textPrimary)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.top, DS.Space.s)
                Card { NumberedList(items: c.steps, tint: c.tel == "112" ? DS.Palette.danger : DS.Palette.primary) }
                if let url = URL(string: "tel:\(c.tel)") {
                    Link(destination: url) {
                        Label(c.telLabel, systemImage: "phone.fill")
                    }
                    .buttonStyle(BigButtonStyle(tone: c.tel == "112" ? .danger : .primary))
                }
            }
            .padding(.horizontal, DS.Space.page)
            .padding(.bottom, DS.Space.xxl)
    }
}

// MARK: 지난 확인

struct HistoryView: View {
    @Environment(Router.self) private var router

    var body: some View {
        List {
            Section {
                ForEach(router.history) { r in
                    Button { router.open(r) } label: {
                        HistoryRow(record: r)
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .groupedList()
        .navigationTitle("지난 확인")
    }
}

struct HistoryRow: View {
    let record: CheckRecord

    var body: some View {
        let a = record.analysis
        HStack(alignment: .top, spacing: DS.Space.l) {
            LevelBadge(level: a.level)
            VStack(alignment: .leading, spacing: DS.Space.xs) {
                Text(a.label)
                    .font(DS.Font.bodyBold)
                    .foregroundStyle(DS.Palette.textPrimary)
                Text(a.text)
                    .font(DS.Font.caption)
                    .foregroundStyle(DS.Palette.textSecondary)
                    .lineLimit(2)
                Text(record.time)
                    .font(DS.Font.caption)
                    .foregroundStyle(DS.Palette.textSecondary)
            }
            Spacer(minLength: 0)
            Image(systemName: "chevron.right")
                .font(.system(size: 15, weight: .semibold))
                .foregroundStyle(DS.Palette.textSecondary)
                .padding(.top, 4)
        }
        .padding(.vertical, DS.Space.s)
        .contentShape(Rectangle())
    }
}
