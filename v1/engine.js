/* 잠깐: 문자 판독 엔진. 서버 없이 브라우저 안에서만 돈다. */
(function () {
  var OFFICIAL = ['go.kr', 'nhis.or.kr', 'kisa.or.kr', 'boho.or.kr', 'fss.or.kr', 'naver.com', 'kakao.com', 'kakaocorp.com',
    'coupang.com', 'ex.co.kr', 'cjlogistics.com', 'hanjin.com', 'lotteglogis.com', 'toss.im', 'kbstar.com', 'shinhan.com',
    'wooribank.com', 'hanabank.com', 'nonghyup.com', 'kakaobank.com'];
  var SHORT = ['bit.ly', 'me2.do', 'han.gl', 'vo.la', 'url.kr', 'buly.kr', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly',
    'rb.gy', 'j.mp', 'ow.ly', 'shorturl.at', 'lrl.kr', 'zrr.kr', 'gg.gg', 'bitly.ws', 'tiny.one', 'o.cx'];
  var RISKY_TLD = ['xyz', 'top', 'cc', 'vip', 'shop', 'icu', 'cfd', 'click', 'live', 'site', 'online', 'buzz', 'cyou', 'sbs',
    'rest', 'monster', 'work', 'cam', 'fun', 'ink', 'pw', 'tk', 'ml', 'ga', 'cf', 'gq', 'co', 'link', 'life', 'store'];
  var LOOK = ['efine', 'nhis', 'hometax', 'epost', 'coupang', 'naver', 'kakao', 'toss', 'kbstar', 'shinhan', 'woori', 'hanjin',
    'lotte', 'police', 'gov', 'korea', 'nts', 'insure', 'bank', 'card', 'cjlogis', 'hipass', 'toll', 'delivery', 'parcel'];
  var ALLOWED_NUMBERS = ['15771000', '118', '112', '1332', '1335', '120', '126'];

  var CATS = {
    parcel: { scam: '택배 사칭 문자', plain: '택배 안내', w: 20, min: 1, pats: [/택배|배송|송장|운송장|미배송|반송|물품|소포|우체국|대한통운|한진|롯데택배|로젠/, /주소지?\s*(?:확인|불일치|오류|변경)/, /도착|주문하신/],
      verify: '보낸 쇼핑몰 앱의 주문내역이나 택배사 공식 앱에서 송장번호를 직접 조회해요. 주문한 적이 없다면 그대로 지워요.' },
    traffic: { scam: '교통 범칙금 사칭 문자', plain: '교통 안내', w: 30, min: 1, pats: [/범칙금|과태료/, /교통|위반|단속|주정차|이파인|교통민원/, /통지서|고지서|납부\s*기한/],
      verify: '주소창에 efine.go.kr을 직접 입력해 최근단속내역을 확인해요. 이파인 문자 통지에는 링크를 누르게 하는 기능이 없어요.' },
    health: { scam: '건강보험 사칭 문자', plain: '건강보험 안내', w: 25, min: 1, pats: [/건강보험|건보|국민연금|요양/, /건강검진|검진\s*(?:대상|기관)/, /진료비|보험료/],
      verify: '건강보험공단 대표전화 1577-1000으로 전화하거나 nhis.or.kr을 직접 열어 확인해요.' },
    tax: { scam: '세금 환급 사칭 문자', plain: '세금 안내', w: 25, min: 1, pats: [/국세청|홈택스|세무/, /연말정산|환급금|체납|세금/],
      verify: '홈택스(hometax.go.kr)를 주소창에 직접 입력해 환급 내역이나 체납 내역을 확인해요.' },
    family: { scam: '가족이나 지인 사칭 문자', plain: '가족 연락', w: 45, min: 2, always: true,
      pats: [/엄마|아빠|어머니|아버지|아들|딸|할머니|할아버지|삼촌|이모|고모/, /폰\s*(?:이|이가)?\s*(?:고장|액정|파손|깨)|액정|핸드폰\s*(?:번호\s*)?(?:바뀌|변경|고장|분실)|새\s*번호|번호\s*(?:바뀌|변경)|친구\s*폰/, /대신\s*(?:결제|입금|보내)|급하게\s*(?:돈|부탁)|부탁(?:이|할)\s*(?:있|게)|도와\s*줘/, /상품권|기프트|핀\s*번호/],
      verify: '문자를 보낸 번호가 아니라 원래 저장해 둔 번호로 직접 전화해요. 가능하면 영상통화로 얼굴을 확인해요.' },
    ceremony: { scam: '경조사 사칭 문자', plain: '경조사 안내', w: 25, min: 1, pats: [/부고|부음|별세|장례|빈소|모친상|부친상/, /청첩장|결혼식|돌잔치|초대장|모바일\s*초대/],
      verify: '알려 준 분께 원래 알고 있던 번호로 직접 전화해 확인해요.' },
    finance: { scam: '금융 사칭 문자', plain: '금융 안내', w: 25, min: 1, pats: [/카드\s*(?:승인|정지|결제)|해외\s*결제|결제\s*승인|승인\s*(?:완료|내역)/, /대출|저금리|한도|정부지원\s*대출/, /은행|농협|카드사|계좌/],
      verify: '카드 뒷면이나 은행 앱에 적힌 대표번호로 직접 전화해 확인해요. 문자에 적힌 번호로는 걸지 않아요.' },
    authority: { scam: '수사기관 사칭 문자', plain: '수사기관 안내', w: 50, min: 2, always: true,
      pats: [/검찰|검사|경찰|금융감독원|금감원|법원|형사/, /수사|사건|연루|출석|소환/, /명의\s*도용|계좌\s*동결|대포통장|범죄/],
      verify: '112에 전화하거나 기관 대표번호를 직접 찾아 확인해요. 문자에 적힌 번호로는 걸지 않아요.' },
    invest: { scam: '투자 권유 문자', plain: '투자 안내', w: 40, min: 2, always: true,
      pats: [/리딩|종목|상한가|급등|코인|주식/, /수익|투자|고수익|원금\s*보장/, /VIP|무료\s*(?:추천|상담|체험)|단톡|오픈\s*채팅/i],
      verify: '처음 보는 대화방에는 들어가지 않아요. 금융감독원 금융소비자정보포털(fine.fss.or.kr)에서 등록된 업체인지 확인해요.' },
    subsidy: { scam: '정부 지원금 사칭 문자', plain: '지원금 안내', w: 25, min: 1, pats: [/지원금|재난지원|정부지원|보조금|바우처|민생/, /신청\s*(?:마감|기한)|대상자/],
      verify: '정부24(gov.kr)를 주소창에 직접 입력해 내가 받을 수 있는 지원금인지 확인해요.' },
    toll: { scam: '통행료 사칭 문자', plain: '통행료 안내', w: 30, min: 1, pats: [/통행료|하이패스|미납\s*통행|톨게이트|도로공사/],
      verify: '한국도로공사 공식 앱이나 ex.co.kr을 직접 열어 미납 내역을 확인해요.' },
    account: { scam: '계정 보안 사칭 문자', plain: '계정 안내', w: 25, min: 1, pats: [/로그인|계정|비밀번호\s*(?:변경|재설정)/, /해킹|이상\s*접속|해외\s*(?:에서|로그인)|본인\s*(?:확인|인증)/],
      verify: '문자 링크 말고 평소 쓰던 앱을 직접 열어 알림과 로그인 기록을 확인해요.' },
    prize: { scam: '당첨 사칭 문자', plain: '이벤트 안내', w: 20, min: 1, pats: [/당첨|경품|추첨/, /이벤트|쿠폰|상품권|무료\s*(?:증정|지급)/],
      verify: '응모한 적이 없으면 그대로 지워요. 응모했다면 이벤트를 연 곳의 공식 앱에서 확인해요.' }
  };
  var GENERIC_VERIFY = '문자에 적힌 주소와 전화번호 말고, 원래 알고 있던 공식 주소나 전화번호로 직접 확인해요.';

  var SIG = {
    urgency: /오늘\s*(?:까지|중)|즉시|지금\s*바로|긴급|급하게|급해|빨리|마지막|최종\s*(?:안내|통보)|24시간|정지|압류|동결|차단|해지|불이익|가산금|미납|반송|만료|기한/g,
    money: /입금|송금|납부|결제|계좌|이체/g,
    cred: /주민(?:등록)?\s*번호|인증\s*번호|비밀번호|보안\s*카드|카드\s*번호|OTP|신분증|CVC|CVV/gi,
    app: /앱\s*설치|어플\s*설치|설치\s*(?:하|후|바|해)|\.apk|apk|업데이트\s*(?:하|후)/gi,
    remote: /원격|팀뷰어|퀵서포트|AnyDesk|애니데스크/gi,
    messenger: /오픈\s*채팅|카카오톡\s*(?:추가|친구|채널|입장)|텔레\s*그램|라인\s*(?:추가|친구)|단톡|채팅방/g,
    gift: /상품권|기프트|핀\s*번호/g,
    callback: /연락|전화|문의|상담/,
    phone: /0\d{1,2}[- ]?\d{3,4}[- ]?\d{4}|1[5-9]\d{2}[- ]?\d{4}/g
  };
  var URL_RE = /(?:https?:\/\/)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d+)?(?:\/[^\s)\]]*)?/gi;
  var IP_RE = /\b\d{1,3}(?:\.\d{1,3}){3}\b/g;

  function hostOf(u) { return u.replace(/^https?:\/\//i, '').split(/[\/?#:]/)[0].toLowerCase(); }
  function isSub(host, d) { return host === d || host.slice(-(d.length + 1)) === '.' + d; }
  function isOfficial(host) { return OFFICIAL.some(function (d) { return isSub(host, d); }); }

  function findAll(re, text) {
    var out = [], m, r = new RegExp(re.source, re.flags.indexOf('g') < 0 ? re.flags + 'g' : re.flags);
    while ((m = r.exec(text))) { out.push({ s: m.index, e: m.index + m[0].length, t: m[0] }); if (m[0].length === 0) r.lastIndex++; }
    return out;
  }

  function analyze(raw) {
    var text = String(raw || '').trim();
    var reasons = [], ranges = [], score = 0;
    if (!text) return null;

    // 주소 찾기
    var urls = [];
    findAll(URL_RE, text).forEach(function (m) {
      var t = m.t.replace(/[.,;)\]]+$/, '');
      var prev = text.charAt(m.s - 1);
      if (prev === '@') return;
      if (!/[a-z]/i.test(t.split('/')[0])) return;
      urls.push({ s: m.s, e: m.s + t.length, t: t, host: hostOf(t) });
    });
    findAll(IP_RE, text).forEach(function (m) {
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(m.t) && !urls.some(function (u) { return u.s <= m.s && u.e >= m.e; })) urls.push({ s: m.s, e: m.e, t: m.t, host: m.t, ip: true });
    });

    // 주제 찾기
    var hits = [];
    Object.keys(CATS).forEach(function (k) {
      var c = CATS[k], n = 0;
      c.pats.forEach(function (p) { if (p.test(text)) n++; });
      if (n >= c.min) hits.push({ k: k, n: n, w: c.w });
    });
    hits.sort(function (a, b) { return b.n - a.n || b.w - a.w; });
    var primary = hits.length ? hits[0].k : null;

    // 신호
    var sig = {};
    Object.keys(SIG).forEach(function (k) { if (k !== 'callback') sig[k] = findAll(SIG[k], text); });
    var phonesBad = sig.phone.filter(function (p) { return ALLOWED_NUMBERS.indexOf(p.t.replace(/\D/g, '')) < 0; });
    var callbackAsk = phonesBad.length > 0 && SIG.callback.test(text);

    // 주소 점검
    var urlRisk = false, anyUrlBad = false, officialOnly = urls.length > 0;
    var urlNotes = [];
    urls.forEach(function (u, i) {
      var off = !u.ip && isOfficial(u.host);
      var tld = u.host.split('.').pop();
      var short = SHORT.some(function (d) { return isSub(u.host, d); });
      var risky = !off && RISKY_TLD.indexOf(tld) >= 0;
      var look = !off && !short && (LOOK.some(function (t) { return u.host.indexOf(t) >= 0; }) || /^(?:cj|lg|kt|sk|nh|kb)[-.0-9]/.test(u.host));
      var local = 0;
      if (off) {
        urlNotes.push({ kind: 'official', host: u.host });
      } else {
        officialOnly = false; anyUrlBad = true; urlRisk = true;
        local += i === 0 ? 30 : 5;
        if (!u.ip && !short) urlNotes.push({ kind: 'unknown', host: u.host });
        if (u.ip) { local += 30; urlNotes.push({ kind: 'ip', host: u.host }); }
        if (short) { local += 20; urlNotes.push({ kind: 'short', host: u.host }); }
        if (risky) { local += 15; urlNotes.push({ kind: 'tld', host: u.host, tld: tld }); }
        if (look) { local += 45; urlNotes.push({ kind: 'look', host: u.host }); }
      }
      score += local;
      ranges.push({ s: u.s, e: u.e, type: off ? 'url-ok' : 'url' });
    });
    var strong = sig.cred.length || sig.app.length || sig.remote.length || sig.messenger.length || sig.gift.length || callbackAsk;
    if (anyUrlBad === false && urls.length && !(strong || (primary && CATS[primary].always))) score -= 20;
    if (primary) {
      var c = CATS[primary], w = c.w;
      if (!(c.always || urlRisk || strong)) w = w * 0.5;
      score += w;
      if (urlRisk || strong) hits.slice(1, 3).forEach(function () { score += 5; });
    }
    var urg = sig.urgency.length;
    if (urg) score += 15 + (urg >= 3 ? 5 : 0);
    if (sig.money.length && (primary || urlRisk)) score += 10;
    if (sig.cred.length) score += 30;
    if (sig.app.length) score += 35;
    if (sig.remote.length) score += 50;
    if (sig.messenger.length) score += 30;
    if (sig.gift.length) score += 25;
    if (callbackAsk) score += 15;
    if (score < 0) score = 0;
    score = Math.round(score);

    ['urgency', 'cred', 'app', 'remote', 'messenger', 'gift'].forEach(function (k) {
      sig[k].forEach(function (m) { ranges.push({ s: m.s, e: m.e, type: 'warn' }); });
    });
    if (callbackAsk) phonesBad.forEach(function (m) { ranges.push({ s: m.s, e: m.e, type: 'warn' }); });

    // 이유 문장
    urlNotes.forEach(function (n) {
      if (n.kind === 'look') reasons.push('주소 ' + n.host + '는 공식 이름을 넣어 비슷하게 만든 주소로 보여요.');
      else if (n.kind === 'short') reasons.push('주소 ' + n.host + '는 짧게 줄인 주소라서 어디로 가는지 알 수 없어요.');
      else if (n.kind === 'ip') reasons.push('이름 없이 숫자로만 된 주소(' + n.host + ')예요. 정상적인 기관은 이런 주소를 쓰지 않아요.');
      else if (n.kind === 'tld') reasons.push('주소 끝 .' + n.tld + '는 일반 기관이 거의 쓰지 않는 끝말이에요.');
      else if (n.kind === 'unknown') reasons.push('주소 ' + n.host + '는 공식 주소 목록에 없어요.');
      else if (n.kind === 'official') reasons.push('주소 ' + n.host + '는 공식 주소로 보여요. 그래도 링크 대신 앱이나 직접 입력으로 열어요.');
    });
    if (primary === 'family') reasons.push('가족이나 지인을 부르며 급한 부탁을 해요. 문자를 보낸 번호가 아니라 원래 알던 번호로 확인해야 해요.');
    if (primary === 'authority') reasons.push('수사기관이라며 겁을 줘요. 문자에 적힌 번호로 연락하지 말고 직접 찾은 대표번호로 확인해요.');
    if (primary === 'invest') reasons.push('수익을 내세워 대화방으로 불러요. 처음 보는 방은 들어가지 않아요.');
    if (urg) reasons.push('재촉하는 말(' + sig.urgency[0].t + ')이 들어 있어요. 서두르게 만들어 생각할 틈을 없애는 방식이에요.');
    if (sig.cred.length) reasons.push('개인정보(' + sig.cred[0].t + ')를 물어요. 문자 링크로는 이런 정보를 입력하지 않아요.');
    if (sig.remote.length) reasons.push('원격으로 폰을 다루는 앱을 말해요. 정부기관과 금융회사는 문자나 전화로 원격제어 앱 설치를 요구하지 않아요.');
    if (sig.app.length) reasons.push('앱 설치를 시켜요. 앱은 문자 링크가 아니라 공식 앱스토어에서만 받아요.');
    if (sig.gift.length) reasons.push('상품권이나 핀 번호를 말해요. 상품권 번호는 한 번 알려 주면 되찾기 어려워요.');
    if (sig.messenger.length) reasons.push('카카오톡 같은 대화방으로 옮겨 가자고 해요. 대화방에서 돈이나 정보를 요구하는 일이 많아요.');
    if (callbackAsk) reasons.push('문자에 적힌 전화번호(' + phonesBad[0].t + ')로 연락하라고 해요. 그 번호로는 걸지 않아요.');
    if (primary && !anyUrlBad && !strong && !urg) reasons.push('주제는 ' + CATS[primary].plain + ' 같지만 링크와 요구가 없어서 위험 신호는 약해요.');

    var level = score >= 70 ? 'danger' : score >= 40 ? 'doubt' : score >= 15 ? 'care' : 'ok';
    var catName = primary ? CATS[primary] : null;
    var T = {
      danger: { label: '위험해요', inst: '누르지 말고 지워요.' },
      doubt: { label: '의심스러워요', inst: '누르지 말고 가족에게 먼저 보여 줘요.' },
      care: { label: '조심하세요', inst: '링크 대신 직접 확인해요.' },
      ok: { label: '위험 신호가 없어요', inst: '그래도 링크보다 앱이나 공식 주소로 직접 확인하면 가장 안전해요.' }
    }[level];
    var summary;
    if (level === 'ok') summary = catName ? catName.plain + '처럼 보여요.' : '눈에 띄는 위험 신호를 찾지 못했어요.';
    else if (catName && level === 'care') summary = catName.plain + '처럼 보이지만 확인이 필요해요.';
    else if (catName) summary = catName.scam + '로 보여요.';
    else summary = '출처를 알 수 없는 주소가 들어 있어요.';

    var actions;
    if (level === 'danger' || level === 'doubt') actions = ['링크를 누르지 않고 답장이나 전화도 하지 않아요.', '가족에게 먼저 보여 줘요.', '스팸으로 신고하고 문자를 지워요. 118에 물어볼 수도 있어요.'];
    else if (level === 'care') actions = ['아래 확인 방법으로 직접 확인해요.', '확인이 어려우면 가족에게 보여 줘요.', '확신이 없으면 링크를 누르지 않아요.'];
    else actions = ['링크가 있다면 누르기보다 앱이나 공식 주소로 열어요.', '모르는 요구가 나오면 그때 다시 확인해요.'];

    return {
      score: score, level: level, label: T.label, inst: T.inst, summary: summary,
      category: primary, catScam: catName && catName.scam, reasons: reasons.slice(0, 7),
      verify: catName ? catName.verify : GENERIC_VERIFY, actions: actions,
      ranges: ranges, text: text, tel: (level === 'danger' || level === 'doubt')
    };
  }

  // 가족에게 보낼 때 링크가 눌리지 않도록 주소를 가린다.
  function defang(text) {
    return String(text).replace(URL_RE, function (m) {
      return m.replace(/^https?:\/\//i, function (p) { return p.replace('http', 'hxxp'); }).replace(/\./g, '[.]');
    });
  }

  var SAMPLES = [
    { id: 'parcel', title: '택배 주소 확인', text: '[Web발신] [CJ대한통운] 택배 주소지 불일치로 반송 예정입니다. 주소 확인: http://cj-kr.top/a1B2' },
    { id: 'traffic', title: '교통 과태료 통지', text: '[Web발신] [경찰청] 교통법규 위반 과태료 통지서가 발송되었습니다. 오늘까지 확인 바랍니다. https://bit.ly/3xYzAb' },
    { id: 'health', title: '건강보험 환급금', text: '[건강보험공단] 건강보험료 환급금 124,500원이 발생했습니다. 신청: nhis-refund.xyz/apply' },
    { id: 'tax', title: '연말정산 환급', text: '[국세청] 2026 연말정산 환급금 조회 안내. 확인: hometax-kr.com 에서 인증번호를 입력해 주세요.' },
    { id: 'family', title: '엄마 나야 폰 고장', text: '엄마 나 폰 액정 깨져서 친구폰으로 문자해. 급하게 문화상품권 사서 번호 좀 보내줘.' },
    { id: 'ceremony', title: '부고 안내', text: '[부고] 김OO님 모친상 빈소 안내입니다. 장소와 시간 확인: http://m-bugo.cc/2kQ' },
    { id: 'authority', title: '검찰 사건 연루', text: '[서울중앙지검] 귀하의 명의가 도용된 사건에 연루되어 계좌 동결 예정입니다. 담당 검사 02-1234-5678로 연락 바랍니다.' },
    { id: 'invest', title: '무료 종목 추천', text: '[VIP 무료 종목 추천] 이번 주 상한가 예상 종목 공개합니다. 카카오톡 오픈채팅 입장: https://open.kakao.com/o/gAbC12' },
    { id: 'toll', title: '통행료 미납', text: '[한국도로공사] 통행료 미납 3,400원이 발생했습니다. 12/13까지 납부 시 가산금이 없습니다. https://ex-kr.vip/pay' },
    { id: 'account', title: '해외 로그인 시도', text: '[Web발신] 해외에서 회원님 계정에 로그인 시도가 있었습니다. 본인이 아니면 즉시 확인: https://naver-secure.shop/login' },
    { id: 'real-parcel', title: '쿠팡 도착 안내', text: '[Web발신] [쿠팡] 주문하신 상품이 오늘 도착 예정입니다. 상세 내역: https://www.coupang.com/np/orders' },
    { id: 'real-health', title: '건강검진 대상 안내', text: '[국민건강보험공단] 2026년 건강검진 대상자입니다. 검진 기관은 대표전화 1577-1000에서 확인하실 수 있습니다.' }
  ];

  var DONE = [
    { id: 'received', title: '문자만 받았어요', steps: ['링크를 열지 않고 답장이나 전화도 하지 않아요.', '문자 앱의 스팸으로 신고 기능을 쓰고 문자를 지워요.', '궁금한 점은 한국인터넷진흥원 118에 물어봐요.'], tel: '118', telLabel: '118에 전화하기' },
    { id: 'opened', title: '링크를 열기만 했어요', steps: ['화면을 닫고 같은 링크를 다시 열지 않아요.', '내려받은 파일이나 새로 깔린 앱이 있는지 확인해요.', '설치 여부가 확실하지 않거나 이상한 화면이 계속 뜨면 118에 물어봐요.'], tel: '118', telLabel: '118에 전화하기' },
    { id: 'entered', title: '정보를 넣었거나 앱을 깔았어요', steps: ['그 폰으로 은행이나 결제 앱을 쓰지 않아요.', '다른 전화로 118에 전화해 점검 방법을 물어봐요.', '통신사 고객센터에 전화해 소액결제를 막고 결제 내역을 확인해요.', '이상한 앱은 지우고, 어려우면 서비스센터에 가요.', '통신사의 번호도용문자차단 서비스를 신청해요. 무료예요.'], tel: '118', telLabel: '118에 전화하기' },
    { id: 'sent', title: '돈을 보냈어요', steps: ['지금 바로 112에 전화해요.', '돈을 보낸 은행이나 금융회사에 지급정지를 요청해요.', '보낸 시각과 금액, 받는 계좌, 문자 화면을 그대로 보관해요.', '더 보내라는 요구에는 답하지 않아요.'], tel: '112', telLabel: '112에 전화하기' }
  ];

  window.JKEngine = { analyze: analyze, defang: defang, SAMPLES: SAMPLES, DONE: DONE };
})();
