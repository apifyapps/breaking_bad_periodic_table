require 'sinatra/base'

class BreakingBad < Sinatra::Base
  configure do
    enable :sessions
  end

  set :root, File.dirname(__FILE__)
  set :stylesheets, File.join(root, 'public', 'stylesheets', 'sass')

  # Where the page loads the cast and the periodic table from. Both default to
  # the original APIfy APIs on apify.heroku.com, which no longer resolves.
  # APIFY_MOCK=1 (or /?source=mock) uses the mock APIs in mock_api.rb instead,
  # and CAST_API_URL / PERIODIC_TABLE_API_URL point the page anywhere else.
  APIFY_SOURCES = {
    cast: 'http://apify.heroku.com/api/breaking_bad_cast.json',
    periodic_table: 'http://apify.heroku.com/api/periodic_table.json'
  }.freeze
  MOCK_SOURCES = {
    cast: '/mock/api/breaking_bad_cast.json',
    periodic_table: '/mock/api/periodic_table.json'
  }.freeze

  set :mock_sources, ENV['APIFY_MOCK'] == '1'
  set :cast_api_url, ENV.fetch('CAST_API_URL', APIFY_SOURCES[:cast])
  set :periodic_table_api_url, ENV.fetch('PERIODIC_TABLE_API_URL', APIFY_SOURCES[:periodic_table])
end
