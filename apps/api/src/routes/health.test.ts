import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Check } from "../lib/checks.ts";
import { testApp } from "../test-app.ts";
import type { HealthOptions } from "./health.ts";

const ok: Check = async () => {};
const failing: Check = async () => {
  throw new Error("down");
};
const hanging: Check = () => new Promise(() => {});

function request(health: HealthOptions) {
  return testApp({ health }).request("/health");
}

describe("GET /health", () => {
  it("returns 200 when every dependency answers", async () => {
    const res = await request({ checks: { postgres: ok, otp: ok } });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      status: "ok",
      checks: { postgres: "ok", otp: "ok" },
    });
  });

  it("returns 503 and names the failing dependency", async () => {
    const res = await request({ checks: { postgres: ok, otp: failing } });
    assert.equal(res.status, 503);
    assert.deepEqual(await res.json(), {
      status: "error",
      checks: { postgres: "ok", otp: "error" },
    });
  });

  it("treats a check that does not answer in time as failed", async () => {
    const res = await request({
      checks: { postgres: hanging, otp: ok },
      checkTimeoutMs: 50,
    });
    assert.equal(res.status, 503);
    assert.deepEqual(await res.json(), {
      status: "error",
      checks: { postgres: "error", otp: "ok" },
    });
  });
});
