import json
import uuid
from .base import AIAgentBase

class MCQGenerator(AIAgentBase):
    async def generate_questions(self, career: str, skill: str, count: int = 20):
        """
        Generates N multiple choice questions for a specific career and skill.
        Includes options A, B, C, D and the correct answer.
        """
        prompt = f"""
        Generate {count} high-quality, professional technical multiple-choice questions for someone pursuing a career as a {career} with specific focus on {skill}.
        
        Requirements:
        1. Each question must have 4 options (A, B, C, D).
        2. Exactly one option must be correct.
        3. Provide a brief explanation for the correct answer.
        4. Categorize each question by difficulty (easy, medium, hard).
        5. Return the result strictly as a JSON array of objects.
        
        Example Format:
        [
            {{
                "question_text": "What is the primary purpose of a React transition?",
                "option_a": "To animate components",
                "option_b": "To handle asynchronous state updates safely",
                "option_c": "To improve SEO",
                "option_d": "To replace Redux",
                "correct_answer": "B",
                "difficulty": "medium",
                "explanation": "React transitions help prioritize state updates to keep the UI responsive during complex renders."
            }}
        ]
        
        Do not include any text before or after the JSON array.
        """
        
        response = await self.generate(prompt)
        try:
            # Handle potential markdown formatting in response
            content = response.content.strip()
            if content.startswith("```json"):
                content = content.split("```json")[1].split("```")[0].strip()
            elif content.startswith("```"):
                content = content.split("```")[1].split("```")[0].strip()
                
            questions = json.loads(content)
            
            # Enrich with IDs and category metadata
            for q in questions:
                q["category"] = skill
                q["metadata"] = {"career": career}
                
            return questions
        except Exception as e:
            print(f"❌ Failed to parse MCQ JSON: {e}")
            return []

    async def save_to_db(self, questions: list):
        """
        Inserts generated questions into the Supabase table.
        """
        if not questions:
            return []
            
        try:
            result = self.supabase.table("ai_eval_mcq_questions").insert(questions).execute()
            return result.data
        except Exception as e:
            print(f"❌ Failed to save MCQs to database: {e}")
            return []
