import pandas as pd
from eda_engine import profile_dataset

data = {
    "Name": ["A", "B", "C", "D", "E"],
    "Age": [20, 25, 30, 35, 100],
    "Salary": [20000, 25000, 30000, 35000, 90000],
    "Department": ["IT", "HR", "IT", "Finance", "HR"],
}

df = pd.DataFrame(data)
profile = profile_dataset(df)

print("\nDATASET PROFILE")
print("================")
print("Dataset Shape:", profile["shape"])
print("Duplicates:", profile["duplicate_rows"])
print("\nMissing Values:")
print(profile["missing_values"])
print("\nNumeric Statistics:")
print(profile["numeric_distributions_and_outliers"])
print("\nCategorical Patterns:")
print(profile["categorical_patterns"])
print("\nCorrelations:")
print(profile["strong_correlations"])
