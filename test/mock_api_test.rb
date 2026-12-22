ENV['APP_ENV'] = 'test'

require 'json'
require 'minitest/autorun'
require 'rack/test'
require_relative '../app'

class MockApifyApiTest < Minitest::Test
  include Rack::Test::Methods

  def app
    BreakingBad
  end

  def jsonp_records(path)
    get path, callback: 'cb'

    assert last_response.ok?
    assert_match %r{javascript}, last_response.content_type
    match = /\Acb\((.*)\)\z/m.match(last_response.body)
    refute_nil match, 'expected a JSONP call'
    # APIfy sends the list as a JSON string inside the callback.
    JSON.parse(JSON.parse(match[1]))
  end

  def test_cast_matches_the_apify_shape
    cast = jsonp_records('/mock/api/breaking_bad_cast.json')

    assert_includes cast.map { |member| member['name'] }, 'Aaron Paul'
    assert(cast.all? { |member| member['name'].is_a?(String) })
  end

  def test_periodic_table_matches_the_apify_shape
    elements = jsonp_records('/mock/api/periodic_table.json')

    assert_equal 118, elements.size
    assert_equal({ 'number' => 35, 'name' => 'Bromine', 'symbol' => 'Br' }, elements[34])
    assert_equal elements.size, elements.map { |element| element['symbol'] }.uniq.size
  end

  def test_plain_json_without_a_callback
    get '/mock/api/periodic_table.json'

    assert last_response.ok?
    assert_match %r{application/json}, last_response.content_type
    assert_equal 'Hydrogen', JSON.parse(last_response.body).first['name']
  end

  def test_unsafe_callback_names_are_rejected
    get '/mock/api/breaking_bad_cast.json', callback: 'alert(1)//'

    assert_equal 400, last_response.status
  end
end
