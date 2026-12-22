# Breaking Bad Chemistry Trivia Game

A small Sinatra game in the style of the Breaking Bad title card: it shows a
cast member's name with one chemical symbol highlighted, and you guess the
element. Each right answer scores 50 points; a wrong one lets you try again or
pass.

## Data sources

The page loads two lists in the browser, as JSONP:

- the cast, from the APIfy API `http://apify.heroku.com/api/breaking_bad_cast.json`
- the periodic table, from `http://apify.heroku.com/api/periodic_table.json`

`apify.heroku.com` no longer resolves (Heroku's free dynos ended in 2022), so
the live sources are broken. When they don't answer within 10 seconds, the page
says so and links to the mock data. To play with the mock data:

- open `/?source=mock`, or
- start the app with `APIFY_MOCK=1`

The mock APIs (`mock_api.rb`) answer at `/mock/api/breaking_bad_cast.json` and
`/mock/api/periodic_table.json` in the same shape APIfy used (a JSON string
inside the JSONP callback). Their data is in `data/`: the show's main cast and
all 118 elements. `CAST_API_URL` and `PERIODIC_TABLE_API_URL` point the page at
any other source with the same shape.

`npm run check-sources` reports whether the APIfy sources answer;
`npm run check-sources -- http://localhost:9292` checks the mock APIs of a
running app.

## Requirements

- Ruby 4.0 (see `.ruby-version`) and Bundler
- Node.js 22.18 or later (runs the TypeScript scripts without a compile step)

## Run it

```sh
bundle install
npm install
npm run build        # compiles src/*.ts to public/javascripts and copies jQuery and Bootstrap to public/vendor
bundle exec rackup   # serves the app on http://localhost:9292
```

`public/javascripts/` and `public/vendor/` are build output and are not committed,
so run `npm run build` before starting the app and after changing anything in `src/`.

## Tests

```sh
bundle exec rake test   # Sinatra routes, page markup, SCSS and the mock APIs
npm test                # game logic in src/game.ts and the mock data
npm run typecheck       # strict type check of the app, tests and scripts
```

## Layout

- `app.rb`, `config.rb`, `helper.rb`, `config.ru`: the Sinatra app
- `mock_api.rb`, `data/`: mock versions of the two APIfy APIs
- `views/`: Haml templates
- `public/stylesheets/sass/`: SCSS, compiled on request with Dart Sass (`sass-embedded`)
- `src/`: TypeScript for the page (`game.ts` holds the logic, `app.ts` wires it to the page)
- `scripts/`: vendor copy and source check
