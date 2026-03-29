import os
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_community.chat_models import ChatOllama
from supabase import create_client, Client

load_dotenv()

class AIAgentBase:
    def __init__(self, model_name=None):
        self.model_name = model_name or os.getenv("OLLAMA_MODEL", "mistral")
        self.ollama_base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
        
        # Initialize Supabase
        self.supabase_url = os.getenv("VITE_SUPABASE_URL")
        self.supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        self.supabase: Client = create_client(self.supabase_url, self.supabase_key)
        
        # Initialize LLM with fallback logic
        self.llm = self._init_llm()

    def _init_llm(self):
        """
        Initialize LLM with Ollama as primary and OpenAI/Groq as fallback.
        """
        try:
            # Primary: Ollama (Local/Free)
            return ChatOllama(
                base_url=self.ollama_base_url,
                model=self.model_name,
                temperature=0.7
            )
        except Exception as e:
            print(f"⚠️ Ollama failed to initialize: {e}. Falling back to Cloud providers...")
            
            # Fallback 1: Groq (Fast/Free tier available)
            if os.getenv("GROQ_API_KEY"):
                return ChatOpenAI(
                    api_key=os.getenv("GROQ_API_KEY"),
                    base_url="https://api.groq.com/openai/v1",
                    model="llama3-70b-8192"
                )
            
            # Fallback 2: OpenAI
            if os.getenv("OPENAI_API_KEY"):
                return ChatOpenAI(
                    api_key=os.getenv("OPENAI_API_KEY"),
                    model="gpt-3.5-turbo"
                )
            
            raise Exception("No AI providers configured or reachable.")

    async def generate(self, prompt: str):
        return await self.llm.ainvoke(prompt)
