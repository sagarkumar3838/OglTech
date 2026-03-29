import json
from .base import AIAgentBase

class EvaluationOrchestrator(AIAgentBase):
    async def score_mcqs(self, responses: list):
        """
        Scores MCQ responses by comparing them to the correct answers in the database.
        """
        if not responses:
            return 0
            
        correct_count = sum(1 for r in responses if r.get("is_correct"))
        total_questions = len(responses)
        
        return round((correct_count / total_questions) * 100, 2)

    async def score_code(self, submissions: list):
        """
        Calculates the average score across coding submissions.
        In production, this would integrate with Judge0 results.
        """
        if not submissions:
            return 0
            
        total_score = sum(float(s.get("score", 0)) for s in submissions)
        return round(total_score / len(submissions), 2)

    async def score_scenario_ai(self, scenario_text: str, response_text: str, criteria: dict):
        """
        Uses AI to score a tactical scenario response based on provided criteria.
        """
        prompt = f"""
        Evaluate the following tactical scenario response.
        
        Scenario:
        {scenario_text}
        
        User Response:
        {response_text}
        
        Evaluation Criteria:
        {json.dumps(criteria)}
        
        Requirements:
        1. Rate each criterion from 0.0 to 1.0.
        2. Provide a single final aggregate score (0-100).
        3. Provide concise qualitative feedback for each criterion.
        
        Return the result strictly as a JSON object.
        
        Format:
        {{
            "ratings": {{"clarity": 0.8, "technical": 0.7}},
            "final_score": 75,
            "feedback": {{"clarity": "Very clear and concise.", "technical": "Solid logic."}}
        }}
        
        Do not include any text before or after the JSON object.
        """
        
        response = await self.generate(prompt)
        try:
            content = response.content.strip()
            if content.startswith("```json"):
                content = content.split("```json")[1].split("```")[0].strip()
            elif content.startswith("```"):
                content = content.split("```")[1].split("```")[0].strip()
                
            evaluation = json.loads(content)
            return evaluation
        except Exception as e:
            print(f"❌ Scenario Evaluation Error: {e}")
            return {{"final_score": 0, "feedback": "Evaluation failed."}}
