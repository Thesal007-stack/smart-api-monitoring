/**
 * WebSocket endpoint for graphql-ws (Next rewrites do not proxy upgrades).
 * @see docs/GRAPHQL_API.md
 */
export function resolveGraphqlWsUri(): string {
  const explicit = process.env.NEXT_PUBLIC_GRAPHQL_WS_URL;
  if (explicit) {
    return explicit;
  }

  if (typeof window === "undefined") {
    return "ws://localhost:3001/api/graphql";
  }

  const apiBase = process.env.NEXT_PUBLIC_API_URL;
  if (apiBase) {
    const url = new URL(apiBase);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    url.pathname = "/api/graphql";
    url.search = "";
    url.hash = "";
    return `${url.origin}${url.pathname}`;
  }

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/api/graphql`;
}