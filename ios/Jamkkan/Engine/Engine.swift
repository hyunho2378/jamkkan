import Foundation

// 문자 판독 엔진. 웹 v1/engine.js 의 analyze, defang 을 그대로 옮겼다.
// 분류와 패턴, 점수, 등급 문구, 이유 문장은 웹과 한 글자도 다르지 않게 둔다(PLAN.md 판독 등급 문구).
// 위치 값은 웹과 같은 UTF-16 기준(NSRange)이다.

enum Level: String, Hashable {
    case danger, doubt, care, ok
}

enum MarkKind: Hashable {
    case url, urlOK, warn
}

struct Mark: Hashable {
    let range: NSRange
    let kind: MarkKind
}

struct Analysis: Hashable, Identifiable {
    let id = UUID()
    let score: Int
    let level: Level
    let label: String
    let inst: String
    let summary: String
    let category: String?
    let catScam: String?
    let reasons: [String]
    let verify: String
    let actions: [String]
    let marks: [Mark]
    let text: String
    let tel: Bool
}

enum Engine {
    private static func re(_ p: String, _ i: Bool = false) -> NSRegularExpression {
        // 패턴은 고정 문자열이라 실패하지 않는다.
        try! NSRegularExpression(pattern: p, options: i ? [.caseInsensitive] : [])
    }

    static let official = ["go.kr", "nhis.or.kr", "kisa.or.kr", "boho.or.kr", "fss.or.kr", "naver.com", "kakao.com", "kakaocorp.com",
                           "coupang.com", "ex.co.kr", "cjlogistics.com", "hanjin.com", "lotteglogis.com", "toss.im", "kbstar.com", "shinhan.com",
                           "wooribank.com", "hanabank.com", "nonghyup.com", "kakaobank.com"]
    static let short = ["bit.ly", "me2.do", "han.gl", "vo.la", "url.kr", "buly.kr", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly",
                        "rb.gy", "j.mp", "ow.ly", "shorturl.at", "lrl.kr", "zrr.kr", "gg.gg", "bitly.ws", "tiny.one", "o.cx"]
    static let riskyTLD = ["xyz", "top", "cc", "vip", "shop", "icu", "cfd", "click", "live", "site", "online", "buzz", "cyou", "sbs",
                           "rest", "monster", "work", "cam", "fun", "ink", "pw", "tk", "ml", "ga", "cf", "gq", "co", "link", "life", "store"]
    static let look = ["efine", "nhis", "hometax", "epost", "coupang", "naver", "kakao", "toss", "kbstar", "shinhan", "woori", "hanjin",
                       "lotte", "police", "gov", "korea", "nts", "insure", "bank", "card", "cjlogis", "hipass", "toll", "delivery", "parcel"]
    static let allowedNumbers = ["15771000", "118", "112", "1332", "1335", "120", "126"]

    struct Category {
        let key: String
        let scam: String
        let plain: String
        let w: Double
        let min: Int
        let always: Bool
        let pats: [NSRegularExpression]
        let verify: String
    }

