# OfferUp capability specification

This is an observation of repository revision `3253e7a4d6326f6252be08a6c99c58bbed282bc5`
(`0.1.0` in [package metadata](../package.json)), not approval of product intent or evidence of
live availability. The owner is this repository's maintainers. The
[Platform documentation-driven development pilot](https://github.com/ashergarland/agent-tool-platform/blob/2f49714c158fc846895ea4081b7e2891c3c6b5e0/docs/documentation-driven-development.md)
is advisory, not a dependency or CI gate. Only the owner can approve lifecycle changes.
Lifecycle (`unassigned`, `proposed`, `supported`, `deprecated`, `retired`) is separate from
evidence (`verified`, `partial`, `missing`); tests establish observations, not approval.
Retain an ID for compatible clarification; for a breaking replacement, retain the old rule and
status, assign a new ID, and link both.

| Public behavior                                           | Local rule                                                    | Lifecycle  | Evidence                                                  |
| --------------------------------------------------------- | ------------------------------------------------------------- | ---------- | --------------------------------------------------------- |
| Integration status and unavailable marketplace operations | [OFFERUP-STATUS-001](#offerup-status-001--integration-status) | unassigned | partial: provider and registry tests; no live provider    |
| Health, HTTP discovery and invocation, MCP                | [OFFERUP-SURFACE-001](#offerup-surface-001--server-surfaces)  | unassigned | partial: local HTTP, OpenAPI and stdio tests; gaps below  |
| Future authorized provider                                | [OFFERUP-FUTURE-001](#offerup-future-001--future-provider)    | proposed   | missing: no authorized provider contract or live evidence |

## OFFERUP-STATUS-001 — Integration status

**Owner:** repository maintainers. **Revision:** `3253e7a4d6326f6252be08a6c99c58bbed282bc5`.
**Lifecycle:** unassigned. **Evidence:** partial.

The only registered tool, `offerup_integration_status`, is read-only. Its
[definition and output schema](../src/tools/definitions.ts) accept an empty object, with no
required fields or input defaults. The [registry](../src/tools/registry.ts) substitutes `{}` for
null or omitted input before validation. Its result has `status: "unavailable"`, `configured:
false`, `authorizedApiFound: false`, `marketplaceCapabilitiesAvailable: false`, a `reason`
string, and an array of `enablementRequirements` strings. The
[provider interface](../src/provider/types.ts), [unavailable adapter](../src/provider/unavailable.ts)
and [service](../src/services/integration.ts) govern this result. The adapter returns static
information: no marketplace request, data retrieval, mutation, credential, or provider setup
occurs. No marketplace tools are registered, including search, retrieval, messaging and purchases.

| Input / context                              | Observable result                                                  | Evidence                                                                                        |
| -------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Registry invocation with `{}`                | Result includes `status: "unavailable"` and false capability flags | [Registry](../tests/unit/registry.test.ts) and [provider](../tests/unit/provider.test.ts) tests |
| Registry lookup of `offerup_search_listings` | `not_found`; no search tool is registered                          | [Registry source](../src/tools/registry.ts); unknown-name test                                  |
| Authenticated HTTP invocation with `[]`      | `400`, `error.code: "bad_request"`; supply an object               | [HTTP test](../tests/integration/http.test.ts)                                                  |

Registry output validation turns invalid provider output into `internal_error`; an unexpected
provider exception is also mapped to an internal error. Correct the adapter/configuration rather
than treating unavailable as an error or retrying for marketplace data. Tests exercise invalid
output using a synthetic tool and an injected provider failure in HTTP; neither test represents
a live upstream.

## OFFERUP-SURFACE-001 — Server surfaces

**Owner:** repository maintainers. **Revision:** `3253e7a4d6326f6252be08a6c99c58bbed282bc5`.
**Lifecycle:** unassigned. **Evidence:** partial.

[HTTP routes](../src/server/http.ts), [OpenAPI construction](../src/openapi/document.ts) and
[MCP adapter](../src/mcp/server.ts) use the local registry, not a Platform Capability Registry.
At the earlier revision `20cdd43cdae1dfb8eeb710a1cf24427f2d6ee06e`, HTTP and OpenAPI parse
errors blocked typecheck and those test suites. The repair and local regression evidence are
recorded in [status-only surface verification](status-surface-verification.md); they do not
establish live availability or approve lifecycle.
See [interfaces](../README.md#interfaces), [configuration](../README.md#configuration),
[security](../README.md#authentication-and-security), [security policy](../SECURITY.md), and
[deployment](deployment.md) for prerequisites, operation and safety.

- Public `GET /health` reports process `healthy`, deployment `ready` and provider `unavailable`;
  it awaits provider status. A healthy process is not marketplace readiness. `GET /version`
  reports the single tool, no marketplace operations and no mutations; `GET /openapi.json`
  serves generated OpenAPI. These do not prove a deployed service or live provider.
- Protected `GET /tools` lists registry definitions and schemas. Protected
  `POST /tools/{toolName}` returns `{ tool, requestId, result }`. Hosted routes require an API
  key by default; disabled authentication is non-production only. Local stdio uses a local
  process boundary and forces development/disabled auth.
- MCP stdio and stateless Streamable HTTP expose the registry. HTTP `/mcp` wires POST, GET and
  DELETE, creating and closing a transport per request; this does not promise a persistent session.
  Successful MCP tool calls contain JSON text and structured content; handler errors use
  `isError` with code and message. Protocol-level errors are managed by the MCP SDK.
- HTTP body and timeout defaults are 262144 bytes and 15000 ms, bounded by configuration;
  rate limits default to 120 per 60000 ms and are per replica. Caller request IDs of 1–200
  characters are retained, otherwise generated. See [configuration](../src/config/index.ts)
  and [rate limiter](../src/server/rate-limit.ts) for bounds and mechanics.
- HTTP errors have `code`, `message`, optional `details`, `retryable` and `requestId`; unknown
  tools yield 404, invalid registry input 400, unauthenticated requests 401, rate limiting 429,
  and unexpected failures 500. Production masks 5xx messages. Supply valid auth/input, use a
  listed tool, or wait before retrying a rate-limited request; investigate server failures using
  the request ID. See [error mappings](../src/errors.ts) and [HTTP handler](../src/server/errors.ts).

| Input / context                                                  | Local result                                                      | Evidence                                         |
| ---------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------ |
| `GET /health` with unavailable adapter                           | `200`, process healthy and deployment ready, provider unavailable | [HTTP test](../tests/integration/http.test.ts)   |
| Authenticated `POST /tools/offerup_integration_status` with `{}` | `200`, result status unavailable and capability flags false       | HTTP test                                        |
| Status invocation without credentials                            | `401`, `unauthorized`, no result                                  | HTTP test                                        |
| Authenticated status invocation with `[]`                        | `400`, `bad_request`                                              | HTTP test                                        |
| Authenticated `POST /tools/offerup_search_listings` with `{}`    | `404`, `not_found`                                                | HTTP test                                        |
| stdio MCP list and call with `{}`                                | Lists only the status tool; call is not an MCP error              | [stdio test](../tests/integration/stdio.test.ts) |
| HTTP MCP initialize with valid auth                              | `200` with server information                                     | HTTP test                                        |

The [provider tests](../tests/unit/provider.test.ts) verify status and absence of marketplace
methods; [registry tests](../tests/unit/registry.test.ts) cover discovery, validation and
unknown tools. [MCP unit tests](../tests/unit/mcp.test.ts) use an in-memory transport.
[OpenAPI tests](../tests/unit/openapi.test.ts) check the status-only path and registry schemas.
HTTP tests cover authentication, errors, rate limits and OpenAPI. HTTP MCP
discovery/call and GET/DELETE behavior, provider failure on health, body-limit and timeout
boundaries, and a live deployment are not established. Stdio tests do not assert the full result.
Fixtures and mocks do not establish access to OfferUp.

## OFFERUP-FUTURE-001 — Future provider

**Owner:** repository maintainers; an authorized provider agreement also requires OfferUp's
participation. **Revision:** proposal at `20cdd43cdae1dfb8eeb710a1cf24427f2d6ee06e`.
**Lifecycle:** proposed. **Evidence:** missing.

The [future enablement proposal](../README.md#enabling-a-provider-later) lists prerequisites and
guardrails; it does not authorize implementation or access. The README's research dated
2026-08-11 is historical, not a current availability check. Owner decisions remain open on
whether to approve the observed rules, a future provider contract, lifecycle and cross-repository
publication. The adapter's four requirement strings are a status summary, while the README's
proposal lists additional privacy, retention, logging, attribution and branding requirements;
their relationship and approval remain open. No live verification has been performed.
