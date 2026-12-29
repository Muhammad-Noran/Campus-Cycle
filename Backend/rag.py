from pathlib import Path

from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

DOCS = Path(__file__).resolve().parent.parent / "docs"


def load_chunks():
    pages = []
    for file in sorted(DOCS.iterdir()):
        if file.suffix == ".pdf":
            loaded = PyPDFLoader(str(file)).load()
        else:
            loaded = TextLoader(str(file), encoding="utf-8").load()
        print(file.name, "->", len(loaded), "pages,", sum(len(p.page_content) for p in loaded), "characters")
        pages += loaded
    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)
    return splitter.split_documents(pages)


if __name__ == "__main__":
    print("Total chunks:", len(load_chunks()))