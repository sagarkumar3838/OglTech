import os
import json
import logging
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from dotenv import load_dotenv

# Import specific LLM SDKs
import groq
import google.generativeai as genai

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

# Initialize App
app = FastAPI(title="SkillEval AI Microservice", version="1.0.0")

# Enable CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------------
# Models
# -------------------------------------------------------------
class ChatMessage(BaseModel):
    role: str # "user" or "assistant" or "system"
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    problem_context: Optional[str] = None
    user_code: Optional[str] = None

class CodeEvaluationRequest(BaseModel):
    language: str
    code: str
    problem_statement: str
    time_spent_seconds: int

class RecommendationRequest(BaseModel):
    skill_level: str
    weak_areas: List[str]

class GenerateQuestionRequest(BaseModel):
    skill: str
    level: str
    count: int = 5

# -------------------------------------------------------------
# Core AI Dispatcher (Fallback Logic)
# -------------------------------------------------------------
async def dispatch_to_llm(system_prompt: str, user_prompt: str, json_mode: bool = False) -> Dict[str, Any]:
    """
    Attempts to hit Groq first. Falls back to Gemini.
    Returns a dict with {"content": str, "usage": dict, "provider": str}
    """
    
    # 1. Try Groq
    if GROQ_API_KEY:
        try:
            logger.info("Attempting inference via Groq...")
            client = groq.AsyncGroq(api_key=GROQ_API_KEY)
            
            completion = await client.chat.completions.create(
                model="llama3-70b-8192",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.2 if json_mode else 0.7,
                response_format={"type": "json_object"} if json_mode else {"type": "text"}
            )
            
            return {
                "content": completion.choices[0].message.content,
                "provider": "groq",
                "usage": {
                    "prompt_tokens": completion.usage.prompt_tokens,
                    "completion_tokens": completion.usage.completion_tokens,
                    "total_tokens": completion.usage.total_tokens
                }
            }
        except Exception as e:
            logger.warning(f"Groq inference failed: {e}. Falling back to Gemini.")
            
    # 2. Fallback to Gemini
    if GEMINI_API_KEY:
        try:
            logger.info("Attempting inference via Google Gemini...")
            genai.configure(api_key=GEMINI_API_KEY)
            
            model = genai.GenerativeModel(
                model_name="gemini-1.5-flash",
                system_instruction=system_prompt
            )
            
            response = await model.generate_content_async(user_prompt)
            
            # Gemini usage metadata
            usage = {
                "prompt_tokens": response.usage_metadata.prompt_token_count,
                "completion_tokens": response.usage_metadata.candidates_token_count,
                "total_tokens": response.usage_metadata.total_token_count
            }
            
            return {
                "content": response.text,
                "provider": "gemini",
                "usage": usage
            }
        except Exception as e:
            logger.error(f"Gemini inference failed: {e}")
            raise HTTPException(status_code=503, detail="All AI providers failed.")
            
    raise HTTPException(status_code=500, detail="No AI API Keys configured.")

# -------------------------------------------------------------
# Endpoints
# -------------------------------------------------------------

@app.get("/api/ai/health")
async def health_check():
    return {
        "status": "online",
        "providers": {
            "groq": bool(GROQ_API_KEY),
            "gemini": bool(GEMINI_API_KEY)
        }
    }

@app.post("/api/ai/chat")
async def ai_chat(req: ChatRequest):
    system_prompt = "You are an expert programming tutor for a platform like LeetCode. Provide hints, not direct answers."
    if req.problem_context:
        system_prompt += f"\n\nContext Problem:\n{req.problem_context}"
    if req.user_code:
        system_prompt += f"\n\nUser's Current Code:\n{req.user_code}"
        
    # Rebuild user prompt from history
    user_prompt = "\n".join([f"{m.role.capitalize()}: {m.content}" for m in req.messages[-3:]])
    
    response_text = await dispatch_to_llm(system_prompt, user_prompt)
    return {"reply": response_text}

@app.post("/api/ai/evaluate-code")
async def evaluate_code(req: CodeEvaluationRequest):
    system_prompt = """
    You are an expert Staff Software Engineer reviewing code. You must respond in STRICT JSON matching this format:
    {
       "score": 85,
       "time_complexity": "O(N)",
       "space_complexity": "O(1)",
       "feedback": "Your code is clean.",
       "suggestions": ["Suggestion 1"]
    }
    """
    
    user_prompt = f"Problem: {req.problem_statement}\nCode: {req.code}"
    
    result = await dispatch_to_llm(system_prompt, user_prompt, json_mode=True)
    content = result["content"]
    
    if content.startswith("```json"):
        content = content.replace("```json", "").replace("```", "").strip()
        
    try:
        parsed = json.loads(content)
        return {
            "evaluation": parsed,
            "usage": result["usage"],
            "provider": result["provider"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail="Invalid JSON from LLM")

@app.post("/api/ai/recommendations")
async def get_recommendations(req: RecommendationRequest):
    system_prompt = """
    You are an AI learning path generator. Return 3 structured learning recommendations based on the user's weaknesses.
    Must return STRICT JSON matching this format:
    {
       "recommendations": [
          {
             "topic": "Hash Maps",
             "reason": "You struggled with O(1) lookups in Two Sum.",
             "practice_suggestion": "Solve 3 easy hash map problems."
          }
       ]
    }
    """
    
    user_prompt = f"Skill Level: {req.skill_level}\nWeak Areas: {', '.join(req.weak_areas)}"
    
    result = await dispatch_to_llm(system_prompt, user_prompt, json_mode=True)
    content = result["content"]
    
    if content.startswith("```json"):
        content = content.replace("```json", "").replace("```", "").strip()
        
    try:
        return json.loads(content)
    except Exception:
        raise HTTPException(status_code=500, detail="LLM returned invalid JSON.")

@app.post("/api/ai/generate-questions")
async def generate_questions(req: GenerateQuestionRequest):
    system_prompt = f"""
    You are an AI assessment generator. Generate {req.count} multiple-choice questions for {req.skill} at {req.level} level.
    You MUST respond in STRICT JSON matching this format:
    {{
       "questions": [
          {{
             "question_text": "What is...?",
             "option_a": "Choice 1",
             "option_b": "Choice 2",
             "option_c": "Choice 3",
             "option_d": "Choice 4",
             "correct_answer": "A",
             "explanation": "Because...",
             "difficulty": "{req.level}",
             "category": "{req.skill}"
          }}
       ]
    }}
    """
    
    user_prompt = f"Generate {req.count} {req.level} questions for {req.skill}."
    
    result = await dispatch_to_llm(system_prompt, user_prompt, json_mode=True)
    content = result["content"]
    
    if content.startswith("```json"):
        content = content.replace("```json", "").replace("```", "").strip()
        
    try:
        return json.loads(content)
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to generate valid JSON questions.")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
