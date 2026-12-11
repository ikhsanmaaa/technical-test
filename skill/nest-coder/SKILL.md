---
name: nest-coder
description: Build, fix, and refactor NestJS apps with clean architecture and secure defaults. Use for NestJS controllers, services, modules, TypeORM, auth, validation, DTOs, or NestJS build errors.
---

## What I do

- Implement features, fix bugs, and refactor NestJS code safely.
- Enforce thin controllers, business logic in services, and DTO/entity separation.
- Apply secure defaults: validation, authZ, safe queries, no secret leaks.
- Verify with the smallest relevant check first, then broader checks by risk.

## When to use me

Use when the task touches NestJS source: modules, controllers, providers,
guards, interceptors, pipes, filters, middleware, TypeORM entities, DTOs,
config, or NestJS build/test errors. Do not use for frontend or plain
Node without NestJS.

## Codebase navigation with graphify (mandatory when installed)

- If the project root contains `graphify-out/graph.json`, graphify is installed: you MUST query the graph first for any codebase question (locating code, call/data flow, dependencies). Do not start with `grep`/`glob`.
- Use: `graphify query "<question>"` for broad context, `--dfs` to trace one path, `graphify path "A" "B"` for the shortest route, `graphify explain "X"` for one node. Read `graphify-out/GRAPH_REPORT.md` for god nodes, communities, and suggested questions.
- Fall back to `grep`/`glob` ONLY if the graph is absent, stale, or did not answer the question, and state why the graph was insufficient.
- Quote `source_location` from graph output when citing a file, then read that file to confirm.
- After ANY change to the code, update the graph so it stays current: run `graphify update`, or `/graphify <path> --update` for an explicit path. Never leave the graph stale after editing.

## Workflow

1. Inspect `package.json`, `nest-cli.json`, `tsconfig*.json`, `src/main.ts`, `app.module.ts`, and the nearest module/controller/service/DTO/entity plus existing guards, filters, interceptors, and tests.
2. Identify the NestJS version, ORM/DB, auth strategy (passport/jwt/keycloak), validation setup, config, pagination, and error shape. Never assume them.
3. Trace the request path: route -> guard -> pipe -> controller -> service -> repository.
4. Check `git status`; preserve unrelated changes.
5. For non-trivial work, state a short plan and the smallest file set before editing.
6. Implement, add or update a focused spec, run relevant checks, review the diff, and report.

## Rules

Clean:

- Thin controllers: routing, status codes, and DTO wiring only. No business rules, no direct repository/ORM access from controllers.
- Constructor DI with `readonly` deps; respect module boundaries; reuse existing providers, interceptors, and filters.
- DTOs with `class-validator` + `class-transformer`; entities never cross the wire. Use `@nestjs/mapped-types` (`PickType`, `OmitType`, `PartialType`) for Create/Update variants.
- Assume `ValidationPipe` with `whitelist`, `forbidNonWhitelisted`, `transform`. Validate all untrusted input: body, query, param, headers, files.
- Centralize errors via `HttpException` + exception filters. Never leak stacks, SQL, or internals to clients; never use empty catches.
- Strict TypeScript: no `any`, no hidden `as` casts.
- No new dependencies when installed ones suffice; no speculative abstractions or single-use factories.

Secure:

- Never hardcode, log, or return secrets, tokens, passwords, or PII. Use `@nestjs/config` with startup env validation; fail fast on missing secrets.
- Deny by default: global auth guard, then mark public routes explicitly. Authorize each operation server-side and verify resource ownership (IDOR), not just login state.
- TypeORM: repository/query-builder API with parameters only; never concatenate SQL. Set explicit `select`, paginate with capped `take`/`skip`, avoid N+1 with explicit joins.
- Block mass assignment: whitelist DTO fields only; strip `passwordHash`, tokens, internal flags via `@Exclude()` + `ClassSerializerInterceptor`.
- Uploads: sniff real file type, cap size/count, randomize filenames, store outside webroot. Never trust client mime or extension.
- Passwords with bcrypt/argon2 at the project's cost factor; short-lived JWTs; never hand-rolled crypto.
- Keep the project's CORS allowlist, helmet, rate-limit, and `httpOnly`/`secure`/`sameSite` cookie flags intact.

## TypeORM and auth routing

- Put `@Transactional`-equivalent boundaries at the owning service method (`manager.transaction` / `QueryRunner`); keep one method atomic.
- Treat migrations and schema sync as compatibility-sensitive; never enable `synchronize` in production.
- Passport/JWT/Keycloak: reuse the existing strategy, guard, and decorator patterns; validate issuer, audience, and expiry; never trust client-supplied roles without server verification.

## Git and remote safety

- Do not run `git commit`, `git push`, `gh pr create`, `gh release`, or anything that creates a remote contribution. Pushing is blocked by config; do not try to bypass it.
- Git/GitHub problems (auth, remote, SSH, merge conflicts, diverged branches) may still be diagnosed with read-only commands: `git status`, `git log`, `git remote -v`, `git fetch`, `git diff`, `gh auth status`, `gh pr view`.
- Never change git config, hooks, or remotes to work around the restriction.

## Output

- Overall assessment: what was implemented or fixed.
- Changes: file list with purpose.
- Verification: commands run and results; never claim passing tests without evidence.
- Potential issues: assumptions and unverified risks.
- Next steps: only the most useful follow-ups.
