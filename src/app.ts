import {
  FIRST_CAST,
  POINTS_PER_GUESS,
  type CastMember,
  type ChemicalElement,
  filterElements,
  isCorrectGuess,
  nameLetters,
  nextGuess as pickGuess,
  parseList,
  selectedElement,
} from './game.ts';

// The server picks the sources: the APIfy APIs by default, or the mock APIs.
const castUrl = $('meta[name="cast-api-url"]').attr('content') ?? '';
const periodicTableUrl = $('meta[name="periodic-table-api-url"]').attr('content') ?? '';
let score = 0;
let cast: CastMember[] = [];
let periodicTable: ChemicalElement[] = [];
let matchElement: ChemicalElement;

$(() => {
  // Load cast and periodic table. jQuery 4 no longer turns a "callback=?"
  // JSON request into JSONP, so JSONP is asked for explicitly.
  $.when(
    $.ajax({ url: castUrl, dataType: 'jsonp' }),
    $.ajax({ url: periodicTableUrl, dataType: 'jsonp' }),
  ).done((castData: [string], periodicTableData: [string]) => {
    cast = parseList<CastMember>(castData[0]);
    periodicTable = filterElements(parseList<ChemicalElement>(periodicTableData[0]));
    fillElementList();
    nextGuess(FIRST_CAST);
  });

  // Bind Pass link on incorrect guess
  $('#pass-game').on('click', () => {
    $('#chemical-element').val('');
    nextGuess();
    return false;
  });

  bindGuess($('#chemical-element'));

  // Start Game
  function nextGuess(selectedCast?: CastMember): void {
    const guess = pickGuess(cast, periodicTable, selectedCast);
    matchElement = guess.element as ChemicalElement;
    fill(guess.cast, matchElement);
  }

  function fill(randomCast: CastMember, element: ChemicalElement): void {
    const $cast = $('.cast').empty();
    for (const { letter, element: isElement } of nameLetters(randomCast, element)) {
      $('<span>').addClass(isElement ? 'letter element' : 'letter').text(letter).appendTo($cast);
    }
  }

  // The Bootstrap 2 typeahead is gone in Bootstrap 5; a datalist of element
  // names takes its place. Picking a name (or pressing Enter on one) is the
  // typeahead's "onselect".
  function fillElementList(): void {
    const $list = $('#chemical-elements').empty();
    for (const element of periodicTable) {
      $('<option>').attr('value', element.name).appendTo($list);
    }
  }

  function onselect(value: string): void {
    const element = selectedElement(value, periodicTable);
    if (!element) {
      return;
    }
    if (isCorrectGuess(element, matchElement)) {
      correctGuess();
      displayScore((score += POINTS_PER_GUESS));
    } else {
      incorrectGuess();
    }
  }

  function bindGuess(input: JQuery<HTMLElement>): void {
    input.on('input', (event) => {
      const native = event.originalEvent as InputEvent | undefined;
      if (native?.inputType === 'insertReplacementText' || native?.inputType === undefined) {
        onselect(String(input.val() ?? ''));
      }
    });
    input.closest('form').on('submit', (event) => {
      event.preventDefault();
      onselect(String(input.val() ?? ''));
    });
    input.on('focus', function (this: HTMLInputElement) {
      this.select();
    });
  }

  function displayScore(points: number): void {
    $('.score .points').html(String(points));
  }

  function correctGuess(): void {
    $('.result').hide();
    $('.result.correct').show();
    $('#chemical-element').val('');
    nextGuess();
  }

  function incorrectGuess(): void {
    $('.result').hide();
    $('.result.incorrect').show();
  }
});
