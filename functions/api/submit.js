import { submitForm } from "../../src/lib/submit.mjs";
export const onRequest = ({ request }) => submitForm(request);
