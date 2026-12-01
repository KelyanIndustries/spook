import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_LOCALE,
  matchLocale,
  messages,
  SUPPORTED_LOCALES,
} from "./index.ts";

/** Every key path of a nested message object, e.g. "home.tagline". */
function keyPaths(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

function valueAt(value: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (node, key) => (node as Record<string, unknown>)[key],
      value,
    );
}

describe("messages", () => {
  const reference = keyPaths(messages.en).sort();

  for (const locale of SUPPORTED_LOCALES) {
    it(`${locale} has the same keys as en`, () => {
      assert.deepEqual(keyPaths(messages[locale]).sort(), reference);
    });

    it(`${locale} has no empty message`, () => {
      for (const path of reference) {
        const message = valueAt(messages[locale], path);
        assert.equal(typeof message, "string", path);
        assert.notEqual((message as string).trim(), "", path);
      }
    });
  }
});

describe("matchLocale", () => {
  it("takes the language of a regional tag", () => {
    assert.equal(matchLocale(["nl-BE"]), "nl");
  });

  it("keeps the order of preference", () => {
    assert.equal(matchLocale(["de-DE", "fr-BE", "nl"]), "fr");
  });

  it("ignores case", () => {
    assert.equal(matchLocale(["FR"]), "fr");
  });

  it("falls back to the default language", () => {
    assert.equal(matchLocale(["de-DE", "es"]), DEFAULT_LOCALE);
    assert.equal(matchLocale([]), DEFAULT_LOCALE);
  });
});
