from datetime import datetime, timedelta
from .base import AIAgentBase

class AnalyticsAgent(AIAgentBase):
    async def get_performance_stats(self, user_id: str, period: str = "month"):
        """
        Calculates performance trends for a specific user over a period.
        """
        days_offset = 30
        if period == "week":
            days_offset = 7
        elif period == "year":
            days_offset = 365
            
        start_date = (datetime.now() - timedelta(days=days_offset)).isoformat()
        
        try:
            # Fetch results from Supabase
            result = self.supabase.table("ai_eval_results")\
                .select("*")\
                .eq("user_id", user_id)\
                .gte("created_at", start_date)\
                .execute()
                
            data = result.data
            if not data:
                return {"trend": [], "average_cri": 0, "total_assessments": 0}
                
            # Aggregate scores
            avg_cri = sum(float(r["cri_score"]) for r in data if r["cri_score"]) / len(data)
            
            # Simple trend by date
            trend = [{"date": r["created_at"][:10], "score": float(r["cri_score"])} for r in data if r["cri_score"]]
            
            return {
                "trend": trend,
                "average_cri": round(avg_cri, 2),
                "total_assessments": len(data),
                "period": period
            }
        except Exception as e:
            print(f"❌ Analytics Error: {e}")
            return {"error": str(e)}

    async def get_leaderboard(self, skill: str = None, limit: int = 100):
        """
        Fetches the top performers for a specific skill or globally.
        """
        try:
            query = self.supabase.table("ai_eval_results")\
                .select("user_profiles(full_name, avatar_url), cri_score, total_score, assessment_type, created_at")\
                .order("cri_score", descending=True)\
                .limit(limit)
                
            result = query.execute()
            return result.data
        except Exception as e:
            print(f"❌ Leaderboard Error: {e}")
            return []
