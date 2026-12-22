// Game logic for the Breaking Bad chemistry trivia game, kept free of the DOM
// so it can be tested with node:test.

export interface CastMember {
  name: string;
}

export interface ChemicalElement {
  name: string;
  symbol: string;
}

/** A cast name with one chemical symbol in it highlighted, Breaking Bad style. */
export interface Round {
  cast: CastMember;
  element: ChemicalElement;
  /** Position of the symbol in the cast name. */
  index: number;
}

export interface NameLetter {
  letter: string;
  element: boolean;
}

export const POINTS_PER_GUESS = 50;
export const FIRST_CAST_NAME = 'Aaron Paul';

/**
 * APIfy sent each list as a JSON string inside the JSONP callback, so the
 * page parsed it a second time. Accept both that and an already parsed list.
 */
export function parseList(payload: unknown): unknown[] {
  const value = typeof payload === 'string' ? JSON.parse(payload) : payload;
  if (!Array.isArray(value)) {
    throw new Error('expected a list');
  }
  return value;
}

function stringField(record: unknown, field: string): string | null {
  if (typeof record !== 'object' || record === null) {
    return null;
  }
  const value = (record as Record<string, unknown>)[field];
  return typeof value === 'string' ? value.trim() : null;
}

export function parseCast(payload: unknown): CastMember[] {
  return parseList(payload).flatMap((record) => {
    const name = stringField(record, 'name');
    return name ? [{ name }] : [];
  });
}

/**
 * Keeps the rows that are chemical elements. The scraped APIfy table also had
 * header and spacer rows, which the old page dropped by checking the symbol.
 */
export function parseElements(payload: unknown): ChemicalElement[] {
  return parseList(payload).flatMap((record) => {
    const name = stringField(record, 'name');
    const symbol = stringField(record, 'symbol');
    return name && symbol && /^[A-Za-z]{1,3}$/.test(symbol) ? [{ name, symbol }] : [];
  });
}

/** Where a symbol first appears in a name, ignoring case, or -1. */
export function symbolIndex(name: string, symbol: string): number {
  return name.toLowerCase().indexOf(symbol.toLowerCase());
}

export function matchingElements(name: string, elements: ChemicalElement[]): ChemicalElement[] {
  return elements.filter((element) => symbolIndex(name, element.symbol) >= 0);
}

type Random = () => number;

function pick<T>(items: T[], random: Random): T {
  return items[Math.floor(random() * items.length)];
}

/**
 * Picks a cast member (the given one, or a random one) and a random chemical
 * symbol found in their name. Cast members whose names hold no symbol are
 * skipped. Returns null when no round can be made.
 */
export function nextRound(
  cast: CastMember[],
  elements: ChemicalElement[],
  random: Random = Math.random,
  selectedName?: string,
): Round | null {
  const playable = cast.filter((member) => matchingElements(member.name, elements).length > 0);
  if (playable.length === 0) {
    return null;
  }
  const chosen = playable.find((member) => member.name === selectedName) ?? pick(playable, random);
  const element = pick(matchingElements(chosen.name, elements), random);
  return { cast: chosen, element, index: symbolIndex(chosen.name, element.symbol) };
}

/** The cast name split into letters, with the symbol's letters marked and its first letter capitalised. */
export function nameLetters(round: Round): NameLetter[] {
  const end = round.index + round.element.symbol.length;
  return Array.from(round.cast.name, (letter, position) => {
    const element = position >= round.index && position < end;
    return { letter: position === round.index ? letter.toUpperCase() : letter, element };
  });
}

/** The element the player named, matched by name or symbol, ignoring case. */
export function findElement(guess: string, elements: ChemicalElement[]): ChemicalElement | undefined {
  const wanted = guess.trim().toLowerCase();
  if (!wanted) {
    return undefined;
  }
  return elements.find((element) => element.name.toLowerCase() === wanted)
    ?? elements.find((element) => element.symbol.toLowerCase() === wanted);
}

export function isCorrectGuess(guess: string, round: Round, elements: ChemicalElement[]): boolean {
  return findElement(guess, elements)?.symbol === round.element.symbol;
}
