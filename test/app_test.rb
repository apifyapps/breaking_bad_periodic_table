ENV['APP_ENV'] = 'test'

require 'minitest/autorun'
require 'rack/test'
require_relative '../app'

class BreakingBadTest < Minitest::Test
  include Rack::Test::Methods

  def app
    BreakingBad
  end

  def test_home_page_renders_the_game
    get '/'

    assert last_response.ok?
    body = last_response.body
    assert_includes body, '<title>Breaking Bad Chemistry Trivia Game</title>'
    assert_includes body, 'class="cast"'
    assert_includes body, 'id="chemical-element"'
    assert_includes body, 'id="chemical-elements"'
    assert_includes body, 'id="pass-game"'
    assert_includes body, 'src="/javascripts/app.js"'
    assert_includes body, 'src="/img/breaking-bad-logo.png"'
  end

  def test_page_points_at_the_apify_sources_by_default
    get '/'

    assert_includes last_response.body,
                    '<meta content="http://apify.heroku.com/api/breaking_bad_cast.json" name="cast-api-url">'
    assert_includes last_response.body,
                    '<meta content="http://apify.heroku.com/api/periodic_table.json" name="periodic-table-api-url">'
    refute_includes last_response.body, 'mock-notice'
  end

  def test_source_mock_switches_the_page_to_the_mock_apis
    get '/', source: 'mock'

    assert_includes last_response.body, '<meta content="/mock/api/breaking_bad_cast.json" name="cast-api-url">'
    assert_includes last_response.body, '<meta content="/mock/api/periodic_table.json" name="periodic-table-api-url">'
    assert_includes last_response.body, 'mock-notice'
  end

  def test_styles_are_compiled_from_scss
    get '/stylesheets/styles.css'

    assert last_response.ok?
    assert_match %r{text/css}, last_response.content_type
    assert_match(/\.letter\.element\s*\{\s*color:\s*#3EA865;?\s*\}/i, last_response.body)
  end

  def test_unknown_stylesheet_is_not_found
    get '/stylesheets/missing.css'

    assert_equal 404, last_response.status
  end
end
