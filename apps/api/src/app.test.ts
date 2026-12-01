import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp } from "./app.ts";
import type { Check } from "./health.ts";

const ok: Check = async () => {};
const failing: Check = async () => {
  throw new Error("down");
};
const hanging: Check = () => new Promise(() => {});

describe("GET /health", () => {
  it("returns 200 when every dependency answers", async () => {
    const app = createApp({ checks: { postgres: ok, otp: ok } });
    const res = await app.request("/health");
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      status: "ok",
      checks: { postgres: "ok", otp: "ok" },
    });
  });

  it("returns 503 and names the failing dependency", async () => {
    const app = createApp({ checks: { postgres: ok, otp: failing } });
    const res = await app.request("/health");
    assert.equal(res.status, 503);
    assert.deepEqual(await res.json(), {
      status: "error",
      checks: { postgres: "ok", otp: "error" },
    });
  });

  it("treats a check that does not answer in time as failed", async () => {
    const app = createApp({
      checks: { postgres: hanging, otp: ok },
      checkTimeoutMs: 50,
    });
    const res = await app.request("/health");
    assert.equal(res.status, 503);
    assert.deepEqual(await res.json(), {
      status: "error",
      checks: { postgres: "error", otp: "ok" },
    });
  });
});
