# Simple Additive Weighting Decision Maker

A decision support system built with Next.js and Python. The application uses the Simple Additive Weighting method to normalize criterion values, calculate preference scores, and rank alternatives.

## Features

- Dedicated pages for alternatives, criteria, weights, assessments, calculation, and results
- Editable alternatives and criteria
- Benefit and cost criteria
- Automatic weight normalization
- SAW calculation handled by a Python API
- Decision, normalized, and weighted matrices
- Ranking and CSV export
- Recharts pie chart for live criterion weight distribution with animation and tooltips
- Recharts ranking bar chart for preference score comparison with animation and selection
- Browser storage to preserve workspace data after refresh
- Black, gray, and white interface
- One-command startup script for local development

## Technology

- Next.js and React for the frontend and application API
- Python and FastAPI for mathematical calculations
- Browser localStorage for workspace persistence

## Requirements

- Node.js 22 or later
- npm
- Python 3.12 or later

## Run locally

The startup script prepares the Python virtual environment, installs missing Python and Node.js dependencies, then starts both application services:

```bash
chmod +x start.sh
./start.sh
```

Open `http://localhost:3000` in a browser. Press `Ctrl+C` to stop the services. Python API logs are stored in `.logs/python.log`.

To start the services manually, install the frontend dependencies:

```bash
npm install
```

Create and activate a Python virtual environment:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r python-engine/requirements.txt
```

Start the Python calculation service in the first terminal:

```bash
uvicorn main:app --app-dir python-engine --host 127.0.0.1 --port 8001 --reload
```

Start the Next.js application in another terminal:

```bash
npm run dev
```

The Next.js API uses `http://127.0.0.1:8001` by default. Set `PYTHON_API_URL` when the Python service runs at another address.

## Run with Docker Compose

```bash
docker compose up --build
```

Open `http://localhost:3000` after both services start.

## Default decision model

The initial workspace contains seven framework alternatives and five criteria from the project report. The proposed criterion weights are 25, 20, 25, 15, and 15. These weights are editable and are normalized automatically during calculation. The workspace also provides an optional validation that requires the input weight total to equal 100.

Assessment values are intentionally empty. Enter validated integer ratings from 1 to 5 before calculating. The same scale is validated by both the frontend and Python calculation service. The default workspace requires a total input weight of 100. This validation can be disabled on the weights page.

## SAW formulas

For benefit criteria:

```text
rij = xij / max(xj)
```

For cost criteria:

```text
rij = min(xj) / xij
```

The preference value is:

```text
Vi = sum(wj * rij)
```

The alternative with the highest preference value receives the first rank. Input weights are normalized by dividing each weight by the sum of all criterion weights.

## Data storage

Workspace data and the latest calculation result are stored in the browser using localStorage. Data is specific to the browser profile and device. Clearing browser site data or using the reset action removes the saved workspace.

## Test the calculation engine

```bash
cd python-engine
python -m unittest -v
```
