# Coding Guidelines

## Purpose

These guidelines define the coding style and quality principles for the TODO application. Their goal is to keep the React frontend and Express backend consistent, readable, and safe to change as the project grows. They complement the testing guidelines and should be applied to new code, bug fixes, and refactoring.

Consistency with the surrounding code is usually more valuable than introducing a personal preference. When a rule does not cover a situation, choose the clearest approach, keep the change focused, and document decisions that would otherwise surprise a future maintainer.

## General Principles

Write code for the next person who must understand and modify it. Prefer straightforward control flow, descriptive names, and small units with a single clear responsibility. Optimize for correctness and maintainability before brevity or cleverness.

- Keep changes narrowly focused on the requested behavior. Avoid mixing feature work with unrelated cleanup.
- Make behavior explicit. Do not rely on hidden side effects, implicit type coercion, or unexplained constants.
- Follow the established patterns in the package being changed unless there is a clear reason to improve them.
- Remove dead code, unused imports, debugging statements, and obsolete comments before merging.
- Treat warnings as signals to investigate rather than background noise.
- Preserve public interfaces unless a deliberate breaking change has been agreed upon and documented.

## Formatting and Syntax

Use the existing JavaScript style in the repository and let automated tooling resolve routine formatting questions. Files should use UTF-8 encoding, Unix line endings, and a final newline. Use spaces consistently for indentation, avoid trailing whitespace, and keep lines short enough to scan comfortably. When a statement becomes difficult to read, split it by logical structure rather than forcing it onto one line.

Use modern JavaScript supported by the project's Node.js and React toolchains. Prefer `const` by default and use `let` only when a binding must be reassigned. Do not use `var`. Use strict equality (`===` and `!==`), template literals for interpolation, and object or array destructuring when it improves clarity. Use semicolons and quote styles consistently with the file being edited.

Braces should be used for multi-line control-flow bodies. Avoid deeply nested conditionals; guard clauses and early returns often make success and failure paths easier to follow. Parentheses and intermediate variables are encouraged when they make operator precedence or a multi-step expression obvious.

## Naming

Names should communicate intent without requiring readers to inspect the implementation. Avoid unexplained abbreviations and generic names such as `data`, `item`, or `temp` when a domain-specific name is available.

- Use `camelCase` for variables, functions, and object properties.
- Use `PascalCase` for React components, classes, and constructor functions.
- Use `UPPER_SNAKE_CASE` for true module-level constants that are not expected to change.
- Name Boolean values with prefixes such as `is`, `has`, `can`, or `should` when practical.
- Name event handlers after the event or outcome, such as `handleSubmit` or `handleTodoDeleted`.
- Use plural nouns for collections and singular nouns for individual values.
- Name files according to their primary export and follow existing package conventions. React component files use `PascalCase`; general JavaScript modules use descriptive lowercase or camel-case names consistent with nearby files.

Functions should be named for what they do. A function that performs a command generally begins with a verb, while a predicate should read like a question. Avoid names that imply a broader or narrower contract than the function actually provides.

## Imports and Module Boundaries

Imports belong at the top of the file. Organize them in stable groups so dependencies are easy to scan: third-party packages first, internal modules second, and styles or other side-effect imports last. Separate groups with a blank line when doing so improves readability. Remove unused imports immediately.

Prefer direct, explicit imports over broad namespace imports. Use relative paths consistently with neighboring modules, and avoid long chains that reach across package internals. Frontend code must not import backend implementation files, and backend code must not depend on frontend modules. Shared contracts should be represented through documented API shapes or moved into an intentionally shared workspace package if the need becomes substantial.

Prevent circular dependencies by keeping module responsibilities clear. A module should expose the smallest useful public surface and should not leak implementation details merely to make testing or reuse convenient.

## Functions and Data Flow

Keep functions small enough to understand as a coherent operation. Each function should work at one level of abstraction and have a limited number of parameters. When several parameters always travel together, consider a clearly shaped options object, but do not introduce one for a trivial call.

Prefer pure functions for transformations and calculations. Isolate side effects such as HTTP access, database writes, logging, and browser APIs at clear boundaries. Do not mutate function arguments or shared state unless mutation is the explicit contract and is locally obvious. Use array methods such as `map`, `filter`, and `find` when they express intent more clearly than a manual loop; use a loop when it is easier to follow or avoids unnecessary work.

Validate data at system boundaries. The backend must treat request parameters and bodies as untrusted input, and the frontend must handle unsuccessful or malformed API responses without crashing. Return consistent data shapes from related functions and endpoints so callers do not need defensive special cases for normal behavior.

## DRY and Abstraction

Follow the DRY principle by keeping each important rule or piece of knowledge in one authoritative place. Shared validation rules, repeated request handling, and domain transformations are good candidates for reuse. Duplication that can drift independently is a maintenance risk.

DRY does not mean extracting every repeated line. Two similar-looking blocks may represent different concepts and evolve in different directions. Prefer a little obvious duplication over a premature abstraction with flags, conditionals, or a vague name. Extract shared code when the common behavior is stable, the abstraction has a clear responsibility, and reuse makes callers easier to understand.

Apply the same restraint to helpers and utility modules. Domain-specific logic should remain near the feature that owns it. Create a shared utility only when it has multiple genuine consumers and a contract that can be named and tested clearly.

## React Frontend

Build React components around user-visible responsibilities. Keep rendering declarative and move complex calculations or reusable behavior into appropriately named functions or custom hooks. Components should receive the minimum props needed and should not mutate props.

