import Foundation

/// 시연 이야기. 어머니(어르신)가 수상한 문자를 확인하고 딸(가족)에게 보내 답을 받는 흐름이다.
/// 지난 확인과 가족 요청은 앱을 켤 때마다 이 값으로 시작하고 기기에 저장하지 않는다.
enum Story {
    static let elderName = "어머니"

    static func history() -> [CheckRecord] {
        [
            CheckRecord(time: "오늘 오전 9:12", analysis: Engine.analyze(Samples.text("traffic"))!),
            CheckRecord(time: "어제 오후 4:30", analysis: Engine.analyze(Samples.text("real-parcel"))!),
            CheckRecord(time: "12월 8일", analysis: Engine.analyze(Samples.text("health"))!),
            CheckRecord(time: "12월 5일", analysis: Engine.analyze(Samples.text("real-health"))!)
        ]
    }

    static func requests() -> [FamilyRequest] {
        [
            FamilyRequest(from: "어머니", time: "오늘 오전 9:14", analysis: Engine.analyze(Samples.text("family"))!, reply: nil),
            FamilyRequest(from: "아버지", time: "오늘 오전 8:03", analysis: Engine.analyze(Samples.text("toll"))!, reply: nil),
            FamilyRequest(from: "어머니", time: "어제 오후 4:31", analysis: Engine.analyze(Samples.text("real-parcel"))!, reply: .fine),
            FamilyRequest(from: "아버지", time: "12월 8일", analysis: Engine.analyze(Samples.text("authority"))!, reply: .stop)
        ]
    }

    static func now() -> String {
        let f = DateFormatter()
        f.locale = Locale(identifier: "ko_KR")
        f.dateFormat = "오늘 a h:mm"
        return f.string(from: Date())
    }
}
