from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from services.parser import parse_file
from utils.chunker import chunk_text
from services.embedder import get_embeddings
from services.vector_store import add_chunks, save_index, load_index
from database import  Document, get_db
from sqlalchemy.orm import Session

router = APIRouter()
documents = {}

@router.post("/documents")
async def create_document(file: UploadFile = File(...), db: Session = Depends(get_db)):
    content = await file.read()
    text = parse_file(content, file.filename)
    chunks = chunk_text(text)
    embeddings = get_embeddings(chunks)
    doc = Document(filename=file.filename)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    add_chunks(chunks, embeddings)
    save_index()
    return {"id": doc.id, "filename": file.filename}

@router.get("/documents")
def list_documents(db: Session = Depends(get_db)):
    docs = db.query(Document).all()
    return {str(doc.id): doc.filename for doc in docs}

@router.delete("/documents/{id}")
def delete_document(id: int, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(doc)
    db.commit()
    return {"message": "Document deleted"}
