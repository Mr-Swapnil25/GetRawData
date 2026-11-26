const optional = {
  buyer: [
    "use_case",
    "environments",
    "tasks",
    "volume",
    "timeline",
    "geography",
    "licence",
  ],
  partner: ["site_type", "location", "tasks", "concerns"],
  general: ["subject"],
};
const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};
function answer(status, message) {
  return Response.json({ message }, { status, headers });
}
export function endpoint(env) {
  try {
    const url = new URL(env.FORMSPREE_ENDPOINT);
    if (
      url.origin === "https://formspree.io" &&
      /^\/f\/[a-z0-9]+\/?$/i.test(url.pathname) &&
      !url.search &&
      !url.hash &&
      !url.username &&
      !url.password
    )
      return url.href;
  } catch {}
  return null;
}
export async function handleEnquiry(request, env = {}, send = fetch) {
  const url = new URL(request.url);
  const destination = endpoint(env);
  if (url.pathname === "/api/enquiry/status" && request.method === "GET")
    return Response.json({ accepting: Boolean(destination) }, { headers });
  if (!["/api/enquiry", "/api/enquiry/"].includes(url.pathname))
    return answer(404, "Page not found.");
  if (request.method !== "POST") return answer(405, "Use the enquiry form.");
  if (
    request.headers.get("origin") &&
    request.headers.get("origin") !== url.origin
  )
    return answer(403, "Please use the form on this site.");
  if (
    !request.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded")
  )
    return answer(415, "Use the enquiry form.");
  if (Number(request.headers.get("content-length")) > 32768)
    return answer(413, "The enquiry is too long.");
  const reader = request.body?.getReader();
  if (!reader) return answer(400, "Missing enquiry.");
  let length = 0;
  const decoder = new TextDecoder();
  let raw = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > 32768) {
      await reader.cancel();
      return answer(413, "The enquiry is too long.");
    }
    raw += decoder.decode(value, { stream: true });
  }
  const data = new URLSearchParams(raw + decoder.decode());
  if (data.get("website")) return answer(200, "Thank you for your enquiry.");
  const kind = data.get("kind");
  if (!Object.hasOwn(optional, kind))
    return answer(422, "Choose a valid enquiry type.");
  const values = {};
  for (const key of [
    "name",
    "email",
    ...(kind === "general" ? [] : ["organisation"]),
    "message",
    ...optional[kind],
  ]) {
    const value = (data.get(key) || "").trim();
    if (value.length > (key === "message" ? 3000 : 250))
      return answer(422, "One or more fields are too long.");
    if (value) values[key] = value;
  }
  if (
    !values.message ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email || "") ||
    data.get("consent") !== "yes"
  )
    return answer(
      422,
      "Enter your reply email and message, and agree to a reply about your enquiry.",
    );
  if (!destination)
    return answer(
      503,
      "Delivery is not connected. Download a copy of your enquiry below.",
    );
  const payload = {
    ...values,
    kind,
    consent_to_contact: true,
    submitted_at: new Date().toISOString(),
    source_page: {
      buyer: "/for-ai-robotics/",
      partner: "/become-a-data-partner/",
      general: "/contact/",
    }[kind],
    subject: "GetRawData · " + kind + " enquiry",
  };
  if (kind === "general" && values.subject) payload.topic = values.subject;
  try {
    const response = await send(destination, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    if (response.ok)
      return answer(
        200,
        "Your enquiry has been sent. The team can reply to your email.",
      );
    if (response.status === 429)
      return answer(
        429,
        "Too many requests. Please try again later or download your enquiry.",
      );
  } catch {}
  return answer(
    502,
    "Delivery could not be confirmed. Your entries are still here so you can save a copy or try again.",
  );
}
