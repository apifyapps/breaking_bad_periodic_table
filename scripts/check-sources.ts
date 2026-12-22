// Checks whether the two data sources the game uses still answer, in the JSONP
// shape the page expects. Exits with 1 when any source is broken.
//
//   npm run check-sources                          # the APIfy APIs
//   npm run check-sources -- http://localhost:9292 # the mock APIs of a running app
import { type CastMember, type ChemicalElement, filterElements, parseList } from '../src/game.ts';

const APIFY = {
  cast: 'http://apify.heroku.com/api/breaking_bad_cast.json',
  periodicTable: 'http://apify.heroku.com/api/periodic_table.json',
};

const base = process.argv[2];
const sources = base
  ? {
      cast: new URL('/mock/api/breaking_bad_cast.json', base).href,
      periodicTable: new URL('/mock/api/periodic_table.json', base).href,
    }
  : {
      cast: process.env.CAST_API_URL ?? APIFY.cast,
      periodicTable: process.env.PERIODIC_TABLE_API_URL ?? APIFY.periodicTable,
    };

async function fetchJsonp(url: string): Promise<unknown> {
  const response = await fetch(`${url}?callback=check`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const body = (await response.text()).trim();
  const match = /^check\((.*)\);?$/s.exec(body);
  if (!match) {
    throw new Error('the answer is not JSONP');
  }
  return JSON.parse(match[1]);
}

const checks: Array<[label: string, url: string, describe: (payload: unknown) => string]> = [
  ['cast', sources.cast, (payload) => `${parseList<CastMember>(String(payload)).length} cast members`],
  ['periodic table', sources.periodicTable, (payload) => `${filterElements(parseList<ChemicalElement>(String(payload))).length} elements`],
];

for (const [label, url, describe] of checks) {
  try {
    const payload = await fetchJsonp(url);
    console.log(`OK     ${label}: ${url} (${describe(payload)})`);
  } catch (error) {
    const reason = error instanceof Error ? (error.cause instanceof Error ? error.cause.message : error.message) : String(error);
    console.error(`BROKEN ${label}: ${url} (${reason})`);
    process.exitCode = 1;
  }
}
