/** Service detail route `/dashboard/services/:id` (not `new`, `edit`, or nested paths). */
export function serviceIdFromDashboardPath(pathname: string | null): string | undefined {
  if (!pathname) {
    return undefined;
  }
  const match = /^\/dashboard\/services\/([^/]+)$/.exec(pathname);
  if (!match) {
    return undefined;
  }
  const id = match[1];
  if (id === "new") {
    return undefined;
  }
  return id;
}