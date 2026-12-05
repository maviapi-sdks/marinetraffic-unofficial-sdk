export declare const DEMO_KEY: string;

export interface ClientOptions {
  /** Your maviapi API key. Default: the MAVIAPI_API_KEY environment variable, then the shared demo key. */
  apiKey?: string;
  baseUrl?: string;
  /** Milliseconds. Default 120000. */
  timeout?: number;
  fetch?: typeof fetch;
}

/** An error status answered by the API. */
export declare class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string);
}

export interface PortsParams {
  /**
   * port name (at least 3 characters) or UN/LOCODE, e.g. "rotterdam" or "NLRTM"
   */
  "query"?: string;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface PortsByPortParams {
  /**
   * UN/LOCODE (e.g. NLRTM) or MarineTraffic port id (e.g. 2036, the port_id of /ports)
   */
  "port": string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface PortsVesselsByPortParams {
  /**
   * UN/LOCODE (e.g. NLRTM) or MarineTraffic port id
   */
  "port": string;
  /**
   * search radius around the port position, 0.5 to 15 km
   */
  "radius_km"?: number;
  /**
   * only vessels of this map category (cargo, tanker, passenger, fishing, tug_special,
   * high_speed, pleasure, navigation_aid, unspecified)
   */
  "vessel_type"?: string;
  /**
   * true for only vessels moving at 1 knot or more, false for only vessels stopped or
   * moored
   */
  "moving"?: string;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface TrackParams {
  /**
   * vessel name, IMO or MMSI (kind=vessel), or port name or UN/LOCODE (kind=port)
   */
  "query"?: string;
  /**
   * what to resolve the text to: vessel or port. One of: vessel, port
   */
  "kind"?: string;
  /**
   * kind=port: how many nearby vessels to include (0 to 50)
   */
  "nearby"?: number;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface VesselsParams {
  /**
   * vessel name (at least 3 characters), IMO number or MMSI
   */
  "query"?: string;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface VesselsByImoParams {
  /**
   * 7-digit IMO number, 9-digit MMSI, or shipid:<id> (the `ref` of a list row, for
   * vessels with no IMO)
   */
  "imo": string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface VesselsPositionByImoParams {
  /**
   * 7-digit IMO number, 9-digit MMSI, or shipid:<id>
   */
  "imo": string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export declare class MarinetrafficClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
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
  ports(params?: PortsParams): Promise<Record<string, any>>;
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
  portsByPort(params: PortsByPortParams): Promise<Record<string, any>>;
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
  portsVesselsByPort(params: PortsVesselsByPortParams): Promise<Record<string, any>>;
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
  track(params?: TrackParams): Promise<Record<string, any>>;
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
  vessels(params?: VesselsParams): Promise<Record<string, any>>;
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
  vesselsByImo(params: VesselsByImoParams): Promise<Record<string, any>>;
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
  vesselsPositionByImo(params: VesselsPositionByImoParams): Promise<Record<string, any>>;
}
