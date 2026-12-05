// Unofficial MarineTraffic API client for Java 11+.
// Not affiliated with MarineTraffic. Endpoint reference: https://maviapi.com/apis/marinetraffic

package com.maviapi.marinetraffic;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/** MarineTraffic API client. Every method returns the response body: a JSON document. */
public class MarinetrafficClient {
    public static final String DEMO_KEY = "mvk_test_playground_5f3c1a8d";

    /** An error status answered by the API. Its body is a JSON object with "error" and "message". */
    public static class ApiError extends RuntimeException {
        private final int status;
        private final String body;

        public ApiError(int status, String body) {
            super(status + ": " + body);
            this.status = status;
            this.body = body;
        }

        public int getStatus() {
            return status;
        }

        public String getBody() {
            return body;
        }
    }

    private final String apiKey;
    private final String baseUrl;
    private final HttpClient http = HttpClient.newHttpClient();

    /** Uses the MAVIAPI_API_KEY environment variable, then the shared demo key. */
    public MarinetrafficClient() {
        this(null, null);
    }

    public MarinetrafficClient(String apiKey) {
        this(apiKey, null);
    }

    public MarinetrafficClient(String apiKey, String baseUrl) {
        this.apiKey = first(apiKey, System.getenv("MAVIAPI_API_KEY"), DEMO_KEY);
        String root = first(baseUrl, System.getenv("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        while (root.endsWith("/")) {
            root = root.substring(0, root.length() - 1);
        }
        this.baseUrl = root + "/v1/sites/marinetraffic";
    }

    /**
     * Ports, anchorages and offshore terminals whose name or UN/LOCODE matches the text,
     * in relevance order.
     *
     * At most about 12 matches.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   query (string): port name (at least 3 characters) or UN/LOCODE, e.g. "rotterdam"
     *     or "NLRTM"
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   cursor (string): pagination.next_cursor of the previous page, sent with the same
     *     other params: the next page of the same stored copy of the list, so a walk never
     *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
     *     for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String ports(Map<String, Object> params) {
        return get("/ports", params);
    }

    /**
     * Details of one port: name, UN/LOCODE, country, type, size, coordinates, UTC offset
     * in hours, alternative names, its anchorages, related ports and the site's
     * one-paragraph summary.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   port (string, required): UN/LOCODE (e.g. NLRTM) or MarineTraffic port id (e.g.
     *     2036, the port_id of /ports)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String portsByPort(Map<String, Object> params) {
        return get("/ports/{port}", params, "port");
    }

    /**
     * Ships currently in or near a port: every vessel on the live map within radius_km of
     * the port, nearest first.
     *
     * Includes anonymous satellite positions (name "[SAT-AIS]", `ref` null). `complete` is
     * false only if part of the area could not be read.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   port (string, required): UN/LOCODE (e.g. NLRTM) or MarineTraffic port id
     *   radius_km (number): search radius around the port position, 0.5 to 15 km
     *   vessel_type (string): only vessels of this map category (cargo, tanker,
     *     passenger, fishing, tug_special, high_speed, pleasure, navigation_aid,
     *     unspecified)
     *   moving (string): true for only vessels moving at 1 knot or more, false for only
     *     vessels stopped or moored
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   cursor (string): pagination.next_cursor of the previous page, sent with the same
     *     other params: the next page of the same stored copy of the list, so a walk never
     *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
     *     for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String portsVesselsByPort(Map<String, Object> params) {
        return get("/ports/{port}/vessels", params, "port");
    }

    /**
     * Resolves a vessel or a port from free text and returns its details with the live
     * picture (vessel position, or nearest vessels).
     *
     * kind=vessel takes an IMO, MMSI or exact vessel name and returns `vessel` and
     * `position`. kind=port takes a UN/LOCODE or exact port name and returns `port` and
     * the nearest vessels within 5 km (`vessels`, nearest first). `resolved` says what the
     * text was resolved to. A name matching several vessels or ports is refused as
     * ambiguous, with the candidates listed in the error.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   query (string): vessel name, IMO or MMSI (kind=vessel), or port name or
     *     UN/LOCODE (kind=port)
     *   kind (string): what to resolve the text to: vessel or port. One of: vessel, port
     *   nearby (integer): kind=port: how many nearby vessels to include (0 to 50)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String track(Map<String, Object> params) {
        return get("/track", params);
    }

    /**
     * Vessels whose name (current or former), IMO or MMSI matches the text, in relevance
     * order.
     *
     * At most 12 matches; use a fuller name or the IMO/MMSI to reach a specific vessel.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   query (string): vessel name (at least 3 characters), IMO number or MMSI
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   cursor (string): pagination.next_cursor of the previous page, sent with the same
     *     other params: the next page of the same stored copy of the list, so a walk never
     *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
     *     for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String vessels(Map<String, Object> params) {
        return get("/vessels", params);
    }

    /**
     * Registry details of one vessel by IMO, MMSI or ship id: names, flag, type, size,
     * call sign and home port.
     *
     * Build year is not public and is not returned.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   imo (string, required): 7-digit IMO number, 9-digit MMSI, or shipid:<id> (the
     *     `ref` of a list row, for vessels with no IMO)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String vesselsByImo(Map<String, Object> params) {
        return get("/vessels/{imo}", params, "imo");
    }

    /**
     * Latest AIS position of one vessel with its current voyage (destination, ETA,
     * departure and arrival).
     *
     * Arrival time is actual once arrived, else estimated.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   imo (string, required): 7-digit IMO number, 9-digit MMSI, or shipid:<id>
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String vesselsPositionByImo(Map<String, Object> params) {
        return get("/vessels/{imo}/position", params, "imo");
    }

    private static String first(String... values) {
        for (String value : values) {
            if (value != null && !value.isEmpty()) {
                return value;
            }
        }
        return "";
    }

    private String get(String path, Map<String, Object> params, String... required) {
        for (String name : required) {
            if (params.get(name) == null) {
                throw new IllegalArgumentException("Missing required parameter: " + name);
            }
        }
        StringBuilder query = new StringBuilder();
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            if (entry.getValue() == null) {
                continue;
            }
            String token = "{" + entry.getKey() + "}";
            String text = URLEncoder.encode(String.valueOf(entry.getValue()), StandardCharsets.UTF_8);
            if (path.contains(token)) {
                path = path.replace(token, text.replace("+", "%20"));
            } else {
                query.append(query.length() == 0 ? "?" : "&")
                    .append(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8))
                    .append("=")
                    .append(text);
            }
        }
        HttpRequest request = HttpRequest.newBuilder(URI.create(baseUrl + path + query))
            .timeout(Duration.ofSeconds(120))
            .header("Authorization", "Bearer " + apiKey)
            .header("Accept", "application/json")
            .header("User-Agent", "marinetraffic-unofficial-sdk/0.1.0 (java)")
            .GET()
            .build();
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new ApiError(response.statusCode(), response.body());
            }
            return response.body();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
