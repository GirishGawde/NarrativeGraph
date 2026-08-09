# NarrativeGraph — Asymmetric Media & Bias Discourse Auditor

![NarrativeGraph Logo placeholder](https://via.placeholder.com/1200x400/09090b/6366f1?text=NarrativeGraph)

## 📌 Description
**NarrativeGraph** is a cutting-edge, AI-powered platform designed to audit and quantify media bias, toxic language, and asymmetrical narrative framing across digital news and social media. Using advanced Large Language Models (Google Gemini) and Multimodal AI, NarrativeGraph allows researchers, journalists, and everyday consumers to objectively measure the integrity of the media they consume.

## ⚠️ The Problem Statement
In the modern digital age, misinformation, emotional manipulation, and subtle narrative framing (such as omission or asymmetrical coverage) dictate public opinion. Traditional fact-checking is manual, slow, and struggles to quantify subjective bias or analyze multimodal formats (like viral image screenshots on social media). The spread of biased, framed narratives often vastly outpaces neutral, objective reporting.

## 💡 Our Solution
NarrativeGraph automates the detection of subjective framing, loaded lexicon, and coverage asymmetry. By generating a quantifiable **Media Integrity Score (0-100)**, the platform shifts the paradigm from "Is this true?" to *"How is this manipulating me?"* It features specialized engines for analyzing both long-form news articles and viral social media posts, mapping out how fast biased claims cascade across different platforms.

---

## ✨ Core Features

1. **Dashboards**: A birds-eye view of active bias alerts, top targeted entities, and an ideological coverage matrix.
2. **Fact & Bias Check (formerly Lexicon X-Ray)**: Enter an article URL or paste text to instantly detect manipulative prose, emotional framing, and entity targeting. 
3. **Viral Social X-Ray**: Upload screenshots or paste social media claims. Uses Gemini Vision to extract text from images and calculate **Bias Spread Velocity** and **Cross-Platform Cascade Rates**, showing how fast a biased narrative propagates vs. neutral fact-checks.
4. **Media Clash**: Side-by-side comparison of how two different outlets covered the exact same event.
5. **Leaderboard**: Ranks media publishers based on their aggregate Integrity Score and Transparency Index.
6. **Watchlist & Alerts**: Track specific political entities or topics and set threshold alerts (e.g., "Alert me if Coverage Asymmetry > 0.6").
7. **Saved Reports**: Bookmark audits for offline review and deep analysis.
8. **Settings (App Theme)**: Fully functional Light/Dark/System theme toggle with dynamic CSS variables.
9. **Math Engine & Methodology**: Transparent breakdown of how the algorithms calculate the Integrity Score.

---

## 🛠️ Tech Stack

### Frontend
* **Framework:** React.js via Vite
* **Styling:** Tailwind CSS (featuring a sleek, enterprise-grade dark glassmorphic UI and full Light mode support)
* **Icons:** Lucide-React
* **Charts & Visualization:** Recharts
* **State Management:** React Hooks (`useState`, `useEffect`) and `localStorage`.

### Backend
* **Framework:** FastAPI (Python)
* **Server:** Uvicorn
* **AI Engine:** Google Gemini (Generative AI via `google-generativeai` SDK). Uses Gemini models for NLP analysis and Multimodal vision extraction.
* **Routing:** Modular APIRouters for `/api/analyze`, `/api/analyze-social`, etc.

---

## 🔒 Hardcoded Elements (Sprint Limitations)
While the core AI analysis engines are fully functional and connected to Google Gemini, certain elements are currently hardcoded or mocked for demonstration purposes:
* **Saved Reports Grid:** Will display high-quality dummy data if no reports exist in `localStorage`.
* **Dashboard Data:** The coverage matrix, trending topics, and top target metrics are simulated in the backend.
* **Leaderboard:** Fetches a static JSON array of top publishers from the backend.
* **Media Clash & Narrative Search:** Currently placeholders/UI stubs pending full database integration.
* **Watchlist Alerts:** Adding/deleting alerts uses local React state (resets on refresh).

---

## 🚀 How to Run Locally

### Prerequisites
* Python 3.9+
* Node.js v18+
* Google Gemini API Key

### 1. Start the Backend (FastAPI)
Open a terminal and navigate to the backend folder:
```bash
cd backend
# Create a virtual environment (optional but recommended)
python -m venv venv
# Activate the virtual environment
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create a .env file and add your Gemini API Key
echo "GEMINI_API_KEY=your_api_key_here" > .env

# Run the Uvicorn server
uvicorn main:app --reload
```
*The backend will run on `http://localhost:8000`*

### 2. Start the Frontend (React/Vite)
Open a new, separate terminal and navigate to the frontend folder:
```bash
cd frontend

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```
*The frontend will run on `http://localhost:5173` (or the port specified by Vite).*

---
*Built with ❤️ for a more transparent media ecosystem.*
