import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createApp } from "./app.ts";

const health = { checks: { postgres: async () => {}, otp: async () => {} } };

function request(corsOrigins: string[] | undefined, origin: string) {
  return createApp({ health, corsOrigins }).request("/health", {
    headers: { Origin: origin },
  });
}

describe("CORS", () => {
  it("allows a configured origin", async () => {
    const res = await request(
      ["http://localhost:8081"],
      "http://localhost:8081",
    );
    assert.equal(
      res.headers.get("Access-Control-Allow-Origin"),
      "http://localhost:8081",
    );
  });

  it("does not allow other origins", async () => {
    const res = await request(["http://localhost:8081"], "https://example.com");
    assert.equal(res.headers.get("Access-Control-Allow-Origin"), null);
  });

  it("allows no origin by default", async () => {
    const res = await request(undefined, "http://localhost:8081");
    assert.equal(res.headers.get("Access-Control-Allow-Origin"), null);
  });
});
