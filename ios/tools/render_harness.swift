import SwiftUI
import AppKit
import PhotosUI

struct Frame<C: View>: View {
    let title: String?
    let large: Bool
    @ViewBuilder var content: C
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Color.clear.frame(height: 54)
            if let title {
                if large {
                    Text(title).font(.system(size: 34, weight: .bold)).padding(.horizontal, 16).padding(.top, 6).padding(.bottom, 10)
                } else {
                    Text(title).font(.system(size: 17, weight: .semibold)).frame(maxWidth: .infinity).frame(height: 44)
                }
            }
            content
        }
        .frame(width: 402, alignment: .topLeading)
        .background(DS.Palette.bgBase)
        .environment(\.colorScheme, .light)
    }
}

struct Rows<C: View>: View {
    @ViewBuilder var content: C
    var body: some View {
        VStack(alignment: .leading, spacing: 0) { content }
            .padding(.vertical, 4)
            .background(Color.white, in: RoundedRectangle(cornerRadius: 26, style: .continuous))
            .padding(.horizontal, 16)
    }
}

@MainActor func save<V: View>(_ name: String, _ v: V) {
    let r = ImageRenderer(content: v); r.scale = 1.5
    r.proposedSize = ProposedViewSize(width: 402, height: nil)
    guard let cg = r.cgImage else { print("NO", name); return }
    let rep = NSBitmapImageRep(cgImage: cg)
    try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "/tmp/jkr/out/\(name).png"))
    print("SHOT", name, cg.width, cg.height)
}

@MainActor func run() {
    let router = Router()
    let p = Binding<PhotosPickerItem?>(get: { nil }, set: { _ in })
    save("home", Frame(title: "문자 확인", large: true) { CheckHomeContent(photo: p, reading: false) }.environment(router))
    let r2 = Router(); r2.draft = Samples.text("family")
    save("home-reading", Frame(title: "문자 확인", large: true) { CheckHomeContent(photo: p, reading: true) }.environment(r2))
    for id in ["parcel", "real-parcel", "family", "real-health", "authority"] {
        let a = Engine.analyze(Samples.text(id))!
        save("result-\(id)", Frame(title: "판독 결과", large: false) { ResultContent(analysis: a) }.environment(router))
    }
    save("done", Frame(title: "이미 눌렀어요", large: true) { Rows { ForEach(Samples.done) { c in DoneRow(c: c).padding(.horizontal, 16) } } })
    for c in Samples.done { save("done-\(c.id)", Frame(title: "할 일", large: false) { DoneDetailContent(id: c.id) }) }
    save("history", Frame(title: "지난 확인", large: true) { Rows { ForEach(router.history) { HistoryRow(record: $0).padding(.horizontal, 16) } } }.environment(router))
    save("family-list", Frame(title: "가족 요청", large: true) { Rows { ForEach(router.requests) { FamilyRow(r: $0).padding(.horizontal, 16) } } }.environment(router))
    save("family-detail", Frame(title: "확인 요청", large: false) { FamilyDetailContent(id: router.requests[0].id) }.environment(router))
    router.answer(router.requests[0].id, with: .stop)
    save("family-detail-replied", Frame(title: "확인 요청", large: false) { FamilyDetailContent(id: router.requests[0].id) }.environment(router))
    router.sendToFamily(Engine.analyze(Samples.text("parcel"))!)
}
@main struct H { static func main() { MainActor.assumeIsolated { run() } } }
