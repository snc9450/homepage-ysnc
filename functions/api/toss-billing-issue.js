// 토스페이먼츠 정기결제 카드 등록 마무리 (X49, 12/30 4호기)
// 카드 등록창(requestBillingAuth)에서 돌아오면 주소에 authKey·customerKey 가 붙는다.
// 이 함수가 그 둘을 토스에 보내 「빌링 키」(카드 대신 쓰는 열쇠)를 받는다.
//  - Cloudflare Pages 비밀값 TOSS_BILLING_SECRET_KEY 가 있어야 움직인다(대표님이 Cloudflare 화면에 직접, 저장소·채팅에 적지 않음).
//  - 지금은 테스트 키(test_sk_·test_gsk_)만 받는다. 실제 키는 토스 심사 승인·통신판매업 신고 뒤 이 파일을 고쳐 연다.
//  - 빌링 키는 손님 브라우저로 절대 돌려보내지 않는다. SUPABASE_URL·SUPABASE_SERVICE_KEY 가 있으면
//    onloop_billing 표(db/schema_onloop_billing.sql, 손님·직원 화면에서 못 읽음)에만 넣고, 없으면 저장하지 않는다(stored:false).
//  - 이 함수는 돈을 청구하지 않는다. 매월 자동 청구는 심사 승인 뒤 따로(X67 메모).
import { total } from "./toss-confirm.js";

const CK = /^[A-Za-z0-9\-_=.@]{22,300}$/; // 토스 customerKey 규칙(22자 이상은 우리 화면 규칙)

export async function onRequestPost({ request, env }, fetchFn = fetch) {
  const key = String(env.TOSS_BILLING_SECRET_KEY || "").trim();
  if (!key) return json({ ok: false, error: "not_configured" }, 503);
  if (!/^test_g?sk_/.test(key)) return json({ ok: false, error: "test_only" }, 503);
  let b;
  try { b = await request.json(); } catch { return json({ ok: false, error: "bad_request" }, 400); }
  if (!b || typeof b !== "object") return json({ ok: false, error: "bad_request" }, 400);
  const { authKey, customerKey, plan, cycle, setup } = b;
  if (typeof authKey !== "string" || !authKey || authKey.length > 300 || /\s/.test(authKey)) return json({ ok: false, error: "bad_request" }, 400);
  if (typeof customerKey !== "string" || !CK.test(customerKey)) return json({ ok: false, error: "bad_request" }, 400);
  const amount = total(plan, cycle, setup === true);
  if (amount === null) return json({ ok: false, error: "bad_plan" }, 400);

  let r, j;
  try {
    r = await fetchFn("https://api.tosspayments.com/v1/billing/authorizations/issue", {
      method: "POST",
      headers: { Authorization: "Basic " + btoa(key + ":"), "Content-Type": "application/json" },
      body: JSON.stringify({ authKey, customerKey }),
    });
    j = await r.json();
  } catch { return json({ ok: false, error: "toss_unreachable" }, 502); }
  if (!r.ok || !j || typeof j.billingKey !== "string" || !j.billingKey) {
    return json({ ok: false, error: "toss_refused", code: String((j && j.code) || "").slice(0, 60), message: String((j && j.message) || "").slice(0, 200) }, 402);
  }
  if (j.customerKey && j.customerKey !== customerKey) return json({ ok: false, error: "customer_mismatch" }, 409);

  const card = j.card || {};
  const company = String(j.cardCompany || card.issuerCode || "").slice(0, 30);
  const masked = mask(String(j.cardNumber || card.number || ""));

  let stored = false;
  if (env.SUPABASE_URL && env.SUPABASE_SERVICE_KEY) {
    try {
      const s = await fetchFn(`${env.SUPABASE_URL}/rest/v1/onloop_billing?on_conflict=customer_key`, {
        method: "POST",
        headers: {
          apikey: env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
          "Content-Type": "application/json", Prefer: "return=minimal,resolution=merge-duplicates",
        },
        body: JSON.stringify({
          customer_key: customerKey, billing_key: j.billingKey, card_company: company, card_masked: masked,
          plan, cycle, setup: setup === true, first_amount: amount, test_mode: true,
        }),
      });
      stored = s.ok;
    } catch { stored = false; }
  }
  // 화면에 필요한 것만 — 빌링 키·카드 전체 번호·고객 열쇠는 돌려보내지 않는다.
  return json({ ok: true, test: true, stored, cardCompany: company, cardMasked: masked, firstAmount: amount });
}

// 끝 4자리만 남기고 가림(토스가 이미 가려 보내도 한 번 더)
export function mask(n) {
  const d = n.replace(/[^0-9*]/g, "");
  if (!d) return "";
  const last = d.slice(-4).replace(/[^0-9]/g, "*");
  return "****-****-****-" + last.padStart(4, "*");
}

const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
