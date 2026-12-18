from pathlib import Path
from typing import List, Optional

from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)

try:
    from langfuse import get_client, observe
    from langfuse.langchain import CallbackHandler
except Exception:  # pragma: no cover - safe fallback if langfuse is unavailable
    get_client = None
    CallbackHandler = None

    def observe(*args, **kwargs):
        def decorator(func):
            return func

        return decorator


NO_ANSWER_PHRASES = (
    "not found in the manuals",
    "sorry, i can only",
    "i'm not sure what you mean",
    "could you please clarify",
    "no products are currently",
    "you have not placed any orders",
    "could not find that product",
    "temporarily unavailable",
    "i cannot approve or reject",
    "to place an order, please",
    "please include the exact order number",
)


def check_langfuse_connection() -> None:
    """Verify Langfuse credentials at startup without printing any keys."""
    if get_client is None:
        print("Langfuse connected: no - check the keys and LANGFUSE_HOST")
        return
    try:
        ok = get_client().auth_check()
        if ok:
            print("Langfuse connected: yes")
        else:
            print("Langfuse connected: no - check the keys and LANGFUSE_HOST")
    except Exception:
        print("Langfuse connected: no - check the keys and LANGFUSE_HOST")


def get_langfuse_callback_config() -> dict:
    """Return LangChain callback config for Langfuse, or empty dict on error."""
    if CallbackHandler is None:
        return {}
    try:
        handler = CallbackHandler()
        return {"callbacks": [handler]}
    except Exception:
        return {}


def update_current_trace_info(
    user_id: int, is_admin: bool, tags: Optional[List[str]] = None
) -> None:
    """Attach user id, role, and optional tags to the active Langfuse trace."""
    if get_client is None:
        return
    try:
        kwargs = {
            "user_id": str(user_id),
            "metadata": {"user_id": user_id, "role": "admin" if is_admin else "user"},
        }
        if tags:
            kwargs["tags"] = tags
        get_client().update_current_trace(**kwargs)
    except Exception:
        pass


def score_answer_found(answer: str, route: str) -> None:
    """Score the active trace with answer_found = 1 or 0."""
    if get_client is None:
        return
    try:
        lower = (answer or "").lower()
        is_missing = route in {"unclear", "unrelated"} or any(
            phrase in lower for phrase in NO_ANSWER_PHRASES
        )
        value = 0 if is_missing else 1
        get_client().score_current_trace(name="answer_found", value=value)
    except Exception:
        pass


def flush_langfuse() -> None:
    """Flush pending Langfuse events safely."""
    if get_client is None:
        return
    try:
        get_client().flush()
    except Exception:
        pass
