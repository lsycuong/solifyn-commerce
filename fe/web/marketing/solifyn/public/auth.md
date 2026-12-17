# auth.md — Solifyn Payments Agent Registration Guide

This service supports agentic registration and machine-to-machine authentication. To register an AI agent on behalf of a user or a business context, follow the steps below.

---

## 1. Discovery

Agents must discover the Solifyn OAuth authorization endpoints and resources:
- The machine-readable **Protected Resource Metadata (PRM)** is published at `/.well-known/oauth-protected-resource`.
- The **Authorization Server Metadata** is published at `/.well-known/oauth-authorization-server`.
- If you receive an HTTP `401 Unauthorized` response when querying the API, check the `WWW-Authenticate: Bearer` header for the `resource_metadata` link.

---

## 2. Supported Flows

Solifyn supports the following registration flows for autonomous AI agents:

### A. Agent-Verified Flow (ID-JAG)
- Trusted agent providers sign an identity assertion (**ID-JAG**) containing the verified user email and details.
- Post this assertion directly to the registration endpoint to receive a scoped API bearer token.

### B. User-Claimed Flow (OTP Ceremony)
- The agent requests a temporary association block from the registry.
- The service returns a `claim_uri` and a code.
- The agent presents the `claim_uri` to the user. The user logs in to Solifyn and enters the code to authorize the agent.
- Once confirmed, the agent exchanges the request token for a standard API bearer token.

---

## 3. Registration Endpoint

To register your agent identity or assert a claim, send a `POST` request to the registration endpoint:

```http
POST https://api.solifyn.com/v1/agent/identity
Content-Type: application/json

{
  "identity_assertion": "your_id_jag_assertion_here",
  "flow": "agent_verified"
}
```

For user-claimed flow:

```http
POST https://api.solifyn.com/v1/agent/identity
Content-Type: application/json

{
  "flow": "user_claimed"
}
```
Response:
```json
{
  "claim_uri": "https://app.solifyn.com/agent/claim?code=SF-889-102",
  "verification_code": "SF-889-102",
  "expires_in": 300
}
```

---

## 4. Scopes Inventory

Solifyn exposes the following scopes for agent authentication:

| Scope | Description |
|---|---|
| `products:read` | View subscription products, pricing structures, and metadata add-ons. |
| `products:write` | Create and modify subscription products and custom seat add-ons. |
| `licenses:read` | Read and verify license keys. |
| `licenses:write` | Issue new license keys or activate/deactivate client keys. |
| `customers:read` | View customer detail contexts and historical invoice lists. |
| `customers:write` | Create or update customer profiles. |

---

## 5. Revocation

AI agents or users can revoke tokens at any time using the RFC 7009 revocation endpoint:

```http
POST https://api.solifyn.com/v1/oauth/revoke
Content-Type: application/x-www-form-urlencoded

token=your_agent_bearer_token&token_type_hint=access_token
```

---

*For integration support or questions, please contact: support@solifyn.com*
*Privacy Policy: https://solifyn.com/privacy-policy*
*Terms of Service: https://solifyn.com/terms-of-service*
