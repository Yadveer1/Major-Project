# CampusOS UI & Design System Documentation

## 1. Design Philosophy
The CampusOS UI is designed around modern SaaS principles prioritizing usability, clarity, accessibility, and high information density without visual clutter.

## 2. Global Design Tokens
- **Primary Color Palette**:
  - `brand-50` to `brand-950`: Refined royal blue scale for primary actions, active indicators, and focus rings.
  - `slate-50` to `slate-950`: Neutral enterprise gray scale with high-contrast typography in both light and dark modes.
  - `emerald-500`: Success statuses, approved bookings, on-time SLA metrics, and verified credentials.
  - `amber-500`: Warnings, pending approvals, and SLA at-risk indicators.
  - `rose-500`: Critical alerts, breached SLAs, and urgent priority badges.
  - `purple-600`: Super admin roles, student clubs, and cultural activities.

- **Typography**:
  - Primary: Inter (sans-serif)
  - Code/Identifiers: JetBrains Mono (monospace)

## 3. Atomic Components Catalog

### `Button` (`src/components/ui/Button.tsx`)
- **Variants**: `primary`, `secondary`, `outline`, `ghost`, `danger`, `success`
- **Sizes**: `sm`, `md`, `lg`
- **Features**: Accessible focus rings, active scaling, disabled state, embedded SVG loading spinners, `leftIcon` and `rightIcon` slots.

### `Input` (`src/components/ui/Input.tsx`)
- **Features**: Label, helper text, error message, left icon, right icon, and password visibility toggle with accessible keyboard controls.

### `Select` (`src/components/ui/Select.tsx`)
- **Features**: Uniform styled native select with custom chevron, label, error state, and placeholder.

### `Textarea` (`src/components/ui/Textarea.tsx`)
- **Features**: Dynamic rows, focus states, validation error highlighting, and character counter readiness.

### `Badge` (`src/components/ui/Badge.tsx`)
- **Accessibility Feature**: Color is never the sole indicator of status.
- **Domain Badges**:
  - `StatusBadge`: Maps `SUBMITTED`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`, `REOPENED`, `PENDING`, `APPROVED`, `REJECTED`.
  - `PriorityBadge`: Maps `URGENT`, `HIGH`, `MEDIUM`, `LOW` with text glyphs (e.g. `▲ HIGH`, `⚡ URGENT`).
  - `SlaBadge`: Maps `Within SLA`, `SLA At Risk`, `SLA Breached`, `Resolved`.
  - `RoleBadge`: Maps `Super Admin`, `Admin`, `HOD`, `Club Coordinator`, `Staff`, `Faculty`, `Student`.

### `Card` (`src/components/ui/Card.tsx`)
- Composable suite: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.
- Supports dark mode borders, subtle hover elevations, and responsive padding.

### `Modal` (`src/components/ui/Modal.tsx`)
- **Accessibility**: Traps focus, locks body scroll, handles Escape key, backdrop clicks, and ARIA modal attributes.

### `Table` (`src/components/ui/Table.tsx`)
- Composable suite: `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`.
- Fully responsive with automatic horizontal scrolling on narrow screens or responsive card layout transformation.

### `Pagination` (`src/components/ui/Pagination.tsx`)
- Strict server-side pagination controls with page size selector, current range counter, next/previous buttons, and boundary disabling.

### `Tabs` (`src/components/ui/Tabs.tsx`)
- Accessible tab triggers with active indicator underlines, icons, and counter badges.
