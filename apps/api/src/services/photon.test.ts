import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import {
  isUseful,
  type PhotonFeature,
  searchPlaces,
  toPlaces,
} from "./photon.ts";

function feature(
  properties: PhotonFeature["properties"],
  [lon, lat]: [number, number] = [4.35, 50.84],
): PhotonFeature {
  return { geometry: { coordinates: [lon, lat] }, properties };
}

const address = feature({
  osm_type: "N",
  osm_id: 2665165790,
  osm_key: "place",
  osm_value: "house",
  type: "house",
  housenumber: "12",
  street: "Rue Haute",
  postcode: "1000",
  city: "Bruxelles",
});

const atomium = feature(
  {
    osm_type: "R",
    osm_id: 19189218,
    osm_key: "tourism",
    osm_value: "attraction",
    type: "house",
    name: "Atomium",
    street: "Boulevard du Centenaire",
    postcode: "1020",
    city: "Brussels",
  },
  [4.3416, 50.8949],
);

// Fake Photon, answering with nextStatus and nextBody.
let server: Server;
let url: string;
let lastUrl = "";
let nextStatus = 200;
let nextBody: unknown = { features: [] };

before(async () => {
  server = createServer((req, res) => {
    lastUrl = req.url ?? "";
    const status = lastUrl.startsWith("/api?") ? nextStatus : 404;
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(nextBody));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

describe("searchPlaces", () => {
  it("asks Photon in the given language, with room for the noise", async () => {
    nextStatus = 200;
    nextBody = { features: [] };
    await searchPlaces(url, "rue haute 12", "fr", 5);
    const params = new URL(lastUrl, url).searchParams;
    assert.equal(params.get("q"), "rue haute 12");
    assert.equal(params.get("lang"), "fr");
    assert.equal(params.get("limit"), "15");
  });

  it("returns the places, no more than the limit", async () => {
    nextStatus = 200;
    nextBody = { features: [address, atomium] };
    const places = await searchPlaces(url, "x", "fr", 1);
    assert.deepEqual(places, [
      {
        type: "address",
        id: "osm:N2665165790",
        name: "Rue Haute 12",
        detail: "1000 Bruxelles",
        lat: 50.84,
        lon: 4.35,
      },
    ]);
  });

  it("accepts an answer without features", async () => {
    nextStatus = 200;
    nextBody = {};
    assert.deepEqual(await searchPlaces(url, "x", "fr", 5), []);
  });

  it("rejects without the query when Photon answers with an error", async () => {
    nextStatus = 500;
    await assert.rejects(
      searchPlaces(url, "secret street", "fr", 5),
      (error: Error) =>
        /status 500/.test(error.message) && !error.message.includes("secret"),
    );
  });
});

describe("toPlaces", () => {
  it("names a place after itself, with its postcode and city", () => {
    assert.deepEqual(toPlaces([atomium]), [
      {
        type: "place",
        id: "osm:R19189218",
        name: "Atomium",
        detail: "1020 Brussels",
        lat: 50.8949,
        lon: 4.3416,
      },
    ]);
  });

  it("treats a street as an address", () => {
    const street = feature({
      osm_key: "highway",
      osm_value: "residential",
      type: "street",
      name: "Atomiumstraat",
      postcode: "9100",
      city: "Sint-Niklaas",
    });
    assert.equal(toPlaces([street])[0]?.type, "address");
  });

  it("leaves out the noise and what has no name", () => {
    const noise = [
      feature({ osm_key: "highway", osm_value: "bus_stop", name: "ULB" }),
      feature({ osm_key: "railway", osm_value: "tram_stop", name: "ULB" }),
      feature({ osm_key: "amenity", osm_value: "car_sharing", name: "ULB" }),
      feature({ osm_key: "shop", osm_value: "bakery", name: "Atomium" }),
      feature({ osm_key: "tourism", osm_value: "attraction" }),
    ];
    assert.deepEqual(toPlaces(noise), []);
  });

  it("keeps the name of a place that also has an address", () => {
    const station = feature({
      osm_key: "building",
      osm_value: "train_station",
      name: "Gent-Sint-Pieters",
      housenumber: "1",
      street: "Koningin Maria Hendrikaplein",
    });
    const [place] = toPlaces([station]);
    assert.equal(place?.type, "place");
    assert.equal(place?.name, "Gent-Sint-Pieters");
  });

  it("keeps one result for the same name at the same place", () => {
    const station = (osm_key: string, osm_value: string, name: string) =>
      feature({ osm_key, osm_value, name, postcode: "9000", city: "Gent" });
    const places = toPlaces([
      station("building", "train_station", "Gent-Sint-Pieters"),
      station("railway", "station", "Gent-Sint-Pieters"),
      station("railway", "station", "Gent Sint-Pieters"),
    ]);
    assert.equal(places.length, 1);
  });

  it("leaves the detail empty when Photon has no city", () => {
    const place = feature({ osm_key: "natural", osm_value: "wood", name: "X" });
    assert.equal(toPlaces([place])[0]?.detail, "");
  });
});

describe("isUseful", () => {
  for (const [key, value, expected] of [
    ["tourism", "attraction", true],
    ["amenity", "university", true],
    ["railway", "station", true],
    ["railway", "platform", false],
    ["highway", "residential", true],
    ["highway", "bus_stop", false],
    ["public_transport", "station", false],
    ["amenity", "pharmacy", false],
    ["shop", "supermarket", false],
  ] as const) {
    it(`${key}=${value} is ${expected ? "kept" : "left out"}`, () => {
      assert.equal(isUseful(key, value), expected);
    });
  }
});
