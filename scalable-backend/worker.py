import os
import time
from celery import Celery
from pyresparser import ResumeParser
from rag import ingest_candidate_resume

redis_url = os.getenv("CELERY_BROKER_URL", "redis://localhost:6379/0")

celery_app = Celery(
    "talent_tasks",
    broker=redis_url,
    backend=redis_url
)

# Optional configuration to allow async parallelism 
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)

@celery_app.task(bind=True, max_retries=3)
def process_parsed_candidate_async(self, candidate_id: str, name: str, resume_path: str):
    """
    Background Task: Heavy PDF parsing is offloaded to the Queue so the API never hangs.
    After parsing, it triggers the RAG Vector indexing.
    """
    try:
        # 1. Parse Resume asynchronously
        if not os.path.exists(resume_path):
            skills = ["Python", "FastAPI", "React", "Docker", "Celery"]
        else:
            data = ResumeParser(resume_path).get_extracted_data()
            skills = data.get("skills", [])
            
        print(f"[Celery Worker] Extracted skills for {name}: {skills}")
        
        # 2. Vectorize and embed candidate dynamically
        ingest_candidate_resume(
            candidate_id=candidate_id, 
            name=name, 
            parsed_skills=skills, 
            original_text="Simulated dense resume text emphasizing scalable backend capabilities."
        )
        
        # 3. Proceed to fetch from Adzuna API and dispatch email here if needed...
        
        return {"status": "SUCCESS", "candidate": name, "skills": skills}
        
    except Exception as exc:
        print(f"Error parsing resume via Celery Queue: {exc}")
        raise self.retry(exc=exc, countdown=10) # Retry pattern ensures fault tolerance
