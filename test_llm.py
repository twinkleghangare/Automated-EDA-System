import pandas as pd
from eda_engine import profile_dataset
from llm_insights import interpret_with_llm

data = {
    "Age": [20, 25, 30, 35, 100],
    "Salary": [20000, 25000, 30000, 35000, 90000],
    "Department": ["IT", "HR", "IT", "Finance", "HR"],
}

df = pd.DataFrame(data)

print("Generating statistical profile...")
profile = profile_dataset(df)

print("Sending profile to Gemini AI...")
try:
    insights = interpret_with_llm(profile)
    print("\n========== AI INSIGHTS ==========\n")
    print(insights)
except Exception as error:
    print("\nGemini API Error:", error)
