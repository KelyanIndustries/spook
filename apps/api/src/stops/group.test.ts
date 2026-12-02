import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  baseName,
  distanceM,
  feedOf,
  groupStops,
  type OtpStop,
} from "./group.ts";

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
    assert.equal(row?.name, "Flagey");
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

  it("makes one row of the platforms of a bus station", () => {
    const platform = (n: number, lon: number) => ({
      gtfsId: `delijn:S${n}`,
      name: `Brussel Zuid perron ${n}`,
      lat: 50.835,
      lon,
      vehicleMode: "BUS",
    });
    const rows = groupStops(
      [platform(2, 4.336), platform(8, 4.337)],
      [
        stop(
          "delijn:Q2",
          "Brussel Zuid perron 2",
          50.835,
          4.336,
          "BUS",
          "delijn:S2",
        ),
        stop(
          "delijn:Q8",
          "Brussel Zuid perron 8",
          50.835,
          4.337,
          "TRAM",
          "delijn:S8",
        ),
      ],
    );
    assert.deepEqual(rows, [
      {
        id: "delijn:S2",
        name: "Brussel Zuid",
        lat: 50.835,
        lon: 4.336,
        feed: "delijn",
        modes: ["BUS", "TRAM"],
        stopIds: ["delijn:Q2", "delijn:Q8"],
      },
    ]);
  });

  it("merges a station with close stops of the same name", () => {
    const metro = {
      gtfsId: "stib:49",
      name: "GARE DU MIDI",
      lat: 50.8363,
      lon: 4.3385,
      vehicleMode: "SUBWAY",
    };
    const rows = groupStops(
      [metro],
      [
        stop("stib:8351", "GARE DU MIDI", 50.8363, 4.3385, "SUBWAY", "stib:49"),
        stop("stib:0631", "GARE DU MIDI", 50.837, 4.3376, "TRAM"),
        stop("stib:1662", "GARE DU MIDI", 50.8368, 4.3372, "BUS"),
      ],
    );
    assert.deepEqual(rows, [
      {
        id: "stib:49",
        name: "GARE DU MIDI",
        lat: 50.8363,
        lon: 4.3385,
        feed: "stib",
        modes: ["BUS", "SUBWAY", "TRAM"],
        stopIds: ["stib:0631", "stib:1662", "stib:8351"],
      },
    ]);
  });
});

describe("baseName", () => {
  for (const [name, expected] of [
    ["Brussel Zuid perron 2", "Brussel Zuid"],
    ["Antwerpen Zuid perron 2a", "Antwerpen Zuid"],
    ["Antwerpen Diamant Metro Perron A", "Antwerpen Diamant Metro"],
    ["BERTRIX Gare - Quai 1", "BERTRIX Gare"],
    ["CHARLEROI Airport - Quai 10", "CHARLEROI Airport"],
    ["THEUX Place du Perron", "THEUX Place du Perron"],
    ["MAASTRICHT Station (Perron D)", "MAASTRICHT Station (Perron D)"],
    ["Perron 1", "Perron 1"],
    [" Flagey ", "Flagey"],
  ]) {
    it(`"${name}" gives "${expected}"`, () => {
      assert.equal(baseName(name as string), expected);
    });
  }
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