- Use functional components and React hooks.
- Keep state as local as practical and lift it only when multiple components need the same source of truth.
- Derive values during rendering instead of storing duplicate state that can become inconsistent.
- Use effects only to synchronize with external systems. Include accurate dependencies and clean up subscriptions, timers, and requests where necessary.
- Keep list keys stable and based on persistent identity rather than array indexes when items can be reordered, inserted, or removed.
- Use semantic HTML first. Controls must have accessible names, keyboard behavior, and visible focus states.
- Represent loading, empty, success, and error states deliberately for asynchronous workflows.
- Keep styling in the established CSS files and reuse existing tokens or patterns before adding new variants.

Do not put business rules directly into JSX when doing so makes the render tree hard to scan. Extract meaningful computations, but avoid splitting a simple component into many tiny files with no independent responsibility.

## Express Backend

Keep HTTP concerns, business rules, and persistence concerns distinct. Route handlers should parse and validate input, invoke the relevant operation, and translate the result into an HTTP response. They should not accumulate unrelated domain logic or expose database-specific details to API clients.

- Use appropriate HTTP methods and status codes consistently.
- Validate required fields, types, ranges, and supported values before changing state.
- Return predictable JSON response and error shapes.
- Handle expected failures explicitly and pass unexpected failures through centralized error handling when available.
- Do not expose stack traces, database internals, credentials, or other sensitive details in responses.
- Use parameterized database operations. Never build queries by concatenating untrusted input.
- Keep application construction separate from server startup so the Express app remains easy to test with Supertest.
- Read ports and deployment-specific settings from environment variables with documented defaults.

Logging should be useful and proportionate. Include enough context to diagnose a failure, but never log secrets or sensitive request data. Avoid leaving temporary `console.log` statements in committed code.

## Error Handling

Errors should be handled at the layer that has enough context to make a meaningful decision. Do not catch an error only to ignore it or immediately throw the same error without adding context. Expected failures should produce clear, actionable messages; unexpected failures should preserve diagnostic information for logs while presenting a safe response to users.

Asynchronous operations must account for rejection and cancellation where relevant. The frontend should avoid updating state after a component is no longer interested in a request, and the backend should ensure failed operations do not leave partial or inconsistent state.

## Comments and Documentation

Prefer code that explains itself through names and structure. Comments should explain why a decision exists, identify a non-obvious constraint, or describe a tradeoff; they should not restate what the next line does. Keep comments current when behavior changes, and remove commented-out code instead of preserving it in source files.

Document exported interfaces and complex modules when their contracts are not obvious from their names and signatures. Update relevant files in `docs/` and the `README.md` whenever a change affects setup, commands, architecture, API behavior, or user-facing expectations.

## Linting and Static Analysis

The frontend currently uses the ESLint configuration supplied by Create React App through the `react-app` and `react-app/jest` presets. ESLint runs as part of the frontend development and build tooling. Address lint findings in changed code before considering work complete; do not disable a rule merely to silence a warning.

When an exception is genuinely necessary, scope any disable directive to the smallest possible line or block and add a brief explanation. Do not add file-wide disables for convenience. Fix the underlying dependency, accessibility, unused-code, or hook issue whenever possible.

The repository does not currently define a standalone root lint command or a backend ESLint configuration. Until those are added, follow these guidelines and the established backend style during review. If lint tooling is expanded, configure it centrally where practical, add an explicit npm script, and apply it consistently in local development and CI rather than relying on editor-specific behavior.

## Dependencies and Security

Prefer the platform and existing dependencies when they solve the problem clearly. Add a dependency only when it provides meaningful value over a small, maintainable implementation. Before adding one, consider its maintenance status, license, security history, bundle or runtime cost, and compatibility with the existing stack.

Pin or constrain versions according to the repository's package-management conventions and commit the lockfile when dependencies change. Never commit credentials, tokens, private keys, or environment-specific secrets. Keep sensitive configuration in environment variables and provide safe examples or documented variable names instead of real values.

Treat all external input as untrusted. Escape or safely render user-provided content, validate API input on the server even when the client also validates it, and avoid exposing implementation details through errors.

## Testing and Quality Gates

Every feature and defect fix should include tests at the lowest practical level, following `docs/testing-guidelines.md`. Tests should describe observable behavior and cover the success path, relevant validation failures, and important edge cases. A bug fix should include a regression test whenever the failure can be reproduced reliably.

Before submitting a change:

1. Review the diff for accidental edits, dead code, debug output, and sensitive information.
2. Run the tests relevant to the changed package; use `npm test` at the repository root for both frontend and backend suites.
3. Run `npm run test:integration` when backend API behavior changes.
4. Run `npm run test:e2e` for changes to critical user workflows, and run `npm run test:all` before a release when the environment supports it.
5. Build the frontend with `npm run build --workspace=frontend` when changing production frontend behavior or configuration.
6. Confirm that lint warnings from the frontend tooling have been resolved.
7. Update documentation when behavior, setup, or architecture has changed.

A change is complete when it is understandable, tested in proportion to its risk, free of relevant lint and build errors, and small enough for a reviewer to verify confidently.

## Code Review Expectations

Review code for behavior and maintainability, not only formatting. Check that the implementation satisfies the requirement, handles failure paths, respects package boundaries, avoids unnecessary complexity, and includes meaningful tests. Pay particular attention to input validation, asynchronous behavior, accessibility, security, and changes to shared contracts.

Feedback should be specific and actionable. Distinguish required correctness or safety changes from optional suggestions. Authors should respond to each substantive concern and update tests or documentation when the review reveals a missing contract or edge case.