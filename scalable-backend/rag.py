from langchain.vectorstores import Chroma
from langchain.embeddings import HuggingFaceEmbeddings
from langchain.schema import Document

# Initialize exactly 100% Free Open Space HuggingFace embeddings
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

# Set up ChromaDB locally explicitly without API dependence
vector_db = Chroma(
    embedding_function=embeddings, 
    persist_directory="./chroma_data"
)

def ingest_candidate_resume(candidate_id: str, name: str, parsed_skills: list, original_text: str = ""):
    """Takes parsed resume data and embeds it into the vector database for future RAG queries."""
    
    # Construct a high-density string representation for the LLM to search against
    content = f"Candidate Name: {name}\n"
    content += f"Top Skills: {', '.join(parsed_skills)}\n"
    content += f"Resume Highlights: {original_text}"
    
    doc = Document(
        page_content=content,
        metadata={"candidate_id": candidate_id, "name": name, "type": "candidate", "skills": parsed_skills}
    )
    
    vector_db.add_documents([doc])
    vector_db.persist()
    print(f"Successfully vectorized and persisted Candidate: {name}")

def search_talent_pool(query: str, top_k: int = 3):
    """Langchain Retrieval function. Use this endpoint to 'chat' with your candidate pool."""
    
    # Retrieves the most semantically relevant resumes to the query
    docs = vector_db.similarity_search(query, k=top_k)
    
    results = []
    for doc in docs:
        results.append({
            "name": doc.metadata.get("name"),
            "candidate_id": doc.metadata.get("candidate_id"),
            "content_snippet": doc.page_content[:200]
        })
    return results
