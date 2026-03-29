import os
import json
import csv
import time
import urllib.request
import urllib.error
from typing import Dict

# The 34 standard skills
SKILLS = [
    "react", "python", "java", "javascript", "html", "css", "nodejs", 
    "sql", "oracle", "postgresql", "mongodb", "docker", "kubernetes", 
    "aws", "azure", "gcp", "linux", "typescript", "csharp", "dotnet", 
    "go", "rust", "ruby", "php", "swift", "kotlin", "dart", "flutter", 
    "unity", "unreal", "jenkins", "git", "cybersecurity", "system-design"
]

DIFFICULTIES = ["beginner", "intermediate", "advanced"]

# Use Gemini API to bypass Cloudflare 1010 issues entirely
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "AIzaSyDtNNzgrid3iQ1ji98IsIJKPTdaA0Xv6GQ")

def generate_scenario(skill: str, difficulty: str) -> Dict:
    prompt = f"""
    You are an expert technical interviewer. Generate EXACTLY ONE scenario-based question for {skill} at a {difficulty} level.
    The response MUST be valid JSON matching this exact structure, with NO markdown formatting, NO backticks, just raw JSON:
    {{
        "title": "A short 4-5 word title",
        "scenario_text": "A practical, 3-4 sentence real-world engineering problem or incident that requires problem-solving.",
        "difficulty": "{difficulty}",
        "skill_name": "{skill}",
        "ai_grading_rubric": {{
            "requires_mentioning": ["concept 1", "concept 2", "concept 3"],
            "bonus_points": "concept for bonus",
            "deduct_points_if": ["bad practice 1", "bad practice 2"]
        }}
    }}
    Make the scenario highly authentic to what an engineer would face. Do not include markdown like ```json.
    """
    
    headers = {
        "Content-Type": "application/json"
    }
    
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.7}
    }
    
    req_data = json.dumps(payload).encode('utf-8')
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"
    req = urllib.request.Request(url, data=req_data, headers=headers, method='POST')
    
    try:
        with urllib.request.urlopen(req) as response:
            result_body = response.read().decode('utf-8')
    except urllib.error.URLError as e:
        error_msg = e.read().decode('utf-8') if hasattr(e, 'read') else str(e)
        raise Exception(f"API Error: {error_msg}")
        
    result_json = json.loads(result_body)    
    try:
        content = result_json["candidates"][0]["content"]["parts"][0]["text"].strip()
    except (KeyError, IndexError):
        raise Exception("Unexpected response format from Gemini API")
    
    # Gracefully remove markdown backticks if the LLM adds them by mistake
    if content.startswith("```json"):
        content = content[7:]
    elif content.startswith("```"):
        content = content[3:]
    if content.endswith("```"):
        content = content[:-3]
        
    return json.loads(content.strip())

def main():
    if GEMINI_API_KEY == "YOUR_GEMINI_API_KEY_HERE" or not GEMINI_API_KEY:
        print("❌ Error: GEMINI_API_KEY is not set.")
        print("Please edit line 20 of this script and paste your Gemini API key.")
        return
        
    os.makedirs("scenario-questions", exist_ok=True)
    
    print(f"🚀 Starting Scenario Generator for {len(SKILLS)} skills. (Total 102 files)...")
    
    for skill in SKILLS:
        for diff in DIFFICULTIES:
            filename = f"scenario-questions/{skill}-{diff}-scenario.csv"
            
            if os.path.exists(filename):
                print(f"⏭️ Skipping {filename} (Already exists)")
                continue
                
            print(f"Generating {skill} [{diff}]...")
            while True:
                try:
                    # Sleep 5 seconds explicitly to strictly respect Gemini's 15 Requests Per Minute limit
                    time.sleep(5) 
                    
                    data = generate_scenario(skill, diff)
                    
                    with open(filename, 'w', newline='', encoding='utf-8') as f:
                        writer = csv.writer(f)
                        writer.writerow(['title', 'scenario_text', 'difficulty', 'skill_name', 'ai_grading_rubric'])
                        
                        rubric_str = json.dumps(data.get("ai_grading_rubric", {}))
                        
                        writer.writerow([
                            data['title'],
                            data['scenario_text'],
                            data['difficulty'],
                            data['skill_name'],
                            rubric_str
                        ])
                    print(f"✅ Saved {filename}")
                    break # Break out of the retry loop upon success
                    
                except Exception as e:
                    error_str = str(e)
                    print(f"❌ Failed to generate {skill} {diff}: {error_str}")
                    
                    # If we hit a hard API quota limit (429), sleep for 60 seconds and try again automatically
                    if "429" in error_str or "quota" in error_str.lower() or "exhausted" in error_str.lower():
                        print("⏳ Gemini API Rate Limit hit. Pausing for 60 seconds to cool down...")
                        time.sleep(60)
                    else:
                        # For random network hiccups, wait 10 seconds and retry
                        time.sleep(10)

if __name__ == "__main__":
    main()
