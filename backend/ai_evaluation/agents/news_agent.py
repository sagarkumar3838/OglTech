import json
import hashlib
from .base import AIAgentBase

class NewsAgent(AIAgentBase):
    async def fetch_and_parse_news(self, career: str, role_type: str = "job"):
        """
        Simulates fetching and parsing technical news/jobs for a career path.
        In production, this would use a SerpApi or RSS tool.
        """
        prompt = f"""
        Extract 5 recent high-quality technical {role_type} postings or news items relevant to a {career} career path.
        
        Requirements:
        1. All fields must be extracted: company, role_type, title, description, source_url, tags.
        2. Ensure description is a professional summary (min 100 chars).
        3. Tags should be a JSON array of technical keywords.
        
        Return the result strictly as a JSON array of 5 objects.
        
        Format:
        [
            {{
                "company": "Google",
                "role_type": "full-time",
                "title": "Senior Frontend Engineer - Next.js",
                "description": "Google is looking for an expert in Next.js and React to lead our modern UI initiative...",
                "source_url": "https://google.com/careers/123",
                "tags": ["React", "Next.js", "TypeScript"]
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
                
            news_items = json.loads(content)
            return news_items
        except Exception as e:
            print(f"❌ Failed to parse News JSON: {e}")
            return []

    async def save_to_db(self, news_items: list):
        """
        Inserts news items into the ai_eval_news table with deduplication.
        """
        if not news_items:
            return []
            
        try:
            # Table has a UNIQUE constraint on source_url for deduplication
            result = self.supabase.table("ai_eval_news").upsert(news_items, on_conflict="source_url").execute()
            return result.data
        except Exception as e:
            print(f"❌ Failed to save News to database: {e}")
            return []
