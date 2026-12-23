# breaking_bad_periodic_table

Breaking Bad chemistry trivia: shows a cast member's name with one chemical
symbol highlighted, in the style of the title card, and you guess the element
(50 points per right answer). The cast and the periodic table load as JSONP
from two APIfy APIs (`breaking_bad_cast`, `periodic_table`). Sinatra on Ruby
4.0 with TypeScript in the browser. One of the APIfy apps
(github.com/apifyapps). The APIfy host (apify.heroku.com) is offline, so use
the mock data when running or testing.

## Commands

```sh
bundle install && npm install
npm run build                     # src/*.ts -> public/javascripts, jQuery and Bootstrap -> public/vendor
APIFY_MOCK=1 bundle exec rackup   # http://localhost:9292 on mock data (or ?source=mock)
bundle exec rake test             # routes, markup, SCSS, mock APIs
npm test                          # game logic in src/game.ts and the mock data
npm run typecheck
npm run check-sources             # do the APIfy sources answer? (add http://localhost:9292 for the mock)
```

`CAST_API_URL` and `PERIODIC_TABLE_API_URL` point the page at other sources with the same shape.

## Layout

- `app.rb`, `config.rb`, `helper.rb`, `config.ru`: the Sinatra app
- `mock_api.rb`, `data/`: mock APIs (main cast, all 118 elements) at `/mock/api/<name>.json`
- `src/game.ts`: game logic; `src/app.ts`: page wiring (port of the old `app.js`)
- `views/`: Haml templates; `public/stylesheets/sass/`: SCSS compiled on request with `sass-embedded`
- `scripts/`: vendor copy and source check

## Conventions

- `public/javascripts/` and `public/vendor/` are build output; never commit them.
- Keep mock data in APIfy's shape (a JSON string inside the JSONP callback).

<!-- agentic-engineering:skills:start (managed by apify-commons/agentic-engineering-setup.sh) -->
## Agent skills

Skills live in `.agents/skills`, and `.claude/skills` is a symlink to it.
`.agents/skills.yaml` lists them: the pstack skills (start with `poteto-mode`,
which picks the right workflow for a task), the `pdlc-*` product development
skills, and `ponytail-review` for reviewing a change before a PR.

The skills come from git repos pinned as submodules in `.agents/skills-repos`,
which `git clone --recurse-submodules` leaves out. After cloning, and after editing `.agents/skills.yaml`, run
`.agents/install-skills.sh`. Don't edit files under `.agents/skills-repos`:
change a source's `ref` in `.agents/skills.yaml` instead. A skill made for this
repo alone goes in `.agents/skills/<name>/SKILL.md` as a normal folder.
Skills that need per-repo settings (the `pdlc-*` skills) keep them under
`config:` in `.agents/skills.yaml`, which is committed.
<!-- agentic-engineering:skills:end -->
