/**
 * Regression tests for the request form's platform boxes (issue #29).
 *
 * The form offered a fixed list of modern platforms and, separately, selected
 * every platform of the picked game without showing them. A retro game had no
 * box of its own, and the platforms actually submitted were invisible.
 */

import { describe, expect, it } from "vitest";
import {
  DEFAULT_REQUEST_PLATFORMS,
  initialPlatformSelection,
  platformOptionsFor,
  stillNamesPickedGame,
} from "$lib/requestPlatforms.js";

describe("platformOptionsFor", () => {
  it("offers a retro game its own platform (the reported case)", () => {
    expect(platformOptionsFor(["Game Boy Color"])).toEqual(["Game Boy Color"]);
  });

  it("offers every platform of a multi-platform game, in IGDB's order", () => {
    const platforms = ["Wii U", "Super Famicom", "Game Boy Advance"];
    expect(platformOptionsFor(platforms)).toEqual(platforms);
  });

  it("drops repeats, blanks and non-strings", () => {
    expect(
      platformOptionsFor(["Sega CD", " Sega CD ", "", "   ", null, 7, "PC"]),
    ).toEqual(["Sega CD", "PC"]);
  });

  it.each([
    ["no game picked", undefined],
    ["null", null],
    ["a game with no platforms", []],
    ["a game whose platforms are all blank", ["", "  "]],
    ["something that is not a list", "Nintendo 64"],
  ])("falls back to the default list for %s", (_label, platforms) => {
    expect(platformOptionsFor(platforms)).toEqual(DEFAULT_REQUEST_PLATFORMS);
  });
});

describe("initialPlatformSelection", () => {
  it("ticks the only platform of a single-platform game", () => {
    expect(initialPlatformSelection(["Game Boy Color"])).toEqual([
      "Game Boy Color",
    ]);
  });

  it("treats a repeated platform as one", () => {
    expect(initialPlatformSelection(["Sega CD", "Sega CD"])).toEqual([
      "Sega CD",
    ]);
  });

  it("ticks nothing for a multi-platform game", () => {
    expect(
      initialPlatformSelection(["Wii U", "Super Famicom", "Game Boy Advance"]),
    ).toEqual([]);
  });

  it.each([
    ["no game picked", undefined],
    ["a game with no platforms", []],
  ])("ticks nothing for %s", (_label, platforms) => {
    expect(initialPlatformSelection(platforms)).toEqual([]);
  });

  it("only ever ticks a platform that is offered", () => {
    for (const platforms of [["Sega CD"], ["A", "B"], [], undefined]) {
      const offered = platformOptionsFor(platforms);
      for (const ticked of initialPlatformSelection(platforms)) {
        expect(offered).toContain(ticked);
      }
    }
  });
});

describe("stillNamesPickedGame", () => {
  it("holds while the title is the picked game's", () => {
    expect(stillNamesPickedGame("Sonic CD", "Sonic CD")).toBe(true);
  });

  it("ignores space around the title", () => {
    expect(stillNamesPickedGame("Sonic CD ", "Sonic CD")).toBe(true);
  });

  it.each([
    ["a longer title", "Sonic CD 2"],
    ["a shorter title", "Sonic"],
    ["an emptied box", ""],
    ["nothing", undefined],
  ])("fails for %s", (_label, typed) => {
    expect(stillNamesPickedGame(typed, "Sonic CD")).toBe(false);
  });
});
