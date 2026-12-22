import { SetContextLink } from "@apollo/client/link/context";
import { getAccessToken } from "@/core/auth/auth-token";

/** Attaches `Authorization: Bearer` from browser storage (v1). */
export function createAuthLink(): SetContextLink {
  return new SetContextLink((prevContext) => {
    const token = getAccessToken();
    const headers = { ...prevContext.headers };

    if (token) {
      headers.authorization = `Bearer ${token}`;
    } else {
      delete headers.authorization;
    }

    return { headers };
  });
}