const rightsOperations = new Set([
  "access",
  "correction",
  "deletion",
  "unsubscribe",
]);
const rightsUnavailable =
  "The request service is unavailable. Please try again later or reply to an earlier GetRawData email.";

function rightsResponse(request, status, message) {
  const headers = { "Cache-Control": "no-store" };
  if (request.headers.get("Accept")?.includes("text/html")) {
    // All messages in this response are fixed server strings.
    return new Response(
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Privacy request | GetRawData</title><main><h1>Privacy request</h1><p>' +
        message +
        '</p><p><a href="/data-requests/">Back to data requests</a></p><p><a href="/">Return to GetRawData</a></p></main></html>',
      {
        status,
        headers: {
          ...headers,
          "Content-Type": "text/html; charset=utf-8",
          "Content-Security-Policy":
            "default-src 'none'; base-uri 'none'; form-action 'none'",
        },
      },
    );
  }
  return Response.json({ message }, { status, headers });
}

/** @param {Request} request @param {object} env @param {string|null} fallbackUrl @param {typeof fetch} send */
export async function handleRights(
  request,
  env = {},
  fallbackUrl = null,
  send = fetch,
) {
  const store = env.DB;
  if (request.method === "GET") {
    const delivery = store ? "inbox" : fallbackUrl ? "email" : "offline";
    return Response.json(
      { delivery },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
  const reply = (status, message) => rightsResponse(request, status, message);
  if (request.method !== "POST")
    return reply(405, "Use the privacy request form.");
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return reply(403, "Use the form on this site.");
  if (
    request.headers.get("content-type")?.split(";")[0] !==
    "application/x-www-form-urlencoded"
  )
    return reply(415, "Use the privacy request form.");
  if (!store && !fallbackUrl) return reply(503, rightsUnavailable);
  const limit = 4096;
  if (Number(request.headers.get("content-length")) > limit)
    return reply(413, "This request is too long.");
  const reader = request.body?.getReader();
  if (!reader) return reply(400, "Enter the email address and request type.");
  let length = 0;
  const decoder = new TextDecoder();
  let raw = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > limit) {
      await reader.cancel();
      return reply(413, "This request is too long.");
    }
    raw += decoder.decode(value, { stream: true });
  }
  const data = new URLSearchParams(raw + decoder.decode());
  const operation = data.get("operation");
  const email = (data.get("email") || "").trim();
  if (
    data.get("website") ||
    !rightsOperations.has(operation) ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return reply(422, "Enter a valid email address and choose a request type.");
  }
  try {
    if (store) {
      const saved = await store
        .prepare(
          "INSERT INTO privacy_requests (email, request_type, received_at) VALUES (?, ?, ?) ON CONFLICT(email, request_type) DO NOTHING",
        )
        .bind(email, operation, Date.now())
        .run();
      if (!saved.success) return reply(503, rightsUnavailable);
    } else {
      const result = await send(fallbackUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          operation,
          subject: "GetRawData privacy request",
        }),
        signal: AbortSignal.timeout(10000),
        redirect: "error",
      });
      if (!result.ok)
        return reply(result.status === 429 ? 429 : 503, rightsUnavailable);
    }
    return reply(
      202,
      "Your request was received for review. The team can contact you at the address you provided.",
    );
  } catch {
    return reply(
      503,
      "Receipt could not be confirmed. Please try again later or reply to an earlier GetRawData email.",
    );
  }
}
