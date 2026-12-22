require 'json'
require 'sinatra/base'

# Stand-ins for the two APIfy APIs the game used (apify.heroku.com), which went
# offline with Heroku's free tier. They answer in the same shape: the list is
# JSON-encoded, and with a callback the JSON string is wrapped in JSONP, which
# is why the page parses the payload a second time.
class MockApifyApi < Sinatra::Base
  DATA_DIR = File.expand_path('data', __dir__)
  CALLBACK_PATTERN = /\A[A-Za-z_$][\w$.]*\z/

  def self.cast
    @cast ||= JSON.parse(File.read(File.join(DATA_DIR, 'mock_breaking_bad_cast.json'))).fetch('cast')
  end

  def self.periodic_table
    @periodic_table ||= JSON.parse(File.read(File.join(DATA_DIR, 'mock_periodic_table.json'))).fetch('elements')
  end

  get '/mock/api/breaking_bad_cast.json' do
    apify_response(self.class.cast)
  end

  get '/mock/api/periodic_table.json' do
    apify_response(self.class.periodic_table)
  end

  private

  def apify_response(records)
    body = records.to_json
    callback = params[:callback]
    if callback
      halt 400 unless callback.match?(CALLBACK_PATTERN)
      content_type :js
      "#{callback}(#{body.to_json})"
    else
      content_type :json
      body
    end
  end
end
