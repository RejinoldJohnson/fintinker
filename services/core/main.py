import os
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client
from dotenv import load_dotenv
from pydantic import BaseModel, Field

# Environment variables are injected by Docker Compose, so load_dotenv is not needed here.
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
class UserProfileData(BaseModel):
    full_name: str
    age: int
    employment_status: str = Field(..., alias="employmentStatus")
    primary_goal: str = Field(..., alias="primaryGoal")
    annual_income: float | None = Field(None, alias="annualIncome")
    risk_tolerance: str = Field(..., alias="riskTolerance")

class SubscriptionData(BaseModel):
    name: str
    amount: float

class GoalData(BaseModel):
    name: str
    target_amount: float
    monthly_contribution: float
    target_months: int

# --- Helper Function to Get User ---
def get_user_from_token(request: Request):
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    
    token = auth_header.split(" ")[1]
    try:
        response = supabase.auth.get_user(token)
        if not response.user:
            raise HTTPException(status_code=401, detail="Invalid or expired token")
        return response.user
    except Exception:
        # Catches potential errors from the supabase client if the token is malformed
        raise HTTPException(status_code=401, detail="Token validation failed")

# --- API Endpoints ---
@app.get("/api/profile/status")
async def get_profile_status(request: Request):
    try:
        user = get_user_from_token(request)
        # The .single() method will raise an error if no row is found.
        supabase.table("user_profile").select("user_id").eq("user_id", user.id).single().execute()
        # If the above line does not raise an error, a profile exists and is complete.
        return {"is_profile_complete": True}
    except Exception:
        # This catches the error from .single(), meaning no profile was found.
        return {"is_profile_complete": False}

@app.put("/api/update_profile")
async def update_profile(profile_data: UserProfileData, request: Request):
    try:
        user = get_user_from_token(request)
        data_to_save = profile_data.dict()
        data_to_save['user_id'] = user.id
        supabase.table("user_profile").upsert(data_to_save).execute()
        return {"status": "ok", "msg": "Profile updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An error occurred: {str(e)}")

@app.get("/api/subscriptions")
async def get_subscriptions(request: Request):
    user = get_user_from_token(request)
    response = supabase.table("subscriptions").select("*").eq("user_id", user.id).execute()
    return response.data

@app.post("/api/subscriptions")
async def add_subscription(sub_data: SubscriptionData, request: Request):
    user = get_user_from_token(request)
    data_to_save = sub_data.dict()
    data_to_save['user_id'] = user.id
    response = supabase.table("subscriptions").insert(data_to_save).execute()
    return response.data[0]

@app.delete("/api/subscriptions/{sub_id}")
async def delete_subscription(sub_id: int, request: Request):
    user = get_user_from_token(request)
    supabase.table("subscriptions").delete().match({"id": sub_id, "user_id": user.id}).execute()
    return {"status": "ok", "msg": "Subscription deleted"}

@app.get("/api/goals")
async def get_goals(request: Request):
    user = get_user_from_token(request)
    response = supabase.table("goals").select("*").eq("user_id", user.id).execute()
    return response.data

@app.post("/api/goals")
async def upsert_goal(goal_data: GoalData, request: Request):
    user = get_user_from_token(request)
    data_to_save = goal_data.dict()
    data_to_save['user_id'] = user.id
    response = supabase.table("goals").upsert(data_to_save, on_conflict="user_id").execute()
    return response.data[0]

@app.get("/")
def read_root():
    return {"message": "Welcome to the FinTinker Core Service!"}
