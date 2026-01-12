import sys
import os
import json
import csv
import pathway as pw
from openai import OpenAI

# Initialize OpenAI
# Replit AI integration sets these env vars
client = OpenAI(
    api_key=os.environ.get("AI_INTEGRATIONS_OPENAI_API_KEY"),
    base_url=os.environ.get("AI_INTEGRATIONS_OPENAI_BASE_URL")
)

def analyze_consistency(novel: str, backstory: str) -> str:
    prompt = f"""
    Analyze the consistency between the following NOVEL excerpt and BACKSTORY.
    
    NOVEL (first 15000 chars):
    {novel[:15000]}...

    BACKSTORY:
    {backstory}

    Task:
    1. Identify biographical, temporal, and ideological constraints in the backstory.
    2. Check if the novel contradicts them.
    3. Return a JSON object with:
       - "prediction": 1 (consistent) or 0 (contradiction)
       - "rationale": Short explanation (max 50 words).
       - "story_id": "STORY_1"
    """
    
    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are a narrative consistency checker."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        return response.choices[0].message.content
    except Exception as e:
        return json.dumps({
            "prediction": 0,
            "rationale": f"Error: {str(e)}",
            "story_id": "ERROR"
        })

def run_pipeline(novel_path, backstory_path):
    # Read files
    try:
        with open(novel_path, 'r', encoding='utf-8') as f:
            novel_text = f.read()
        with open(backstory_path, 'r', encoding='utf-8') as f:
            backstory_text = f.read()
    except Exception as e:
        print(f"Error reading files: {e}", file=sys.stderr)
        sys.exit(1)

    # Pathway Table Creation
    data = [{"novel": novel_text, "backstory": backstory_text}]
    table = pw.debug.table_from_list(data)

    # Apply analysis
    result_table = table.select(
        result_json=pw.apply(analyze_consistency, pw.this.novel, pw.this.backstory)
    )

    # Write manual CSV to ensure single file for Node
    results = pw.debug.table_to_list(result_table)
    
    with open("results.csv", "w", newline="") as csvfile:
        fieldnames = ["prediction", "rationale", "story_id"]
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        
        for row in results:
            json_str = row['result_json']
            try:
                data = json.loads(json_str)
                writer.writerow({
                    "prediction": data.get("prediction", 0),
                    "rationale": data.get("rationale", "No rationale"),
                    "story_id": data.get("story_id", "UNKNOWN")
                })
            except:
                writer.writerow({
                    "prediction": 0,
                    "rationale": "Failed to parse JSON",
                    "story_id": "ERROR"
                })

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python main.py <novel_path> <backstory_path>")
        sys.exit(1)
    
    run_pipeline(sys.argv[1], sys.argv[2])
