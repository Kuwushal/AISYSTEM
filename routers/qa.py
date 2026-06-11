from fastapi import APIRouter
from models.schemas import AskRequest, AskResponse
from services.embedder import get_embeddings
from services.vector_store import search
import ollama

router= APIRouter()

@router.post("/ask", response_model=AskResponse)
def ask(request: AskRequest):
    query_embedding = get_embeddings([request.question])[0]
    relevant_chunks = search(query_embedding)
    context = "\n\n". join(relevant_chunks)
    prompt = f"""You are a document assistant. Answer ONLY using the context below. If the answer is not found in the context, say exactly: "I don't have information about that in the uploaded documents."

Context:
{context}

Question: {request.question}"""
    
    response = ollama.chat(
    model = "llama3",
    messages = [{"role": "user", "content": prompt}]
    )

    return AskResponse(
        answer=response.message.content, 
        relevant_chunks=relevant_chunks
    )