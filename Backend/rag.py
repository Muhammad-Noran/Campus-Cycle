import os
import time
from pathlib import Path

from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_community.vectorstores import FAISS
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
INDEX = ROOT / "Backend" / "faiss_index"
load_dotenv(ROOT / ".env")


def load_chunks():
    pages = []
    for file in sorted(DOCS.iterdir()):
        if file.suffix == ".pdf":
            pages += PyPDFLoader(str(file)).load()
        else:
            pages += TextLoader(str(file), encoding="utf-8").load()
    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)
    return splitter.split_documents(pages)


def get_index():
    embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")
    if INDEX.exists():
        # safe here because we created this file ourselves
        return FAISS.load_local(str(INDEX), embeddings, allow_dangerous_deserialization=True)
    chunks = load_chunks()
    print("Total chunks:", len(chunks))
    index = FAISS.from_documents(chunks[:80], embeddings)
    for start in range(80, len(chunks), 80):
        print("Waiting 65 seconds for the free limit...")
        time.sleep(65)
        index.add_documents(chunks[start:start + 80])
    index.save_local(str(INDEX))
    return index


def ask(question):
    docs = get_index().similarity_search(question, k=4)
    context = ""
    sources = []
    for number, doc in enumerate(docs, start=1):
        name = doc.metadata["source"].replace("\\", "/").split("/")[-1]
        page = doc.metadata.get("page", 0) + 1
        context += f"[{number}] {doc.page_content}\n\n"
        sources.append({"number": number, "file": name, "page": page, "snippet": doc.page_content[:200]})

    prompt = (
        "You are a bike-sharing assistant. Answer ONLY from the passages below, in simple words. "
        "Cite passage numbers like [1]. If the passages do not contain the answer, "
        "reply exactly: NOT ENOUGH EVIDENCE\n\n"
        f"Passages:\n{context}Question: {question}"
    )
    llm = ChatGoogleGenerativeAI(model=os.getenv("GEMINI_MODEL", "gemini-3.8-flash"))
    answer = llm.invoke(prompt).text

    if "NOT ENOUGH EVIDENCE" in answer:
        return {"answer": "I don't have enough evidence in my documents to answer that.", "sources": []}
    return {"answer": answer, "sources": sources}


if __name__ == "__main__":
    for q in ["How does weather affect bike rentals?", "Who won the 2022 football World Cup?"]:
        result = ask(q)
        print("\nQ:", q)
        print(result["answer"].encode("ascii", "replace").decode())
        for s in result["sources"]:
            print("  ", s["number"], s["file"], "page", s["page"])