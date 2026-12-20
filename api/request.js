/**
 * POST /api/request
 *
 * Recibe solicitudes de carga y de licencia. Guarda cada solicitud en
 * Supabase (tabla `flmx_requests`, prefijo reservado para FLMX) y, si hay
 * Resend configurado, avisa por correo al owner.
 *
 * Variables de entorno:
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 *   RESEND_API_KEY, FLMX_NOTIFY_EMAIL, FLMX_FROM_EMAIL (opcional)
 *
 * Si Supabase no está configurado responde 503 con code "not_configured";
 * el cliente usa entonces el flujo público de GitHub.
 */

const MAX_TITLE = 200;
const MAX_NAME = 120;
const MAX_CONTACT = 200;
const MAX_BODY = 12000;
const MAX_FIELDS = 40;
const MAX_FIELD_VALUE = 4000;
const MAX_PAYLOAD = 40000;

function respond(res, status, payload) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.setHeader("x-content-type-options", "nosniff");
  res.end(JSON.stringify(payload));
}

function clean(value, limit) {
  return String(value ?? "")
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, limit);
}

function cleanFields(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const output = {};
  for (const [key, value] of Object.entries(input).slice(0, MAX_FIELDS)) {
    if (!/^[a-zA-Z][a-zA-Z0-9_-]{0,40}$/.test(key)) continue;
    if (typeof value === "string") output[key] = clean(value, MAX_FIELD_VALUE);
    else if (typeof value === "number" || typeof value === "boolean") output[key] = value;
  }
  return output;
}

function plainText(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function saveToSupabase(env, record) {
  const url = env.SUPABASE_URL.replace(/\/+$/, "");
  const response = await fetch(`${url}/rest/v1/flmx_requests`, {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "content-type": "application/json",
      prefer: "return=representation",
    },
    body: JSON.stringify(record),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`supabase ${response.status}: ${detail.slice(0, 300)}`);
  }

  const rows = await response.json().catch(() => []);
  return Array.isArray(rows) && rows[0] ? rows[0].id : null;
}

async function notifyByEmail(env, record) {
  if (!env.RESEND_API_KEY || !env.FLMX_NOTIFY_EMAIL) return false;

  const from = env.FLMX_FROM_EMAIL || "FLMX <onboarding@resend.dev>";
  const kindLabel = record.kind === "license" ? "Solicitud de licencia" : "Solicitud de carga";
  const subject = `[FLMX] ${kindLabel}: ${plainText(record.title).slice(0, 120)}`;
  const fields = Object.entries(record.payload.fields || {})
    .map(([key, value]) => `<li><strong>${esc(key)}:</strong> ${esc(value)}</li>`)
    .join("");

  const html = `
    <div style="font-family:system-ui,sans-serif;line-height:1.55;color:#161616">
      <h1 style="font-size:20px">${esc(kindLabel)}</h1>
      <p><strong>Recurso:</strong> ${esc(record.title)}</p>
      <p><strong>Solicitante:</strong> ${esc(record.requester || "Anónimo")}<br>
      <strong>Contacto:</strong> ${esc(record.contact || "No indicado")}</p>
      <h2 style="font-size:16px">Mensaje</h2>
      <pre style="white-space:pre-wrap;background:#f4f4f2;padding:12px;border-radius:8px">${esc(record.payload.body)}</pre>
      ${fields ? `<h2 style="font-size:16px">Campos</h2><ul>${fields}</ul>` : ""}
      <p style="font-size:12px;color:#666">Guardada en Supabase como ${esc(record.id || "pendiente")}.</p>
    </div>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [env.FLMX_NOTIFY_EMAIL],
      subject,
      html,
      text: `${kindLabel}\n\nRecurso: ${record.title}\nSolicitante: ${record.requester || "Anónimo"}\nContacto: ${record.contact || "No indicado"}\n\n${record.payload.body}`,
    }),
  });

  return response.ok;
}

function readBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  const raw = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : String(req.body || "");
  if (!raw) return null;
  if (raw.length > MAX_PAYLOAD) return { __tooLarge: true };
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== "POST") {
    return respond(res, 405, { ok: false, error: "Método no permitido." });
  }

  const input = readBody(req);
  if (!input || typeof input !== "object") {
    return respond(res, 400, { ok: false, error: "El cuerpo debe ser JSON válido." });
  }
  if (input.__tooLarge) {
    return respond(res, 413, { ok: false, error: "La solicitud es demasiado grande." });
  }

  // Trampa para bots: si viene rellena, se descarta sin decir por qué.
  if (clean(input.website, 80)) {
    return respond(res, 200, { ok: true, id: null, email: false });
  }

  const kind = input.kind === "license" ? "license" : input.kind === "upload" ? "upload" : null;
  if (!kind) {
    return respond(res, 400, { ok: false, error: "Tipo de solicitud no reconocido." });
  }

  const title = clean(input.title, MAX_TITLE);
  const body = clean(input.body, MAX_BODY);
  const requester = clean(input.requester, MAX_NAME);
  const contact = clean(input.contact, MAX_CONTACT);

  if (title.length < 2) {
    return respond(res, 400, { ok: false, error: "Falta el nombre del recurso." });
  }
  if (body.length < 20) {
    return respond(res, 400, { ok: false, error: "La descripción es demasiado corta." });
  }
  if (contact && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact)) {
    return respond(res, 400, { ok: false, error: "El correo de contacto no parece válido." });
  }

  const env = {
    SUPABASE_URL: process.env.SUPABASE_URL || "",
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
    RESEND_API_KEY: process.env.RESEND_API_KEY || "",
    FLMX_NOTIFY_EMAIL: process.env.FLMX_NOTIFY_EMAIL || "",
    FLMX_FROM_EMAIL: process.env.FLMX_FROM_EMAIL || "",
  };

  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return respond(res, 503, {
      ok: false,
      code: "not_configured",
      error: "El envío directo todavía no está configurado. Usa el flujo de GitHub.",
    });
  }

  const userAgent = clean(req.headers["user-agent"], 300);
  const record = {
    kind,
    status: "new",
    title,
    requester: requester || "Anónimo",
    contact: contact || null,
    payload: {
      body,
      fields: cleanFields(input.fields),
      page: clean(input.page, 300),
      user_agent: userAgent,
    },
    source: "web",
  };

  let id;
  try {
    id = await saveToSupabase(env, record);
  } catch (error) {
    console.error("[flmx/request]", error.message);
    return respond(res, 502, {
      ok: false,
      code: "storage_failed",
      error: "No se pudo guardar la solicitud. Prueba el flujo de GitHub.",
    });
  }

  record.id = id || undefined;
  let emailed = false;
  try {
    emailed = await notifyByEmail(env, record);
  } catch (error) {
    console.error("[flmx/request] email:", error.message);
  }

  return respond(res, 200, { ok: true, id, email: emailed });
}
