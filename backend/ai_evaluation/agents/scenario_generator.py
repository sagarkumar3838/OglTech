import json
from .base import AIAgentBase

class ScenarioGenerator(AIAgentBase):
    async def generate_scenarios(self, career: str, skill: str, count: int = 3):
        """
        Generates 3 tiered scenarios (Easy, Medium, Hard) for tactical evaluation.
        """
        prompt = f"""
        Generate {count} professional tactical scenarios for someone pursuing a career as a {career} with expertise in {skill}.
        
        Requirements:
        1. Level 1: Easy (Standard operational issue).
        2. Level 2: Medium (Complex cross-team or architectural challenge).
        3. Level 3: Hard (High-stakes executive or disaster recovery crisis).
        
        For each scenario:
        - title: Specific and realistic.
        - description: Context and role background.
        - scenario_text: The actual situation requiring a response.
        - difficulty: 'easy', 'medium', or 'hard'.
        - evaluation_criteria: JSON object with keys like "clarity", "technical_accuracy", "strategic_thinking" and weightings.
        
        Return the result strictly as a JSON array of {count} objects.
        
        Example Format:
        [
            {{
                "title": "Production Database Latency Spike",
                "description": "You are the Lead DevOps Engineer at a fintech startup...",
                "scenario_text": "At 2 PM on a Friday, the main PostgreSQL database starts throwing timeout errors...",
                "difficulty": "medium",
                "evaluation_criteria": {{"technical_depth": 0.4, "communication": 0.3, "prioritization": 0.3}}
            }}
        ]
        
        Do not include any text before or after the JSON array.
        """
        
        response = await self.generate(prompt)
        try:
            content = response.content.strip()
            if content.startswith("```json"):
                content = content.split("```json")[1].split("```")[0].strip()
            elif content.startswith("```"):
                content = content.split("```")[1].split("```")[0].strip()
                
            scenarios = json.loads(content)
            
            # Enrich with common fields
            for s in scenarios:
                s["category"] = skill
                s["metadata"] = {"career": career}
                
            return scenarios
        except Exception as e:
            print(f"❌ Failed to parse Scenario JSON: {e}")
            return []

    async def save_to_db(self, scenarios: list):
        """
        Inserts generated scenarios into the Supabase table.
        """
        if not scenarios:
            return []
            
        try:
            result = self.supabase.table("ai_eval_scenarios").insert(scenarios).execute()
            return result.data
        except Exception as e:
            print(f"❌ Failed to save Scenarios to database: {e}")
            return []
