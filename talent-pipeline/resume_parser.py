from pyresparser import ResumeParser
import os
import warnings
warnings.filterwarnings("ignore")

def extract_skills_from_resume(file_path: str):
    """Integrates pyresparser to automatically extract the candidate's skills and info."""
    if not os.path.exists(file_path):
        # MOCK FOR LOCAL DEV IF PDF ISNT PRESENT
        return ["Python", "React", "Machine Learning"]
        
    try:
        data = ResumeParser(file_path).get_extracted_data()
        return data.get("skills", [])
    except Exception as e:
        print(f"Error parsing resume {file_path}: {e}")
        return ["Python", "JavaScript"] # Fallback mock
