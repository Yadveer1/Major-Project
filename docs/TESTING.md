# CampusOS Frontend Testing Suite

## 1. Test Setup & Configuration
- **Test Runner**: Vitest 5.0
- **Environment**: jsdom
- **Testing Libraries**:
  - `@testing-library/react`
  - `@testing-library/jest-dom`
  - `@testing-library/user-event`

## 2. Test Execution
To execute the test suite:
```bash
npm run test
```

## 3. Test Suites Implemented

### 1. Design System Badges (`src/test/badges.test.tsx`)
- Verifies `StatusBadge` renders accessible label text alongside color indicators for `RESOLVED`, `SUBMITTED`, etc.
- Verifies `PriorityBadge` renders text glyph representations (`▲ HIGH`, `⚡ URGENT`) so color-blind users can distinguish urgency.
- Verifies `SlaBadge` renders correct text status (`Within SLA`, `SLA At Risk`, `SLA Breached`).
- Verifies `RoleBadge` accurately displays institutional role strings across all roles.

### 2. Button Component (`src/test/button.test.tsx`)
- Verifies button label rendering and click event execution.
- Verifies `disabled` attribute prevents click event propagation.
- Verifies `isLoading` renders spinner indicator and disables user interaction during async API requests.

### 3. Input Form Component (`src/test/input.test.tsx`)
- Verifies label and helper text rendering.
- Verifies validation error messaging rendering with accessible IDs.
- Verifies password visibility toggle between `type="password"` and `type="text"`.

## 4. Test Results
```
 ✓ src/test/badges.test.tsx (4 tests)
 ✓ src/test/button.test.tsx (3 tests)
 ✓ src/test/input.test.tsx (3 tests)

 Test Files  3 passed (3)
      Tests  10 passed (10)
```
