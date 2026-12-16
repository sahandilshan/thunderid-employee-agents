// The calls the agents make to ThunderID's token endpoint.

import { createHash, randomBytes } from 'node:crypto';
import { thunderid } from './config.js';

export class TokenRequestError extends Error {
  constructor(status, body) {
    super(body.error_description ?? body.error ?? `HTTP ${status}`);
    this.status = status;
    this.error = body.error;
  }
}

export function createClient({ clientId, clientSecret }) {
  const basic = Buffer.from(`${encodeURIComponent(clientId)}:${encodeURIComponent(clientSecret)}`).toString('base64');

  async function token(params) {
    const res = await fetch(`${thunderid.internalUrl}/oauth2/token`, {
      method: 'POST',
      headers: { authorization: `Basic ${basic}`, 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(params),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new TokenRequestError(res.status, body);
    return body;
  }

  return {
    clientId,

    // The agent's own token for one resource server.
    clientCredentials({ resource, scope }) {
      return token({ grant_type: 'client_credentials', resource, scope });
    },

    // A person's token, from the code ThunderID sent to the agent's redirect URI.
    authorizationCode({ code, redirectUri, verifier, resource }) {
      return token({ grant_type: 'authorization_code', code, redirect_uri: redirectUri, code_verifier: verifier, resource });
    },

    refresh({ refreshToken, resource }) {
      return token({ grant_type: 'refresh_token', refresh_token: refreshToken, resource });
    },

    // RFC 8693: swaps a person's token for one this client may use. ThunderID keeps only permissions
    // the subject token already has and puts this client in front of the token's act chain.
    exchange({ subjectToken, resource, scope }) {
      return token({
        grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange',
        subject_token: subjectToken,
        subject_token_type: 'urn:ietf:params:oauth:token-type:access_token',
        requested_token_type: 'urn:ietf:params:oauth:token-type:access_token',
        resource,
        scope,
      });
    },

    // Where to send a person's browser to approve this client. Uses the public address.
    authorizeUrl({ redirectUri, scope, resource, state, challenge }) {
      const url = new URL(`${thunderid.publicUrl}/oauth2/authorize`);
      url.search = new URLSearchParams({
        response_type: 'code',
        client_id: clientId,
        redirect_uri: redirectUri,
        scope,
        resource,
        state,
        code_challenge: challenge,
        code_challenge_method: 'S256',
      }).toString();
      return url.toString();
    },
  };
}

export function pkce() {
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}
