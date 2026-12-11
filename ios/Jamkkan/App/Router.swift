import Observation
import SwiftUI

/// 탭 안에서 쌓이는 화면. 결과 화면은 판독 결과를 그대로 들고 간다.
enum Route: Hashable {
    case result(Analysis)
    case doneDetail(String)
    case familyDetail(UUID)
}

/// 아래 탭 네 개
enum Tab: String, CaseIterable, Hashable {
    case check, done, history, family

    var title: String {
        switch self {
        case .check: "확인"
        case .done: "이미 눌렀어요"
        case .history: "지난 확인"
        case .family: "가족"
        }
    }

    var symbol: String {
        switch self {
        case .check: "text.magnifyingglass"
        case .done: "hand.tap.fill"
        case .history: "clock.fill"
        case .family: "person.2.fill"
        }
    }
}

/// 시뮬레이터에서 바로 여는 화면 이름: -route <이름>
enum Screen: String {
    case home
    case homeFilled = "home-filled"
    case resultDanger = "result-danger"
    case resultOK = "result-ok"
    case done
    case doneDetail = "done-detail"
    case history
    case familyList = "family-list"
    case familyDetail = "family-detail"
}

/// 지난 확인 한 줄
struct CheckRecord: Identifiable, Hashable {
    let id = UUID()
    let time: String
    let analysis: Analysis
}

/// 가족 답장 세 가지
enum Reply: String, CaseIterable, Hashable {
    case stop, call, fine

    var text: String {
        switch self {
        case .stop: "누르지 마세요"
        case .call: "전화할게요"
        case .fine: "괜찮아요"
        }
    }
}

/// 어르신이 가족에게 보낸 확인 요청
struct FamilyRequest: Identifiable, Hashable {
    let id = UUID()
    /// 가족이 부르는 말(어머니, 아버지)
    let from: String
    /// 이름(확인 요청 머리줄)
    let name: String
    let time: String
    /// 보낸 시각(몇 분 전 표시)
    let at: Date
    let analysis: Analysis
    var reply: Reply?
    /// 답장한 시각
    var repliedAt: Date?

    /// 보낸 지 얼마나 됐는지. 웹 ago() 와 같은 규칙.
    func ago(now: Date = Date()) -> String { Story.ago(at, now: now) }
}

@Observable
final class Router {
    var tab: Tab = .check
    var checkPath: [Route] = []
    var donePath: [Route] = []
    var historyPath: [Route] = []
    var familyPath: [Route] = []

    /// 홈 입력 칸 글자
    var draft = ""
    var history: [CheckRecord] = Story.history()
    var requests: [FamilyRequest] = Story.requests()

    /// 문자를 판독하고 결과 화면을 연다.
    func check(_ text: String) {
        guard let a = Engine.analyze(text) else { return }
        history.insert(CheckRecord(time: Story.now(), analysis: a), at: 0)
        checkPath.append(.result(a))
    }

    func open(_ record: CheckRecord) {
        historyPath.append(.result(record.analysis))
    }

    /// 어르신 화면에서 가족에게 확인을 부탁한다(시연용 같은 앱 안 가족 탭으로 들어간다).
    func sendToFamily(_ a: Analysis) {
        guard request(for: a) == nil else { return }
        requests.insert(FamilyRequest(from: Story.elderName, name: Story.elderFullName, time: Story.now(), at: Date(), analysis: a, reply: nil), at: 0)
    }

    func request(for a: Analysis) -> FamilyRequest? {
        requests.first { $0.analysis.id == a.id }
    }

    func request(id: UUID) -> FamilyRequest? {
        requests.first { $0.id == id }
    }

    func answer(_ id: UUID, with reply: Reply) {
        guard let i = requests.firstIndex(where: { $0.id == id }) else { return }
        requests[i].reply = reply
        requests[i].repliedAt = Date()
    }

    /// 결과 화면에서 다른 문자를 확인하러 홈으로 돌아간다.
    func newCheck() {
        draft = ""
        checkPath = []
        historyPath = []
        tab = .check
    }

    func select(_ t: Tab) {
        tab = t
    }

    /// 시뮬레이터에서 화면 하나를 바로 열어 확인할 때 쓴다: -route <이름>
    static func launchScreen() -> Screen? {
        argument("-route").flatMap(Screen.init(rawValue:))
    }

    /// 결과 화면을 열자마자 내려갈 자리: -anchor <reasons|verify|actions>
    static func launchAnchor() -> String? {
        argument("-anchor")
    }

    private static func argument(_ name: String) -> String? {
        let args = ProcessInfo.processInfo.arguments
        guard let i = args.firstIndex(of: name), i + 1 < args.count else { return nil }
        return args[i + 1]
    }
}
