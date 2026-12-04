import streamlit as st
import pandas as pd
from pathlib import Path
from eda_engine import profile_dataset
from visualizations import generate_visualizations
from llm_insights import interpret_with_llm

# ---------------- PAGE CONFIG ----------------
st.set_page_config(
    page_title="Automated EDA System",
    page_icon="📊",
    layout="wide",
)

st.title("Automated EDA System")
st.caption("AI-Powered Exploratory Data Analysis using Python and Gemini")

# ---------------- FILE UPLOAD ----------------
st.sidebar.header("Upload Dataset")
uploaded_file = st.sidebar.file_uploader(
    "Upload CSV or Excel file",
    type=["csv", "xlsx"],
)

# ---------------- DATA LOADING ----------------
if uploaded_file is not None:
    try:
        if uploaded_file.name.endswith(".csv"):
            df = pd.read_csv(uploaded_file)
        else:
            df = pd.read_excel(uploaded_file)

        if df.empty:
            st.error("The uploaded dataset is empty.")
            st.stop()

        st.success("Dataset uploaded successfully!")
        st.subheader("Dataset Preview")
        st.dataframe(df.head(10), use_container_width=True)
        st.write("Dataset Shape:", df.shape)

        # ---------------- RUN EDA ----------------
        if st.button("Run Exploratory Data Analysis"):
            with st.spinner("Analyzing dataset..."):
                profile = profile_dataset(df)

                reports_dir = Path("reports")
                reports_dir.mkdir(exist_ok=True)
                output_html = reports_dir / "eda_dashboard.html"

                generate_visualizations(
                    df,
                    profile,
                    str(output_html),
                )

                st.session_state["profile"] = profile
                st.session_state["report_path"] = str(output_html)
                st.session_state["eda_completed"] = True
                st.session_state["insights"] = None

            st.success("EDA completed successfully!")

        # ---------------- DISPLAY RESULTS ----------------
        if st.session_state.get("eda_completed", False):
            profile = st.session_state["profile"]

            st.divider()
            st.header("Statistical Analysis")

            col1, col2, col3 = st.columns(3)
            col1.metric("Total Rows", df.shape[0])
            col2.metric("Total Columns", df.shape[1])
            col3.metric(
                "Duplicate Rows",
                profile.get("duplicate_rows", profile.get("duplicates", "N/A")),
            )

            st.subheader("Detailed Statistical Profile")
            st.write(profile)

            # ---------------- VISUALIZATIONS ----------------
            st.divider()
            st.header("Interactive Visualizations")

            report_path = Path(st.session_state["report_path"])
            if report_path.exists():
                html_content = report_path.read_text(encoding="utf-8")
                st.components.v1.html(
                    html_content,
                    height=800,
                    scrolling=True,
                )

                st.download_button(
                    "Download Visualization Report",
                    data=html_content,
                    file_name="eda_report.html",
                    mime="text/html",
                )

            # ---------------- GEMINI AI INSIGHTS ----------------
            st.divider()
            st.header("Gemini AI Insights")

            if st.button("Generate AI Insights"):
                with st.spinner("Gemini is analyzing your dataset..."):
                    try:
                        insights = interpret_with_llm(profile)
                        st.session_state["insights"] = insights
                    except Exception as error:
                        st.error(f"Gemini API Error: {error}")

            insights = st.session_state.get("insights")
            if insights:
                st.markdown(insights)
                st.download_button(
                    "Download AI Insights",
                    data=insights,
                    file_name="ai_insights.md",
                    mime="text/markdown",
                )

    except Exception as error:
        st.error(f"Error processing dataset: {error}")

else:
    st.info("Upload a CSV or Excel dataset from the sidebar to get started.")
    st.markdown(
        """
### Features
- Dataset profiling and statistical analysis
- Missing value and duplicate detection
- Outlier and correlation analysis
- Interactive Plotly visualizations
- Gemini-powered AI insights
- Downloadable reports
"""
    )
