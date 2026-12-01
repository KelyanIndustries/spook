import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { fetchStopIndexData, pingOtp } from "./otp.ts";

// Fake OTP GraphQL endpoint, answering with the status in nextStatus.
let server: Server;
let url: string;
let lastBody = "";
let nextStatus = 200;
let nextBody: unknown = { data: { __typename: "QueryType" } };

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
      res.end(JSON.stringify(nextBody));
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

describe("fetchStopIndexData", () => {
  it("returns the stations and stops", async () => {
    nextStatus = 200;
    const data = {
      stations: [
        {
          gtfsId: "sncb:S1",
          name: "Ans",
          lat: 50,
          lon: 5,
          vehicleMode: "RAIL",
        },
      ],
      stops: [],
    };
    nextBody = { data };
    assert.deepEqual(await fetchStopIndexData(url), data);
    assert.match(JSON.parse(lastBody).query, /parentStation { gtfsId }/);
  });

  it("rejects when the query has errors", async () => {
    nextStatus = 200;
    nextBody = { errors: [{ message: "bad field" }] };
    await assert.rejects(fetchStopIndexData(url), /bad field/);
  });

  it("rejects when there is no data", async () => {
    nextStatus = 200;
    nextBody = {};
    await assert.rejects(fetchStopIndexData(url), /no data/);
  });

  it("rejects when OTP answers with an error status", async () => {
    nextStatus = 500;
    await assert.rejects(fetchStopIndexData(url), /status 500/);
  });
});
