from ai_agent.llm import get_groq_llm


def main():
    llm = get_groq_llm()
    reply = llm.invoke("Say hello in one line")
    print(reply.content)


if __name__ == "__main__":
    main()
