/**
 * Tests for the list settings among the global content filters.
 *
 * The keyword blocks, excluded genres and banned games are stored as JSON
 * lists and read with array methods everywhere. A stored value that parses but
 * is not a list (an instance was found holding `{}` in all three) must be read
 * as an empty list, not handed on to fail the first `.some()`.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

let settingRows = [];
const query = vi.fn(async () => ({ rows: settingRows }));

vi.mock("$lib/database.js", () => ({ query }));
vi.mock("$lib/cache.js", () => ({
  withCache: (_key, fn) => fn(),
  invalidateCache: vi.fn(async () => {}),
}));

const row = (name, value) => ({ key: `content.global_${name}`, value });

async function loadFilters(rows) {
  settingRows = rows;
  const { getGlobalFilters } = await import("$lib/globalFilters.js");
  return getGlobalFilters();
}

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("list settings of the global filters", () => {
  it("reads stored lists", async () => {
    const filters = await loadFilters([
      row("custom_blocks", '["hentai"]'),
      row("excluded_genres", '["Sport"]'),
      row("banned_games", "[1517]"),
    ]);

    expect(filters.custom_content_blocks).toEqual(["hentai"]);
    expect(filters.excluded_genres).toEqual(["Sport"]);
    expect(filters.banned_games).toEqual([1517]);
  });

  it("reads a stored value that is not a list as an empty list", async () => {
    const filters = await loadFilters([
      row("filter_enabled", "true"),
      row("custom_blocks", "{}"),
      row("excluded_genres", "{}"),
      row("banned_games", "null"),
    ]);

    expect(filters.enabled).toBe(true);
    expect(filters.custom_content_blocks).toEqual([]);
    expect(filters.excluded_genres).toEqual([]);
    expect(filters.banned_games).toEqual([]);
    expect(console.warn).toHaveBeenCalledTimes(3);
  });

  it("reads a value that does not parse as an empty list", async () => {
    const filters = await loadFilters([row("custom_blocks", "{broken")]);

    expect(filters.custom_content_blocks).toEqual([]);
    expect(console.warn).toHaveBeenCalledTimes(1);
  });
});
