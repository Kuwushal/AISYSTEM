from sentence_transformers import SentenceTransformer

model = SentenceTransformer ("all-miniLm-L6-v2")
def get_embedding(text: str):
    return model.encode(text)

