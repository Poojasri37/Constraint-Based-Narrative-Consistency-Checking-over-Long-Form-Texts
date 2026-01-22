import sys
import os
import json
import csv
import pathway as pw
from google.genai import Client

# =========================
# GEMINI CLIENT SETUP
# =========================
client = Client(
    api_key=os.environ.get("AI_INTEGRATIONS_GEMINI_API_KEY"),
    http_options={
        "api_version": "",
        "base_url": os.environ.get("AI_INTEGRATIONS_GEMINI_BASE_URL"),
    },
)

# =========================
# LLM CONSISTENCY ANALYSIS
# =========================
def analyze_consistency(novel: str, backstory: str, story_id: str) -> dict:
    """
    Calls Gemini to check narrative consistency.
    Always returns a Python dict (never raw JSON string).
    """

    prompt = f"""
You are a narrative consistency checker.

NOVEL (excerpt):
{novel[:15000]}

BACKSTORY:
{backstory}

TASK:
Determine whether the backstory contradicts the novel.

Focus on:
- biographical constraints
- temporal constraints
- ideological constraints

Return ONLY valid JSON in the following format:
{{
  "prediction": 1 or 0,
  "rationale": "Short explanation (max 50 words)",
  "story_id": "{story_id}"
}}
"""

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config={"response_mime_type": "application/json"},
        )

        parsed = json.loads(response.text)

        return {
            "prediction": int(parsed.get("prediction", 0)),
            "rationale": parsed.get("rationale", "No rationale provided"),
            "story_id": parsed.get("story_id", story_id),
        }

    except Exception as e:
        # Fallback: ensure CSV row is still written
        return {
            "prediction": 0,
            "rationale": f"LLM error: {str(e)}",
            "story_id": story_id,
        }

# =========================
# MAIN PIPELINE
# =========================
def run_pipeline(novel_path: str, backstory_path: str):
    story_id = os.path.splitext(os.path.basename(novel_path))[0]

    # ---- Read input files ----
    try:
        with open(novel_path, "r", encoding="utf-8", errors="ignore") as f:
            novel_text = f.read()
        with open(backstory_path, "r", encoding="utf-8", errors="ignore") as f:
            backstory_text = f.read()
    except Exception as e:
        print(f"File read error: {e}", file=sys.stderr)
        sys.exit(1)

    # ---- Pathway ingestion (MANDATORY) ----
    table = pw.debug.table_from_list([
        {
            "novel": novel_text,
            "backstory": backstory_text,
            "story_id": story_id,
        }
    ])

    # ---- Apply reasoning ----
    result_table = table.select(
        result=pw.apply(
            analyze_consistency,
            pw.this.novel,
            pw.this.backstory,
            pw.this.story_id,
        )
    )

    results = pw.debug.table_to_list(result_table)

    # ---- Write results.csv ----
    with open("results.csv", "w", newline="", encoding="utf-8") as csvfile:
        fieldnames = ["Story ID", "Prediction", "Rationale"]
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()

        for row in results:
            r = row["result"]
            writer.writerow({
                "Story ID": r["story_id"],
                "Prediction": r["prediction"],
                "Rationale": r["rationale"],
            })

    print("SUCCESS: results.csv generated")

# =========================
# ENTRY POINT
# =========================
if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python main.py <novel.txt> <backstory.txt>")
        sys.exit(1)

    run_pipeline(sys.argv[1], sys.argv[2])
