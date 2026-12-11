import PhotosUI
import SwiftUI

// 어르신 화면: 문자 확인 홈, 판독 결과, 이미 눌렀어요, 지난 확인.
// 배치는 웹 client/src/mobile/elder/ElderScreens.jsx 와 같다.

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
        .rootChrome("잠깐")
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

/// 홈 화면 안쪽(큰 제목, 입력 카드, 단추, 연습용 문자)
struct CheckHomeContent: View {
    @Environment(Router.self) private var router
    @Binding var photo: PhotosPickerItem?
    var reading: Bool
    @FocusState private var focused: Bool

    /// 웹과 같은 연습용 문자: 예시 앞 여섯 개와 진짜 문자 두 개
    private var practice: [Sample] { Array(Samples.all.prefix(6)) + Array(Samples.all.dropFirst(10)) }

    var body: some View {
        @Bindable var router = router
        VStack(alignment: .leading, spacing: 0) {
            LargeTitleHeader(title: "잠깐") {
                if !router.draft.isEmpty {
                    Button("지우기") { router.draft = "" }
                        .font(DS.Font.button.font)
                        .foregroundStyle(DS.Palette.primary)
                        .frame(minHeight: DS.Size.touch)
                }
            }

            PageStack {
                Card {
                    Text("받은 문자")
                        .jamText(DS.Font.cardTitle)
                        .foregroundStyle(DS.Palette.textPrimary)
                        .accessibilityHidden(true)
                    TextEditor(text: $router.draft)
                        .font(DS.Font.body.font)
                        .lineSpacing(DS.Font.body.line - DS.Font.body.size * 1.193)
                        .foregroundStyle(DS.Palette.textPrimary)
                        .scrollContentBackground(.hidden)
                        .background(Color.clear)
                        .focused($focused)
                        .frame(minHeight: 140)
                        // 글자 칸 자체 여백(좌우 5, 위아래 8)을 지워 글자 시작선을 32에 맞춘다.
                        .padding(.horizontal, -5)
                        .padding(.vertical, -8)
                        .accessibilityLabel("받은 문자")
                }

                HStack(spacing: DS.Space.m) {
                    Button {
                        #if os(iOS)
                        if let s = UIPasteboard.general.string { router.draft = s }
                        #endif
                    } label: {
                        Label("붙여넣기", systemImage: "doc.on.clipboard")
                    }
                    .buttonStyle(BigButtonStyle(tone: .surface))

                    PhotosPicker(selection: $photo, matching: .images) {
                        Label("사진으로", systemImage: "camera")
                    }
                    .buttonStyle(BigButtonStyle(tone: .surface))
                    .disabled(reading)
                }

                Button {
                    focused = false
                    router.check(router.draft)
                } label: {
                    ZStack {
                        Text("문자 확인").opacity(reading ? 0 : 1)
                        HStack(spacing: DS.Space.s) {
                            ProgressView().tint(DS.Palette.textInverse)
                            Text("사진 글자를 읽고 있어요")
                        }
                        .opacity(reading ? 1 : 0)
                    }
                }
                .buttonStyle(BigButtonStyle())
                .disabled(router.draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || reading)

                ListCard(title: "연습용 문자") {
                    ForEach(practice) { s in
                        Button {
                            router.draft = s.text
                        } label: {
                            ListRow(title: s.title, chevron: true)
                        }
                        .buttonStyle(RowPressStyle())
                    }
                }
            }
        }
    }
}

// MARK: 판독 결과

struct ResultView: View {
    let analysis: Analysis

    var body: some View {
        ScrollViewReader { proxy in
            ScrollView {
                ResultContent(analysis: analysis)
                    .padding(.top, DS.Space.s)
            }
            .onAppear {
                if let anchor = Router.launchAnchor() {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { proxy.scrollTo(anchor, anchor: .top) }
                }
            }
        }
        .safeAreaInset(edge: .bottom, spacing: 0) { ResultBottomBar(analysis: analysis) }
        .detailChrome("확인 결과")
        .toolbar {
            ToolbarItem(placement: .primaryAction) { ListenButton(analysis: analysis) }
        }
        .onDisappear { Speaker.shared.stop() }
    }
}

/// 앱 바 오른쪽 듣기 단추(파랑 글자)
struct ListenButton: View {
    let analysis: Analysis
    @State private var speaker = Speaker.shared

    var body: some View {
        Button { speaker.toggle(analysis) } label: {
            HStack(spacing: DS.Space.xs) {
                Image(systemName: speaker.speaking ? "stop.fill" : "speaker.wave.2.fill")
                    .font(.system(size: 18, weight: .semibold))
                Text(speaker.speaking ? "멈춤" : "듣기")
                    .font(DS.Font.button.font)
            }
            .foregroundStyle(DS.Palette.primary)
            .frame(minHeight: DS.Size.touch)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(speaker.speaking ? "멈춤" : "듣기")
    }
}

/// 결과 화면 안쪽: 판정과 지금 할 일, 가족 답장, 수상한 부분, 전화와 이미 눌렀어요
struct ResultContent: View {
    let analysis: Analysis
    @Environment(Router.self) private var router

