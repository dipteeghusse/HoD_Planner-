# HoD Planner — Department Command Centre

A full-featured task, routine, and responsibility management app for Heads of Department.

## Features
- **Task Board** — Kanban + list view, priorities, deadlines, action logging
- **Routine Tasks** — Daily/weekly/monthly recurring responsibilities with mark-done
- **Action Log** — Full timeline of actions taken by each member
- **Reminders** — Send responsibility reminders to members; Smart auto-reminders for overdue tasks
- **Members** — Per-member workload and progress dashboard
- **AI Assistant** — Claude-powered chat with full department context

## Deploy to Vercel (3 steps)

### Option A: GitHub → Vercel (Recommended)
1. Upload this folder to a new GitHub repo (github.com → New repository → upload files)
2. Go to vercel.com → New Project → Import your GitHub repo
3. Click Deploy — done! Your app is live.

### Option B: Vercel CLI
```bash
npm install -g vercel
cd hod-planner
npm install
vercel --prod
```

### Option C: Local Development
```bash
npm install
npm run dev
# Opens at http://localhost:5173
```

## Setting up AI Assistant
1. Go to console.anthropic.com and create an API key
2. In the app, click "Set API Key" in the AI Assistant tab
3. Paste your key — it's stored only in your browser

## Customizing Members
Edit `src/data.js` — update the `MEMBERS` array with your actual department staff names and roles.

## Data Storage
All data is saved in your browser's localStorage. For team-wide shared data, you would need to add a backend (Supabase, Firebase, etc).
