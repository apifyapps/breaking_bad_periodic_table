require 'sinatra/base'

class BreakingBad < Sinatra::Base
  helpers do
    # The data sources the page should load, as { cast:, periodic_table:, mock: }.
    def data_sources(source_param)
      if settings.mock_sources || source_param == 'mock'
        MOCK_SOURCES.merge(mock: true)
      else
        { cast: settings.cast_api_url, periodic_table: settings.periodic_table_api_url, mock: false }
      end
    end
  end
end
