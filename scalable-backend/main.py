from fastapi import FastAPI, BackgroundTasks, HTTPException
from pydantic import BaseModel
from worker import process_parsed_candidate_async
from rag import search_talent_pool

app = FastAPI(title="Scalable AI Talent Architecture Gateway")

class CandidateEvalRequest(BaseModel):
    candidate_id: str
    name: str
    resume_path: str

class RAGQueryRequest(BaseModel):
    prompt: str

@app.get("/health")
def root():
    return {"message": "✅ Scalable FastAPI Gateway is successfully online and ready to accept loads."}

@app.post("/pipeline/trigger")
def trigger_talent_pipeline(request: CandidateEvalRequest):
    """
    Instead of waiting 30 seconds for PyResParser and APIs to finish, 
    FastAPI instantly pushes the payload to Redis and returns a 202 Async Accepted.
    """
    # Push job to Celery Worker
    task = process_parsed_candidate_async.delay(
        request.candidate_id,
        request.name,
        request.resume_path
    )
    
    return {
        "message": "Candidate added to scalable pipeline queue.",
        "task_id": task.id,
        "status": "PROCESSING_ASYNC"
    }

@app.post("/ai/chat")
def interact_with_talent_pool(request: RAGQueryRequest):
    """
    Exposes a LangChain-powered RAG chat interface.
    Admins can prompt: "Find me devs who know React & Docker."
    """
    try:
        results = search_talent_pool(request.prompt, top_k=3)
        return {
            "query": request.prompt,
            "ai_response": results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
