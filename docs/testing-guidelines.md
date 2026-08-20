# Testing Guidelines

## Purpose

These guidelines define the minimum testing standards for the TODO app. They are a starting point rather than an exhaustive list; use engineering judgment to add coverage when a change introduces additional risk or behavior.

All new features and bug fixes must include appropriate tests at the lowest practical test level. Tests must be readable, deterministic, maintainable, and focused on observable behavior rather than implementation details.

## Unit Tests

- Use Jest to test individual functions and React components in isolation.
- Name unit test files with the `*.test.js` or `*.test.ts` convention.
- Place backend unit tests in `packages/backend/__tests__/`.
- Place frontend unit tests in `packages/frontend/src/__tests__/`.
- Match each test file name to the source it tests, for example, `app.test.js` for `app.js`.
- Mock external boundaries such as network requests, clocks, and third-party services when isolation requires it. Avoid mocking the behavior under test.
- For React components, test behavior from the user's perspective with accessible queries rather than asserting internal component state.

## Integration Tests

- Use Jest and Supertest to test backend API endpoints with real HTTP requests against the application.
- Place integration tests in `packages/backend/__tests__/integration/`.
- Name integration test files with the `*.test.js` or `*.test.ts` convention.
- Choose names that describe the API surface under test, for example, `todos-api.test.js` for TODO API endpoints.
- Verify request validation, response status codes and bodies, persistence behavior, and important error cases.
- Keep external services controlled or replace them with deterministic test doubles.

## End-to-End Tests

- Use Playwright as the required framework to test complete UI workflows through browser automation.
- Place E2E tests in `tests/e2e/`.
- Name E2E test files with the `*.spec.js` or `*.spec.ts` convention.
- Name files after the user journey they cover, for example, `todo-workflow.spec.js`.
- Configure Playwright to run in one browser only.
- Use the Page Object Model (POM) pattern to keep selectors and reusable interactions separate from test intent.
- Limit the E2E suite to 5-8 critical user journeys. Prioritize happy paths and key edge cases instead of exhaustive coverage.
- Use accessible, user-facing locators such as roles and labels. Use test IDs only when no stable semantic locator is available.
- Capture traces, screenshots, or videos on failure when supported by the test environment to simplify diagnosis.

## Test Isolation and Lifecycle

- Every test must be isolated and independent. Each test must create its own data and must not depend on execution order or another test's output.
- Use setup and teardown hooks to establish and clean up state so the suite succeeds across repeated runs.
- Reset mocks, timers, databases, and other shared state between tests.
- Do not rely on arbitrary delays. Wait for observable UI states, responses, or events.
- Use deterministic data and control time where date-dependent behavior is tested.
- Tests may run in parallel, so shared resources must use unique identifiers or be safely partitioned.

## Port Configuration

Always use environment variables with sensible defaults for application ports so local development and CI/CD workflows can dynamically select available ports.

The backend must use:

```js
const PORT = process.env.PORT || 3030;
```

The frontend uses React's default port `3000` and may be overridden with the `PORT` environment variable. Test configuration must read the resulting application URLs from environment variables rather than hard-code assumptions about deployed environments.

## Coverage Strategy

- Follow the testing pyramid: cover most behavior with fast unit tests, API contracts with integration tests, and only critical cross-system journeys with E2E tests.
- Test successful behavior, meaningful validation failures, error handling, and boundary conditions appropriate to the change.
- Treat coverage reports as a diagnostic tool, not a substitute for useful assertions. Do not add low-value tests solely to increase a percentage.
- Add a regression test for every fixed defect when the failure can be reproduced reliably.
- Include accessibility checks in component or E2E tests for critical workflows, while retaining manual accessibility validation where automation is insufficient.

## Maintainability and CI

- Structure tests with clear arrange, act, and assert phases and use descriptive test names that state expected behavior.
- Keep each test focused on one behavior. Extract helpers or fixtures only when they remove meaningful duplication without hiding test intent.
- Assert externally observable outcomes rather than private implementation details.
- Keep fixtures small and explicit. Avoid broad snapshots; use focused snapshots only when they provide a stable, reviewable contract.
- Do not commit skipped, focused, or flaky tests without a documented reason and follow-up action.
- Run applicable unit and integration tests for every change, and run the critical E2E suite before release. CI must fail when a required test fails.