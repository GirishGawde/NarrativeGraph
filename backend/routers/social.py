import os
import json
import io
from fastapi import APIRouter, HTTPException, File, UploadFile, Form
from typing import Optional
import google.generativeai as genai
from supabase import create_client, Client
from PIL import Image

router = APIRouter()

# Initialize local clients to avoid circular imports
supabase_url = os.environ.get("SUPABASE_URL")
supabase_key = os.environ.get("SUPABASE_KEY")
supabase = create_client(supabase_url, supabase_key)

gemini_api_key = os.environ.get("GEMINI_API_KEY")
genai.configure(api_key=gemini_api_key)

@router.post("/api/analyze-social")
async def analyze_social(
    file: Optional[UploadFile] = File(None), 
    url: Optional[str] = Form(None), 
    claim_text: Optional[str] = Form(None)
):
    try:
        # Changed to updated free Gemini model
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = """
        You are an elite fact-checking AI designed to verify viral social media posts.
        Analyze this provided post (from an uploaded image screenshot, a URL, or raw text).
        
        1. Extract the core factual or political claim being made. Use OCR if it is an image. If the text is not in English, translate the extracted claim into English.
        2. Provide a brief description/summary of the news in English.
        3. Perform a fact-check on this claim using your knowledge base.
        4. Determine a "truth probability" (0 to 100) indicating how much of it is true vs fake news.
        5. Determine a media integrity score (0 to 100) and political bias rating.
        6. Identify manipulation tactics used (e.g., Clickbait, Out-of-Context Quote, Sensationalism).
        
        Respond ONLY with a valid JSON matching this schema:
        {
            "extracted_claim_english": "The exact statement parsed from the post, translated to English if necessary.",
            "news_description_english": "A brief description/context of the news in English.",
            "verdict": "TRUE", "FALSE", "MISLEADING", or "UNVERIFIED",
            "truth_probability": integer (0 to 100),
            "reasoning": "A concise explanation of why the claim is true, false, or misleading.",
            "integrity_score": integer (0 to 100),
            "bias_rating": "Neutral", "Left-Leaning", "Right-Leaning", or "Extreme",
            "manipulation_signals": ["Clickbait", "Fabricated Statistics", "Emotional Framing"],
            "velocity_metrics": {
                "amplification_factor": "String (e.g. '4.8x faster than neutral news')",
                "peak_virality_time": "String (e.g. '3.5 hours post-release')",
                "estimated_reach": "String (e.g. '240,000 impressions')",
                "propagation_timeline": [
                    {"hour": "0h", "framed_spread": 100, "neutral_spread": 20},
                    {"hour": "24h", "framed_spread": 240000, "neutral_spread": 8500}
                ],
                "platform_cascade_order": [
                    {"platform": "X (Twitter)", "stage": "Origin (0h)", "status": "Source"},
                    {"platform": "WhatsApp Groups", "stage": "+1.2h", "status": "Viral Spurt"}
                ]
            }
        }
        """
        
        contents = [prompt]
        
        if file:
            contents_bytes = await file.read()
            image = Image.open(io.BytesIO(contents_bytes))
            contents.append(image)
        elif claim_text:
            contents.append(f"Post text: {claim_text}")
        elif url:
            contents.append(f"Post URL: {url}")
        else:
            raise HTTPException(status_code=400, detail="Must provide an image file, a URL, or text.")
            
        response = model.generate_content(contents)
        
        res_text = response.text.strip()
        if res_text.startswith("```json"):
            res_text = res_text[7:-3].strip()
        elif res_text.startswith("```"):
            res_text = res_text[3:-3].strip()
            
        data = json.loads(res_text)
        
        # Save to Supabase
        outlet_res = supabase.table("outlets").select("id").eq("name", "Social Media (Viral)").execute()
        if outlet_res.data:
            outlet_id = outlet_res.data[0]["id"]
        else:
            new_outlet = supabase.table("outlets").insert({
                "name": "Social Media (Viral)", 
                "domain": "social.viral",
                "integrity_score": 0.0,
                "bias_rating": "Neutral"
            }).execute()
            outlet_id = new_outlet.data[0]["id"]
            
        article_payload = {
            "outlet_id": outlet_id,
            "url": url if url else (f"screenshot_{file.filename}" if file else f"text_{claim_text[:15]}"),
            "title": data.get("extracted_claim_english", "Unknown Social Claim")[:255],
            "integrity_score": data.get("integrity_score", 50),
            "bias_rating": data.get("bias_rating", "Neutral"),
            "analysis_data": data
        }
        
        try:
            supabase.table("articles").insert(article_payload).execute()
        except Exception as e:
            print(f"Failed to persist social audit: {e}")
            
        return data

    except Exception as e:
        print(f"Social Analysis Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
