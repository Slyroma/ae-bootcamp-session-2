# UI Guidelines

## Purpose

These guidelines define a consistent, accessible interface for the TODO app. Apply them to all new screens and components.

## Material Components

- Use Material UI (MUI) components and theming as the primary UI library.
- Prefer standard components such as `AppBar`, `TextField`, `DatePicker`, `Checkbox`, `Button`, `IconButton`, `List`, `Dialog`, `Snackbar`, and `CircularProgress` over custom controls.
- Customize components through the shared MUI theme. Avoid one-off styles unless the theme cannot express the requirement.
- Use Material Symbols or MUI icons. Every icon-only button must have an accessible name and a tooltip when its purpose is not immediately clear.

## Color Palette

Define colors as semantic theme tokens rather than hard-coded values.

| Token | Light theme | Dark theme | Usage |
| --- | --- | --- | --- |
| Primary | `#1565C0` | `#90CAF9` | Primary actions, focus indicators, selected controls |
| Secondary | `#00897B` | `#80CBC4` | Filters, supporting accents |
| Background | `#F7F9FC` | `#121212` | Page background |
| Surface | `#FFFFFF` | `#1E1E1E` | Lists, dialogs, menus |
| Text | `#1A1A1A` | `#F5F5F5` | Primary text |
| Error | `#C62828` | `#EF9A9A` | Errors and destructive actions |
| Warning | `#ED6C02` | `#FFB74D` | Overdue tasks and warnings |
| Success | `#2E7D32` | `#81C784` | Completion and success feedback |

- Never use color as the only way to communicate status. Pair it with text, an icon, or another visual treatment.
- Verify all custom color combinations meet WCAG contrast requirements.

## Typography and Spacing

- Use the MUI typography scale and default Roboto font family.
- Use sentence case for headings, labels, and buttons.
- Keep body text at least `16px` and supporting text at least `14px`.
- Use an 8px spacing grid, with 4px increments only for compact internal spacing.
- Keep the task list easy to scan with consistent alignment for completion controls, titles, due dates, and actions.

## Buttons and Actions

- Use one contained primary button for the main action in a view, such as **Add task** or **Save**.
- Use outlined buttons for secondary actions and text buttons for low-emphasis actions such as **Cancel**.
- Use an error-colored button for destructive confirmation. Require confirmation when deletion cannot be undone; otherwise provide an undo action in a snackbar.
- Use icon buttons for familiar compact actions such as edit and delete, with a minimum `44px` by `44px` interactive target.
- Disable submission while a request is in progress and show progress without changing the button's dimensions.

## Task Workflows

- Adding a task must be possible from the primary screen with a clearly labeled task-name field and optional due date.
- Support keyboard submission, but do not rely on placeholders as labels.
- Allow editing without losing the user's existing values. Clearly distinguish **Save** from **Cancel**.
- Show completed tasks with a checked control and reduced visual emphasis while keeping their text readable.
- Show due dates in a locale-aware format. Label overdue tasks with both text and the warning color.
- Keep task sorting predictable and expose the active sort order through a labeled control.
- Provide clear loading, empty, error, and success states. Error messages should explain what failed and how to retry.

## Accessibility

- Meet WCAG 2.2 Level AA.
- Use semantic landmarks, heading levels, lists, labels, and native button behavior.
- Ensure every feature works with keyboard-only navigation. Focus order must follow the visual order, and focus indicators must remain visible.
- Maintain at least a `4.5:1` contrast ratio for normal text and `3:1` for large text, UI components, and focus indicators.
- Associate validation messages with their fields and announce dynamic status updates with an appropriate live region.
- Move focus into dialogs when opened, trap it while open, and return it to the triggering control when closed.
- Respect `prefers-reduced-motion`; animations must not be required to understand state changes.
- Test key workflows with automated accessibility checks, keyboard navigation, zoom at 200%, and a screen reader.

## Responsive Layout

- Design mobile-first and support viewports from `320px` wide upward without horizontal scrolling.
- Use a single-column task layout on small screens and constrain content to a readable maximum width on larger screens.
- Allow controls to wrap or stack rather than truncate labels or overlap content.
- Preserve the minimum `44px` interactive target size at every breakpoint.

## Content and Feedback

- Use concise, action-oriented labels such as **Add task**, **Edit task**, and **Delete task**.
- Use "task" consistently instead of mixing terms such as "item" and "TODO" in user-facing copy.
- Explain empty states with a direct next action, for example: "No tasks yet. Add your first task."
- Display feedback close to the related action. Use snackbars for transient confirmation and inline alerts for persistent errors.