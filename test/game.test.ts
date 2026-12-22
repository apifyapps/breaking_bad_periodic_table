import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  FIRST_CAST,
  filterElements,
  getRandomNumber,
  isCorrectGuess,
  matchingElements,
  nameLetters,
  nextGuess,
  parseList,
  selectedElement,
  type CastMember,
  type ChemicalElement,
} from '../src/game.ts';

const elements: ChemicalElement[] = [
  { name: 'Hydrogen', symbol: 'H' },
  { name: 'Nitrogen', symbol: 'N' },
  { name: 'Bromine', symbol: 'Br' },
  { name: 'Barium', symbol: 'Ba' },
];

const lettersOf = (cast: string, symbol: string) =>
  nameLetters({ name: cast }, elements.find((e) => e.symbol === symbol) ?? { name: symbol, symbol });

test('parseList reads the JSON string APIfy sent inside the callback', () => {
  assert.deepEqual(parseList('[{"name":"Aaron Paul"}]'), [{ name: 'Aaron Paul' }]);
});

test('filterElements drops rows whose symbol has no word character, like app.js', () => {
  const rows = [{ name: 'Name', symbol: '' }, { name: 'Bromine', symbol: 'Br' }, { name: 'Lanthanides', symbol: '*' }];
  assert.deepEqual(filterElements(rows), [{ name: 'Bromine', symbol: 'Br' }]);
});

test('getRandomNumber floors random() times the range', () => {
  assert.equal(getRandomNumber(4, () => 0.99), 3);
  assert.equal(getRandomNumber(4, () => 0), 0);
});

test('matchingElements finds symbols anywhere in the name, ignoring case', () => {
  assert.deepEqual(matchingElements({ name: 'Bryan' }, elements).map((e) => e.symbol), ['N', 'Br']);
});

test('nextGuess uses the selected cast member, else a random one', () => {
  const cast: CastMember[] = [{ name: 'Bryan Cranston' }, { name: 'Hank' }];
  const first = nextGuess(cast, elements, FIRST_CAST, () => 0);
  assert.equal(first.cast, FIRST_CAST);
  assert.equal(first.element?.symbol, 'N');
  const random = nextGuess(cast, elements, undefined, () => 0.99);
  assert.equal(random.cast.name, 'Hank');
  assert.equal(random.element?.symbol, 'N');
  // As in app.js, a name without any symbol gives no element.
  assert.equal(nextGuess([{ name: 'Xxx' }], elements).element, undefined);
});

test('nameLetters upper-cases the first letter of the symbol and marks both letters', () => {
  const aaron = lettersOf('Aaron Paul', 'N');
  assert.equal(aaron.map((l) => l.letter).join(''), 'AaroN Paul');
  assert.deepEqual(aaron.filter((l) => l.element).map((l) => l.letter), ['N']);

  const banks = lettersOf('Jonathan Banks', 'Ba');
  assert.equal(banks.map((l) => l.letter).join(''), 'Jonathan Banks');
  assert.deepEqual(banks.filter((l) => l.element).map((l) => l.letter), ['B', 'a']);

  // The first match is highlighted, as indexOf did.
  assert.equal(lettersOf('Hank Hill', 'H').filter((l) => l.element).length, 1);
});

test('a guess is an exact element name from the list, compared by symbol', () => {
  assert.equal(selectedElement('Bromine', elements)?.symbol, 'Br');
  assert.equal(selectedElement('bromine', elements), undefined);
  assert.ok(isCorrectGuess(elements[2], { name: 'Bromine', symbol: 'Br' }));
  assert.ok(!isCorrectGuess(elements[3], { name: 'Bromine', symbol: 'Br' }));
});

test('the mock data gives every cast member a symbol to guess', () => {
  const cast = JSON.parse(readFileSync('data/mock_breaking_bad_cast.json', 'utf8')).cast as CastMember[];
  const table = filterElements(JSON.parse(readFileSync('data/mock_periodic_table.json', 'utf8')).elements);
  assert.equal(table.length, 118);
  for (const member of cast) {
    assert.ok(matchingElements(member, table).length > 0, `${member.name} has no symbol`);
  }
});
