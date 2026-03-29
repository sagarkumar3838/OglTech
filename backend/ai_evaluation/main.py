from fastapi import FastAPI, HTTPException, Body
from pydantic import BaseModel
from typing import List, Dict, Any
import os
from dotenv import load_dotenv
from supabase import create_client, Client
from .workflow import workflow, app as langgraph_app
from .agents.mcq_generator import MCQGenerator
from .agents.coding_generator import CodingGenerator
from .agents.scenario_generator import ScenarioGenerator

load_dotenv()

app = FastAPI(title="Premium AI Evaluation API")

# Initialize Supabase
supabase_url = os.getenv("VITE_SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
supabase: Client = create_client(supabase_url, supabase_key)

class AssessmentStartRequest(BaseModel):
    user_id: str
    career: str
    skill: str

class AssessmentSubmitRequest(BaseModel):
    user_id: str
    session_id: str
    mcq_responses: List[Dict[str, Any]]
    coding_submissions: List[Dict[str, Any]]
    scenario_responses: List[Dict[str, Any]]

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "Premium AI Evaluation Backend is Online"}

@app.post("/api/v1/ai-eval/assessment/start")
async def start_assessment(request: AssessmentStartRequest):
    """
    Initializes a new assessment session and generates/returns questions.
    """
    try:
        # 1. Create session in Supabase
        session = supabase.table("ai_eval_assessment_sessions").insert({
            "user_id": request.user_id,
            "assessment_type": "mcq",
            "skill": request.skill,
            "status": "active"
        }).execute()
        
        session_id = session.data[0]["id"]
        
        # 2. Trigger AI Generation Agents (Parallel)
        mcq_gen = MCQGenerator()
        code_gen = CodingGenerator()
        scen_gen = ScenarioGenerator()
        
        # Generate and save MCQs (20)
        mcqs = await mcq_gen.generate_questions(request.career, request.skill, count=20)
        await mcq_gen.save_to_db(mcqs)
        
        # Generate and save Coding (3 levels)
        coding = await code_gen.generate_problems(request.career, request.skill)
        await code_gen.save_to_db(coding)
        
        # Generate and save Scenarios (3 levels)
        scenarios = await scen_gen.generate_scenarios(request.career, request.skill)
        await scen_gen.save_to_db(scenarios)
        
        return {
            "status": "success",
            "session_id": session_id,
            "message": f"AI Assessment for {request.skill} generated successfully.",
            "item_counts": {
                "mcq": len(mcqs),
                "coding": len(coding),
                "scenario": len(scenarios)
            }
        }
    except Exception as e:
        print(f"❌ AI Generation Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/ai-eval/assessment/submit")
async def submit_assessment(request: AssessmentSubmitRequest):
    """
    Triggers the LangGraph pipeline for final scoring and CRI calculation.
    """
    try:
        # Prepare state for LangGraph
        initial_state = {
            "user_id": request.user_id,
            "session_id": request.session_id,
            "career": "Technical role",  # Mocked
            "skill": "Software Engineering",  # Mocked
            "phase": "start",
            "mcq_results": {"responses": request.mcq_responses},
            "coding_results": {"submissions": request.coding_submissions},
            "scenario_results": {"responses": request.scenario_responses},
            "final_cri": 0,
            "feedback": ""
        }
        
        # Run LangGraph Workflow
        final_state = await langgraph_app.ainvoke(initial_state)
        
        # Store results in Supabase ai_eval_scores (real-time table)
        supabase.table("ai_eval_scores").insert({
            "session_id": request.session_id,
            "user_id": request.user_id,
            "final_cri_score": final_state["final_cri"],
            "mcq_score_details": final_state["mcq_results"],
            "coding_score_details": final_state["coding_results"],
            "scenario_score_details": final_state["scenario_results"],
            "evaluation_status": "complete",
            "feedback_summary": final_state["feedback"]
        }).execute()
        
        return {
            "status": "success",
            "score": final_state["final_cri"],
            "feedback": final_state["feedback"]
        }
    except Exception as e:
        print(f"❌ Submission Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
