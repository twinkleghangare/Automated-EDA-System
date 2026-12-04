import pandas as pd
from eda_engine import profile_dataset
from visualizations import generate_visualizations

data = {
    "Age": [20, 25, 30, 35, 100],
    "Salary": [20000, 25000, 30000, 35000, 90000],
    "Department": ["IT", "HR", "IT", "Finance", "HR"],
}

df = pd.DataFrame(data)

print("Generating statistical profile...")
profile = profile_dataset(df)

print("Generating interactive charts...")
report = generate_visualizations(
    df,
    profile,
    "reports/test_report.html",
)

print("Report generated successfully!")
print("Location:", report)
