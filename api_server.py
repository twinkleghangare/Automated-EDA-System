import json
import os
import uuid
from pathlib import Path

import numpy as np
import pandas as pd
import uvicorn
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.cors import CORSMiddleware
from starlette.requests import Request
from starlette.responses import FileResponse, JSONResponse
from starlette.routing import Route

from eda_engine import load_dataset, profile_dataset
from llm_insights import interpret_with_llm
from visualizations import generate_visualizations

BASE_TMP = Path("/tmp") if os.getenv("VERCEL") else Path(".")
UPLOADS_DIR = BASE_TMP / "uploads"
REPORTS_DIR = BASE_TMP / "reports"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
REPORTS_DIR.mkdir(parents=True, exist_ok=True)


def _build_histograms(df: pd.DataFrame, numeric_cols: list[str]) -> dict:
    histograms = {}
    for col in numeric_cols:
        series = df[col].dropna()
        if series.empty:
            continue
        counts, bin_edges = np.histogram(series, bins=min(10, max(3, series.nunique())))
        bins = []
        for i in range(len(counts)):
            bins.append(
                {
                    "label": f"{bin_edges[i]:.1f}–{bin_edges[i + 1]:.1f}",
                    "count": int(counts[i]),
                }
            )
        histograms[col] = bins
    return histograms


def _build_correlation_matrix(df: pd.DataFrame, numeric_cols: list[str]) -> dict:
    if len(numeric_cols) < 2:
        return {"labels": [], "matrix": []}
    corr = df[numeric_cols].corr(numeric_only=True).fillna(0).round(3)
    return {
        "labels": numeric_cols,
        "matrix": corr.values.tolist(),
    }


async def health(_request: Request) -> JSONResponse:
    return JSONResponse({"status": "ok"})


async def analyze(request: Request) -> JSONResponse:
    try:
        form = await request.form()
        upload = form.get("file")
        if upload is None:
            return JSONResponse({"error": "No file uploaded."}, status_code=400)

        original_name = getattr(upload, "filename", "dataset.csv") or "dataset.csv"
        ext = Path(original_name).suffix.lower()
        if ext not in [".csv", ".xlsx", ".xls"]:
            return JSONResponse(
                {"error": "Only .csv, .xlsx, and .xls files are supported."},
                status_code=400,
            )

        run_id = uuid.uuid4().hex[:8]
        saved_path = UPLOADS_DIR / f"{run_id}_{Path(original_name).name}"
        content = await upload.read()
        saved_path.write_bytes(content)

        df = load_dataset(str(saved_path))
        profile = profile_dataset(df)

        report_filename = f"eda_report_{run_id}.html"
        report_path = REPORTS_DIR / report_filename
        generate_visualizations(df, profile, str(report_path))
        report_html = report_path.read_text(encoding="utf-8")

        numeric_cols = profile.get("numeric_columns", [])
        histograms = _build_histograms(df, numeric_cols)
        correlation_data = _build_correlation_matrix(df, numeric_cols)

        preview_df = df.head(15).copy()
        preview_records = json.loads(
            preview_df.to_json(orient="records", date_format="iso")
        )

        return JSONResponse(
            {
                "fileName": original_name,
                "columnsOrder": df.columns.tolist(),
                "preview": preview_records,
                "profile": profile,
                "histograms": histograms,
                "correlationMatrix": correlation_data,
                "reportFilename": report_filename,
                "reportUrl": f"/api/report/{report_filename}",
                "reportHtml": report_html,
            }
        )
    except Exception as exc:
        return JSONResponse({"error": str(exc)}, status_code=500)


async def generate_insights(request: Request) -> JSONResponse:
    try:
        body = await request.json()
        profile = body.get("profile")
        if not profile:
            return JSONResponse(
                {"error": "Missing statistical profile payload."}, status_code=400
            )
        insights = interpret_with_llm(profile)
        return JSONResponse({"insights": insights})
    except Exception as exc:
        return JSONResponse({"error": str(exc)}, status_code=500)


async def get_report(request: Request) -> FileResponse | JSONResponse:
    filename = request.path_params["filename"]
    safe_name = Path(filename).name
    target = REPORTS_DIR / safe_name
    if not target.exists():
        return JSONResponse({"error": "Report not found."}, status_code=404)
    return FileResponse(str(target), media_type="text/html")


routes = [
    Route("/api/health", health, methods=["GET"]),
    Route("/api/analyze", analyze, methods=["POST"]),
    Route("/api/insights", generate_insights, methods=["POST"]),
    Route("/api/report/{filename:str}", get_report, methods=["GET"]),
]

middleware = [
    Middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
]

app = Starlette(routes=routes, middleware=middleware)

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
