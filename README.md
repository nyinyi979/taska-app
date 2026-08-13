# Taska Frontend

Taska is a collaborative project and task management dashboard built with React
19, Vite, TanStack Router, TanStack Query, Tailwind CSS, and Radix UI.

## Development

```bash
npm install
npm run dev
```

The app uses `http://127.0.0.1:7000` as its API by default. Set the public
`VITE_API_URL` build variable to use another API origin.

```bash
npm run lint
npm run build
```

The application supports account creation and login, project boards, personal
tasks, task creation and editing, assignees, labels, subtasks, comments, S3 file
attachments, activity, notifications, search, themes, and responsive navigation.

## Source structure

```text
src/
  app/                  # router, layouts, navigation, and application providers
  components/ui/        # shared low-level UI primitives
  features/
    auth/               # authentication API and pages
    dashboard/          # workspace overview
    inbox/              # notifications
    projects/           # project boards
    search/             # cross-workspace search
    settings/           # profile and project setup
    tasks/              # task pages, drawer, cards, and task-owned state
    workspace/          # workspace API, query options, types, and cached model
  hooks/                # genuinely cross-feature hooks
  lib/                  # API client and shared utilities
  main.tsx              # application bootstrap only
```
