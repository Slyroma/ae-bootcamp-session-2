# AI Coding Assistant Enablement Bootcamp Session 2

<img src="https://octodex.github.com/images/Professortocat_v2.png" align="right" height="200px" />

Hey @Slyroma!

Mona here. I'm done preparing your exercise. Hope you enjoy! 💚

Remember, it's self-paced so feel free to take a break! ☕️

[![](https://img.shields.io/badge/Go%20to%20Exercise-%E2%86%92-1f883d?style=for-the-badge&logo=github&labelColor=197935)](https://github.com/Slyroma/ae-bootcamp-session-2/issues/1)

---

## TODO application

This repository contains a full-stack task application built with React, Material UI, Express, and SQLite. Tasks can be created with an optional due date, edited, completed, sorted, and deleted.

### Run locally

Requirements: Node.js 16 or newer and npm 7 or newer.

```bash
npm install
npm run start
```

The frontend runs at `http://localhost:3000` and proxies API requests to the backend at `http://localhost:3030`. The backend uses an in-memory SQLite database by default, so local task data is reset when the backend restarts. Set `DATABASE_PATH` to a file path to retain data between restarts.

### Task behavior

- Task names are required, trimmed, and limited to 200 characters.
- Due dates are optional and represented by the API as `YYYY-MM-DD` calendar dates.
- The default **Due date** order places incomplete dated tasks first, followed by incomplete undated tasks and completed tasks. Creation time and ID provide deterministic tie-breaking.
- **Newest** and **Oldest** also keep incomplete tasks before completed tasks.
- Overdue status applies to incomplete tasks with a due date before the current local calendar date.

### API

All errors use the shape `{ "error": { "code": "...", "message": "..." } }`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/tasks?sort=dueDate\|newest\|oldest` | List tasks in the selected order |
| `POST` | `/api/tasks` | Create a task from `{ name, dueDate? }` |
| `PATCH` | `/api/tasks/:id` | Update one or more of `name`, `dueDate`, or `isCompleted` |
| `DELETE` | `/api/tasks/:id` | Delete a task |

A task response has this shape:

```json
{
	"id": 1,
	"name": "Prepare demo",
	"dueDate": "2026-08-24",
	"isCompleted": false,
	"createdAt": "2026-08-20T10:00:00.000Z",
	"updatedAt": "2026-08-20T10:00:00.000Z"
}
```

### Quality checks

```bash
npm test
npm run test:integration
npm run build --workspace=frontend
npm run test:e2e
npm run test:all
```

The Playwright suite uses Chromium and a Page Object Model for five critical journeys. It retains traces, screenshots, and videos on failure and includes an automated WCAG accessibility scan.

See the project guidance in [`docs/`](docs/) for architecture, UI, coding, and testing conventions.

---

&copy; 2025 GitHub &bull; [Code of Conduct](https://www.contributor-covenant.org/version/2/1/code_of_conduct/code_of_conduct.md) &bull; [MIT License](https://gh.io/mit)

