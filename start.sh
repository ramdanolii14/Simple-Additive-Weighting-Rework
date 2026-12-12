#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
VENV_DIR="$ROOT_DIR/.venv"
LOG_DIR="$ROOT_DIR/.logs"
PYTHON_PID=""

if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  cat <<'HELP'
Usage: ./start.sh

Prepare dependencies when needed, then start the Python calculation API
and the Next.js development server. Press Ctrl+C to stop both services.
HELP
  exit 0
fi

if [[ $# -gt 0 ]]; then
  echo "Unknown argument: $1"
  echo "Run ./start.sh --help for usage."
  exit 2
fi

cd "$ROOT_DIR"

for command in node npm; do
  if ! command -v "$command" >/dev/null 2>&1; then
    echo "Error: $command is not installed. Install Node.js 22 or newer and npm first."
    exit 1
  fi
done

if ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)'; then
  echo "Error: Node.js 22 or newer is required. Current version: $(node --version)"
  exit 1
fi

if command -v python3 >/dev/null 2>&1; then
  PYTHON_BIN="python3"
elif command -v python >/dev/null 2>&1; then
  PYTHON_BIN="python"
else
  echo "Error: Python 3.12 or newer is not installed."
  exit 1
fi

if ! "$PYTHON_BIN" -c 'import sys; raise SystemExit(0 if sys.version_info >= (3, 12) else 1)'; then
  PYTHON_VERSION="$("$PYTHON_BIN" --version 2>&1)"
  echo "Error: Python 3.12 or newer is required. Current version: $PYTHON_VERSION"
  exit 1
fi

VENV_PYTHON="$VENV_DIR/bin/python"
RECREATE_VENV=false

if [[ -d "$VENV_DIR" ]]; then
  if [[ ! -x "$VENV_PYTHON" ]] || ! "$VENV_PYTHON" -m pip --version >/dev/null 2>&1; then
    RECREATE_VENV=true
  else
    for launcher in pip uvicorn; do
      launcher_path="$VENV_DIR/bin/$launcher"
      if [[ -f "$launcher_path" ]]; then
        shebang="$(head -n 1 "$launcher_path" 2>/dev/null || true)"
        if [[ "$shebang" == '#!'* && "$shebang" != "#!$VENV_PYTHON" ]]; then
          RECREATE_VENV=true
          break
        fi
      fi
    done
  fi

  if [[ "$RECREATE_VENV" == true ]]; then
    echo "The Python virtual environment was moved or is invalid."
    echo "Recreating .venv in: $ROOT_DIR"
    rm -rf "$VENV_DIR"
  fi
fi

if [[ ! -d "$VENV_DIR" ]]; then
  echo "Creating Python virtual environment..."
  "$PYTHON_BIN" -m venv "$VENV_DIR"
fi

VENV_PYTHON="$VENV_DIR/bin/python"

if ! "$VENV_PYTHON" -c 'import fastapi, uvicorn, pydantic' >/dev/null 2>&1; then
  echo "Installing Python dependencies..."
  "$VENV_PYTHON" -m pip install -r "$ROOT_DIR/python-engine/requirements.txt"
fi

NEED_NPM_INSTALL=false
if [[ ! -d "$ROOT_DIR/node_modules" ]]; then
  NEED_NPM_INSTALL=true
else
  for package in next react react-dom recharts react-is; do
    if [[ ! -d "$ROOT_DIR/node_modules/$package" ]]; then
      NEED_NPM_INSTALL=true
      break
    fi
  done
fi

if [[ "$NEED_NPM_INSTALL" == true ]]; then
  echo "Installing or updating Node.js dependencies..."
  npm install
fi

mkdir -p "$LOG_DIR"

if command -v curl >/dev/null 2>&1 && curl -fsS "${PYTHON_API_URL:-http://127.0.0.1:8001}/health" >/dev/null 2>&1; then
  echo "A Python calculation API is already responding at ${PYTHON_API_URL:-http://127.0.0.1:8001}."
else
  if command -v ss >/dev/null 2>&1 && ss -ltn | grep -qE '[:.]8001[[:space:]]'; then
    echo "Error: port 8001 is already in use, but the SAW Python API did not respond to its health check."
    exit 1
  fi

  echo "Starting Python calculation API..."
  "$VENV_PYTHON" -m uvicorn main:app --app-dir "$ROOT_DIR/python-engine" --host 127.0.0.1 --port 8001 >"$LOG_DIR/python.log" 2>&1 &
  PYTHON_PID=$!

  python_ready=false
  for _ in $(seq 1 30); do
    if "$VENV_PYTHON" -c 'import urllib.request; urllib.request.urlopen("http://127.0.0.1:8001/health", timeout=1)' >/dev/null 2>&1; then
      python_ready=true
      break
    fi
    if ! kill -0 "$PYTHON_PID" 2>/dev/null; then
      break
    fi
    sleep 1
  done

  if [[ "$python_ready" != true ]]; then
    echo "Error: Python calculation API failed to start. Recent log output:"
    tail -n 30 "$LOG_DIR/python.log" 2>/dev/null || true
    exit 1
  fi
fi

cleanup() {
  if [[ -n "$PYTHON_PID" ]] && kill -0 "$PYTHON_PID" 2>/dev/null; then
    echo
    echo "Stopping Python calculation API..."
    kill "$PYTHON_PID" 2>/dev/null || true
    wait "$PYTHON_PID" 2>/dev/null || true
  fi
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

echo
echo "SAW Decision Maker is ready."
echo "Frontend: http://localhost:3000"
echo "Python API: http://127.0.0.1:8001"
echo "Python log: $LOG_DIR/python.log"
echo
echo "Starting Next.js development server. Press Ctrl+C to stop."
echo
npm run dev
