import { defineMiddleware } from "astro:middleware";
import { loadEnv } from "vite";
import { handleRights } from "./lib/rights.mjs";
import { endpoint, handleEnquiry } from "./lib/enquiry.mjs";
export const onRequest = defineMiddleware(async (context, next) => {
  if (
    import.meta.env.DEV &&
    ["/api/enquiry", "/api/enquiry/status", "/api/rights"].includes(
      context.url.pathname,
    )
  ) {
    const env = loadEnv("development", process.cwd(), "FORMSPREE_");
    if (context.url.pathname === "/api/rights")
      return handleRights(context.request, env, endpoint(env));
    return handleEnquiry(context.request, env);
  }
  return next();
});
