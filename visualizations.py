from pathlib import Path
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go


def generate_visualizations(
    df: pd.DataFrame,
    profile: dict,
    output_html: str = "reports/eda_report.html",
) -> str:
    """Generate interactive Plotly charts and save them as a single HTML report."""
    figures: list[go.Figure] = []

    numeric_cols = profile.get("numeric_columns") or df.select_dtypes(
        include="number"
    ).columns.tolist()
    categorical_cols = profile.get("categorical_columns") or df.select_dtypes(
        exclude="number"
    ).columns.tolist()

    # 1. Missing values summary chart
    missing_values = profile.get("missing_values", {})
    if missing_values:
        missing_df = pd.DataFrame(
            [
                {"Column": col, "Missing %": info["missing_pct"]}
                for col, info in missing_values.items()
            ]
        )
        fig = px.bar(
            missing_df,
            x="Column",
            y="Missing %",
            title="Missing Values by Column (%)",
            text="Missing %",
        )
        fig.update_layout(template="plotly_white")
        figures.append(fig)

    # 2. Numeric distributions & outliers
    for col in numeric_cols:
        fig_hist = px.histogram(
            df,
            x=col,
            marginal="box",
            title=f"Distribution & Outliers: {col}",
        )
        fig_hist.update_layout(template="plotly_white")
        figures.append(fig_hist)

    # 3. Correlation heatmap
    if len(numeric_cols) >= 2:
        corr_matrix = df[numeric_cols].corr(numeric_only=True).round(3)
        fig_corr = px.imshow(
            corr_matrix,
            text_auto=True,
            color_continuous_scale="RdBu_r",
            zmin=-1,
            zmax=1,
            title="Correlation Heatmap",
        )
        fig_corr.update_layout(template="plotly_white")
        figures.append(fig_corr)

    # 4. Categorical frequency charts (top 10 values)
    for col in categorical_cols:
        counts = df[col].dropna().astype(str).value_counts().head(10).reset_index()
        counts.columns = [col, "Count"]
        if not counts.empty:
            fig_cat = px.bar(
                counts,
                x=col,
                y="Count",
                title=f"Top Categories: {col}",
                text="Count",
            )
            fig_cat.update_layout(template="plotly_white")
            figures.append(fig_cat)

    # Build HTML report
    html_blocks = [
        """<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Automated EDA Visual Report</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    margin: 30px;
                    background: #f5f7fa;
                }
                h1 {
                    color: #222;
                    text-align: center;
                }
                .chart {
                    background: white;
                    padding: 15px;
                    margin-bottom: 20px;
                    border-radius: 10px;
                    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
                }
            </style>
        </head>
        <body>
            <h1>Automated EDA Visual Report</h1>
        """
    ]

    for idx, fig in enumerate(figures):
        html_blocks.append(
            '<div class="chart">'
            + fig.to_html(
                full_html=False,
                include_plotlyjs="cdn" if idx == 0 else False,
            )
            + "</div>"
        )

    html_blocks.append(
        """
        </body>
        </html>
        """
    )

    output_path = Path(output_html)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text("\n".join(html_blocks), encoding="utf-8")

    return str(output_path)
