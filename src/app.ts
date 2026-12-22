import {
  FIRST_CAST_NAME,
  POINTS_PER_GUESS,
  type CastMember,
  type ChemicalElement,
  type Round,
  isCorrectGuess,
  nameLetters,
  nextRound,
  parseCast,
  parseElements,
} from './game.ts';

const LOAD_TIMEOUT_MS = 10000;

let cast: CastMember[] = [];
let elements: ChemicalElement[] = [];
let round: Round | null = null;
let score = 0;

// The server picks the sources: the APIfy APIs, or the mock APIs.
const castUrl = $('meta[name="cast-api-url"]').attr('content') ?? '';
const periodicTableUrl = $('meta[name="periodic-table-api-url"]').attr('content') ?? '';

// jQuery 4 no longer turns a "callback=?" JSON request into JSONP, so JSONP is
// asked for explicitly. The timeout turns a source that is gone into an error
// instead of a page that never fills in.
function loadJsonp(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    $.ajax({ url, dataType: 'jsonp', timeout: LOAD_TIMEOUT_MS })
      .done((payload: unknown) => resolve(payload))
      .fail((_xhr, status) => reject(new Error(`${url}: ${status}`)));
  });
}

function showLoadError(message: string): void {
  $('#load-error').prop('hidden', false).find('.message').text(`${message} `);
}

function showRound(next: Round | null): void {
  round = next;
  const $cast = $('.cast').empty();
  if (!round) {
    showLoadError('No cast name holds a chemical symbol, so there is nothing to guess.');
    return;
  }
  for (const { letter, element } of nameLetters(round)) {
    $('<span>').addClass(element ? 'letter element' : 'letter').text(letter).appendTo($cast);
  }
}

function newRound(selectedName?: string): void {
  showRound(nextRound(cast, elements, Math.random, selectedName));
}

function displayScore(points: number): void {
  $('.score .points').text(String(points));
}

function showResult(correct: boolean): void {
  $('.result').prop('hidden', true);
  $(correct ? '.result.correct' : '.result.incorrect').prop('hidden', false);
}

function guess(value: string): void {
  if (!round || !value.trim()) {
    return;
  }
  if (isCorrectGuess(value, round, elements)) {
    score += POINTS_PER_GUESS;
    displayScore(score);
    showResult(true);
    $('#chemical-element').val('');
    newRound();
  } else {
    showResult(false);
  }
}

function fillElementList(): void {
  const $list = $('#chemical-elements').empty();
  for (const element of elements) {
    $('<option>').attr('value', element.name).appendTo($list);
  }
}

$(() => {
  $('#share-game').attr(
    'href',
    `https://twitter.com/intent/tweet?text=${encodeURIComponent('Play Breaking Bad Chemistry Trivia Game.')}&url=${encodeURIComponent(window.location.origin + '/')}`,
  );

  $('#guess-form').on('submit', (event) => {
    event.preventDefault();
    guess(String($('#chemical-element').val() ?? ''));
  });

  // Picking a name from the list answers straight away, as the old typeahead did.
  $('#chemical-element')
    .on('input', (event) => {
      const native = event.originalEvent as InputEvent | undefined;
      if (!native || native.inputType === 'insertReplacementText' || native.inputType === undefined) {
        const value = String($(event.currentTarget).val() ?? '');
        if (elements.some((element) => element.name === value)) {
          guess(value);
        }
      }
    })
    .on('focus', (event) => {
      (event.currentTarget as HTMLInputElement).select();
    });

  $('#pass-game').on('click', (event) => {
    event.preventDefault();
    $('#chemical-element').val('');
    $('.result').prop('hidden', true);
    newRound();
  });

  Promise.all([loadJsonp(castUrl), loadJsonp(periodicTableUrl)])
    .then(([castPayload, periodicTablePayload]) => {
      cast = parseCast(castPayload);
      elements = parseElements(periodicTablePayload);
      fillElementList();
      $('#chemical-element, #guess-button').prop('disabled', false);
      newRound(FIRST_CAST_NAME);
    })
    .catch(() => {
      showLoadError('Could not load the cast and the periodic table: the data source is not responding.');
    });
});
