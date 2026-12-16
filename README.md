# Project Title (Update)

Records notes and quizzes user based on information provided

## Instructions for Build and Use

Steps to build and/or run the software:

1.* To boot up backend:    cd C:\Users\jason\Downloads\cse310\Recordar\backend
                        .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
2. To boot up frontend:  cd C:\Users\jason\Downloads\cse310\Recordar
                        npm run dev
3.

Instructions for using the software:

1. Use the 'Notes' section to manually create a note or 'Import' a Note
2. Take a quiz based on the notes you've created
3. You can organize notes into subjects and folders

## Development Environment

To recreate the development environment, you need the following software and/or libraries with the specified versions:

* Some background setup for uvicorn server and sqalchemy database:
        cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m alembic upgrade head
python -m uvicorn backend.app.main:app --port 8000
* npm install for required packages
* Uses npm and typescript

## Useful Websites to Learn More

I found these websites useful in developing this software:

* https://www.youtube.com/watch?v=DTR2p7D6tjk
* https://youtu.be/p6dO9u0M7MQ
* https://www.youtube.com/watch?v=calRTG4ab0I

## Future Work

The following items I plan to fix, improve, and/or add to this project in the future:

* Have a useful import document normalization
* Have account login and authentication
* More responsive UI and buttons