    // 웹 CATS 와 같은 순서. 동점이면 이 순서가 앞선 쪽이 이긴다.
    static let cats: [Category] = [
        Category(key: "parcel", scam: "택배 사칭 문자", plain: "택배 안내", w: 20, min: 1, always: false,
                 pats: [re("택배|배송|송장|운송장|미배송|반송|물품|소포|우체국|대한통운|한진|롯데택배|로젠"), re("주소지?\\s*(?:확인|불일치|오류|변경)"), re("도착|주문하신")],
                 verify: "보낸 쇼핑몰 앱의 주문내역이나 택배사 공식 앱에서 송장번호를 직접 조회해요. 주문한 적이 없다면 그대로 지워요."),
        Category(key: "traffic", scam: "교통 범칙금 사칭 문자", plain: "교통 안내", w: 30, min: 1, always: false,
                 pats: [re("범칙금|과태료"), re("교통|위반|단속|주정차|이파인|교통민원"), re("통지서|고지서|납부\\s*기한")],
                 verify: "주소창에 efine.go.kr을 직접 입력해 최근단속내역을 확인해요. 이파인 문자 통지에는 링크를 누르게 하는 기능이 없어요."),
        Category(key: "health", scam: "건강보험 사칭 문자", plain: "건강보험 안내", w: 25, min: 1, always: false,
                 pats: [re("건강보험|건보|국민연금|요양"), re("건강검진|검진\\s*(?:대상|기관)"), re("진료비|보험료")],
                 verify: "건강보험공단 대표전화 1577-1000으로 전화하거나 nhis.or.kr을 직접 열어 확인해요."),
        Category(key: "tax", scam: "세금 환급 사칭 문자", plain: "세금 안내", w: 25, min: 1, always: false,
                 pats: [re("국세청|홈택스|세무"), re("연말정산|환급금|체납|세금")],
                 verify: "홈택스(hometax.go.kr)를 주소창에 직접 입력해 환급 내역이나 체납 내역을 확인해요."),
        Category(key: "family", scam: "가족이나 지인 사칭 문자", plain: "가족 연락", w: 45, min: 2, always: true,
                 pats: [re("엄마|아빠|어머니|아버지|아들|딸|할머니|할아버지|삼촌|이모|고모"),
                        re("폰\\s*(?:이|이가)?\\s*(?:고장|액정|파손|깨)|액정|핸드폰\\s*(?:번호\\s*)?(?:바뀌|변경|고장|분실)|새\\s*번호|번호\\s*(?:바뀌|변경)|친구\\s*폰"),
                        re("대신\\s*(?:결제|입금|보내)|급하게\\s*(?:돈|부탁)|부탁(?:이|할)\\s*(?:있|게)|도와\\s*줘"),
                        re("상품권|기프트|핀\\s*번호")],
                 verify: "문자를 보낸 번호가 아니라 원래 저장해 둔 번호로 직접 전화해요. 가능하면 영상통화로 얼굴을 확인해요."),
        Category(key: "ceremony", scam: "경조사 사칭 문자", plain: "경조사 안내", w: 25, min: 1, always: false,
                 pats: [re("부고|부음|별세|장례|빈소|모친상|부친상"), re("청첩장|결혼식|돌잔치|초대장|모바일\\s*초대")],
                 verify: "알려 준 분께 원래 알고 있던 번호로 직접 전화해 확인해요."),
        Category(key: "finance", scam: "금융 사칭 문자", plain: "금융 안내", w: 25, min: 1, always: false,
                 pats: [re("카드\\s*(?:승인|정지|결제)|해외\\s*결제|결제\\s*승인|승인\\s*(?:완료|내역)"), re("대출|저금리|한도|정부지원\\s*대출"), re("은행|농협|카드사|계좌")],
                 verify: "카드 뒷면이나 은행 앱에 적힌 대표번호로 직접 전화해 확인해요. 문자에 적힌 번호로는 걸지 않아요."),
        Category(key: "authority", scam: "수사기관 사칭 문자", plain: "수사기관 안내", w: 50, min: 2, always: true,
                 pats: [re("검찰|검사|경찰|금융감독원|금감원|법원|형사"), re("수사|사건|연루|출석|소환"), re("명의\\s*도용|계좌\\s*동결|대포통장|범죄")],
                 verify: "112에 전화하거나 기관 대표번호를 직접 찾아 확인해요. 문자에 적힌 번호로는 걸지 않아요."),
        Category(key: "invest", scam: "투자 권유 문자", plain: "투자 안내", w: 40, min: 2, always: true,
                 pats: [re("리딩|종목|상한가|급등|코인|주식"), re("수익|투자|고수익|원금\\s*보장"), re("VIP|무료\\s*(?:추천|상담|체험)|단톡|오픈\\s*채팅", true)],
                 verify: "처음 보는 대화방에는 들어가지 않아요. 금융감독원 금융소비자정보포털(fine.fss.or.kr)에서 등록된 업체인지 확인해요."),
        Category(key: "subsidy", scam: "정부 지원금 사칭 문자", plain: "지원금 안내", w: 25, min: 1, always: false,
                 pats: [re("지원금|재난지원|정부지원|보조금|바우처|민생"), re("신청\\s*(?:마감|기한)|대상자")],
                 verify: "정부24(gov.kr)를 주소창에 직접 입력해 내가 받을 수 있는 지원금인지 확인해요."),
        Category(key: "toll", scam: "통행료 사칭 문자", plain: "통행료 안내", w: 30, min: 1, always: false,
                 pats: [re("통행료|하이패스|미납\\s*통행|톨게이트|도로공사")],
                 verify: "한국도로공사 공식 앱이나 ex.co.kr을 직접 열어 미납 내역을 확인해요."),
        Category(key: "account", scam: "계정 보안 사칭 문자", plain: "계정 안내", w: 25, min: 1, always: false,
                 pats: [re("로그인|계정|비밀번호\\s*(?:변경|재설정)"), re("해킹|이상\\s*접속|해외\\s*(?:에서|로그인)|본인\\s*(?:확인|인증)")],
                 verify: "문자 링크 말고 평소 쓰던 앱을 직접 열어 알림과 로그인 기록을 확인해요."),
        Category(key: "prize", scam: "당첨 사칭 문자", plain: "이벤트 안내", w: 20, min: 1, always: false,
                 pats: [re("당첨|경품|추첨"), re("이벤트|쿠폰|상품권|무료\\s*(?:증정|지급)")],
                 verify: "응모한 적이 없으면 그대로 지워요. 응모했다면 이벤트를 연 곳의 공식 앱에서 확인해요.")
    ]
    static let genericVerify = "문자에 적힌 주소와 전화번호 말고, 원래 알고 있던 공식 주소나 전화번호로 직접 확인해요."

