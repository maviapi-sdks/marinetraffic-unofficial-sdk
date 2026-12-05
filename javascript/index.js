// Unofficial MarineTraffic API client for JavaScript and TypeScript.
// Not affiliated with MarineTraffic. Endpoint reference: https://maviapi.com/apis/marinetraffic

export const DEMO_KEY = "mvk_test_playground_5f3c1a8d";

/** An error status answered by the API. */
export class ApiError extends Error {
  constructor(status, code, message) {
    super(`${status} ${code}: ${message}`);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export class MarinetrafficClient {
  /**
   * With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
   * shared demo key.
   */
  constructor({ apiKey, baseUrl, timeout = 120_000, fetch: fetcher } = {}) {
    const env = globalThis.process?.env ?? {};
    this.apiKey = apiKey || env.MAVIAPI_API_KEY || DEMO_KEY;
    let root = baseUrl || env.MAVIAPI_BASE_URL || "https://api.maviapi.com";
    while (root.endsWith("/")) root = root.slice(0, -1);
    this.baseUrl = root + "/v1/sites/marinetraffic";
    this.timeout = timeout;
    this.fetch = fetcher ?? ((...args) => globalThis.fetch(...args));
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
   */
  ports(params = {}) {
    return this.request("/ports", params, []);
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
   */
  portsByPort(params) {
    return this.request("/ports/{port}", params, ["port"]);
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
   */
  portsVesselsByPort(params) {
    return this.request("/ports/{port}/vessels", params, ["port"]);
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
   */
  track(params = {}) {
    return this.request("/track", params, []);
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
   */
  vessels(params = {}) {
    return this.request("/vessels", params, []);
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
   */
  vesselsByImo(params) {
    return this.request("/vessels/{imo}", params, ["imo"]);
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
   */
  vesselsPositionByImo(params) {
    return this.request("/vessels/{imo}/position", params, ["imo"]);
  }

  /** GET one endpoint path. Parameters named in the path go there, the rest in the query. */
  async request(path, params = {}, required = []) {
    for (const name of required) {
      if (params[name] == null) throw new TypeError(`Missing required parameter: ${name}`);
    }
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) {
      if (value == null) continue;
      const token = `{${name}}`;
      if (path.includes(token)) path = path.replace(token, encodeURIComponent(String(value)));
      else query.set(name, String(value));
    }
    const search = query.toString();
    const response = await this.fetch(this.baseUrl + path + (search ? `?${search}` : ""), {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        Accept: "application/json",
        "User-Agent": "marinetraffic-unofficial-sdk/0.1.0 (javascript)",
      },
      signal: AbortSignal.timeout(this.timeout),
    });
    const text = await response.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {}
    if (!response.ok) {
      throw new ApiError(response.status, body?.error ?? "http_error", body?.message ?? text.slice(0, 200));
    }
    return body;
  }
}
