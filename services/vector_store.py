import faiss
import numpy as np

index = faiss.IndexFlatIP(384)
chunk_store = [ ]


def add_chunks(chunks: list[str], embeddings):
    global index, chunk_store
    vectors = np.array(embeddings).astype('float32')
    index.add(vectors)
    chunk_store.extend(chunks)

def search(query_embedding, top_k:int = 3)-> list[str]:
    vector = np.array([query_embedding]).astype("float32")
    _, indices = index.search(vector, top_k)
    return [chunk_store[i] for i in indices[0]]


           
