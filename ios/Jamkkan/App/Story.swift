import Foundation

/// 시연 이야기. 어머니(어르신)가 수상한 문자를 확인하고 딸(가족)에게 보내 답을 받는 흐름이다.
/// 지난 확인과 가족 요청은 앱을 켤 때마다 이 값으로 시작하고 기기에 저장하지 않는다.
enum Story {
    static let elderName = "어머니"
    static let elderFullName = "박순자"
    /// 어르신 화면에서 부르는 가족(웹 시연 데이터 p01 과 같음)
    static let familyRel = "딸"
    static let familyName = "김민지"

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
            FamilyRequest(from: "어머니", name: elderFullName, time: "오늘 오전 9:14", at: minutesAgo(3), analysis: Engine.analyze(Samples.text("family"))!, reply: nil),
            FamilyRequest(from: "아버지", name: "김영철", time: "오늘 오전 8:03", at: minutesAgo(74), analysis: Engine.analyze(Samples.text("toll"))!, reply: nil),
            FamilyRequest(from: "어머니", name: elderFullName, time: "어제 오후 4:31", at: minutesAgo(60 * 20), analysis: Engine.analyze(Samples.text("real-parcel"))!, reply: .fine),
            FamilyRequest(from: "아버지", name: "김영철", time: "12월 8일", at: minutesAgo(60 * 24 * 3), analysis: Engine.analyze(Samples.text("authority"))!, reply: .stop)
        ]
    }

    private static func minutesAgo(_ m: Double) -> Date {
        Date().addingTimeInterval(-m * 60)
    }

    /// 몇 분 전, 몇 시간 전, 며칠 전. 웹 ElderScreens ago() 와 같은 규칙.
    static func ago(_ at: Date, now: Date = Date()) -> String {
        let m = max(0, Int((now.timeIntervalSince(at) / 60).rounded()))
        if m < 1 { return "방금" }
        if m < 60 { return "\(m)분 전" }
        let h = Int((Double(m) / 60).rounded())
        if h < 24 { return "\(h)시간 전" }
        return "\(Int((Double(h) / 24).rounded()))일 전"
    }

    static func now() -> String {
        let f = DateFormatter()
        f.locale = Locale(identifier: "ko_KR")
        f.dateFormat = "오늘 a h:mm"
        return f.string(from: Date())
    }
}
