const sender = "contact@c2bpro.workers.dev";
const recipient = "c2bpro@gmail.com";
const maxBodyBytes = 24 * 1024;
const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
const unavailable = "現在フォームを利用できません。メールでご連絡ください。";
const inquiryCategories = new Set([
  "サークル活動・見学",
  "イベント・頒布物",
  "取材・出演などのご依頼",
  "ウェブサイトについて",
  "その他",
]);
const applicationFields = [
  ["name", "氏名", 100],
  ["handle", "ハンドルネーム", 100],
  ["university", "大学名", 100],
  ["department", "学部・学科・専攻等", 100],
  ["year", "回生・学年", 40],
  ["commute", "京大までの通学時間", 100],
];

function json(body, status = 200, headers = {}) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

async function readJson(body) {
  let bytes = 0;
  const sizeLimited = body.pipeThrough(new TransformStream({
    transform(chunk, controller) {
      bytes += chunk.byteLength;
      if (bytes > maxBodyBytes) throw new RangeError("Contact request too large");
      controller.enqueue(chunk);
    },
  }));
  return new Response(sizeLimited).json();
}

function field(value) {
  return typeof value === "string" ? value.trim() : "";
}

function applicationNotification(input) {
  const lines = [];
  for (const [key, label, maxLength] of applicationFields) {
    const value = field(input[key]);
    if (!value || value.length > maxLength || /[\r\n]/.test(value)) {
      return { error: `${label}を${maxLength}文字以内で入力してください。` };
    }
    lines.push(`${label}: ${value}`);
  }

  const other = field(input.other);
  if (other.length > 1000) return { error: "その他は1000文字以内で入力してください。" };
  if (other) lines.push("", "その他:", other);

  return { subject: "C.2.B project サイトからの入会申請", text: lines.join("\n") };
}

function inquiryNotification(input) {
  const category = field(input.category);
  const message = field(input.message);
  if (!inquiryCategories.has(category)) return { error: "お問い合わせの種別を選択してください。" };
  if (!message || message.length > 3000) {
    return { error: "お問い合わせ内容を3000文字以内で入力してください。" };
  }

  return {
    subject: `C.2.B project サイトへのお問い合わせ（${category}）`,
    text: `種別: ${category}\n\n${message}`,
  };
}

async function sendContact(request, env, url) {
  if (request.headers.get("Origin") !== url.origin) {
    return json({ message: "お問い合わせページから送信してください。" }, 403);
  }
  if (!request.body || request.headers.get("Content-Type")?.split(";", 1)[0] !== "application/json") {
    return json({ message: "送信形式が正しくありません。" }, 415);
  }

  let input;
  try {
    input = await readJson(request.body);
  } catch (error) {
    if (error instanceof RangeError) {
      return json({ message: "送信内容が長すぎます。" }, 413);
    }
    return json({ message: "送信内容を読み取れませんでした。" }, 400);
  }

  if (input?.kind !== "join" && input?.kind !== "inquiry") {
    return json({ message: "送信するフォームが正しくありません。" }, 400);
  }
  if (input.privacyConsent !== "accepted") {
    return json({ message: "プライバシーポリシーへの同意が必要です。" }, 400);
  }
  const email = field(input.email);
  if (email.length > 254 || !emailPattern.test(email)) {
    return json({ message: "メールアドレスを確認してください。" }, 400);
  }
  const mail = input.kind === "join" ? applicationNotification(input) : inquiryNotification(input);
  if (mail.error) return json({ message: mail.error }, 400);

  const token = field(input.token);
  if (!token || token.length > 2048) {
    return json({ message: "送信前の確認をもう一度行ってください。" }, 400);
  }

  const ip = request.headers.get("CF-Connecting-IP");
  try {
    if (ip) {
      const { success } = await env.CONTACT_RATE_LIMIT.limit({ key: ip });
      if (!success) {
        return json({ message: "送信が続いています。1分ほどお待ちください。" }, 429, { "Retry-After": "60" });
      }
    }

    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("Turnstile request failed");
    const verification = await response.json();
    if (verification.success !== true || verification.action !== "contact" || verification.hostname !== url.hostname) {
      return json({ message: "送信前の確認に失敗しました。もう一度お試しください。" }, 400);
    }

    await env.CONTACT_EMAIL.send({
      from: sender,
      to: recipient,
      replyTo: email,
      subject: mail.subject,
      text: `返信先: ${email}\n\n${mail.text}`,
    });
    return json({ ok: true });
  } catch (error) {
    console.error("Contact submission failed", error?.code ?? "unknown");
    return json({ message: unavailable }, 503);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/contact") return env.ASSETS.fetch(request);
    if (request.method !== "GET" && request.method !== "POST") {
      return json({ message: "この方法では送信できません。" }, 405, { Allow: "GET, POST" });
    }
    if (!env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY) {
      return json({ message: unavailable }, 503);
    }
    if (request.method === "GET") return json({ siteKey: env.TURNSTILE_SITE_KEY });
    return sendContact(request, env, url);
  },
};
