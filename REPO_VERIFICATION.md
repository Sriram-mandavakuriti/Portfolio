# Repository verification notes

This file records the public-source review used to seed the portfolio. It is implementation documentation, not public marketing copy.

## Confirmed GitHub identity and repositories

The confirmed profile URL is https://github.com/Sriram-mandavakuriti. The earlier variant `Sriram-mandavakuriniti` returned HTTP 404 from the GitHub public API; the latest user-confirmed spelling exists. The LinkedIn URL confirmed by the user is https://www.linkedin.com/in/sriram-mandavakuriti-648546357/.

The following project repositories are public and exist under the confirmed GitHub account:

- Industrial IoT: https://github.com/Sriram-mandavakuriti/industrial-iot-anomaly-mlops
- Customer Segmentation: https://github.com/Sriram-mandavakuriti/Customer-Segmentation-Project
- Predictive Analytics: https://github.com/Sriram-mandavakuriti/Predictive-Analytics-Using-Historical-Data

Project 2, Sales and Revenue Analysis Dashboard, was skipped by the user and is not seeded.

## Industrial IoT repository findings

The default branch is `master`. Its tree includes preprocessing, training, evaluation, prediction, MLflow, and drift scripts; a FastAPI app; a Streamlit frontend; saved Isolation Forest and scaler artifacts; prediction, confusion-matrix, experiment CSV, and HTML drift-report outputs; API tests; a Dockerfile; DVC metadata; and `.github/workflows/ci-cd.yml`.

The model uses five industrial sensor features from the AI4I 2020 dataset. The repository contains a FastAPI `/predict` endpoint and three API tests. The Streamlit dashboard calls a separately hosted Render API URL, but the portfolio does not claim that the live endpoint was tested or is currently available. The Dockerfile packages the API and model artifacts, not the Streamlit dashboard.

The data-drift script compares the reference dataset with a random sample drawn from the same dataset; describe it as a sample drift report, not continuous production monitoring. The DVC metadata file exists, but `.dvc/config` is empty, so no configured DVC remote was observed. The CI workflow tests the API and builds a Docker image; it does not publish an image or deploy to production. The public GitHub Actions endpoint returned completed/success for the latest visible run at review time: https://github.com/Sriram-mandavakuriti/industrial-iot-anomaly-mlops/actions/runs/45276911508.

The repository contains an experiment-results CSV with precision, recall, and F1 values across contamination settings. Training and MLflow scripts use different contamination settings, so do not publish one headline performance figure without explaining the exact run and evaluation context. The portfolio therefore describes the evaluation artifacts but does not select an unqualified single metric.

## Customer Segmentation repository findings

The public repository contains `app.py`, `data/customers.csv`, and `requirements.txt`. Its README describes K-Means clustering and a Streamlit dashboard with customer analytics, interactive filtering, scatter plots, pie charts, histograms, and KPI panels. The original dataset source and numerical cluster/evaluation results are not identified in the reviewed material.

## Predictive Analytics repository findings

The public repository contains `app.py`, `data/historical_data.csv`, and `requirements.txt`. Its README describes historical-sales analysis, Linear Regression forecasting, a Streamlit dashboard, historical-versus-predicted charts, future forecasts, and sales KPI panels. The dataset source and measured forecast performance are not identified in the reviewed material.
