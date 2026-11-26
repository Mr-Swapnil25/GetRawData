import { endpoint } from "../../src/lib/enquiry.mjs";
import { handleRights } from "../../src/lib/rights.mjs";

export const onRequest = ({ request, env }) =>
  handleRights(request, env, endpoint(env));
