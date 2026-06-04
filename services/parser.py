import PyPDF2
import docx
import io

def parse_file(file_bytes: bytes, filename: str) -> str:
    if filename.endswith(".pdf"):
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        return " ".join(page.extract_text() for page in reader.pages)
    
    elif filename.endswith((".doc", ".docx")):
        doc = docx.Document(io.BytesIO(file_bytes))
        return " ".join(paragraph.text for paragraph in doc.paragraphs)
    
    elif filename.endswith(".txt"):
        return file_bytes.decode("utf-8")
    
    else:
        raise ValueError("Unsupported file type {filename}")
    