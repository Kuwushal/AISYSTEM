from pydantic import BaseModel

class AskRequest(BaseModel):
    question: str
    

class AskResponse(BaseModel):
    answer: str
    relevant_chunks: list[str]

    
