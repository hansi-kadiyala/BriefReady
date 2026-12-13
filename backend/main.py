
import os
import json
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types

# Load API key from backend/.env
load_dotenv(
    dotenv_path=Path(__file__).with_name(".env"),
    override=True
)

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY not found in backend/.env")

client = genai.Client(api_key=api_key)

app = FastAPI(title="BriefReady API")

# Allow requests from the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "https://brief-ready-rcu7b5dtt-mohith-ac31.vercel.app",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    request: str


@app.get("/")
def home():
    return {"message": "BriefReady backend is running!"}



@app.post("/analyze")
def analyze(data: AnalyzeRequest):

    if not data.request.strip():
        raise HTTPException(
            status_code=400,
            detail="Request is empty"
        )

    prompt = f"""
    You are BriefReady, a professional project brief analysis assistant.

    Analyse the client's message carefully.

    Return ONLY valid JSON with these six keys:
    {{
      "project_overview": "Short explanation",
      "confirmed_requirements": [
        {{"requirement": "Requirement", "evidence": "Exact quote"}}
      ],
      "unclear_statements": [
        {{"statement": "Exact quote", "why_unclear": "Explanation"}}
      ],
      "missing_information": ["Missing detail"],
      "client_questions": ["Specific question"],
      "deliverables_checklist": [
        {{"task": "Expected task", "status": "Confirmed or Needs clarification"}}
      ]
    }}

    Rules:
    - Never invent confirmed requirements.
    - Use exact quotes from the original request.
    - Separate confirmed details from assumptions.
    - Identify vague statements.
    - Ask practical questions.
    - Keep the analysis clear and useful.

    CLIENT REQUEST:
    {data.request}
    """

    try:
        response = client.models.generate_content(
            model="gemini-3.8-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.2,
            ),
        )

        result = json.loads(response.text)
        return {"analysis": result}

    except Exception as error:
        print("Gemini error:", repr(error))
        raise HTTPException(
            status_code=502,
            detail="Gemini analysis failed. Check the backend terminal."
        )

