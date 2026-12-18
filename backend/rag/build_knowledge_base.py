from pathlib import Path
import re
from typing import Dict, List

import chromadb
from pypdf import PdfReader

MANUALS_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "public" / "manuals"
CHROMA_DIR = Path(__file__).resolve().parent / "chroma_db"
COLLECTION_NAME = "product_manuals"
CHUNK_SIZE = 500
CHUNK_OVERLAP = 50
HEADINGS = {"How to Use", "Troubleshooting", "Warranty", "Returns"}


# Read every PDF manual from the manuals folder.
def load_manuals() -> List[Dict[str, str]]:
    if not MANUALS_DIR.exists():
        raise FileNotFoundError(f"Manuals folder not found: {MANUALS_DIR}")

    manuals = []
    for pdf_path in sorted(MANUALS_DIR.glob("*.pdf")):
        reader = PdfReader(str(pdf_path))
        raw_text = "\n".join(page.extract_text() or "" for page in reader.pages)
        product_name = pdf_path.stem.replace("-", " ").title()
        manuals.append(
            {
                "file_name": pdf_path.name,
                "product": product_name,
                "raw_text": raw_text,
            }
        )
    return manuals


# Remove extra whitespace and noisy header lines from extracted PDF text.
def clean_text(raw_text: str) -> str:
    cleaned_lines = []
    for line in raw_text.splitlines():
        line = re.sub(r"\s+", " ", line).strip()
        if not line or line == "Synthetic manual for learning":
            continue
        cleaned_lines.append(line)
    return "\n".join(cleaned_lines)


# Split manual text into chunks by exact section headings, applying overlap only if over chunk_size.
def split_into_chunks(product: str, file_name: str, cleaned_text: str) -> List[Dict[str, str]]:
    lines = cleaned_text.splitlines()
    sections: List[Dict[str, str]] = []
    current_section = None
    buffer: List[str] = []

    for line in lines:
        if line in HEADINGS:
            if current_section and buffer:
                sections.append({"section": current_section, "body": " ".join(buffer).strip()})
            current_section = line
            buffer = []
        elif current_section:
            buffer.append(line)

    if current_section and buffer:
        sections.append({"section": current_section, "body": " ".join(buffer).strip()})

    chunks = []
    for sec in sections:
        body = sec["body"]
        if len(body) <= CHUNK_SIZE:
            pieces = [body]
        else:
            pieces = []
            start = 0
            while start < len(body):
                pieces.append(body[start : start + CHUNK_SIZE])
                if start + CHUNK_SIZE >= len(body):
                    break
                start += CHUNK_SIZE - CHUNK_OVERLAP

        for piece in pieces:
            chunks.append(
                {
                    "file_name": file_name,
                    "product": product,
                    "section": sec["section"],
                    "text": f"Product: {product} | Section: {sec['section']}\n{piece}",
                }
            )
    return chunks


# Build metadata and unique stable IDs (<file name>-<section>-<number>) across the whole file.
def build_metadata(chunks: List[Dict[str, str]]) -> List[Dict[str, object]]:
    file_counters: Dict[str, int] = {}
    records = []
    for chunk in chunks:
        file_name = str(chunk["file_name"])
        file_counters[file_name] = file_counters.get(file_name, 0) + 1
        number = file_counters[file_name]
        chunk_id = f"{file_name}-{chunk['section']}-{number}"
        records.append(
            {
                "id": chunk_id,
                "document": chunk["text"],
                "metadata": {
                    "product": chunk["product"],
                    "section": chunk["section"],
                    "file_name": file_name,
                },
            }
        )
    return records


# Store chunks and metadata in the persistent Chroma DB collection.
def store_in_chroma(records: List[Dict[str, object]]) -> int:
    CHROMA_DIR.mkdir(parents=True, exist_ok=True)
    client = chromadb.PersistentClient(path=str(CHROMA_DIR))
    collection = client.get_or_create_collection(name=COLLECTION_NAME)

    collection.upsert(
        ids=[r["id"] for r in records],
        documents=[r["document"] for r in records],
        metadatas=[r["metadata"] for r in records],
    )
    return len(records)


# Search one sample question in Chroma DB and print the best result.
def run_sample_search() -> None:
    client = chromadb.PersistentClient(path=str(CHROMA_DIR))
    collection = client.get_or_create_collection(name=COLLECTION_NAME)
    results = collection.query(query_texts=["How do I pair the Wireless Headphones?"], n_results=1)
    if results["documents"] and results["documents"][0]:
        print("Sample search best match:")
        print(results["documents"][0][0])
        print("Metadata:", results["metadatas"][0][0])
    else:
        print("No results found in Chroma DB.")


# Verify ID uniqueness, build and store all manual chunks, and run a sample search.
def main() -> None:
    manuals = load_manuals()
    all_chunks: List[Dict[str, str]] = []
    for manual in manuals:
        cleaned = clean_text(manual["raw_text"])
        all_chunks.extend(split_into_chunks(manual["product"], manual["file_name"], cleaned))

    records = build_metadata(all_chunks)
    ids = [r["id"] for r in records]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate chunk IDs detected. Stopping.")

    stored_count = store_in_chroma(records)
    print(f"Stored {stored_count} chunks in collection '{COLLECTION_NAME}'.")
    run_sample_search()


if __name__ == "__main__":
    main()