    static let urgency = re("오늘\\s*(?:까지|중)|즉시|지금\\s*바로|긴급|급하게|급해|빨리|마지막|최종\\s*(?:안내|통보)|24시간|정지|압류|동결|차단|해지|불이익|가산금|미납|반송|만료|기한")
    static let money = re("입금|송금|납부|결제|계좌|이체")
    static let cred = re("주민(?:등록)?\\s*번호|인증\\s*번호|비밀번호|보안\\s*카드|카드\\s*번호|OTP|신분증|CVC|CVV", true)
    static let app = re("앱\\s*설치|어플\\s*설치|설치\\s*(?:하|후|바|해)|\\.apk|apk|업데이트\\s*(?:하|후)", true)
    static let remote = re("원격|팀뷰어|퀵서포트|AnyDesk|애니데스크", true)
    static let messenger = re("오픈\\s*채팅|카카오톡\\s*(?:추가|친구|채널|입장)|텔레\\s*그램|라인\\s*(?:추가|친구)|단톡|채팅방")
    static let gift = re("상품권|기프트|핀\\s*번호")
    static let callback = re("연락|전화|문의|상담")
    static let phone = re("0\\d{1,2}[- ]?\\d{3,4}[- ]?\\d{4}|1[5-9]\\d{2}[- ]?\\d{4}")
    static let urlRE = re("(?:https?://)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\.)+[a-z]{2,}(?::\\d+)?(?:/[^\\s)\\]]*)?", true)
    static let ipRE = re("\\b\\d{1,3}(?:\\.\\d{1,3}){3}\\b")

    struct Hit {
        let s: Int
        let e: Int
        let t: String
    }

    private static func findAll(_ r: NSRegularExpression, _ text: String) -> [Hit] {
        let ns = text as NSString
        return r.matches(in: text, range: NSRange(location: 0, length: ns.length)).map {
            Hit(s: $0.range.location, e: $0.range.location + $0.range.length, t: ns.substring(with: $0.range))
        }
    }

    private static func test(_ r: NSRegularExpression, _ text: String) -> Bool {
        r.firstMatch(in: text, range: NSRange(location: 0, length: (text as NSString).length)) != nil
    }

