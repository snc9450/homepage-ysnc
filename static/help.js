/* 윤에스엔씨 문의 채팅 (X53, 12/30) — 자동 안내(정해 둔 답) + 담당자에게 남기기. 사람인 척하지 않는다.
   · 답은 이 사이트에 이미 있는 글(요금표·자주 묻는 질문·환불 규정)만 짧게. 없는 것은 지어내지 않고 담당자에게.
   · 대화는 이 화면에만 있고 보내지 않는다. 「담당자에게 남기기」를 누른 내용만 상담 접수함으로.
   · 여는 곳: 오른쪽 아래 단추, [data-help] 가 붙은 모든 링크(자바스크립트가 없으면 문의 쪽으로 이동).
   시험: node tools/qa/ysnc_help_check.js */
(function () {
  'use strict';
  if (window.__help) return; window.__help = 1;
  var MAIL = 'ysnc@snc9450.com';
  var C = '/next/contact/';
  // [이름, 알아듣는 말, 답, 링크]
  var QA = [
    ['요금', /요금|가격|얼마|비용|월\s*\d|구독료|도입비|할인|연\s*결제|기사.{0,4}명|견적/, '기사 3명까지는 BASIC 월 99,000원, 10명까지는 PRO 월 290,000원, 11명 이상이거나 단지 계약이 있으면 BUSINESS 월 590,000원입니다. 도입비 300,000원은 처음 한 번이고, 연 결제(1년에 한 번 자동 결제)는 1개월이 무료입니다. 모두 부가세 별도입니다.', [['/onloop/#price', '요금표 보기'], ['/#fee', '우리 회사 이용료 계산']]],
    ['언제부터 쓸 수 있나요', /언제|바로\s*(쓸|사용|시작)|출시|오픈|시작하려|도입\s*(순서|절차|방법)|신청/, '도입 신청을 남기신 순서대로 열어 드립니다. 신청서를 보내 주시면 담당자가 연락드리고, 시범으로 써 보신 뒤 구독을 정하시면 됩니다.', [['/onloop/#reserve', '도입 신청하기']]],
    ['시범 사용', /시범|체험|무료|테스트|써\s*보|데모|샘플/, '로그인 없이 첫 화면에서 문의 한 건을 접수부터 완료까지 직접 눌러 보실 수 있습니다. 우리 회사 자료로 써 보는 시범 도입은 도입 신청을 남기시면 순서대로 안내해 드립니다.', [['/#demo', '직접 눌러 보기'], ['/onloop/#reserve', '도입 신청하기']]],
    ['기능', /기능|무엇을|뭐가\s*(되|돼|있)|할\s*수\s*있|접수|일정|배정|사진|재고|발주|정산|월급|관리사무소/, 'ONLOOP는 상담 접수, 견적, 기사 배정과 일정, 시공 사진, 고객 이력을 한 화면에서 이어 주는 앱입니다. 요금마다 들어가는 기능이 다르고, 「순차 제공」 표시가 있는 기능은 준비되는 순서대로 열립니다.', [['/onloop/#price', '요금별 기능 비교']]],
    ['해지와 환불', /해지|환불|취소|위약|그만\s*두/, '구독은 언제든 해지하실 수 있고, 남은 기간은 날짜로 나누어 돌려드립니다. 자세한 조건은 환불 규정에 적어 두었습니다.', [['/onloop/refund/', '환불 규정'], ['/onloop/terms/', '이용약관']]],
    ['자료 옮기기', /엑셀|옮겨|이전|이관|기존\s*(자료|고객)|고객\s*(목록|명단)/, '쓰시던 고객 목록 파일을 주시면 저희가 옮겨 드립니다. 요금에 들어 있고, 같은 전화번호는 겹치지 않게 합칩니다.', [['/onloop/#faq', '자주 묻는 질문']]],
    ['보안', /보안|유출|다른\s*(업체|회사).{0,8}(보|볼)|개인정보|안전/, '회사별로 자료를 나누어 저장하도록 만들고 있고, 같은 회사 안에서도 대표, 사무실, 기사가 볼 수 있는 범위가 다릅니다. 외부 보안 점검도 받을 계획입니다.', [['/privacy/', '개인정보처리방침']]],
    ['휴대폰 앱', /앱\s*(설치|스토어|마켓)|아이폰|안드로이드|휴대폰|핸드폰|피시|PC/i, '앱 마켓에서 받지 않는 웹앱입니다. 휴대폰 인터넷 창에서 열어 홈 화면에 추가하면 앱처럼 쓰시고, 사무실에서는 PC 인터넷 창으로 여시면 됩니다.', [['/onloop/#faq', '자주 묻는 질문']]],
    ['로그인·계정', /로그인|계정|비밀번호|가입|아이디/, '계정은 도입 신청을 남기신 회사부터 차례로 열어 드립니다. 이미 쓰고 계신데 로그인이 안 되시면 아래로 회사 이름을 남겨 주세요.', [['/onloop/app/', '로그인 화면']]],
    ['전자책·교육', /전자책|책|교육|강의|프롬프트|노트|배우/, '직원에게 AI를 가르치는 순서를 담은 전자책과, 직원이 하는 일에 맞춘 사내 AI 교육이 있습니다. 전자책은 나오면 알림을 보내 드리고, 교육은 인원과 하시는 일을 알려 주시면 안내해 드립니다.', [['/ebook/', '전자책 보기'], [C + '?type=edu', '교육 문의']]],
    ['홍보물 제작', /홍보|소개\s*페이지|카드\s*뉴스|영상|홈페이지\s*제작/, '현장 사진으로 소개 페이지, 카드뉴스, 30초 영상을 만들어 드립니다. 필요한 구성을 골라 문의를 남기시면 비용을 안내해 드립니다.', [['/next/store/promo/', '구성 고르기']]],
    ['자재 거래', /자재|도매|보일러|온수기|조절기|거래|납품|부속/, '설비·인테리어 업체에 난방 자재를 공급합니다. 개인 소비자께는 판매하지 않습니다.', [['/supply/', '자재 공급 안내'], [C + '?type=supply', '거래 문의']]],
    ['세금계산서·결제', /세금\s*계산서|계산서|결제|카드|영수증|입금|계좌/, '구독은 카드 정기결제(자동 결제)로만 이용합니다. 세금계산서나 다른 결제 방법이 필요하시면 담당자에게 남겨 주세요.', [['/onloop/terms/', '이용약관']]],
    ['연락 방법', /전화|연락처|번호|상담원|사람|담당자|메일|이메일/, '아래 「담당자에게 남기기」에 적어 주시면 담당자가 확인하고 답을 드립니다. 메일은 ' + MAIL + ' 입니다.', []]
  ];
  var FIRST = ['요금', '시범 사용', '언제부터 쓸 수 있나요', '기능', '해지와 환불'];
  function pick(t) {
    var best = null, top = 0;
    QA.forEach(function (q) { var m = t.match(new RegExp(q[1].source, 'gi')); var n = m ? m.join('').length : 0; if (n > top) { top = n; best = q; } });
    return best;
  }
  window.YsncHelp = { pick: function (t) { var q = pick(t); return q ? q[0] : null; }, open: function () { open(); } };

  var css = '#hb{position:fixed;right:20px;bottom:20px;z-index:60;min-height:56px;padding:0 22px;border:0;border-radius:28px;background:#2F55DB;color:#fff;font:700 17px/1 "Pretendard Variable",Pretendard,"Noto Sans KR",sans-serif;cursor:pointer;box-shadow:0 6px 20px rgba(13,23,38,.28)}#hb:hover{background:#2647BD}' +
    '#hp{position:fixed;right:20px;bottom:20px;z-index:61;width:min(392px,calc(100vw - 24px));height:min(620px,calc(100dvh - 40px));display:flex;flex-direction:column;background:#fff;color:#0D1726;border-radius:18px;overflow:hidden;box-shadow:0 18px 50px rgba(13,23,38,.38);font:500 16px/1.6 "Pretendard Variable",Pretendard,"Noto Sans KR",sans-serif;word-break:keep-all;overflow-wrap:anywhere}#hp[hidden]{display:none}#hp *{box-sizing:border-box}' +
    '#hp .t{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#0D1726;color:#fff;padding:12px 8px 12px 20px}#hp .t b{font-size:18px;font-weight:800;display:block}#hp .t span{font-size:14px;color:#D3DAEA}#hp .t button{width:48px;height:48px;border:0;background:none;color:#fff;font-size:26px;cursor:pointer}' +
    '#hl{flex:1;overflow:auto;padding:18px 16px;background:#F4F6FC;display:flex;flex-direction:column;gap:10px}#hl p{margin:0;max-width:88%;padding:12px 14px;border-radius:14px;background:#fff}#hl .me{align-self:flex-end;background:#2F55DB;color:#fff}' +
    '#hl .ks{display:flex;flex-wrap:wrap;gap:8px}#hp .k{min-height:44px;padding:8px 14px;border:1px solid #2F55DB;border-radius:22px;background:#fff;color:#2F55DB;font-weight:700;font-size:15px;line-height:1.3;font-family:inherit;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}#hp .k.m{background:#2F55DB;color:#fff}#hf a{color:#2F55DB}' +
    '#hq{display:flex;gap:8px;padding:12px;border-top:1px solid #D3DAEA}#hp input,#hp textarea{width:100%;min-height:48px;padding:10px 12px;border:1px solid #8492B0;border-radius:10px;font-weight:500;font-size:16px;line-height:1.5;font-family:inherit;color:#0D1726;background:#fff}#hq button,#hf .s{min-height:48px;padding:0 18px;border:0;border-radius:10px;background:#0D1726;color:#fff;font-weight:700;font-size:16px;line-height:1;font-family:inherit;cursor:pointer;white-space:nowrap}' +
    '#hf{display:grid;gap:10px;background:#fff;border-radius:14px;padding:16px}#hf label{display:grid;gap:4px;font-weight:700;font-size:15px}#hf .c{display:flex;gap:10px;align-items:flex-start;font-weight:500;font-size:14px;line-height:1.5}#hf .c input{width:22px;min-height:22px;height:22px;flex:none;margin:0}#hf .w{position:absolute;left:-9999px}#hf .ms{margin:0;padding:0;max-width:none;font-weight:700;font-size:15px}' +
    '#hp :focus-visible,#hb:focus-visible{outline:3px solid #A9BCFF;outline-offset:2px}@media(max-width:560px){#hp{right:0;bottom:0;width:100vw;height:min(88dvh,640px);border-radius:18px 18px 0 0}#hb{right:14px;bottom:14px}body.hm #hb{bottom:84px}body.hc #hb{display:none}}@media print{#hb,#hp{display:none}}';
  function el(n, a, t) { var e = document.createElement(n); for (var k in a || {}) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; }
  var btn, box, log, inp, form, last;
  function add(who, t) { var p = el('p', who ? { 'class': who } : {}, t); log.appendChild(p); return p; }
  function keys(list) { var d = el('div', { 'class': 'ks' }); list.forEach(function (x) { d.appendChild(x); }); log.appendChild(d); }
  function key(t, fn, m) { var b = el('button', { type: 'button', 'class': 'k' + (m ? ' m' : '') }, t); b.onclick = fn; return b; }
  function down(e) { log.scrollTop = e ? Math.max(0, e.offsetTop - log.offsetTop - 12) : log.scrollHeight; }
  function ask(t) {
    var m = add('me', t), q = pick(t);
    if (q) { add('', q[2]); keys(q[3].map(function (l) { return el('a', { 'class': 'k', href: l[0] }, l[1]); }).concat(key('담당자에게 남기기', leave, !q[3].length))); }
    else { add('', '정해 둔 답에는 없는 내용입니다. 남겨 주시면 담당자가 확인하고 답을 드리겠습니다.'); keys([key('담당자에게 남기기', leave, true)]); }
    last = t; down(m);
  }
  function leave() {
    if (form) { down(form); form.querySelector('textarea').focus(); return; }
    form = el('form', { id: 'hf', novalidate: '' });
    form.innerHTML = '<label>회사 이름 또는 성함<input name="who" autocomplete="organization" maxlength="60"></label><label>답을 받으실 휴대폰 또는 메일<input name="to" autocomplete="email" maxlength="80"></label><label>궁금하신 점<textarea name="msg" rows="3" maxlength="800"></textarea></label><div class="w" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><label class="c"><input type="checkbox" name="agree"><span>답을 드리기 위해 이름, 연락처, 내용을 받고 문의 처리 뒤 3년간 보관하는 데 동의합니다. <a href="/privacy/">자세히</a></span></label><button class="s">보내기</button><p class="ms" role="status" aria-live="polite"></p>';
    form.msg.value = last || ''; log.appendChild(form); down(form); form.who.focus();
    var busy = false, ms = form.querySelector('.ms');
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      if (form.website.value) { ms.textContent = '접수되었습니다.'; return; }
      var to = form.to.value.trim(), num = to.replace(/\D/g, ''), mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to);
      var bad = !form.who.value.trim() ? [form.who, '회사 이름이나 성함을 적어 주세요.'] : !(mail || num.length >= 9 && num.length <= 12) ? [form.to, '답을 받으실 휴대폰 번호나 메일 주소를 확인해 주세요.'] : !form.msg.value.trim() ? [form.msg, '궁금하신 점을 적어 주세요.'] : !form.agree.checked ? [form.agree, '동의해 주셔야 답을 드릴 수 있습니다.'] : null;
      if (bad) { ms.textContent = bad[1]; bad[0].focus(); return; }
      busy = true; ms.textContent = '보내는 중입니다.';
      conf().then(function (c) {
        var a = new AbortController(), tm = setTimeout(function () { a.abort(); }, 12000);
        var d = { company: form.who.value.trim(), name: form.who.value.trim(), phone: mail ? '' : to, email: mail ? to : '', topic: '문의 채팅', message: form.msg.value.trim(), agree: true, page: location.origin + location.pathname };
        return fetch(c.url.replace(/\/$/, '') + '/rest/v1/leads', { method: 'POST', signal: a.signal, headers: { apikey: c.anon, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ site: 'ysnc', payload: { form: 'ysnc-chat', data: d, track: window.LeadTrack && LeadTrack.get ? LeadTrack.get() : {} } }) }).then(function (r) { clearTimeout(tm); if (!r.ok) throw 0; });
      }).then(function () { form.remove(); form = null; last = ''; var p = add('', '접수되었습니다. 담당자가 확인하고 남겨 주신 곳으로 답을 드리겠습니다.'); down(p); inp.focus(); })
        .catch(function () { busy = false; ms.textContent = '보내지 못했습니다. ' + MAIL + ' 으로 보내 주시면 확인하겠습니다.'; });
    });
  }
  function conf() {   // 접수함 공개 설정값 — 쪽에 이미 있으면 그것을, 없으면 설정 파일에서
    var c = window.ONLOOP || {}; if (c.url && c.anon) return Promise.resolve(c);
    return new Promise(function (ok, no) { var s = el('script', { src: 'https://chn-heating.pages.dev/static/config.js' }); s.onload = function () { var c = window.ONLOOP || {}; c.url && c.anon ? ok(c) : no(0); }; s.onerror = no; document.head.appendChild(s); });
  }
  function build() {
    box = el('section', { id: 'hp', role: 'dialog', 'aria-label': '문의 채팅', hidden: '' });
    var t = el('div', { 'class': 't' }), h = el('div'); h.appendChild(el('b', null, '문의 채팅')); h.appendChild(el('span', null, '자동 안내입니다. 필요하면 담당자가 답합니다'));
    var x = el('button', { type: 'button', 'aria-label': '채팅 닫기' }, '×'); x.onclick = close; t.appendChild(h); t.appendChild(x);
    log = el('div', { id: 'hl', role: 'log', 'aria-live': 'polite', tabindex: '0', 'aria-label': '대화 내용' });
    var f = el('form', { id: 'hq' }); inp = el('input', { 'aria-label': '궁금한 점 적기', placeholder: '궁금한 점을 적어 주세요', maxlength: '200', autocomplete: 'off' }); f.appendChild(inp); f.appendChild(el('button', null, '보내기'));
    f.addEventListener('submit', function (e) { e.preventDefault(); var v = inp.value.trim(); if (!v) return; inp.value = ''; ask(v); });
    [t, log, f].forEach(function (n) { box.appendChild(n); }); document.body.appendChild(box);
    add('', '안녕하세요, 윤에스엔씨입니다. 무엇이 궁금하신가요?');
    keys(FIRST.map(function (n) { return key(n, function () { ask(n); }); }).concat(key('담당자에게 남기기', leave)));
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  var back;
  function open(from) { if (!box) build(); back = from || btn; box.hidden = false; btn.hidden = true; inp.focus({ preventScroll: true }); }
  function close() { box.hidden = true; btn.hidden = false; (back && back.isConnected ? back : btn).focus({ preventScroll: true }); }
  function start() {
    document.head.appendChild(el('style', null, css));
    btn = el('button', { id: 'hb', type: 'button', 'aria-haspopup': 'dialog' }, '문의 채팅'); btn.onclick = function () { open(btn); }; document.body.appendChild(btn);
    if (document.querySelector('.mbar')) document.body.classList.add(document.querySelector('.mbar [data-help]') ? 'hc' : 'hm');
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-help]'); if (!a || e.ctrlKey || e.metaKey || e.button) return; e.preventDefault(); open(a); });
  }
  document.body ? start() : document.addEventListener('DOMContentLoaded', start);
})();
