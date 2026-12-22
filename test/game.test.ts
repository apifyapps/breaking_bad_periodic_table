import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  findElement,
  isCorrectGuess,
  matchingElements,
  nameLetters,
  nextRound,
  parseCast,
  parseElements,
  parseList,
  symbolIndex,
} from '../src/game.ts';

const elements = [
  { name: 'Hydrogen', symbol: 'H' },
  { name: 'Nitrogen', symbol: 'N' },
  { name: 'Bromine', symbol: 'Br' },
  { name: 'Barium', symbol: 'Ba' },
];

test('parseList accepts the JSON string APIfy sent and a parsed list', () => {
  assert.deepEqual(parseList('[{"name":"Aaron Paul"}]'), [{ name: 'Aaron Paul' }]);
  assert.deepEqual(parseList([1, 2]), [1, 2]);
  assert.throws(() => parseList('{"name":"x"}'), /expected a list/);
});

test('parseElements drops header and spacer rows of the scraped table', () => {
  const rows = [
    { name: 'Name', symbol: '' },
    { name: 'Bromine', symbol: 'Br' },
    { name: 'Lanthanides', symbol: '*' },
    { symbol: 'H' },
    'junk',
  ];
  assert.deepEqual(parseElements(rows), [{ name: 'Bromine', symbol: 'Br' }]);
});

test('parseCast keeps only rows with a name', () => {
  assert.deepEqual(parseCast([{ name: ' Bryan Cranston ' }, { name: '' }, {}]), [{ name: 'Bryan Cranston' }]);
});

test('symbols are found in names regardless of case', () => {
  assert.equal(symbolIndex('Bryan Cranston', 'Br'), 0);
  assert.equal(symbolIndex('Aaron Paul', 'N'), 4);
  assert.deepEqual(matchingElements('Bryan', elements).map((e) => e.symbol), ['N', 'Br']);
});

test('nextRound uses the selected cast member and skips names without symbols', () => {
  const cast = [{ name: 'Xxx' }, { name: 'Bryan Cranston' }];
  const round = nextRound(cast, elements, () => 0.99, 'Bryan Cranston');
  assert.ok(round);
  assert.equal(round.cast.name, 'Bryan Cranston');
  assert.equal(round.element.symbol, 'Br');
  assert.equal(round.index, 0);
  // A random pick never lands on a name without a symbol.
  assert.equal(nextRound(cast, elements, () => 0)?.cast.name, 'Bryan Cranston');
  assert.equal(nextRound([{ name: 'Xxx' }], elements), null);
});

test('nameLetters marks the symbol and capitalises its first letter', () => {
  const letters = nameLetters({ cast: { name: 'Aaron Paul' }, element: { name: 'Nitrogen', symbol: 'N' }, index: 4 });
  assert.equal(letters.map((l) => l.letter).join(''), 'AaroN Paul');
  assert.deepEqual(letters.filter((l) => l.element).map((l) => l.letter), ['N']);

  const two = nameLetters({ cast: { name: 'Bob Odenkirk' }, element: { name: 'Boron', symbol: 'B' }, index: 0 });
  assert.equal(two.filter((l) => l.element).length, 1);
  const name = 'Bob Odenkirk';
  const iodine = nameLetters({ cast: { name }, element: { name: 'Iodine', symbol: 'I' }, index: symbolIndex(name, 'I') });
  assert.equal(iodine.map((l) => l.letter).join(''), 'Bob OdenkIrk');

  const banks = 'Jonathan Banks';
  const barium = nameLetters({ cast: { name: banks }, element: { name: 'Barium', symbol: 'Ba' }, index: symbolIndex(banks, 'Ba') });
  assert.equal(barium.map((l) => l.letter).join(''), 'Jonathan Banks');
  assert.deepEqual(barium.filter((l) => l.element).map((l) => l.letter), ['B', 'a']);
});

test('guesses match the element by name or symbol, ignoring case', () => {
  const round = { cast: { name: 'Bryan' }, element: { name: 'Bromine', symbol: 'Br' }, index: 0 };
  assert.equal(findElement(' bromine ', elements)?.symbol, 'Br');
  assert.equal(findElement('ba', elements)?.name, 'Barium');
  assert.equal(findElement('', elements), undefined);
  assert.ok(isCorrectGuess('Bromine', round, elements));
  assert.ok(isCorrectGuess('BR', round, elements));
  assert.ok(!isCorrectGuess('Barium', round, elements));
  assert.ok(!isCorrectGuess('Gold', round, elements));
});

test('the mock data gives every cast member a playable round', () => {
  const cast = parseCast(JSON.parse(readFileSync('data/mock_breaking_bad_cast.json', 'utf8')).cast);
  const table = parseElements(JSON.parse(readFileSync('data/mock_periodic_table.json', 'utf8')).elements);
  assert.equal(table.length, 118);
  assert.ok(cast.some((member) => member.name === 'Aaron Paul'));
  for (const member of cast) {
    assert.ok(matchingElements(member.name, table).length > 0, `${member.name} has no symbol`);
  }
});
