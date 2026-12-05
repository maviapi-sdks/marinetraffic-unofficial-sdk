# frozen_string_literal: true

# Unofficial MarineTraffic API client for Ruby.
# Not affiliated with MarineTraffic. Endpoint reference: https://maviapi.com/apis/marinetraffic

require "json"
require "net/http"
require "uri"

module MarinetrafficSdk
  VERSION = "0.1.0"
  DEMO_KEY = "mvk_test_playground_5f3c1a8d"

  # An error status answered by the API.
  class ApiError < StandardError
    attr_reader :status, :code

    def initialize(status, code, message)
      super("#{status} #{code}: #{message}")
      @status = status
      @code = code
    end
  end

  class Client
    # With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    # shared demo key.
    def initialize(api_key: nil, base_url: nil, timeout: 120)
      given = ->(*values) { values.find { |value| value && !value.empty? } }
      @api_key = given.call(api_key, ENV["MAVIAPI_API_KEY"], DEMO_KEY)
      root = given.call(base_url, ENV["MAVIAPI_BASE_URL"], "https://api.maviapi.com")
      @base_url = root.sub(%r{/+\z}, "") + "/v1/sites/marinetraffic"
      @timeout = timeout
    end

    # Ports, anchorages and offshore terminals whose name or UN/LOCODE matches the text,
    # in relevance order.
    #
    # At most about 12 matches.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   query (string): port name (at least 3 characters) or UN/LOCODE, e.g. "rotterdam"
    #     or "NLRTM"
    #   limit (integer): Rows in one page, 1 to 200 (default 50)
    #   offset (integer): Rows to skip before the page starts (default 0)
    #   fields (string): Row fields to keep in a list answer, comma separated (at most
    #     50). A dot reaches into an object, or into each object of an array (venue.city).
    #     A name no row has is a 400 that lists the fields a row has
    #   cursor (string): pagination.next_cursor of the previous page, sent with the same
    #     other params: the next page of the same stored copy of the list, so a walk never
    #     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    #     for other params is 400 invalid_cursor; a copy that is gone is 410
    #     cursor_expired (start again without cursor)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def ports(**params)
      get("/ports", params, %w[])
    end

    # Details of one port: name, UN/LOCODE, country, type, size, coordinates, UTC offset
    # in hours, alternative names, its anchorages, related ports and the site's
    # one-paragraph summary.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   port (string, required): UN/LOCODE (e.g. NLRTM) or MarineTraffic port id (e.g.
    #     2036, the port_id of /ports)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def ports_by_port(**params)
      get("/ports/{port}", params, %w[port])
    end

    # Ships currently in or near a port: every vessel on the live map within radius_km of
    # the port, nearest first.
    #
    # Includes anonymous satellite positions (name "[SAT-AIS]", `ref` null). `complete` is
    # false only if part of the area could not be read.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   port (string, required): UN/LOCODE (e.g. NLRTM) or MarineTraffic port id
    #   radius_km (number): search radius around the port position, 0.5 to 15 km
    #   vessel_type (string): only vessels of this map category (cargo, tanker,
    #     passenger, fishing, tug_special, high_speed, pleasure, navigation_aid,
    #     unspecified)
    #   moving (string): true for only vessels moving at 1 knot or more, false for only
    #     vessels stopped or moored
    #   limit (integer): Rows in one page, 1 to 200 (default 50)
    #   offset (integer): Rows to skip before the page starts (default 0)
    #   fields (string): Row fields to keep in a list answer, comma separated (at most
    #     50). A dot reaches into an object, or into each object of an array (venue.city).
    #     A name no row has is a 400 that lists the fields a row has
    #   cursor (string): pagination.next_cursor of the previous page, sent with the same
    #     other params: the next page of the same stored copy of the list, so a walk never
    #     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    #     for other params is 400 invalid_cursor; a copy that is gone is 410
    #     cursor_expired (start again without cursor)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def ports_vessels_by_port(**params)
      get("/ports/{port}/vessels", params, %w[port])
    end

    # Resolves a vessel or a port from free text and returns its details with the live
    # picture (vessel position, or nearest vessels).
    #
    # kind=vessel takes an IMO, MMSI or exact vessel name and returns `vessel` and
    # `position`. kind=port takes a UN/LOCODE or exact port name and returns `port` and
    # the nearest vessels within 5 km (`vessels`, nearest first). `resolved` says what the
    # text was resolved to. A name matching several vessels or ports is refused as
    # ambiguous, with the candidates listed in the error.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   query (string): vessel name, IMO or MMSI (kind=vessel), or port name or
    #     UN/LOCODE (kind=port)
    #   kind (string): what to resolve the text to: vessel or port. One of: vessel, port
    #   nearby (integer): kind=port: how many nearby vessels to include (0 to 50)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def track(**params)
      get("/track", params, %w[])
    end

    # Vessels whose name (current or former), IMO or MMSI matches the text, in relevance
    # order.
    #
    # At most 12 matches; use a fuller name or the IMO/MMSI to reach a specific vessel.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   query (string): vessel name (at least 3 characters), IMO number or MMSI
    #   limit (integer): Rows in one page, 1 to 200 (default 50)
    #   offset (integer): Rows to skip before the page starts (default 0)
    #   fields (string): Row fields to keep in a list answer, comma separated (at most
    #     50). A dot reaches into an object, or into each object of an array (venue.city).
    #     A name no row has is a 400 that lists the fields a row has
    #   cursor (string): pagination.next_cursor of the previous page, sent with the same
    #     other params: the next page of the same stored copy of the list, so a walk never
    #     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    #     for other params is 400 invalid_cursor; a copy that is gone is 410
    #     cursor_expired (start again without cursor)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def vessels(**params)
      get("/vessels", params, %w[])
    end

    # Registry details of one vessel by IMO, MMSI or ship id: names, flag, type, size,
    # call sign and home port.
    #
    # Build year is not public and is not returned.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   imo (string, required): 7-digit IMO number, 9-digit MMSI, or shipid:<id> (the
    #     `ref` of a list row, for vessels with no IMO)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def vessels_by_imo(**params)
      get("/vessels/{imo}", params, %w[imo])
    end

    # Latest AIS position of one vessel with its current voyage (destination, ETA,
    # departure and arrival).
    #
    # Arrival time is actual once arrived, else estimated.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   imo (string, required): 7-digit IMO number, 9-digit MMSI, or shipid:<id>
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def vessels_position_by_imo(**params)
      get("/vessels/{imo}/position", params, %w[imo])
    end

    private

    def get(path, params, required)
      params = params.transform_keys(&:to_s)
      missing = required.find { |name| params[name].nil? }
      raise ArgumentError, "missing required parameter: #{missing}" if missing

      query = {}
      params.each do |name, value|
        next if value.nil?

        token = "{#{name}}"
        if path.include?(token)
          path = path.sub(token, URI.encode_www_form_component(value.to_s).gsub("+", "%20"))
        else
          query[name] = value.to_s
        end
      end
      uri = URI(@base_url + path)
      uri.query = URI.encode_www_form(query) unless query.empty?
      request = Net::HTTP::Get.new(uri)
      request["Authorization"] = "Bearer #{@api_key}"
      request["Accept"] = "application/json"
      request["User-Agent"] = "marinetraffic-unofficial-sdk/0.1.0 (ruby)"
      response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: uri.scheme == "https", read_timeout: @timeout) do |http|
        http.request(request)
      end
      data = begin
        JSON.parse(response.body.to_s)
      rescue JSON::ParserError
        nil
      end
      return data if response.is_a?(Net::HTTPSuccess)

      detail = data.is_a?(Hash) ? data : {}
      raise ApiError.new(response.code.to_i, detail["error"] || "http_error", detail["message"] || response.body.to_s[0, 200])
    end
  end
end
