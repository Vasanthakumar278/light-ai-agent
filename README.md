# AI Advertising Agent — Project Structure

```
hhhaaa/
├── frontend/          ← React + Vite (User Interface)
│   ├── src/
│   │   ├── pages/     ← Dashboard, AutomaticMode, ManualMode, InteractiveMode…
│   │   ├── components/← Sidebar, shared UI components
│   │   └── services/  ← API client, voiceSynthesis
│   ├── public/
│   ├── index.html
│   └── package.json
│
├── backend/           ← Node.js + Express (API Server)
│   ├── routes/        ← REST API route definitions
│   ├── controllers/   ← Request handlers
│   ├── services/      ← Business logic (AI, trends, analytics…)
│   ├── models/        ← Data models
│   ├── middleware/     ← Auth, error handling
│   ├── poster-scheduler/ ← 7-day AI auto-poster system
│   ├── ai-interactive-poster/ ← Interactive AI chat poster creator
│   ├── uploads/       ← Uploaded images (gitignored)
│   └── index.js       ← Server entry point (port 5000)
│
├── database/          ← Database
│   └── schema.sql     ← MySQL schema
│
└── test_images/       ← Sample test images
```

## How to Run

### Backend
```bash
cd backend
npm install
npm start        # runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev      # runs on http://localhost:5173
```
