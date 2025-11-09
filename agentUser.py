import json
import requests
import os
from dotenv import load_dotenv

load_dotenv()  # Load environment variables from .env file

def run_json_task(prompt: str, my_json: dict):
    """
    Sends a request to the running json-agent server.
    """
    url = os.getenv("JSON_AGENT_URL")
    if not url:
        raise ValueError("JSON_AGENT_URL not found in .env file")

    data = {
        "prompt": prompt,
        "json_text": json.dumps(my_json)
    }
    
    response = requests.post(url, data=data)
    response.raise_for_status()  # Raise an exception for bad status codes
    
    return response.json()["updated"]

def main():
    """
    A simple command-line interface to run the JSON agent.
    """
    print("--- JSON Agent CLI ---")
    print("NOTE: Ensure the json-agent-server is running in a separate terminal.")
    
    # 1. Get the JSON data
    json_string = input("Paste your JSON here and press Enter:\n")
    try:
        my_json = json.loads(json_string)
    except json.JSONDecodeError:
        print("Invalid JSON provided. Exiting.")
        return

    # 2. Get the user's request
    prompt = input("What modification would you like to make?\n")

    # 3. Run the agent task
    print("\nProcessing your request...")
    try:
        updated_json = run_json_task(prompt, my_json)
        
        print("\n--- Modified JSON ---")
        print(json.dumps(updated_json, indent=2))
    except requests.exceptions.ConnectionError:
        print("\nConnection Error: Could not connect to the json-agent-server.")
        print(f"Please make sure the server is running on {url}")
    except Exception as e:
        print(f"\nAn error occurred: {e}")

if __name__ == "__main__":
    # Make sure your GOOGLE_API_KEY is set in your environment
    # You could also load a .env file here if you wanted
    main()
