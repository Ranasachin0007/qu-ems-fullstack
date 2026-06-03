@echo off
echo ===================================================
echo   QU-EMS BACKEND SETUP (WINDOWS)
echo ===================================================

echo [1/3] Creating Virtual Environment...
python -m venv venv

echo [2/3] Activating Virtual Environment and Installing Requirements...
call .\venv\Scripts\activate
.\venv\Scripts\pip install -r requirements.txt

echo [3/3] Creating .env file template (if not exists)...
if not exist .env (
    echo SUPABASE_URL=your_supabase_url > .env
    echo SUPABASE_KEY=your_supabase_key >> .env
    echo PORT=8000 >> .env
    echo .env created. Please fill in your Supabase credentials.
) else (
    echo .env already exists.
)

echo ===================================================
echo   SETUP COMPLETE! 
echo   To run the server: .\venv\Scripts\uvicorn app.main:app --reload
echo ===================================================
pause
