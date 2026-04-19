import json
import re
from groq import Groq
from django.conf import settings


_client = None
MODEL = 'llama-3.1-8b-instant'


def _get_client():
    global _client
    if _client is None:
        api_key = settings.GROQ_API_KEY
        if not api_key:
            raise ValueError("GROQ_API_KEY is not set in your .env file.")
        _client = Groq(api_key=api_key)
    return _client


def _chat(system: str, user: str, max_tokens: int = 4096) -> str:
    """Send a chat completion request to Groq and return text."""
    response = _get_client().chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        max_tokens=max_tokens,
        temperature=0.7,
    )
    return response.choices[0].message.content.strip()


def _extract_json(text: str):
    """Extract JSON from model output that may include markdown fences."""
    # Try raw parse first
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    # Strip markdown fences
    match = re.search(r'```(?:json)?\s*([\s\S]*?)```', text)
    if match:
        try:
            return json.loads(match.group(1).strip())
        except json.JSONDecodeError:
            pass
    # Last resort: find first [ or { to end
    for start_char, end_char in [('[', ']'), ('{', '}')]:
        start = text.find(start_char)
        end = text.rfind(end_char)
        if start != -1 and end != -1:
            try:
                return json.loads(text[start:end + 1])
            except json.JSONDecodeError:
                continue
    raise ValueError(f"Could not extract JSON from model output: {text[:200]}")


# ─── Topic Content ────────────────────────────────────────────────────────────

def generate_topic_content(title: str) -> str:
    system = (
        "You are Lumina, an expert AI tutor. Generate comprehensive, well-structured "
        "educational content on the given topic. Use clear headings, bullet points, "
        "and examples. Make it engaging and suitable for learners at all levels."
    )
    user = f"Generate detailed educational content about: {title}"
    return _chat(system, user, max_tokens=2048)


# ─── Summary ─────────────────────────────────────────────────────────────────

def generate_summary(text: str) -> str:
    system = (
        "You are Lumina, an AI tutor. Summarise the given content into clear, "
        "concise bullet points. Focus on key concepts, important facts, and "
        "actionable insights. Use • for bullets."
    )
    user = f"Summarise this content:\n\n{text[:8000]}"
    return _chat(system, user, max_tokens=1024)


# ─── Flashcards ───────────────────────────────────────────────────────────────

def generate_flashcards(text: str) -> list:
    system = (
        "You are Lumina, an AI tutor. Generate 10 educational flashcards from the content. "
        "Return ONLY a valid JSON array with no extra text:\n"
        '[{"question": "...", "answer": "..."}]'
    )
    user = f"Generate flashcards from:\n\n{text[:6000]}"
    raw = _chat(system, user, max_tokens=2048)
    return _extract_json(raw)


# ─── Quiz ────────────────────────────────────────────────────────────────────

def generate_quiz(text: str) -> dict:
    system = (
        "You are Lumina, an AI tutor. Create a 10-question multiple-choice quiz. "
        "Return ONLY valid JSON with no extra text:\n"
        '{"questions": [{"question": "...", "options": ["A", "B", "C", "D"], '
        '"correct_answer": "A", "explanation": "..."}]}'
    )
    user = f"Create a quiz from:\n\n{text[:6000]}"
    raw = _chat(system, user, max_tokens=3000)
    return _extract_json(raw)


# ─── Flowchart ───────────────────────────────────────────────────────────────

def generate_flowchart(text: str) -> list:
    system = (
        "You are Lumina, an AI tutor. Create a step-by-step flowchart of key concepts. "
        "Return ONLY valid JSON array with no extra text:\n"
        '[{"step": "Step Title", "description": "What happens in this step"}]'
    )
    user = f"Create a flowchart from:\n\n{text[:6000]}"
    raw = _chat(system, user, max_tokens=2048)
    return _extract_json(raw)


# ─── Roadmap ─────────────────────────────────────────────────────────────────

def generate_roadmap(text: str) -> list:
    system = (
        "You are Lumina, an AI tutor. Create a learning roadmap with milestones. "
        "Return ONLY valid JSON array with no extra text:\n"
        '[{"title": "Milestone", "description": "What to learn", '
        '"difficulty": "Beginner|Intermediate|Advanced", "time": "2 weeks"}]'
    )
    user = f"Create a learning roadmap from:\n\n{text[:6000]}"
    raw = _chat(system, user, max_tokens=2048)
    return _extract_json(raw)
