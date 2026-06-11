import faiss
import numpy as np
import pickle
import os

INDEX_PATH = "faiss.index"
CHUNKS_PATH = "chunks.pkl"

index = faiss.IndexFlatIP(384)
chunk_store = [ ]


def load_index():
    global index, chunk_store
    if os.path.exists(INDEX_PATH):

        index = faiss.read_index(INDEX_PATH)
    if os.path.exists(CHUNKS_PATH):
        with open(CHUNKS_PATH, "rb") as f:
            chunk_store = pickle.load(f)



def save_index():
    faiss.write_index(index, INDEX_PATH)
    with open(CHUNKS_PATH, "wb") as f:
        pickle.dump(chunk_store, f)



def add_chunks(chunks: list[str], embeddings):
    global index, chunk_store
    vectors = np.array(embeddings).astype('float32')
    index.add(vectors)
    chunk_store.extend(chunks)

def search(query_embedding, top_k:int = 3)-> list[str]:
    vector = np.array([query_embedding]).astype("float32")
    _, indices = index.search(vector, top_k)
    return [chunk_store[i] for i in indices[0] if 0 <= i < len(chunk_store)]


           
