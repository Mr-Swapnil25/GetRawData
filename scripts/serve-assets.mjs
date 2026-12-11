// Appended after the generated asset table by postbuild.mjs.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Keep the public HTTP origin out of search indexes even if edge redirects change.
        if (url.protocol === "http:" && url.hostname === "getrawdata.xyz") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 308);
    }
    if (url.pathname === "/api/submit") return submitForm(request);
    if (url.pathname === "/api/rights")
      return handleRights(request, env, endpoint(env));
    if (url.pathname.startsWith("/api/enquiry"))
      return handleEnquiry(request, env);
    if (!["GET", "HEAD"].includes(request.method))
      return new Response("Method not allowed", {
        status: 405,
        headers: { Allow: "GET, HEAD" },
      });
    let key = url.pathname;
    if (!key.endsWith("/") && Object.hasOwn(assets, key + "/index.html")) {
      url.pathname += "/";
      return Response.redirect(url.toString(), 308);
    }
    if (key.endsWith("/")) key += "index.html";
    const exists = Object.hasOwn(assets, key);
    const [type, base64] = exists ? assets[key] : assets["/404.html"];
    const bytes =
      request.method === "HEAD"
        ? null
        : Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return new Response(bytes, {
      status: exists && key !== "/404.html" ? 200 : 404,
      headers: {
        ...securityHeaders,
        "Content-Type": type,
        "Cache-Control": key.startsWith("/_astro/")
          ? "public, max-age=31536000, immutable"
          : "no-cache",
      },
    });
  },
};
