import SwiftUI
import AppKit
import PhotosUI

// 화면 안쪽(...Content)을 iPhone 17 폭(402)으로 그려 screens/render/ 에 PNG로 둔다.
// 상태 막대 54, 상세 화면은 뒤로 꺾쇠만 있는 앱 바 44(가운데 제목 없음).

struct Frame<C: View>: View {
    var back = false
    var trailing: AnyView? = nil
    var bottom: AnyView? = nil
    @ViewBuilder var content: C
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Color.clear.frame(height: 54)
            if back {
                HStack {
                    Image(systemName: "chevron.left")
                        .font(.system(size: 22, weight: .semibold))
                        .foregroundStyle(DS.Palette.primary)
                        .padding(.leading, 16)
                    Spacer()
                    trailing?.padding(.trailing, 16)
                }
                .frame(height: 44)
                content.padding(.top, DS.Space.s)
            } else {
                content
            }
            if let bottom { bottom }
        }
        .frame(width: 402, alignment: .topLeading)
        .background(DS.Palette.bgBase)
        .environment(\.colorScheme, .light)
    }
}

let outDir = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "/tmp/jkr/out"

@MainActor func save<V: View>(_ name: String, _ v: V) {
    let r = ImageRenderer(content: v); r.scale = 1.5
    r.proposedSize = ProposedViewSize(width: 402, height: nil)
    guard let cg = r.cgImage else { print("NO", name); return }
    let rep = NSBitmapImageRep(cgImage: cg)
    try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "\(outDir)/\(name).png"))
    print("SHOT", name, cg.width, cg.height)
}

@MainActor func run() {
    let router = Router()
    let p = Binding<PhotosPickerItem?>(get: { nil }, set: { _ in })
    save("home", Frame { CheckHomeContent(photo: p, reading: false) }.environment(router))
    let r2 = Router(); r2.draft = Samples.text("family")
    save("home-reading", Frame { CheckHomeContent(photo: p, reading: true) }.environment(r2))
    for id in ["parcel", "real-parcel", "family", "real-health", "authority"] {
        let a = Engine.analyze(Samples.text(id))!
        save("result-\(id)", Frame(back: true, trailing: AnyView(ListenButton(analysis: a)),
                                   bottom: AnyView(ResultBottomBar(analysis: a))) { ResultContent(analysis: a) }.environment(router))
    }
    save("done", Frame { DoneListContent() })
    for c in Samples.done { save("done-\(c.id)", Frame(back: true) { DoneDetailContent(id: c.id) }) }
    save("history", Frame { HistoryContent() }.environment(router))
    save("family-list", Frame { FamilyListContent() }.environment(router))
    save("family-detail", Frame(back: true) { FamilyDetailContent(id: router.requests[0].id) }.environment(router))
    router.answer(router.requests[0].id, with: .stop)
    save("family-detail-replied", Frame(back: true) { FamilyDetailContent(id: router.requests[0].id) }.environment(router))
    // 가족에게 보낸 뒤 결과 화면(가족 답장 줄과 다른 문자 확인 단추)
    let sent = Engine.analyze(Samples.text("parcel"))!
    router.sendToFamily(sent)
    save("result-parcel-sent", Frame(back: true, trailing: AnyView(ListenButton(analysis: sent)),
                                     bottom: AnyView(ResultBottomBar(analysis: sent))) { ResultContent(analysis: sent) }.environment(router))
}
@main struct H { static func main() { MainActor.assumeIsolated { run() } } }
