import numpy as np
import pandas as pd
from pathlib import Path


def load_dataset(file_path: str) -> pd.DataFrame:
    """Load CSV or Excel dataset."""
    ext = Path(file_path).suffix.lower()
    if ext == ".csv":
        df = pd.read_csv(file_path)
    elif ext in [".xlsx", ".xls"]:
        df = pd.read_excel(file_path)
    else:
        raise ValueError("Only CSV and Excel files are supported.")

    if df.empty:
        raise ValueError("The uploaded dataset is empty.")

    return df


def profile_dataset(df: pd.DataFrame) -> dict:
    """Generate statistical profile of dataset."""
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = df.select_dtypes(exclude=[np.number]).columns.tolist()

    # Missing values
    missing_summary = {}
    for col in df.columns:
        missing_count = int(df[col].isna().sum())
        if missing_count > 0:
            missing_summary[col] = {
                "missing_count": missing_count,
                "missing_pct": round(missing_count / len(df) * 100, 2),
            }

    # Numeric statistics and outliers
    numeric_summary = {}
    for col in numeric_cols:
        series = df[col].dropna()
        if series.empty:
            continue

        q1 = float(series.quantile(0.25))
        q3 = float(series.quantile(0.75))
        iqr = q3 - q1
        lower_bound = q1 - 1.5 * iqr
        upper_bound = q3 + 1.5 * iqr
        outliers = series[(series < lower_bound) | (series > upper_bound)]

        numeric_summary[col] = {
            "count": int(series.count()),
            "mean": round(float(series.mean()), 4),
            "median": round(float(series.median()), 4),
            "std": round(float(series.std()), 4) if len(series) > 1 else 0.0,
            "min": round(float(series.min()), 4),
            "max": round(float(series.max()), 4),
            "q1": round(q1, 4),
            "q3": round(q3, 4),
            "iqr": round(iqr, 4),
            "skewness": round(float(series.skew()), 4) if len(series) > 2 else 0.0,
            "outlier_count": int(len(outliers)),
            "outlier_pct": round(len(outliers) / len(series) * 100, 2),
        }

    # Categorical patterns
    categorical_summary = {}
    for col in categorical_cols:
        series = df[col].dropna()
        if series.empty:
            continue

        value_counts = series.value_counts()
        categorical_summary[col] = {
            "unique_values": int(series.nunique()),
            "most_frequent": str(value_counts.index[0]),
            "top_values": {str(k): int(v) for k, v in value_counts.head(5).items()},
        }

    # Strong correlations (|r| >= 0.7)
    strong_correlations = []
    if len(numeric_cols) >= 2:
        corr_matrix = df[numeric_cols].corr(numeric_only=True)
        for i in range(len(numeric_cols)):
            for j in range(i + 1, len(numeric_cols)):
                col1 = numeric_cols[i]
                col2 = numeric_cols[j]
                corr_val = corr_matrix.loc[col1, col2]
                if pd.notna(corr_val) and abs(float(corr_val)) >= 0.7:
                    strong_correlations.append(
                        {
                            "col1": col1,
                            "col2": col2,
                            "correlation": round(float(corr_val), 4),
                        }
                    )

    return {
        "shape": {"rows": int(df.shape[0]), "columns": int(df.shape[1])},
        "duplicate_rows": int(df.duplicated().sum()),
        "numeric_columns": numeric_cols,
        "categorical_columns": categorical_cols,
        "missing_values": missing_summary,
        "numeric_distributions_and_outliers": numeric_summary,
        "categorical_patterns": categorical_summary,
        "strong_correlations": strong_correlations,
    }
