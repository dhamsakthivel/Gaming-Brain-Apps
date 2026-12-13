/** The browser Origin is the public address. The request URL can be the host's internal one. */
export function browserOrigin(request: Request): string {
  const header = request.headers.get("origin");
  if (header && header !== "null") {
    try {
      const url = new URL(header);
      if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
    } catch {
      /* fall through to the request URL */
    }
  }
  return new URL(request.url).origin;
}

/** Allow same-origin writes. Stripe's own webhook is authenticated separately. */
export function allowsBrowserWrite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  return Boolean(origin && origin !== "null");
}
