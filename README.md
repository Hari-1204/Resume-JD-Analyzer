# Resume ↔ Job Description Match Analyzer

A full-stack tool that compares a resume (PDF) against a job description and returns a match score, matched/missing keywords, and improvement suggestions — powered by an LLM.

**Stack:** React (Vite) + Node.js/Express + Groq API (Llama 3.3)

---

## Project Structure

```
resume-analyzer/
├── server/     # Express backend (API + PDF parsing + LLM call)
└── client/     # React frontend (Vite)
```

---

## Setup Instructions

### 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and paste your Groq API key:
```
GROQ_API_KEY=your_actual_key_here
PORT=5000
```

Get a free API key at https://console.groq.com

Start the server:
```bash
npm run dev
```

You should see: `Server running on http://localhost:5000`

Test it's alive by visiting: http://localhost:5000/api/health — should show `{"status":"ok"}`

### 2. Frontend Setup

Open a **new terminal** (keep the backend running):

```bash
cd client
npm install
npm run dev
```

This will print a local URL (usually `http://localhost:5173`) — open it in your browser.

### 3. Try it out

- Upload any resume PDF
- Paste a real job description (copy one from LinkedIn/Naukri)
- Click "Analyze Match"
- You should see a match score, keyword lists, and suggestions appear

---

## Common Issues

- **"Could not reach the server"** → make sure the backend terminal is still running on port 5000
- **"LLM API request failed"** → double check your `GROQ_API_KEY` in `server/.env`, and make sure there's no extra space or quote around it
- **Model not found error** → Groq occasionally updates model names. If `llama-3.3-70b-versatile` fails, check https://console.groq.com/docs/models for the current available model name and update it in `server/index.js` (search for `model:`)

---

## Deployment (once it works locally)

**Backend → Render.com**
1. Push this project to a GitHub repo
2. On Render: New → Web Service → connect your repo → set root directory to `server`
3. Build command: `npm install` | Start command: `npm start`
4. Add environment variable `GROQ_API_KEY` in Render's dashboard (don't commit your `.env` file)

**Frontend → Vercel**
1. On Vercel: New Project → import the same repo → set root directory to `client`
2. Before deploying, update `API_URL` in `client/src/App.jsx` to your live Render backend URL
3. Deploy

---

## Ideas to Extend (if you have extra time)

- Show a progress bar/loading animation during analysis
- Support multiple resume formats (DOCX)
- Let users download the suggestions as a PDF report
- Add a "before/after" comparison if they re-upload an edited resume
