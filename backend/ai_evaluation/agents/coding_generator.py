import json
from .base import AIAgentBase

class CodingGenerator(AIAgentBase):
    async def generate_problems(self, career: str, skill: str, language: str = "python"):
        """
        Generates 3 tiered coding problems (Easy, Medium, Hard).
        Includes description, starter code, and test cases.
        """
        prompt = f"""
        Generate 3 high-quality technical coding problems for someone pursuing a career as a {career} focusing on {skill}.
        Language: {language}
        
        Requirements:
        1. Level 1: Easy (Focus on basic syntax and logic).
        2. Level 2: Medium (Focus on data structures or algorithms).
        3. Level 3: Hard (Focus on optimization or complex systems).
        
        For each problem:
        - title: Short and professional.
        - description: Clear problem statement with constraints.
        - difficulty: 'easy', 'medium', or 'hard'.
        - starter_code: Functional boiler-plate code.
        - test_cases: JSON array of objects with "input" and "expected_output".
        
        Return the result strictly as a JSON array of 3 objects.
        
        Example Format:
        [
            {{
                "title": "Reverse a Linked List",
                "description": "Given the head of a singly linked list, reverse the list...",
                "difficulty": "medium",
                "starter_code": "def reverseList(head):\\n    pass",
                "test_cases": [
                    {{"input": "[1,2,3]", "expected_output": "[3,2,1]"}},
                    {{"input": "[]", "expected_output": "[]"}}
                ]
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
                
            problems = json.loads(content)
            
            # Enrich with common fields
            for p in problems:
                p["language"] = language
                p["metadata"] = {"career": career, "skill": skill}
                
            return problems
        except Exception as e:
            print(f"❌ Failed to parse Coding JSON: {e}")
            return []

    async def save_to_db(self, problems: list):
        """
        Inserts generated coding problems into the Supabase table.
        """
        if not problems:
            return []
            
        try:
            result = self.supabase.table("ai_eval_coding_problems").insert(problems).execute()
            return result.data
        except Exception as e:
            print(f"❌ Failed to save Coding Problems to database: {e}")
            return []
