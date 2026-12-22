import { ServiceType, httpMethodSchema } from "@acme/contracts";

export const fieldClass = "acme-field";

export const buttonClass = "acme-btn-primary acme-btn-primary--inline";

export const dangerButtonClass = "acme-btn-danger";

export const labelClass = "acme-label";

export const HTTP_METHODS = httpMethodSchema.options;

export function emptyToNull(value: FormDataEntryValue | null): string | null {
  const text = String(value ?? "").trim();
  return text === "" ? null : text;
}

export function parseHeadersField(
  raw: string,
): Record<string, string> | null | { error: string } {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return { error: "Headers must be a JSON object with string values" };
    }
    return parsed as Record<string, string>;
  } catch {
    return { error: "Headers must be valid JSON" };
  }
}

export function formatHeadersForInput(headersJson: string | null | undefined): string {
  if (!headersJson?.trim()) {
    return "";
  }
  try {
    return JSON.stringify(JSON.parse(headersJson), null, 2);
  } catch {
    return headersJson;
  }
}

export function buildServiceCandidateFromForm(form: FormData, serviceType: ServiceType) {
  const headersRaw = String(form.get("headersJson") ?? "");
  const headersParsed = parseHeadersField(headersRaw);
  if (headersParsed && "error" in headersParsed) {
    return headersParsed;
  }

  const intervalRaw = String(form.get("intervalSeconds") ?? "");
  const timeoutRaw = String(form.get("timeoutMs") ?? "");

  const shared = {
    name: form.get("name"),
    type: serviceType,
    url: form.get("url"),
    intervalSeconds: intervalRaw === "" ? undefined : Number(intervalRaw),
    timeoutMs: timeoutRaw === "" ? undefined : Number(timeoutRaw),
    isActive: form.get("isActive") === "on",
    headers: headersParsed,
  };

  if (serviceType === ServiceType.REST) {
    return {
      ...shared,
      method: form.get("method") || "GET",
      body: emptyToNull(form.get("body")),
      graphqlQuery: null,
    };
  }

  return {
    ...shared,
    method: "POST",
    body: null,
    graphqlQuery: emptyToNull(form.get("graphqlQuery")),
  };
}