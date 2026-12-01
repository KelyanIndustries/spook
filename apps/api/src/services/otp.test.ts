import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { pingOtp } from "./otp.ts";

// Fake OTP GraphQL endpoint, answering with the status in nextStatus.
let server: Server;
let url: string;
let lastBody = "";
let nextStatus = 200;

before(async () => {
  server = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      lastBody = body;
      const status = req.url === "/otp/gtfs/v1" ? nextStatus : 404;
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify({ data: { __typename: "QueryType" } }));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

describe("pingOtp", () => {
  it("resolves when OTP answers", async () => {
    nextStatus = 200;
    await pingOtp(url);
    assert.deepEqual(JSON.parse(lastBody), { query: "{ __typename }" });
  });

  it("rejects when OTP answers with an error status", async () => {
    nextStatus = 503;
    await assert.rejects(pingOtp(url), /status 503/);
  });

  it("rejects when OTP is unreachable", async () => {
    await assert.rejects(pingOtp("http://127.0.0.1:1"));
  });
});
