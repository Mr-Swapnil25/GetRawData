import test from "node:test";
import assert from "node:assert/strict";
import { handleEnquiry } from "../src/lib/enquiry.mjs";
const endpoint = { FORMSPREE_ENDPOINT: "https://formspree.io/f/testonly" };
const valid = {
  name: "Test User",
  email: "test@example.com",
  organisation: "Example Lab",
  message: "Illustrative workflow test",
  consent: "yes",
  kind: "buyer",
};
const request = (extra = {}, headers = {}) =>
  new Request("https://site.example/api/enquiry", {
    method: "POST",
    headers,
    body: new URLSearchParams({ ...valid, ...extra }),
  });
const mock = async () => new Response(null, { status: 200 });
for (const kind of ["buyer", "partner", "general"])
  test(kind + " delivery contract", async () => {
    let call;
    const result = await handleEnquiry(
      request({ kind }),
      endpoint,
      async (url, opts) => {
        call = JSON.parse(opts.body);
        assert.equal(url, endpoint.FORMSPREE_ENDPOINT);
        return mock();
      },
    );
    assert.equal(result.status, 200);
    assert.equal(call.email, valid.email);
    assert.equal(call.kind, kind);
    assert.equal(call.consent_to_contact, true);
    assert.ok(call.submitted_at);
  });
for (const [field, value] of Object.entries({
  message: "",
  email: "bad",
  consent: "no",
  kind: "toString",
}))
  test("reject invalid " + field, async () =>
    assert.equal(
      (await handleEnquiry(request({ [field]: value }), endpoint)).status,
      422,
    ),
  );
test("unconfigured inbox", async () =>
  assert.equal((await handleEnquiry(request())).status, 503));
test("do not send honeypot entries", async () =>
  assert.equal(
    (
      await handleEnquiry(request({ website: "filled" }), endpoint, () =>
        assert.fail(),
      )
    ).status,
    200,
  ));
test("cross-origin rejection", async () =>
  assert.equal(
    (
      await handleEnquiry(
        request({}, { origin: "https://other.example" }),
        endpoint,
      )
    ).status,
    403,
  ));
test("respect provider failure", async () =>
  assert.equal(
    (
      await handleEnquiry(
        request(),
        endpoint,
        async () => new Response(null, { status: 503 }),
      )
    ).status,
    502,
  ));
test("respect provider limit", async () =>
  assert.equal(
    (
      await handleEnquiry(
        request(),
        endpoint,
        async () => new Response(null, { status: 429 }),
      )
    ).status,
    429,
  ));
test("size limit", async () =>
  assert.equal(
    (await handleEnquiry(request({ message: "z".repeat(33000) }), endpoint))
      .status,
    413,
  ));
test("configuration status", async () => {
  for (const [env, accepting] of [
    [{}, false],
    [endpoint, true],
  ])
    assert.deepEqual(
      await (
        await handleEnquiry(
          new Request("https://site.example/api/enquiry/status"),
          env,
        )
      ).json(),
      { accepting },
    );
});

test("minimal general enquiry omits unnecessary details", async () => {
  let value;
  const response = await handleEnquiry(
    request({
      kind: "general",
      name: "",
      organisation: "Ignore general organisation",
      workforce: "Ignore this",
    }),
    endpoint,
    async (_, opts) => {
      value = JSON.parse(opts.body);
      return mock();
    },
  );
  assert.equal(response.status, 200);
  assert.equal(value.organisation, undefined);
  assert.equal(value.workforce, undefined);
  assert.equal(value.name, undefined);
});
