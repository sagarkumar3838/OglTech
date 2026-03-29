import os
import requests
from dotenv import load_dotenv

load_dotenv()

ADZUNA_APP_ID = os.getenv("ADZUNA_APP_ID", "")
ADZUNA_APP_KEY = os.getenv("ADZUNA_APP_KEY", "")

def search_jobs(skills: list, location: str = "us"):
    """Fetch open job listings from Adzuna that match candidate skills."""
    if not ADZUNA_APP_ID or not ADZUNA_APP_KEY:
        # Mocking empty return if API keys not set up yet
        return [
            {"title": "Senior Python Backend Engineer", "company": {"display_name": "TechCorp"}, "redirect_url": "#"},
            {"title": "Fullstack AI React Developer", "company": {"display_name": "AI Startup"}, "redirect_url": "#"}
        ]
        
    # Search for exactly the first two highly relevant skills
    query = "%20".join(skills[:2]) 
    url = f"https://api.adzuna.com/v1/api/jobs/{location}/search/1?app_id={ADZUNA_APP_ID}&app_key={ADZUNA_APP_KEY}&what={query}&results_per_page=5"
    
    try:
        response = requests.get(url)
        response.raise_for_status()
        data = response.json()
        return data.get('results', [])
    except Exception as e:
        print(f"Error fetching jobs: {e}")
        return []
