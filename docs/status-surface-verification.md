# Status-only surface verification

## Proposed evidence delta

The intended rule is
[OFFERUP-SURFACE-001](https://github.com/ashergarland/agent-tool-server-offerup/blob/a1ee8574901b8d1919aba4979d8d4344fa2d3716/docs/capability-specification.md#offerup-surface-001--server-surfaces):
HTTP discovery and invocation and OpenAPI project the local registry, whose only tool reports
an unavailable integration. Restoring those surfaces is not approval of marketplace access.

| Local request or projection                                       | Expected result                                                        |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Authenticated status invocation with `{}`                         | 200; unavailable, unconfigured, and no marketplace capabilities       |
| Status invocation without authentication                          | 401; no tool result                                                    |
| Authenticated status invocation with a non-object                 | 400 `bad_request`                                                      |
| Authenticated invocation of `offerup_search_listings`             | 404 `not_found`                                                        |
| OpenAPI tool paths and schemas                                    | Only the status tool, using the registry input and output schemas     |

**Owner:** repository maintainers. **Lifecycle:** unassigned; owner approval remains open and
is separate from test evidence. **Evidence:** partial pending verification; local fixtures do
not demonstrate live provider access or deployment readiness.

**Base:** main `20cdd43cdae1dfb8eeb710a1cf24427f2d6ee06e`. PR #5 is open against that base;
its reviewed specification is pinned above and its files are not included here. Its advisory
references are Platform `2f49714c158fc846895ea4081b7e2891c3c6b5e0`, template `ea7c240`,
and source catalog `6fa7d51c1b4186688255905ac7ad3f08c0f377fa`; this change does not alter
dependencies, consumer pins, deployment, or cross-repository ownership.

## Baseline and results

On the base with Node `v24.22.1` and locked dependencies installed via `npm ci --no-audit
--no-fund`, `npm run typecheck` failed with parse errors in `src/server/http.ts` and
`src/openapi/document.ts`. `npm test -- tests/integration/http.test.ts
tests/unit/openapi.test.ts` failed to transform both files before running any tests.

Verification after the repair is pending.

If PR #5 lands, reconcile its `docs/capability-specification.md` (surface and status evidence
claims, preserving the baseline revision) and `README.md` (base revision limitation) with these
results; do not copy or edit its files while it remains open.
