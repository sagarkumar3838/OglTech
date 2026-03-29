import json
from .base import AIAgentBase

class CRICalculator(AIAgentBase):
    async def get_active_config(self):
        """
        Fetches the active scoring configuration from the database.
        """
        try:
            result = self.supabase.table("ai_eval_scoring_config")\
                .select("*")\
                .eq("is_active", True)\
                .limit(1)\
                .execute()
            
            if result.data:
                return result.data[0]
            
            # Default fallback if no config is active
            return {
                "mcq_weight": 0.33,
                "coding_weight": 0.34,
                "scenario_weight": 0.33,
                "mf_factor": 1.0,
                "balance_factor": 1.0
            }
        except Exception as e:
            print(f"❌ Error fetching scoring config: {e}")
            return None

    async def calculate(self, mcq_score, coding_score, scenario_score):
        """
        Calculates the final CRI score based on the weighted formula.
        Formula: (MCQ*W1 + CODING*W2 + SCENARIO*W3) * MF * BALANCE
        """
        config = await self.get_active_config()
        if not config:
            return 0
            
        try:
            # Weighted base score
            weighted_score = (
                (mcq_score * float(config["mcq_weight"])) +
                (coding_score * float(config["coding_weight"])) +
                (scenario_score * float(config["scenario_weight"]))
            )
            
            # Application of factors
            final_cri = weighted_score * float(config["mf_factor"]) * float(config["balance_factor"])
            
            return round(final_cri, 4)
        except Exception as e:
            print(f"❌ CRI Calculation Error: {e}")
            return 0

    async def generate_feedback(self, scores: dict):
        """
        Uses AI to generate a professional feedback summary based on the scores.
        """
        prompt = f"""
        Provide a professional technical feedback summary for a candidate who just completed an AI evaluation.
        
        Scores:
        - MCQ: {scores.get('mcq', 0)}/100
        - Coding: {scores.get('coding', 0)}/100
        - Scenario: {scores.get('scenario', 0)}/100
        - Final CRI: {scores.get('cri', 0)}
        
        Requirements:
        1. Be encouraging and professional.
        2. Specifically address the strengths and weaknesses shown in each area.
        3. Provide 3 actionable technical learning steps.
        
        Return the result as a plain text block (max 300 words).
        """
        
        response = await self.generate(prompt)
        return response.content.strip()
