import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { handleRights } from "../src/lib/rights.mjs";

const example = "review@example.org";
function post(data = {}, headers = {}) {
  return new Request("https://example.org/api/rights", {
    method: "POST",
    body: new URLSearchParams({
      email: example,
      operation: "deletion",
      ...data,
    }),
    headers,
  });
}
function inbox() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(
    fs.readFileSync(
      new URL("../drizzle/0000_privacy_requests.sql", import.meta.url),
      "utf8",
    ),
  );
  return {
    sqlite,
    DB: {
      prepare: (sql) => ({
        bind: (...args) => ({
          run: () => {
            sqlite.prepare(sql).run(...args);
            return { success: true };
          },
        }),
      }),
    },
  };
}
test("the migrated inbox persists a minimal unique pending request for each operation", async () => {
  const { sqlite, DB } = inbox();
  try {
    for (const operation of [
      "access",
      "deletion",
      "deletion",
      "correction",
      "unsubscribe",
    ]) {
      const response = await handleRights(
        post({ operation, name: "not retained", message: "irrelevant" }),
        { DB },
      );
      assert.equal(response.status, 202);
    }
    const rows = sqlite
      .prepare("SELECT * FROM privacy_requests ORDER BY request_type")
      .all();
    assert.deepEqual(
      rows.map((row) => row.request_type),
      ["access", "correction", "deletion", "unsubscribe"],
    );
    for (const row of rows) {
      assert.equal(row.email, example);
      assert.ok(row.received_at > 0);
      assert.deepEqual(Object.keys(row).sort(), [
        "email",
        "received_at",
        "request_type",
      ]);
    }
  } finally {
    sqlite.close();
  }
});
test("invalid requests are rejected before delivery", async () => {
  const env = { DB: { prepare: () => assert.fail("unexpected insert") } };
  for (const changes of [
    { email: "bad" },
    { operation: "invalid" },
    { website: "filled" },
  ])
    assert.equal((await handleRights(post(changes), env)).status, 422);
  assert.equal(
    (await handleRights(post({}, { origin: "https://other.example" }), env))
      .status,
    403,
  );
  assert.equal(
    (await handleRights(post({}, { "content-type": "text/plain" }), env))
      .status,
    415,
  );
  assert.equal(
    (await handleRights(post({ extra: "z".repeat(4200) }), env)).status,
    413,
  );
});
test("no online service or failed write returns no receipt", async () => {
  assert.equal((await handleRights(post())).status, 503);
  const broken = {
    DB: {
      prepare() {
        throw new Error("not migrated");
      },
    },
  };
  assert.equal(
    (
      await handleRights(post(), broken, "https://formspree.io/f/test", () =>
        assert.fail("never switch processors"),
      )
    ).status,
    503,
  );
});
test("status exposes only transport, fallback sends only requested information", async () => {
  const url = "https://formspree.io/f/test";
  for (const [env, endpoint, delivery] of [
    [{}, null, "offline"],
    [{}, url, "email"],
    [{ DB: {} }, url, "inbox"],
  ]) {
    const status = await handleRights(
      new Request("https://example.org/api/rights"),
      env,
      endpoint,
    );
    assert.deepEqual(await status.json(), { delivery });
  }
  const result = await handleRights(post(), {}, url, async (target, init) => {
    assert.equal(target, url);
    assert.deepEqual(JSON.parse(init.body), {
      email: example,
      operation: "deletion",
      subject: "GetRawData privacy request",
    });
    return new Response(null, { status: 200 });
  });
  assert.equal(result.status, 202);
  assert.equal(
    (
      await handleRights(
        post(),
        {},
        url,
        async () => new Response(null, { status: 429 }),
      )
    ).status,
    429,
  );
});
test("non-JavaScript submissions receive a readable HTML acknowledgement", async () => {
  const { sqlite, DB } = inbox();
  try {
    const response = await handleRights(post({}, { accept: "text/html" }), {
      DB,
    });
    assert.equal(response.status, 202);
    assert.match(response.headers.get("content-type"), /text\/html/);
    const html = await response.text();
    assert.match(html, /Your request was received/);
    assert.ok(!html.includes(example));
  } finally {
    sqlite.close();
  }
});
