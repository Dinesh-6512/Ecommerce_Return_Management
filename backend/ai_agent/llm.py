import os
from pathlib import Path

from dotenv import load_dotenv
from langchain_groq import ChatGroq

ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)


def get_groq_llm() -> ChatGroq:
    """Create and return the ChatGroq LLM configured from backend/.env."""
    api_key = os.getenv("GROQ_API_KEY")
    model_name = os.getenv("GROQ_MODEL")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY is not set in backend/.env")
    if not model_name:
        raise RuntimeError("GROQ_MODEL is not set in backend/.env")

    return ChatGroq(api_key=api_key, model=model_name, temperature=0)
