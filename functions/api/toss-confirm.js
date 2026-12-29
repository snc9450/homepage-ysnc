// 토스페이먼츠 결제 승인 (12/30) — 결제창에서 돌아온 뒤 10분 안에 서버가 한 번 더 승인해야 결제가 끝난다.
// Cloudflare Pages 비밀값 TOSS_SECRET_KEY 가 있어야 움직인다(대표님이 Cloudflare 화면에 직접, 저장소·채팅에 적지 않음).
// 지금은 테스트 키(test_sk_·test_gsk_)만 받는다. 실제 키는 심사 승인·통신판매업 신고 뒤 이 파일을 고쳐 연다.
// 금액은 손님 브라우저가 보낸 값을 믿지 않고 아래 표로 다시 셈해 맞을 때만 승인한다.
export const PLANS = {
  basic: { name: "BASIC", month: 99000, year: 1089000 },
  pro: { name: "PRO", month: 290000, year: 3190000 },
  business: { name: "BUSINESS", month: 590000, year: 6490000 },
};
export const SETUP = 300000;

export function total(plan, cycle, setup) {
  if (!Object.hasOwn(PLANS, plan) || (cycle !== "month" && cycle !== "year")) return null;
  const net = PLANS[plan][cycle] + (setup === true ? SETUP : 0);
  return net + Math.round(net / 10);
}

export async function onRequestPost({ request, env }, fetchFn = fetch) {
  const key = String(env.TOSS_SECRET_KEY || "").trim();
  if (!key) return json({ ok: false, error: "not_configured" }, 503);
  if (!/^test_g?sk_/.test(key)) return json({ ok: false, error: "test_only" }, 503);
  let b;
  try { b = await request.json(); } catch { return json({ ok: false, error: "bad_request" }, 400); }
  if (!b || typeof b !== "object") return json({ ok: false, error: "bad_request" }, 400);
  const { paymentKey, orderId, amount, plan, cycle, setup } = b;
  if (typeof paymentKey !== "string" || !paymentKey || paymentKey.length > 200) return json({ ok: false, error: "bad_request" }, 400);
  if (typeof orderId !== "string" || !/^ONLOOP-[A-Z0-9-]{6,56}$/.test(orderId)) return json({ ok: false, error: "bad_request" }, 400);
  const want = total(plan, cycle, setup);
  if (want === null || amount !== want) return json({ ok: false, error: "amount_mismatch" }, 400);
  let r, j;
  try {
    r = await fetchFn("https://api.tosspayments.com/v1/payments/confirm", {
      method: "POST",
      headers: { Authorization: "Basic " + btoa(key + ":"), "Content-Type": "application/json", "Idempotency-Key": orderId },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    });
    j = await r.json();
  } catch { return json({ ok: false, error: "toss_unreachable" }, 502); }
  if (!r.ok) return json({ ok: false, error: "toss_refused", code: String(j.code || "").slice(0, 60), message: String(j.message || "").slice(0, 200) }, 402);
  // 카드 정보·영수증 전체를 돌려보내지 않는다 — 화면에 필요한 것만.
  return json({ ok: true, test: true, orderId: j.orderId, status: j.status, method: j.method || "", amount: j.totalAmount });
}

const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
