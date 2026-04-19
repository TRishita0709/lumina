import json
import os
from groq import Groq

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
MODEL = "llama3-70b-8192"


def _chat(system_prompt: str, user_prompt: str) -> str:
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.7,
        max_tokens=4096,
    )
    return response.choices[0].message.content


def generate_topic_content(title: str) -> str:
    system = "You are an expert educator. Generate clear, structured educational content."
    prompt = f"""Generate comprehensive educational content about: {title}

Structure it with:
- Overview paragraph
- Key concepts (3-5 bullet points)
- Detailed explanation
- Real-world applications
- Key takeaways

Be thorough, accurate, and educational."""
    return _chat(system, prompt)


def generate_summary(text: str) -> str:
    system = "You are an expert at summarizing complex content into clear bullet points."
    prompt = f"""Summarize the following content into clear, concise bullet points.
Return ONLY a JSON array of strings, each being a bullet point. No markdown, no preamble.
Example: ["Point 1", "Point 2", "Point 3"]

Content:
{text[:6000]}"""
    raw = _chat(system, prompt)
    try:
        clean = raw.strip().strip('```json').strip('```').strip()
        return json.loads(clean)
    except Exception:
        lines = [l.strip().lstrip('•-* ') for l in raw.split('\n') if l.strip()]
        return lines[:15]


def generate_flashcards(text: str) -> list:
    system = "You are an expert at creating educational flashcards."
    prompt = f"""Create 8-10 flashcards from the following content.
Return ONLY a JSON array. No markdown, no preamble.
Format: [{{"question": "...", "answer": "..."}}]

Content:
{text[:6000]}"""
    raw = _chat(system, prompt)
    try:
        clean = raw.strip().strip('```json').strip('```').strip()
        return json.loads(clean)
    except Exception:
        return [{"question": "What is the main topic?", "answer": text[:200]}]


def generate_quiz(text: str) -> list:
    system = "You are an expert at creating educational multiple-choice quizzes."
    prompt = f"""Create 5-8 multiple choice quiz questions from the following content.
Return ONLY a JSON array. No markdown, no preamble.
Format: [{{"question":"...","options":["A","B","C","D"],"correct_answer":"A","explanation":"..."}}]

Content:
{text[:6000]}"""
    raw = _chat(system, prompt)
    try:
        clean = raw.strip().strip('```json').strip('```').strip()
        return json.loads(clean)
    except Exception:
        return []


def generate_flowchart(text: str) -> list:
    system = "You are an expert at breaking down processes into clear flowchart steps."
    prompt = f"""Create a flowchart (6-10 steps) from the following content.
Return ONLY a JSON array. No markdown, no preamble.
Format: [{{"step": "Step Title", "description": "What happens in this step"}}]

Content:
{text[:6000]}"""
    raw = _chat(system, prompt)
    try:
        clean = raw.strip().strip('```json').strip('```').strip()
        return json.loads(clean)
    except Exception:
        return []


def generate_roadmap(text: str) -> list:
    system = "You are an expert learning path designer."
    prompt = f"""Create a learning roadmap (6-10 steps) from the following content.
Return ONLY a JSON array. No markdown, no preamble.
Format: [{{"title":"...","description":"...","difficulty":"Beginner|Intermediate|Advanced","time":"e.g. 1 week"}}]

Content:
{text[:6000]}"""
    raw = _chat(system, prompt)
    try:
        clean = raw.strip().strip('```json').strip('```').strip()
        return json.loads(clean)
    except Exception:
        return []
