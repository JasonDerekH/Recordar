# Recordar API

# This is just for Backend, there is a separate README 
## Local setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
fastapi dev app/main.py --port 8000
```

Health check:

```text
http://localhost:8000/api/health
```
