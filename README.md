# 7:77

`7:77` is the first web prototype for a number-only social product.

The prototype is intentionally web-first and function-first:

- registration uses normal text once
- the main app switches into a number/symbol-only world
- domain logic is separated from the web UI so the same rules can later move into a native iOS / SwiftUI app

## Run

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

Useful checks:

```bash
npm run lint
npm run typecheck
npm run build
```

## Project Structure

```text
src/
  app/           Next.js routes and layout
  components/    Reusable UI pieces
  domain/        Portable product and grammar types
  parsing/       7:77 expression analysis and math parsing
  repositories/  Persistence interfaces + local storage adapter
  screens/       Route-level client screens
  services/      App mutations, selectors, seed data, identity helpers
  state/         React provider that connects browser storage to the portable service layer
  validators/    Reusable number-language validation
```

## Number-Language Validation

Main-app content accepts only:

- digits `0-9`
- `:`
- `.`
- `-`
- `/`

Validation lives in [`src/validators/number-language.ts`](/Users/fumiaki/Desktop/7-77/src/validators/number-language.ts).

Rules in this prototype:

- empty content is rejected
- whitespace is rejected
- max length defaults to `140`
- structure must pass the internal parser, not just the character whitelist

Examples that validate:

- `7`
- `7.77`
- `404-21`
- `0/3`
- `7:1:7:14`
- `7/7:1`

## Internal 7:77 Grammar Model

The parser is intentionally lightweight and portable.

Core classification lives in [`src/parsing/expression-parser.ts`](/Users/fumiaki/Desktop/7-77/src/parsing/expression-parser.ts):

- `integer`
- `decimal`
- `chained`
- `divided`
- `colon-expression`
- `compound`
- `invalid`

Important internal decisions:

- `:` is treated as the highest-level relation separator
- each colon segment can still contain chained (`-`) and divided (`/`) sub-structure
- `.` is decimal-only
- `-` is chain/link only, never subtraction in user-facing content

The optional internal math grammar lives in [`src/parsing/math-expression.ts`](/Users/fumiaki/Desktop/7-77/src/parsing/math-expression.ts).

It supports:

- `A:O:B`
- `A:O:B:R`

Operation codes:

- `1` addition
- `2` subtraction
- `3` multiplication
- `4` division

When operands are numerically resolvable, the parser can compute the result and check whether a provided `R` matches.

## Persistence and Mock Data

The prototype uses a local repository backed by `localStorage`:

- seed users, posts, and replies are created automatically on first load
- registration generates a numeric username and colon-form numeric handle
- session state persists across refreshes

Relevant files:

- [`src/repositories/local-app-repository.ts`](/Users/fumiaki/Desktop/7-77/src/repositories/local-app-repository.ts)
- [`src/services/seed-data.ts`](/Users/fumiaki/Desktop/7-77/src/services/seed-data.ts)

## Migration Path to iOS / SwiftUI

This prototype is organized so the web app is only the first shell around portable logic.

What is already migration-friendly:

- domain models are plain TypeScript interfaces
- parsing and validation are framework-agnostic
- repositories are abstract and asynchronous, which maps cleanly to HTTP or native persistence layers later
- selectors and mutation rules live outside React components
- the React provider is a thin web adapter around the service layer

The expected migration path is:

1. keep the product grammar and validation rules
2. replace the local repository with an API-backed repository
3. port the same domain models and parser rules to Swift
4. rebuild the screens in SwiftUI while preserving handles, post rules, reply rules, and math grammar semantics
