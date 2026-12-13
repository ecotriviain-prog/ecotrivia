/** A place for the "Delivering to" line: from the phone's location, or a typed PIN code. */
export interface GeoPlace {
  /** Neighbourhood or locality, e.g. "Gachibowli". */
  area?: string;
  city?: string;
  state?: string;
  /** 6-digit PIN code, when known. */
  postalCode?: string;
}
