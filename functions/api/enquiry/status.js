import { handleEnquiry } from "../../../src/lib/enquiry.mjs";
export const onRequest = ({ request, env }) => handleEnquiry(request, env);
