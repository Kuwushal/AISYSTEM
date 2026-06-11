from routers import documents, qa
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db
from services.vector_store import load_index


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    init_db()
    load_index()

app.include_router(documents.router)
app.include_router(qa.router)


@app.get("/health")
def health():
    return {"status" : "ok"}

