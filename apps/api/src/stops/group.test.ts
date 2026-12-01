import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { distanceM, feedOf, groupStops, type OtpStop } from "./group.ts";

function stop(
  gtfsId: string,
  name: string,
  lat: number,
  lon: number,
  vehicleMode: string | null = "BUS",
  parent?: string,
): OtpStop {
  return {
    gtfsId,
    name,
    lat,
    lon,
    vehicleMode,
    parentStation: parent ? { gtfsId: parent } : null,
  };
}

describe("groupStops", () => {
  it("makes one row per station with its stops", () => {
    const station = {
      gtfsId: "sncb:S1",
      name: "Ans",
      lat: 50.661,
      lon: 5.51,
      vehicleMode: "RAIL",
    };
    const rows = groupStops(
      [station],
      [
        stop("sncb:Q2", "Ans", 50.661, 5.51, "RAIL", "sncb:S1"),
        stop("sncb:Q1", "Ans", 50.661, 5.51, "BUS", "sncb:S1"),
      ],
    );
    assert.deepEqual(rows, [
      {
        id: "sncb:S1",
        name: "Ans",
        lat: 50.661,
        lon: 5.51,
        feed: "sncb",
        modes: ["BUS", "RAIL"],
        stopIds: ["sncb:Q1", "sncb:Q2"],
      },
    ]);
  });

  it("leaves out stations without served stops", () => {
    const rows = groupStops(
      [{ gtfsId: "tec:S", name: "X", lat: 50, lon: 4, vehicleMode: "BUS" }],
      [stop("tec:Q", "X", 50, 4, null, "tec:S")],
    );
    assert.deepEqual(rows, []);
  });

  it("groups stops without a station by name when they are close", () => {
    const rows = groupStops(
      [],
      [
        stop("stib:2", "FLAGEY", 50.8275, 4.3725, "TRAM"),
        stop("stib:1", "Flagey ", 50.8277, 4.3722, "BUS"),
      ],
    );
    assert.equal(rows.length, 1);
    const [row] = rows;
    assert.equal(row?.id, "stib:1");
    assert.equal(row?.name, "Flagey ");
    assert.deepEqual(row?.modes, ["BUS", "TRAM"]);
    assert.deepEqual(row?.stopIds, ["stib:1", "stib:2"]);
    assert.ok(Math.abs((row?.lat ?? 0) - 50.8276) < 1e-9);
  });

  it("keeps stops with the same name apart when they are far", () => {
    const rows = groupStops(
      [],
      [
        stop("delijn:1", "Tongerlo Bosstraat", 51.1, 4.9),
        stop("delijn:2", "Tongerlo Bosstraat", 51.1, 4.9001),
        stop("delijn:3", "Tongerlo Bosstraat", 51.05, 5.6),
      ],
    );
    assert.deepEqual(
      rows.map((row) => row.stopIds),
      [["delijn:1", "delijn:2"], ["delijn:3"]],
    );
  });

  it("does not group stops of different feeds", () => {
    const rows = groupStops(
      [],
      [stop("tec:1", "Gare", 50.4, 4.4), stop("sncb:1", "Gare", 50.4, 4.4)],
    );
    assert.deepEqual(rows.map((row) => row.feed).sort(), ["sncb", "tec"]);
  });

  it("leaves out stops that no route serves", () => {
    assert.deepEqual(groupStops([], [stop("delijn:1", "X", 51, 4, null)]), []);
  });
});

describe("feedOf", () => {
  it("returns the prefix of the GTFS id", () => {
    assert.equal(feedOf("sncb:gs:nmbssncb:8814001"), "sncb");
  });
});

describe("distanceM", () => {
  it("measures short distances in metres", () => {
    // About 111 m per thousandth of a degree of latitude.
    const d = distanceM({ lat: 50.8, lon: 4.3 }, { lat: 50.801, lon: 4.3 });
    assert.ok(Math.abs(d - 111.2) < 0.5, `got ${d}`);
  });
});
