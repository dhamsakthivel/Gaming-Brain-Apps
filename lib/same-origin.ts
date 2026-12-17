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

/** Allow same-origin writes. A missing Sec-Fetch-Site header is not enough. Stripe's webhook is authenticated separately. */
export function allowsBrowserWrite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  return site === "same-origin" || site === "none";
}

/** Redirect targets come from the configured site or the request URL, never the Origin header. */
export function siteOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      /* fall through */
    }
  }
  return new URL(request.url).origin;
}
