import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadConfig } from "./config.ts";

const env = {
  DATABASE_URL: "postgres://spook:spook@127.0.0.1:5432/spook",
  OTP_URL: "http://127.0.0.1:8080",
};

describe("loadConfig", () => {
  it("defaults the port to 3000", () => {
    assert.equal(loadConfig(env).port, 3000);
  });

  it("rejects a missing variable", () => {
    assert.throws(() => loadConfig({ OTP_URL: env.OTP_URL }), /DATABASE_URL/);
  });

  it("rejects an invalid port", () => {
    assert.throws(() => loadConfig({ ...env, PORT: "abc" }), /PORT/);
  });
});
