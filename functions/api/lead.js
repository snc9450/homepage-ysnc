// 홈페이지 상담 폼 → Supabase leads 표 (Cloudflare Pages Function)
// Cloudflare 설정에서 환경변수 SUPABASE_URL, SUPABASE_SERVICE_KEY, SITE_NAME 을 넣으면 작동합니다.
// X38(12/30) 막기 두 가지 — 원본 sites/_shared/functions/api/lead.js, bonsa·chongpan·ysnc 에 같은 파일:
//  ① 같은 곳(IP)에서 1분에 5번 넘게 보내면 잠시 막음(429). IP 는 이 함수 메모리에만 1분 두고 어디에도 저장하지 않음.
//     Cloudflare 함수는 여러 대에서 돌아 '대략' 막는 장치 — 단단한 막기는 Cloudflare 「요청 수 제한 규칙」(docs/방문통계_보안_켜는법_1230.md 3장).
//  ② Turnstile(사람 확인): 환경변수 TURNSTILE_SECRET 이 비어 있으면 검사 안 함(지금).
//     키를 넣어도 TURNSTILE_ENFORCE=on 전에는 '보낸 확인표가 있을 때만' 검사 — 폼 쪽 연결 전에 켜서 접수가 막히는 일 방지.
const LIMIT = 5, WINDOW_MS = 60_000;
const hits = new Map(); // ip → [시각…] (1분 지난 것은 지움)

export function tooMany(ip, now = Date.now(), store = hits) {
  if (!ip) return false;
  const list = (store.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  store.set(ip, list);
  if (store.size > 5000) for (const [k, v] of store) if (now - v[v.length - 1] >= WINDOW_MS) store.delete(k);
  return list.length > LIMIT;
}

export async function turnstileOk(env, token, ip, fetchFn = fetch) {
  if (!env.TURNSTILE_SECRET) return true; // 키 빈칸 = 검사 안 함
  if (!token) return env.TURNSTILE_ENFORCE !== "on";
  try {
    const body = new FormData();
    body.append("secret", env.TURNSTILE_SECRET);
    body.append("response", String(token));
    if (ip) body.append("remoteip", ip);
    const r = await fetchFn("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const j = await r.json();
    return !!j.success;
  } catch {
    return false;
  }
}

export async function onRequestPost({ request, env }) {
  const ip = request.headers.get("CF-Connecting-IP") || "";
  if (tooMany(ip)) return json({ ok: false, error: "too_many" }, 429);
  let data;
  try {
    const type = request.headers.get("content-type") || "";
    data = type.includes("json") ? await request.json() : Object.fromEntries(await request.formData());
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  // 스팸 방지: 숨은 칸이 채워졌으면 조용히 무시
  const f = data.data || data;
  if (f.website) return json({ ok: true });
  const token = request.headers.get("X-Turnstile-Token") || f["cf-turnstile-response"] || "";
  delete f["cf-turnstile-response"];
  if (!(await turnstileOk(env, token, ip))) return json({ ok: false, error: "check_failed" }, 403);
  if (!f.phone || String(f.phone).replace(/\D/g, "").length < 9) {
    return json({ ok: false, error: "phone_required" }, 400);
  }
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) {
    return json({ ok: false, error: "not_configured" }, 503);
  }
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/leads`, {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({ site: env.SITE_NAME || "unknown", payload: data }),
  });
  return r.ok ? json({ ok: true }) : json({ ok: false, error: "save_failed" }, 502);
}

const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