    private static func hostOf(_ u: String) -> String {
        let noScheme = u.replacingOccurrences(of: "^https?://", with: "", options: [.regularExpression, .caseInsensitive])
        let head = noScheme.split(omittingEmptySubsequences: false, whereSeparator: { "/?#:".contains($0) }).first.map(String.init) ?? noScheme
        return head.lowercased()
    }

    private static func isSub(_ host: String, _ d: String) -> Bool {
        host == d || host.hasSuffix("." + d)
    }

    private static func isOfficial(_ host: String) -> Bool {
        official.contains { isSub(host, $0) }
    }

    private struct URLItem {
        let s: Int
        let e: Int
        let host: String
        let ip: Bool
    }

    private enum NoteKind {
        case official, unknown, ip, short, tld(String), look
    }

    static func analyze(_ raw: String) -> Analysis? {
        let text = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        if text.isEmpty { return nil }
        let ns = text as NSString
        var reasons: [String] = []
        var marks: [Mark] = []
        var score: Double = 0

        // 주소 찾기
        var urls: [URLItem] = []
        for m in findAll(urlRE, text) {
            let t = m.t.replacingOccurrences(of: "[.,;)\\]]+$", with: "", options: .regularExpression)
            if m.s > 0, ns.substring(with: NSRange(location: m.s - 1, length: 1)) == "@" { continue }
            let first = t.components(separatedBy: "/").first ?? t
            if first.range(of: "[a-z]", options: [.regularExpression, .caseInsensitive]) == nil { continue }
            urls.append(URLItem(s: m.s, e: m.s + (t as NSString).length, host: hostOf(t), ip: false))
        }
        for m in findAll(ipRE, text) {
            let whole = m.t.range(of: "^\\d{1,3}(\\.\\d{1,3}){3}$", options: .regularExpression) != nil
            if whole, !urls.contains(where: { $0.s <= m.s && $0.e >= m.e }) {
                urls.append(URLItem(s: m.s, e: m.e, host: m.t, ip: true))
            }
        }

        // 주제 찾기
        struct CatHit { let i: Int; let n: Int; let w: Double }
        var hits: [CatHit] = []
        for (i, c) in cats.enumerated() {
            let n = c.pats.filter { test($0, text) }.count
            if n >= c.min { hits.append(CatHit(i: i, n: n, w: c.w)) }
        }
        hits.sort { a, b in
            if a.n != b.n { return a.n > b.n }
            if a.w != b.w { return a.w > b.w }
            return a.i < b.i
        }
        let primary: Category? = hits.first.map { cats[$0.i] }

        // 신호
        let sUrg = findAll(urgency, text)
        let sMoney = findAll(money, text)
        let sCred = findAll(cred, text)
        let sApp = findAll(app, text)
        let sRemote = findAll(remote, text)
        let sMsg = findAll(messenger, text)
        let sGift = findAll(gift, text)
        let sPhone = findAll(phone, text)
        let phonesBad = sPhone.filter { !allowedNumbers.contains($0.t.filter(\.isNumber)) }
        let callbackAsk = !phonesBad.isEmpty && test(callback, text)

        // 주소 점검
        var urlRisk = false
        var anyUrlBad = false
        var notes: [(NoteKind, String)] = []
        for (i, u) in urls.enumerated() {
            let off = !u.ip && isOfficial(u.host)
            let tld = u.host.components(separatedBy: ".").last ?? ""
            let isShort = short.contains { isSub(u.host, $0) }
            let risky = !off && riskyTLD.contains(tld)
            let lookalike = !off && !isShort && (look.contains { u.host.contains($0) } || u.host.range(of: "^(?:cj|lg|kt|sk|nh|kb)[-.0-9]", options: .regularExpression) != nil)
            var local: Double = 0
            if off {
                notes.append((.official, u.host))
            } else {
                anyUrlBad = true
                urlRisk = true
                local += i == 0 ? 30 : 5
                if !u.ip && !isShort { notes.append((.unknown, u.host)) }
                if u.ip { local += 30; notes.append((.ip, u.host)) }
                if isShort { local += 20; notes.append((.short, u.host)) }
                if risky { local += 15; notes.append((.tld(tld), u.host)) }
                if lookalike { local += 45; notes.append((.look, u.host)) }
            }
            score += local
            marks.append(Mark(range: NSRange(location: u.s, length: u.e - u.s), kind: off ? .urlOK : .url))
        }
        let strong = !sCred.isEmpty || !sApp.isEmpty || !sRemote.isEmpty || !sMsg.isEmpty || !sGift.isEmpty || callbackAsk
        if !anyUrlBad && !urls.isEmpty && !(strong || (primary?.always ?? false)) { score -= 20 }
        if let c = primary {
            var w = c.w
            if !(c.always || urlRisk || strong) { w *= 0.5 }
            score += w
            if urlRisk || strong { score += Double(min(2, max(0, hits.count - 1)) * 5) }
        }
        let urg = sUrg.count
        if urg > 0 { score += 15 + (urg >= 3 ? 5 : 0) }
        if !sMoney.isEmpty && (primary != nil || urlRisk) { score += 10 }
        if !sCred.isEmpty { score += 30 }
        if !sApp.isEmpty { score += 35 }
        if !sRemote.isEmpty { score += 50 }
        if !sMsg.isEmpty { score += 30 }
        if !sGift.isEmpty { score += 25 }
        if callbackAsk { score += 15 }
        if score < 0 { score = 0 }
        let finalScore = Int((score).rounded(.toNearestOrAwayFromZero))

        for group in [sUrg, sCred, sApp, sRemote, sMsg, sGift] {
            for m in group { marks.append(Mark(range: NSRange(location: m.s, length: m.e - m.s), kind: .warn)) }
        }
        if callbackAsk {
            for m in phonesBad { marks.append(Mark(range: NSRange(location: m.s, length: m.e - m.s), kind: .warn)) }
        }

        // 이유 문장
        for (kind, host) in notes {
            switch kind {
            case .look: reasons.append("주소 \(host)는 공식 이름을 넣어 비슷하게 만든 주소로 보여요.")
            case .short: reasons.append("주소 \(host)는 짧게 줄인 주소라서 어디로 가는지 알 수 없어요.")
            case .ip: reasons.append("이름 없이 숫자로만 된 주소(\(host))예요. 정상적인 기관은 이런 주소를 쓰지 않아요.")
            case let .tld(t): reasons.append("주소 끝 .\(t)는 일반 기관이 거의 쓰지 않는 끝말이에요.")
            case .unknown: reasons.append("주소 \(host)는 공식 주소 목록에 없어요.")
            case .official: reasons.append("주소 \(host)는 공식 주소로 보여요. 그래도 링크 대신 앱이나 직접 입력으로 열어요.")
            }
        }
        if primary?.key == "family" { reasons.append("가족이나 지인을 부르며 급한 부탁을 해요. 문자를 보낸 번호가 아니라 원래 알던 번호로 확인해야 해요.") }
        if primary?.key == "authority" { reasons.append("수사기관이라며 겁을 줘요. 문자에 적힌 번호로 연락하지 말고 직접 찾은 대표번호로 확인해요.") }
        if primary?.key == "invest" { reasons.append("수익을 내세워 대화방으로 불러요. 처음 보는 방은 들어가지 않아요.") }
        if urg > 0 { reasons.append("재촉하는 말(\(sUrg[0].t))이 들어 있어요. 서두르게 만들어 생각할 틈을 없애는 방식이에요.") }
        if !sCred.isEmpty { reasons.append("개인정보(\(sCred[0].t))를 물어요. 문자 링크로는 이런 정보를 입력하지 않아요.") }
        if !sRemote.isEmpty { reasons.append("원격으로 폰을 다루는 앱을 말해요. 정부기관과 금융회사는 문자나 전화로 원격제어 앱 설치를 요구하지 않아요.") }
        if !sApp.isEmpty { reasons.append("앱 설치를 시켜요. 앱은 문자 링크가 아니라 공식 앱스토어에서만 받아요.") }
        if !sGift.isEmpty { reasons.append("상품권이나 핀 번호를 말해요. 상품권 번호는 한 번 알려 주면 되찾기 어려워요.") }
        if !sMsg.isEmpty { reasons.append("카카오톡 같은 대화방으로 옮겨 가자고 해요. 대화방에서 돈이나 정보를 요구하는 일이 많아요.") }
        if callbackAsk { reasons.append("문자에 적힌 전화번호(\(phonesBad[0].t))로 연락하라고 해요. 그 번호로는 걸지 않아요.") }
        if let c = primary, !anyUrlBad, !strong, urg == 0 { reasons.append("주제는 \(c.plain) 같지만 링크와 요구가 없어서 위험 신호는 약해요.") }

        let level: Level = finalScore >= 70 ? .danger : finalScore >= 40 ? .doubt : finalScore >= 15 ? .care : .ok
        let summary: String
        switch (level, primary) {
        case (.ok, let c?): summary = "\(c.plain)처럼 보여요."
        case (.ok, nil): summary = "눈에 띄는 위험 신호를 찾지 못했어요."
        case (.care, let c?): summary = "\(c.plain)처럼 보이지만 확인이 필요해요."
        case (_, let c?): summary = "\(c.scam)로 보여요."
        default: summary = "출처를 알 수 없는 주소가 들어 있어요."
        }
        let actions: [String]
        switch level {
        case .danger, .doubt: actions = ["링크를 누르지 않고 답장이나 전화도 하지 않아요.", "가족에게 먼저 보여 줘요.", "스팸으로 신고하고 문자를 지워요. 118에 물어볼 수도 있어요."]
        case .care: actions = ["아래 확인 방법으로 직접 확인해요.", "확인이 어려우면 가족에게 보여 줘요.", "확신이 없으면 링크를 누르지 않아요."]
        case .ok: actions = ["링크가 있다면 누르기보다 앱이나 공식 주소로 열어요.", "모르는 요구가 나오면 그때 다시 확인해요."]
        }

        return Analysis(
            score: finalScore, level: level, label: Self.label(level), inst: Self.inst(level), summary: summary,
            category: primary?.key, catScam: primary?.scam, reasons: Array(reasons.prefix(7)),
            verify: primary?.verify ?? genericVerify, actions: actions, marks: marks, text: text,
            tel: level == .danger || level == .doubt
        )
    }

