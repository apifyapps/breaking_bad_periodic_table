// Game logic of the original app.js, ported to TypeScript without changing
// what it does, and kept free of the DOM so it can be tested with node:test.

export interface CastMember {
  name: string;
}

export interface ChemicalElement {
  name: string;
  symbol: string;
}

export interface NameLetter {
  letter: string;
  element: boolean;
}

export const POINTS_PER_GUESS = 50;
export const FIRST_CAST: CastMember = { name: 'Aaron Paul' };

type Random = () => number;

export function getRandomNumber(maxValue: number, random: Random = Math.random): number {
  return Math.floor(random() * maxValue);
}

/** APIfy sent each list as a JSON string inside the JSONP callback, so the page parses it again. */
export function parseList<T>(payload: string): T[] {
  return JSON.parse(payload) as T[];
}

/** Drops rows of the scraped table whose symbol has no word character, as app.js did. */
export function filterElements(periodicTable: ChemicalElement[]): ChemicalElement[] {
  return periodicTable.filter((element) => element.symbol.match(/\w+/));
}

export function matchingElements(cast: CastMember, periodicTable: ChemicalElement[]): ChemicalElement[] {
  return periodicTable.filter((element) => cast.name.match(new RegExp(element.symbol, 'gi')));
}

/**
 * Picks the cast member to show (the given one, or a random one) and a random
 * element whose symbol is in their name. As in app.js, the element is
 * undefined when the name holds no symbol.
 */
export function nextGuess(
  cast: CastMember[],
  periodicTable: ChemicalElement[],
  selectedCast?: CastMember,
  random: Random = Math.random,
): { cast: CastMember; element: ChemicalElement | undefined } {
  const randomCast = selectedCast || cast[getRandomNumber(cast.length, random)];
  const matching = matchingElements(randomCast, periodicTable);
  return { cast: randomCast, element: matching[getRandomNumber(matching.length, random)] };
}

/**
 * The cast name as letters, with the element's symbol marked and its first
 * letter upper-cased (highlightChemicalElement in app.js).
 */
export function nameLetters(cast: CastMember, element: ChemicalElement): NameLetter[] {
  const elementIndex = cast.name.toLowerCase().indexOf(element.symbol.toLowerCase());
  return cast.name.split('').map((letter, position) => {
    if (position === elementIndex) {
      return { letter: letter.toUpperCase(), element: true };
    }
    return { letter, element: element.symbol.length == 2 && position === elementIndex + 1 };
  });
}

/** The element the typeahead would have selected: an exact name from the list. */
export function selectedElement(value: string, periodicTable: ChemicalElement[]): ChemicalElement | undefined {
  return periodicTable.find((element) => element.name === value);
}

export function isCorrectGuess(selected: ChemicalElement, matchElement: ChemicalElement): boolean {
  return selected.symbol == matchElement.symbol;
}
