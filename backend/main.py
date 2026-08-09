import os
import json
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import google.generativeai as genai
from supabase import create_client, Client
from newspaper import Article

load_dotenv()

# Setup Supabase
supabase_url = os.environ.get("SUPABASE_URL")
supabase_key = os.environ.get("SUPABASE_KEY")
if not supabase_url or not supabase_key:
    raise RuntimeError("SUPABASE_URL and SUPABASE_KEY must be set.")
supabase: Client = create_client(supabase_url, supabase_key)

# Setup Gemini
gemini_api_key = os.environ.get("GEMINI_API_KEY")
if not gemini_api_key:
    raise RuntimeError("GEMINI_API_KEY must be set.")
genai.configure(api_key=gemini_api_key)

app = FastAPI(title="NarrativeGraph API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from routers.social import router as social_router
app.include_router(social_router)

class AnalyzeRequest(BaseModel):
    url: str

class SentenceData(BaseModel):
    text: str
    sentiment: float
    is_toxic: bool
    entities: List[str]

class AnalysisResponse(BaseModel):
    title: str
    authors: List[str]
    publish_date: Optional[str]
    sentences: List[SentenceData]
    overall_sentiment: float
    top_entities: Dict[str, int]
    is_mock: bool = False

from newspaper import Article, Config

@app.post("/api/analyze-url", response_model=AnalysisResponse)
async def analyze_url(req: AnalyzeRequest):
    try:
        config = Config()
        config.browser_user_agent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        config.request_timeout = 15
        
        article = Article(req.url, config=config)
        article.download()
        article.parse()
        text = article.text
        if not text:
            raise HTTPException(status_code=400, detail="Could not extract text from the provided URL.")
            
        model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = f"""
        Analyze the following article for political bias, sentiment, and toxicity.
        Article:
        {text[:8000]}
        
        Respond ONLY with a valid JSON matching this schema:
        {{
            "sentences": [
            {{
                "text": "sentence text",
                "sentiment": float (-1.0 to 1.0),
                "is_toxic": boolean,
                "entities": ["entity1", "entity2"]
            }}
            ],
            "overall_sentiment": float (-1.0 to 1.0),
            "top_entities": {{"entity1": count, "entity2": count}}
        }}
        """
        response = model.generate_content(prompt)
        
        res_text = response.text.strip()
        if res_text.startswith("```json"):
            res_text = res_text[7:-3].strip()
        
        data = json.loads(res_text)
        
        title = article.title or "Unknown Title"
        authors = article.authors or []
        publish_date = str(article.publish_date) if article.publish_date else None
        
        # Extract domain
        from urllib.parse import urlparse
        domain = urlparse(req.url).netloc
        if domain.startswith("www."):
            domain = domain[4:]

        # Check if outlet exists
        outlet_res = supabase.table("outlets").select("id").eq("domain", domain).execute()
        if outlet_res.data:
            outlet_id = outlet_res.data[0]["id"]
        else:
            # Create outlet
            name = domain.split(".")[0].title()
            new_outlet = supabase.table("outlets").insert({"name": name, "domain": domain}).execute()
            outlet_id = new_outlet.data[0]["id"]

        sentiment = data.get("overall_sentiment", 0.0)
        # Convert sentiment to bias rating
        if sentiment > 0.3:
            bias_rating = "Left-Leaning"
        elif sentiment < -0.3:
            bias_rating = "Right-Leaning"
        elif sentiment > 0.8 or sentiment < -0.8:
            bias_rating = "Extreme"
        else:
            bias_rating = "Neutral"
        
        integrity_score = round(100 - (abs(sentiment) * 50), 1)
        
        article_payload = {
            "outlet_id": outlet_id,
            "url": req.url,
            "title": title,
            "authors": authors,
            "publish_date": publish_date,
            "integrity_score": integrity_score,
            "bias_rating": bias_rating,
            "analysis_data": data
        }
        
        try:
            supabase.table("articles").insert(article_payload).execute()
        except Exception as e:
            print(f"Failed to persist article to Supabase: {e}")

        return AnalysisResponse(
            title=title,
            authors=authors,
            publish_date=publish_date,
            sentences=[SentenceData(**s) for s in data.get("sentences", [])],
            overall_sentiment=data.get("overall_sentiment", 0.0),
            top_entities=data.get("top_entities", {}),
            is_mock=False
        )
    except Exception as e:
        print(f"Error scraping or analyzing {req.url}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

class NeutralizeRequest(BaseModel):
    text: str

@app.post("/api/neutralize")
async def neutralize_article(req: NeutralizeRequest):
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = f"""
        Rewrite the following text in a completely neutral, facts-only tone. Strip away any emotional adjectives, partisan framing, or sensationalism.
        Original Text:
        {req.text[:8000]}
        
        Respond ONLY with a valid JSON matching this schema:
        {{
            "neutral_headline": "Objective Fact Summary",
            "neutral_text": "The objective rewrite...",
            "removed_phrases_count": integer,
            "objectivity_gain": "+XX%"
        }}
        """
        response = model.generate_content(prompt)
        res_text = response.text.strip()
        if res_text.startswith("```json"):
            res_text = res_text[7:-3].strip()
        
        return json.loads(res_text)
    except Exception as e:
        print(f"Gemini API Error: {e}")
        raise HTTPException(status_code=500, detail="Failed to neutralize text via Gemini API.")

@app.get("/api/coverage-matrix")
async def get_coverage_matrix():
    try:
        response = supabase.table("coverage_matrix").select("*").execute()
        outlets = []
        if response.data:
            for row in response.data:
                outlets.append({
                    "name": row["outlet_name"],
                    "coverage": [row["climate_change"], row["economy"], row["healthcare"], row["immigration"], row["tech_policy"]]
                })
        return {
            "entities": ["Climate Change", "Economy", "Healthcare", "Immigration", "Tech Policy"],
            "outlets": outlets
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {e}")

@app.get("/api/leaderboard")
async def get_leaderboard():
    try:
        response = supabase.table("outlets").select("*").order("integrity_score", desc=True).execute()
        outlets = response.data or []
        
        for outlet in outlets:
            articles = supabase.table("articles").select("integrity_score, bias_rating").eq("outlet_id", outlet["id"]).execute()
            if articles.data:
                total_articles = len(articles.data)
                avg_score = sum(a.get("integrity_score", 0) for a in articles.data) / total_articles
                outlet["articles_analyzed"] = total_articles
                outlet["integrity_score"] = round(avg_score, 1)
            else:
                outlet["articles_analyzed"] = 0
                
        # Sort again by dynamic score just in case
        outlets = sorted(outlets, key=lambda x: x.get("integrity_score", 0), reverse=True)
        return outlets
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {e}")

class CompareRequest(BaseModel):
    outlet_a: str
    outlet_b: str
    topic: str

@app.post("/api/compare-outlets")
async def compare_outlets(req: CompareRequest):
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = f"""
        Provide a mock but realistic-looking comparative analysis of how two media outlets might cover a specific topic.
        Outlet A: {req.outlet_a}
        Outlet B: {req.outlet_b}
        Topic: {req.topic}
        
        Respond ONLY with a valid JSON matching this schema:
        {{
            "topic": "{req.topic}",
            "outlet_a": {{
                "name": "{req.outlet_a}",
                "sentiment": float (-1.0 to 1.0),
                "coverage_count": integer,
                "top_words": ["word1", "word2", "word3"]
            }},
            "outlet_b": {{
                "name": "{req.outlet_b}",
                "sentiment": float (-1.0 to 1.0),
                "coverage_count": integer,
                "top_words": ["word1", "word2", "word3"]
            }},
            "asymmetry_gap": "string describing ratio imbalance (e.g., '3.2x coverage ratio imbalance')"
        }}
        """
        response = model.generate_content(prompt)
        res_text = response.text.strip()
        if res_text.startswith("```json"):
            res_text = res_text[7:-3].strip()
        
        return json.loads(res_text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Comparison generation failed: {e}")

@app.get("/api/trending-topics")
async def get_trending_topics():
    try:
        response = supabase.table("trending_topics").select("*").execute()
        return response.data or []
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {e}")

from pydantic import BaseModel
import uuid

class NoteRequest(BaseModel):
    article_url: str
    note_text: str

@app.get("/api/community-notes")
async def get_community_notes(url: str):
    try:
        res = supabase.table("community_notes").select("*").eq("article_url", url).order("upvotes", desc=True).execute()
        return res.data
    except Exception as e:
        print(f"Error fetching notes: {e}")
        return []

@app.post("/api/community-notes")
async def submit_community_note(req: NoteRequest):
    try:
        res = supabase.table("community_notes").insert({
            "article_url": req.article_url,
            "note_text": req.note_text
        }).execute()
        return res.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/community-notes/{note_id}/vote")
async def vote_community_note(note_id: str, action: str):
    try:
        # Fetch current note
        res = supabase.table("community_notes").select("upvotes").eq("id", note_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Note not found")
            
        current_upvotes = res.data[0]["upvotes"]
        new_upvotes = current_upvotes + 1 if action == "upvote" else current_upvotes - 1
        
        update_res = supabase.table("community_notes").update({"upvotes": new_upvotes}).eq("id", note_id).execute()
        return update_res.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class SearchRequest(BaseModel):
    query: str

@app.post("/api/search-perspectives")
async def search_perspectives(req: SearchRequest):
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = f"""
        You are a bipartisan news search engine. For the topic: "{req.query}", provide three distinct perspectives.
        1. "governing": Articles/headlines framing the topic favorably toward the ruling party or mainstream establishment.
        2. "consensus": An objective, facts-only summary of the topic (AI consensus).
        3. "opposition": Articles/headlines framing the topic favorably toward opposition parties or alternative viewpoints.
        
        Return ONLY valid JSON matching this schema:
        {{
            "governing": [
                {{ "title": "Headline 1", "source": "Outlet A", "summary": "Brief summary", "bias": "Left-Leaning" }}
            ],
            "consensus": {{
                "summary": "Objective facts about the topic.",
                "key_facts": ["Fact 1", "Fact 2"]
            }},
            "opposition": [
                {{ "title": "Headline 1", "source": "Outlet B", "summary": "Brief summary", "bias": "Right-Leaning" }}
            ]
        }}
        """
        response = model.generate_content(prompt)
        res_text = response.text.strip()
        if res_text.startswith("```json"):
            res_text = res_text[7:-3].strip()
        elif res_text.startswith("```"):
            res_text = res_text[3:-3].strip()
            
        return json.loads(res_text)
    except Exception as e:
        print(f"Error searching perspectives: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