    static func label(_ l: Level) -> String {
        switch l {
        case .danger: "위험해요"
        case .doubt: "의심스러워요"
        case .care: "조심하세요"
        case .ok: "위험 신호가 없어요"
        }
    }

    static func inst(_ l: Level) -> String {
        switch l {
        case .danger: "누르지 말고 지워요."
        case .doubt: "누르지 말고 가족에게 먼저 보여 줘요."
        case .care: "링크 대신 직접 확인해요."
        case .ok: "그래도 링크보다 앱이나 공식 주소로 직접 확인하면 가장 안전해요."
        }
    }

    /// 가족에게 보낼 때 링크가 눌리지 않도록 주소를 가린다.
    static func defang(_ text: String) -> String {
        let ns = text as NSString
        var out = ""
        var pos = 0
        for m in urlRE.matches(in: text, range: NSRange(location: 0, length: ns.length)) {
            out += ns.substring(with: NSRange(location: pos, length: m.range.location - pos))
            var u = ns.substring(with: m.range)
            if let r = u.range(of: "^https?://", options: [.regularExpression, .caseInsensitive]) {
                u.replaceSubrange(r, with: u[r].replacingOccurrences(of: "http", with: "hxxp"))
            }
            out += u.replacingOccurrences(of: ".", with: "[.]")
            pos = m.range.location + m.range.length
        }
        out += ns.substring(from: pos)
        return out
    }
}
