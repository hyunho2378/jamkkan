import Foundation

// 예시 문자와 이미 눌렀을 때 할 일. 웹 v1/engine.js SAMPLES, DONE 과 같다.

struct Sample: Identifiable, Hashable {
    let id: String
    let title: String
    let text: String
}

struct DoneCase: Identifiable, Hashable {
    let id: String
    let title: String
    let steps: [String]
    let tel: String
    let telLabel: String
}

enum Samples {
    static let all: [Sample] = [
        Sample(id: "parcel", title: "택배 주소 확인", text: "[Web발신] [CJ대한통운] 택배 주소지 불일치로 반송 예정입니다. 주소 확인: http://cj-kr.top/a1B2"),
        Sample(id: "traffic", title: "교통 과태료 통지", text: "[Web발신] [경찰청] 교통법규 위반 과태료 통지서가 발송되었습니다. 오늘까지 확인 바랍니다. https://bit.ly/3xYzAb"),
        Sample(id: "health", title: "건강보험 환급금", text: "[건강보험공단] 건강보험료 환급금 124,500원이 발생했습니다. 신청: nhis-refund.xyz/apply"),
        Sample(id: "tax", title: "연말정산 환급", text: "[국세청] 2026 연말정산 환급금 조회 안내. 확인: hometax-kr.com 에서 인증번호를 입력해 주세요."),
        Sample(id: "family", title: "엄마 나야 폰 고장", text: "엄마 나 폰 액정 깨져서 친구폰으로 문자해. 급하게 문화상품권 사서 번호 좀 보내줘."),
        Sample(id: "ceremony", title: "부고 안내", text: "[부고] 김OO님 모친상 빈소 안내입니다. 장소와 시간 확인: http://m-bugo.cc/2kQ"),
        Sample(id: "authority", title: "검찰 사건 연루", text: "[서울중앙지검] 귀하의 명의가 도용된 사건에 연루되어 계좌 동결 예정입니다. 담당 검사 02-1234-5678로 연락 바랍니다."),
        Sample(id: "invest", title: "무료 종목 추천", text: "[VIP 무료 종목 추천] 이번 주 상한가 예상 종목 공개합니다. 카카오톡 오픈채팅 입장: https://open.kakao.com/o/gAbC12"),
        Sample(id: "toll", title: "통행료 미납", text: "[한국도로공사] 통행료 미납 3,400원이 발생했습니다. 12/13까지 납부 시 가산금이 없습니다. https://ex-kr.vip/pay"),
        Sample(id: "account", title: "해외 로그인 시도", text: "[Web발신] 해외에서 회원님 계정에 로그인 시도가 있었습니다. 본인이 아니면 즉시 확인: https://naver-secure.shop/login"),
        Sample(id: "real-parcel", title: "쿠팡 도착 안내", text: "[Web발신] [쿠팡] 주문하신 상품이 오늘 도착 예정입니다. 상세 내역: https://www.coupang.com/np/orders"),
        Sample(id: "real-health", title: "건강검진 대상 안내", text: "[국민건강보험공단] 2026년 건강검진 대상자입니다. 검진 기관은 대표전화 1577-1000에서 확인하실 수 있습니다.")
    ]

    static func text(_ id: String) -> String {
        all.first { $0.id == id }?.text ?? ""
    }

    static let done: [DoneCase] = [
        DoneCase(id: "received", title: "문자만 받았어요", steps: ["링크를 열지 않고 답장이나 전화도 하지 않아요.", "문자 앱의 스팸으로 신고 기능을 쓰고 문자를 지워요.", "궁금한 점은 한국인터넷진흥원 118에 물어봐요."], tel: "118", telLabel: "118에 전화하기"),
        DoneCase(id: "opened", title: "링크를 열기만 했어요", steps: ["화면을 닫고 같은 링크를 다시 열지 않아요.", "내려받은 파일이나 새로 깔린 앱이 있는지 확인해요.", "설치 여부가 확실하지 않거나 이상한 화면이 계속 뜨면 118에 물어봐요."], tel: "118", telLabel: "118에 전화하기"),
        DoneCase(id: "entered", title: "정보를 넣었거나 앱을 깔았어요", steps: ["그 폰으로 은행이나 결제 앱을 쓰지 않아요.", "다른 전화로 118에 전화해 점검 방법을 물어봐요.", "통신사 고객센터에 전화해 소액결제를 막고 결제 내역을 확인해요.", "이상한 앱은 지우고, 어려우면 서비스센터에 가요.", "통신사의 번호도용문자차단 서비스를 신청해요. 무료예요."], tel: "118", telLabel: "118에 전화하기"),
        DoneCase(id: "sent", title: "돈을 보냈어요", steps: ["지금 바로 112에 전화해요.", "돈을 보낸 은행이나 금융회사에 지급정지를 요청해요.", "보낸 시각과 금액, 받는 계좌, 문자 화면을 그대로 보관해요.", "더 보내라는 요구에는 답하지 않아요."], tel: "112", telLabel: "112에 전화하기")
    ]
}
