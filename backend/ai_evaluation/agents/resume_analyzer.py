import json
from .base import AIAgentBase

class ResumeAnalyzer(AIAgentBase):
    async def analyze(self, resume_text: str, career_goal: str = None):
        """
        Parses resume text to extract skills, experience, and an ATS score.
        """
        prompt = f"""
        Analyze the following resume text and provide a structured JSON output for technical candidate evaluation.
        
        Career Goal: {career_goal if career_goal else "General Technical Role"}
        
        Requirements:
        1. ATS Score (0-100): Numerical score based on relevance to the career goal.
        2. Extracted Skills: A JSON array of technical skills found.
        3. Experience Years: Estimated total number of years (integer).
        4. Summary: A 2-sentence professional overview.
        5. Strengths: Top 3 professional strengths.
        6. Improvement Areas: Top 3 areas for skill improvement.
        
        Return the result strictly as a JSON object.
        
        Resume Text:
        {resume_text}
        
        Do not include any text before or after the JSON object.
        """
        
        response = await self.generate(prompt)
        try:
            content = response.content.strip()
            if content.startswith("```json"):
                content = content.split("```json")[1].split("```")[0].strip()
            elif content.startswith("```"):
                content = content.split("```")[1].split("```")[0].strip()
                
            analysis = json.loads(content)
            return analysis
        except Exception as e:
            print(f"❌ Failed to parse Resume JSON: {e}")
            return {{
                "ats_score": 0,
                "skills_extracted": [],
                "experience_years": 0,
                "summary": "Parsing failed.",
                "strengths": [],
                "improvement_areas": []
            }}

    async def save_to_db(self, user_id: str, analysis: dict, original_text: str):
        """
        Inserts analyzed resume data into the ai_eval_resumes table.
        """
        try:
            # We assume embeddings are handled separately or via another agent
            data = {
                "user_id": user_id,
                "resume_text": original_text,
                "parsed_data": analysis,
                "skills_extracted": analysis.get("skills_extracted", []),
                "experience_years": analysis.get("experience_years", 0),
                "analysis_results": analysis
            }
            result = self.supabase.table("ai_eval_resumes").insert(data).execute()
            return result.data
        except Exception as e:
            print(f"❌ Failed to save resume analysis to database: {e}")
            return []
