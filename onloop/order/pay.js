/* ONLOOP 주문·로그인 화면 (X25 토스 심사용, tools/build_ysnc_pay.py 가 쓰는 파일)
   - 금액은 쪽 안 #plans(요금표와 같은 값)에서 계산, 부가세 10% 더함
   - 토스 키: window.YSNC.toss.clientKey — 테스트 키(test_ck_/test_gck_)만 씀, 비어 있거나 live 키면 결제창을 열지 않음
   - 카드 번호는 토스 창이 받는다. 이 파일은 입력값을 어디에도 보내지 않는다(토스 창에 넘기는 이름·메일·전화 제외). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var won = function (n) { return n.toLocaleString('ko-KR') + '원'; };
  var cfg = (window.YSNC && window.YSNC.toss) || {};
  var key = String(cfg.clientKey || '').trim();
  var testKey = /^test_g?ck_/.test(key);
  var billKey = String(cfg.billingClientKey || '').trim() || key;   // 정기결제는 상점아이디(bill_…)가 따로라 키도 따로

  function say(el, t) { if (el) el.textContent = t; }
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

  /* ── 로그인·회원가입 (/onloop/app/) ── */
  var tabs = $$('[role=tab]');
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var j = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length; pick(j); tabs[j].focus(); }
    });
  });
  function pick(i) {
    tabs.forEach(function (t, j) {
      t.setAttribute('aria-selected', j === i ? 'true' : 'false'); t.tabIndex = j === i ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = j !== i;
    });
  }
  $$('form[role=tabpanel]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = check(f);
      say($('.ms', f), bad ? bad : '계정은 도입 신청을 남기신 회사부터 차례로 열어 드립니다. 입력하신 내용은 보내지 않았습니다.');
    });
  });

  function check(f) {
    var bad = null;
    $$('[required]', f).forEach(function (i) {
      var ok = i.type === 'checkbox' ? i.checked : (i.value.trim() !== '' && (!i.checkValidity || i.checkValidity()));
      if (i.type !== 'checkbox') i.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !bad) { bad = i; }
    });
    if (!bad) return null;
    bad.focus();
    var lab = bad.closest('label');
    return bad.type === 'checkbox' ? '동의 칸에 표시해 주세요.' : '「' + (lab ? lab.firstChild.textContent.trim() : '빈칸') + '」을(를) 확인해 주세요.';
  }

  /* ── 주문 (/onloop/order/) ── */
  var form = $('#order');
  var data = $('#plans') ? JSON.parse($('#plans').textContent) : null;
  function calc() {
    var id = ($('input[name=plan]:checked', form) || {}).value;
    var cyc = ($('input[name=cycle]:checked', form) || {}).value;
    var p = data.plans.filter(function (x) { return x.id === id; })[0];
    var base = cyc === 'year' ? p.year : p.month;
    var setup = $('input[name=setup]', form).checked ? data.setup : 0;
    var net = base + setup, vat = Math.round(net / 10), tot = net + vat;
    var nextNet = cyc === 'year' ? p.year : p.month;
    return { p: p, cyc: cyc, base: base, setup: setup, net: net, vat: vat, tot: tot, next: nextNet + Math.round(nextNet / 10) };
  }
  function show() {
    var c = calc();
    say($('#l-plan'), c.p.name + (c.cyc === 'year' ? ' 연 결제' : ' 월 요금'));
    say($('#v-plan'), won(c.base)); say($('#v-setup'), won(c.setup)); say($('#v-net'), won(c.net));
    say($('#v-vat'), won(c.vat)); say($('#v-tot'), won(c.tot));
    say($('#v-next'), (c.cyc === 'year' ? '다음 해부터 연 ' : '다음 달부터 매월 ') + won(c.next) + '(부가세 포함) 자동 결제 · 해지 전까지');
  }
  function orderName(c) { return 'ONLOOP ' + c.p.name + (c.cyc === 'year' ? ' 연 결제' : ' 월 구독') + (c.setup ? ' + 도입비' : ''); }
  function customerKey() {
    var k = store('onloop_ck');
    if (!k || k.length < 22) { k = 'ck_' + (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + '-' + (Math.random().toString(36) + '0'.repeat(12)).slice(2, 14) + '-' + (Math.random().toString(36) + '0'.repeat(12)).slice(2, 14)); store('onloop_ck', k); }   // 토스: 22자 이상
    return k;
  }
  function toss() {
    if (!key) return '결제 키가 아직 없습니다. 테스트 키가 들어가면 토스 테스트 결제창이 열립니다(실제 결제 없음).';
    if (!testKey) return '이 화면은 테스트 키만 씁니다. 실제 결제는 정식 출시 때 열립니다.';
    if (typeof window.TossPayments !== 'function') return '결제창을 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.';
    return null;
  }
  if (form && data) {
    var pre = (location.search.match(/[?&]plan=(basic|pro|business)\b/) || [])[1], pr = pre && $('input[name=plan][value=' + pre + ']', form); if (pr) pr.checked = true;   // pre-plan: 요금표에서 고른 요금제
    form.addEventListener('change', show); show();
    if (/[?&]sample=1/.test(location.search)) {
      var ex = { company: '예시설비', name: '홍길동', phone: '010-0000-0000', email: 'hong@example.com', addr: '서울특별시 예시구 예시로 1' };
      Object.keys(ex).forEach(function (k) { var i = $('[name=' + k + ']', form); if (i) i.value = ex[k]; });
      $('#sample-note').hidden = false;
    }
    if (!key || !testKey) say($('#mode'), '정식 출시 전 화면입니다. 결제 키가 들어가기 전이라 결제창이 열리지 않으며, 열리더라도 테스트 모드라 실제 돈은 나가지 않습니다.');
    var back = location.origin + '/onloop/order/';
    $('#pay').addEventListener('click', function () {
      var ms = $('#ms'), bad = check(form); if (bad) return say(ms, bad);
      var why = toss(); if (why) return say(ms, why);
      var c = calc(), v = function (n) { return $('[name=' + n + ']', form).value.trim(); };
      var orderId = 'ONLOOP-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      store('onloop_order', JSON.stringify({ orderId: orderId, name: orderName(c), tot: c.tot, plan: c.p.id, cycle: c.cyc === 'year' ? 'year' : 'month', setup: c.setup > 0 }));
      window.TossPayments(key).payment({ customerKey: customerKey() }).requestPayment({
        method: 'CARD', amount: { currency: 'KRW', value: c.tot }, orderId: orderId, orderName: orderName(c),
        successUrl: back + 'done/', failUrl: back + 'fail/',
        customerName: v('name'), customerEmail: v('email'), customerMobilePhone: v('phone').replace(/\D/g, '')
      }).catch(function (e) { say(ms, '결제창이 닫혔습니다' + (e && e.message ? ' (' + e.message + ')' : '') + '. 돈은 나가지 않았습니다.'); });
    });
    $('#bill').addEventListener('click', function () {
      var ms = $('#ms'), bad = check(form); if (bad) return say(ms, bad);
      var why = toss(); if (why) return say(ms, why);
      if (!/^test_g?ck_/.test(billKey)) return say(ms, '이 화면은 테스트 키만 씁니다. 실제 카드 등록은 정식 출시 때 열립니다.');
      var v = function (n) { return $('[name=' + n + ']', form).value.trim(); };
      window.TossPayments(billKey).payment({ customerKey: customerKey() }).requestBillingAuth({
        method: 'CARD', successUrl: back + 'done/?billing=1', failUrl: back + 'fail/', customerName: v('name'), customerEmail: v('email')
      }).catch(function (e) { say(ms, '카드 등록 창이 닫혔습니다' + (e && e.message ? ' (' + e.message + ')' : '') + '. 등록되지 않았습니다.'); });
    });
  }

  /* ── 돌아오는 곳 (/onloop/order/done/·fail/) ── */
  var dd = $('#dd');
  if (dd) {
    var q = new URLSearchParams(location.search), rows = [];
    var saved = {}; try { saved = JSON.parse(store('onloop_order') || '{}'); } catch (e) { saved = {}; }
    if (q.get('billing')) {
      say($('#dh'), '카드 등록 창에서 돌아왔습니다');
      say($('#dp'), '정기결제 카드 등록 확인 화면입니다. 서버 연결 전이라 카드가 저장되거나 청구되지 않습니다.');
      rows.push(['구분', '정기결제 카드 등록'], ['결과', q.get('authKey') ? '토스 창 인증 끝' : '-']);
    } else if (q.get('code')) {
      rows.push(['사유', q.get('message') || q.get('code')]);
    } else {
      rows.push(['주문 번호', q.get('orderId') || saved.orderId || '-'], ['상품', saved.name || '-'],
        ['결제 금액', q.get('amount') ? won(Number(q.get('amount'))) : (saved.tot ? won(saved.tot) : '-')]);
    }
    var pk = q.get('paymentKey');
    if (pk && saved.orderId && saved.orderId === q.get('orderId')) {   // 서버가 금액을 다시 셈해 승인(/api/toss-confirm)
      say($('#dp'), '결제를 확인하고 있습니다. 잠시만 기다려 주세요.');
      fetch('/api/toss-confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentKey: pk, orderId: saved.orderId, amount: Number(q.get('amount')), plan: saved.plan, cycle: saved.cycle, setup: saved.setup === true }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j.ok) { say($('#dh'), '테스트 결제 승인까지 끝났습니다'); say($('#dp'), '테스트 모드라 실제 돈은 나가지 않았습니다.'); }
          else if (j.error === 'not_configured' || j.error === 'test_only') say($('#dp'), '테스트 결제창 확인 화면입니다. 결제 승인(서버) 연결 전이라 실제로 청구되지 않습니다.');
          else { say($('#dh'), '결제가 승인되지 않았습니다'); say($('#dp'), (j.message || '금액이나 주문 번호를 확인하지 못했습니다.') + ' 돈은 나가지 않았습니다.'); }
        })
        .catch(function () { say($('#dh'), '결제 확인이 끝나지 않았습니다'); say($('#dp'), '연결이 끊겼습니다. 다시 결제하지 마시고 ysnc@snc9450.com 으로 알려 주세요.'); });
    }
    rows.forEach(function (r) { var t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = r[0]; d.textContent = r[1]; dd.appendChild(t); dd.appendChild(d); });
  }
})();
