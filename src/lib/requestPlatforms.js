/**
 * Which platforms the request form offers, and which start ticked.
 *
 * The form used to offer one fixed list of modern platforms whatever game was
 * picked, while picking a game silently selected every platform IGDB lists for
 * it. The two rarely overlap: a Game Boy Color game showed no box that applied
 * to it, and its real platforms were submitted without ever being shown, so
 * they could not be unticked either (issue #29). The boxes now come from the
 * game itself, and the fixed list is only the fallback for a title typed in
 * without picking a game.
 */

/** Offered when the request names no game, or a game with no platforms. */
export const DEFAULT_REQUEST_PLATFORMS = [
  "PC (Steam)",
  "PC (Epic Games)",
  "PC (GOG)",
  "PC (Other)",
  "PlayStation 5",
  "PlayStation 4",
  "Xbox Series X/S",
  "Xbox One",
  "Nintendo Switch",
  "Mobile (iOS)",
  "Mobile (Android)",
];

/**
 * The platform names a game carries, trimmed, without blanks or repeats.
 *
 * @param {unknown} gamePlatforms - `game.platforms` as IGDB or the cache gave it
 * @returns {string[]}
 */
function cleanPlatforms(gamePlatforms) {
  if (!Array.isArray(gamePlatforms)) return [];

  const names = gamePlatforms
    .filter((name) => typeof name === "string")
    .map((name) => name.trim())
    .filter(Boolean);

  return [...new Set(names)];
}

/**
 * The checkboxes to show for a game request.
 *
 * @param {unknown} gamePlatforms - the picked game's platforms, if any
 * @returns {string[]} the game's own platforms, or the default list
 */
export function platformOptionsFor(gamePlatforms) {
  const own = cleanPlatforms(gamePlatforms);
  return own.length > 0 ? own : DEFAULT_REQUEST_PLATFORMS;
}

/**
 * The boxes ticked when a game is picked.
 *
 * A game on one platform leaves nothing to choose, so that platform is ticked.
 * A game on several starts with none ticked: the field asks which platforms
 * the requester prefers, and ticking all of them answers "any", which is how
 * a request for the Game Boy Advance version reached the downstream manager
 * as Wii U.
 *
 * @param {unknown} gamePlatforms - the picked game's platforms, if any
 * @returns {string[]}
 */
export function initialPlatformSelection(gamePlatforms) {
  const own = cleanPlatforms(gamePlatforms);
  return own.length === 1 ? own : [];
}

/**
 * Whether the title in the box is still the picked game's.
 *
 * Typing over a picked game's title asks for something else, so the form has
 * to forget the game: its IGDB id and its platforms no longer describe the
 * request.
 *
 * @param {unknown} typedTitle - What the title box holds now
 * @param {unknown} pickedTitle - The title of the game that was picked
 * @returns {boolean}
 */
export function stillNamesPickedGame(typedTitle, pickedTitle) {
  if (typeof typedTitle !== "string" || typeof pickedTitle !== "string") {
    return false;
  }
  return typedTitle.trim() === pickedTitle.trim();
}
