# PrimaGraphia Profit Intelligence

The Next.js app and Python calculation API run as separate services. Next.js proxies browser requests to FastAPI through `PYTHON_API_URL`; the Python service imports the existing SPL and Progres modules directly.

## Run locally (Windows)

In the first PowerShell terminal:

```powershell
Set-Location D:\ProjekAlin\Python
python -m pip install -r requirements.txt
python -m uvicorn api:app --host 127.0.0.1 --port 8000
```

In a second terminal:

```powershell
Set-Location D:\ProjekAlin\laba-opt
$env:PYTHON_API_URL = "http://127.0.0.1:8000"
npm run dev
```

## Python API

- `GET /health` checks service availability.
- `POST /api/simulasi` accepts `sim_count` (100–10,000), `multiplier` (0.8–1.5), `std_dev` (0–0.1), and an optional integer `seed`. Repeating a request with the same seed reproduces the same Monte Carlo sample.
- `POST /api/visualisasi` generates and returns the Progres 4 and olah data charts as a ZIP. Plotting is kept off the simulation request path.

The API caches and cross-checks the base SPL/Progres 3 solution once per process. Monte Carlo summaries use the same sample index for the optimal price, cost, and profit; the returned histogram is checked to contain every simulated sample.
