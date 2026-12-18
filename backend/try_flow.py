import sys

from rag.manual_agent import run_manual_rag


def main():
    if len(sys.argv) < 2:
        print('Usage: python try_flow.py "your question"')
        sys.exit(1)

    question = " ".join(sys.argv[1:]).strip()
    result = run_manual_rag(question)

    for line in result.get("trace", []):
        print(line)
    print("Answer:", result.get("answer"))
    print("Source:", result.get("sources"))


if __name__ == "__main__":
    main()