    var body: some View {
        let a = analysis
        let sent = router.request(for: a)
        PageStack {
            VerdictCard(analysis: a, steps: a.actions)
                .id("actions")

            if let sent {
                ListCard {
                    if let reply = sent.reply {
                        ListRow(icon: "arrowshape.turn.up.left.fill", title: "\(Story.familyRel): \(reply.text)",
                                subtitle: "\(Story.familyName)님, \(Story.ago(sent.repliedAt ?? sent.at))")
                    } else {
                        ListRow(icon: "arrowshape.turn.up.left.fill", title: "\(Story.familyRel)에게 보냈어요", subtitle: "답장을 기다리는 중")
                    }
                }
            }

            EvidenceCard(analysis: a)
                .id("reasons")

            ListCard {
                if a.tel, let url = URL(string: "tel:118") {
                    Link(destination: url) {
                        ListRow(icon: "phone.fill", title: "118 상담 전화", subtitle: "한국인터넷진흥원, 무료")
                    }
                    .buttonStyle(RowPressStyle())
                }
                Button { router.select(.done) } label: {
                    ListRow(icon: "exclamationmark.shield.fill", title: "이미 눌렀어요", chevron: true)
                }
                .buttonStyle(RowPressStyle())
            }
            .id("end")
        }
    }
}

/// 결과 화면 아래 고정 단추 하나: 가족에게 보내기, 보낸 뒤에는 다른 문자 확인
struct ResultBottomBar: View {
    let analysis: Analysis
    @Environment(Router.self) private var router

    var body: some View {
        Group {
            if router.request(for: analysis) == nil {
                Button("\(Story.familyRel)에게 보내기") {
                    withAnimation(DS.Motion.standard) { router.sendToFamily(analysis) }
                }
            } else {
                Button("다른 문자 확인") { router.newCheck() }
            }
        }
        .buttonStyle(BigButtonStyle())
        .padding(DS.Space.page)
        .frame(maxWidth: .infinity)
        .background(DS.Palette.bgBase)
    }
}

// MARK: 이미 눌렀어요

struct DoneListView: View {
    var body: some View {
        ScrollView { DoneListContent() }
            .rootChrome("이미 눌렀어요")
    }
}

struct DoneListContent: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            LargeTitleHeader(title: "이미 눌렀어요")
            PageStack {
                ListCard {
                    ForEach(Samples.done) { c in
                        NavigationLink(value: Route.doneDetail(c.id)) {
                            DoneRow(c: c)
                        }
                        .buttonStyle(RowPressStyle())
                    }
                }
            }
        }
    }
}

struct DoneRow: View {
    let c: DoneCase

    var body: some View {
        ListRow(icon: symbol(c.id), title: c.title, chevron: true)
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
        ScrollView {
            DoneDetailContent(id: id)
                .padding(.top, DS.Space.s)
        }
        .detailChrome("할 일")
    }
}

struct DoneDetailContent: View {
    let id: String

    var body: some View {
        let c = Samples.done.first { $0.id == id } ?? Samples.done[0]
        PageStack {
            Text(c.title)
                .jamText(DS.Font.pageTitle)
                .foregroundStyle(DS.Palette.textPrimary)
                .fixedSize(horizontal: false, vertical: true)
                .padding(.horizontal, DS.Space.card)
                .accessibilityAddTraits(.isHeader)
            Card { NumberedList(items: c.steps) }
            if let url = URL(string: "tel:\(c.tel)") {
                Link(destination: url) {
                    Label(c.telLabel, systemImage: "phone.fill")
                }
                .buttonStyle(BigButtonStyle())
            }
        }
    }
}

// MARK: 지난 확인

struct HistoryView: View {
    var body: some View {
        ScrollView { HistoryContent() }
            .rootChrome("지난 확인")
    }
}

struct HistoryContent: View {
    @Environment(Router.self) private var router

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            LargeTitleHeader(title: "지난 확인")
            PageStack {
                ListCard {
                    ForEach(router.history) { r in
                        Button { router.open(r) } label: {
                            HistoryRow(record: r)
                        }
                        .buttonStyle(RowPressStyle())
                    }
                }
            }
        }
    }
}

struct HistoryRow: View {
    let record: CheckRecord

    var body: some View {
        let a = record.analysis
        ListRow(title: a.summary.isEmpty ? a.label : a.summary, subtitle: record.time, chevron: true) {
            LevelTag(level: a.level)
        }
    }
}
