import os
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client
from dotenv import load_dotenv
from pydantic import BaseModel
from pathlib import Path

# Load environment variables
env_path = Path('..') / '.env'
load_dotenv(dotenv_path=env_path)

# Fetch Supabase credentials
url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")

# Create a Supabase client
supabase: Client = create_client(url, key)

# Initialize the FastAPI app
app = FastAPI()

# --- Middleware ---
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Models ---
class UserSignupCredentials(BaseModel):
    username: str
    email: str
    password: str

class UserLoginCredentials(BaseModel):
    email: str
    password: str

# --- Auth Endpoints ---
@app.post("/api/register")
async def signup(credentials: UserSignupCredentials):
    try:
        res = supabase.auth.sign_up({
            "email": credentials.email,
            "password": credentials.password,
            "options": {"data": {'username': credentials.username}}
        })
        if res.user:
            return {"status": "ok", "msg": "Registration successful", "user": res.user.id}
        elif res.error:
            raise HTTPException(status_code=400, detail=res.error.message)
        else:
            raise HTTPException(status_code=500, detail="An unknown error occurred.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/login")
async def login(credentials: UserLoginCredentials):
    try:
        res = supabase.auth.sign_in_with_password({
            "email": credentials.email,
            "password": credentials.password
        })
        if res.session and res.user:
            return {
                "status": "ok",
                "msg": "Login successful",
                "access_token": res.session.access_token,
                "user": res.user.dict()
            }
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid login credentials.")

@app.get("/api/google/login")
async def google_login():
    try:
        redirect_to = "http://localhost:5173"
        data = supabase.auth.sign_in_with_oauth({
            "provider": "google",
            "options": {"redirect_to": redirect_to}
        })
        return {"url": data.url}
    except Exception as e:
        raise HTTPException(status_code=500, detail="Could not generate Google login URL.")

@app.post("/api/logout")
async def logout(request: Request):
    try:
        token = request.headers.get("Authorization").split(" ")[1]
        supabase.auth.sign_out(token)
        return {"status": "ok", "msg": "Logout successful"}
    except Exception:
        return {"status": "ok", "msg": "Logout successful"}

@app.get("/api/me")
async def get_me(request: Request):
    token = request.headers.get("Authorization", "").split(" ")[1]
    response = supabase.auth.get_user(token)
    if not response.user:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = response.user
    
    # Combine auth user data with profile data for convenience
    combined_data = user.dict()
    combined_data['username'] = user.user_metadata.get('username', '')
    
    try:
        profile_response = supabase.table("user_profile").select("*").eq("user_id", user.id).single().execute()
        if profile_response.data:
            combined_data['profile'] = profile_response.data
    except Exception:
        combined_data['profile'] = None

    return combined_data

@app.get("/")
def read_root():
    return {"message": "Welcome to the FinTinker Auth Service!"}
