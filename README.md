# FinTinker - Personal Finance Management App

FinTinker is a web application designed to help users manage their personal finances by tracking subscriptions and setting financial goals. It is built with a modern microservices architecture, containerized with Docker for easy setup and deployment.

## Features

*   **User Authentication**: Secure user registration and login (including Google OAuth).
*   **Profile Management**: Users can create and update their personal and financial profile.
*   **Subscription Tracking**: Add, view, and delete recurring subscriptions.
*   **Goal Setting**: Define and manage personal financial goals.

## Tech Stack

*   **Frontend**: React (Vite) served by an Nginx web server.
*   **Backend**: Two separate microservices built with Python & **FastAPI**.
    *   `auth` service: Handles user registration, login, and token management.
    *   `core` service: Manages user profiles, subscriptions, and goals.
*   **Database**: **Supabase** (PostgreSQL) for data persistence and authentication.
*   **Containerization**: **Docker** and **Docker Compose** to orchestrate the multi-container setup.

## Project Structure

```
fintinker/
├── .env                  # Holds all secret environment variables
├── docker-compose.yml    # Defines and orchestrates all services
├── frontend/
│   ├── Dockerfile        # Builds the frontend container
│   ├── src/              # React application source code
│   └── package.json
│
└── services/
    ├── auth/
    │   ├── Dockerfile    # Builds the auth service container
    │   ├── main.py       # FastAPI application for authentication
    │   └── requirements.txt
    │
    └── core/
        ├── Dockerfile    # Builds the core service container
        ├── main.py       # FastAPI application for core logic
        └── requirements.txt
```

---

## Getting Started

Follow these instructions to get the entire application running on your local machine for development and testing purposes.

### Prerequisites

*   **Docker Desktop**: Make sure Docker is installed and running on your system. You can download it from the official Docker website.
*   **Supabase Account**: You will need a free account from Supabase to create your database and authentication provider.

### 1. Clone the Repository

```sh
git clone <your-github-repository-url>
cd fintinker
```

### 2. Set Up Environment Variables

This project requires a Supabase project for the database and authentication.

1.  Go to Supabase and create a new project.
2.  Navigate to **Project Settings** > **API**.
3.  Find your **Project URL** and **anon (public) key**.
4.  In the root of this project, create a file named `.env`.
5.  Copy the content of `.env.example` below into your new `.env` file and fill in the values you just copied from your Supabase dashboard.

#### `.env.example`

```env
# .env file
SUPABASE_URL="YOUR_SUPABASE_PROJECT_URL"
SUPABASE_KEY="YOUR_SUPABASE_ANON_PUBLIC_KEY"
```

### 3. Build and Run the Application

With Docker running, open a terminal in the project root and execute the following command:

```sh
docker-compose up --build
```

*   `--build`: This flag forces Docker to rebuild the images from your source code. Use it the first time or whenever you make code changes.

This command will:
1.  Build the Docker images for the `frontend`, `auth`, and `core` services.
2.  Start a container for each service.
3.  Map the necessary ports to your local machine.

### 4. Access the Application

Once the containers are running, you can access the services at the following URLs:

*   **Frontend Application**: http://localhost:5173
*   **Auth Service API**: http://localhost:8001
*   **Core Service API**: http://localhost:8002

### To Stop the Application

To stop all running containers, open a new terminal in the project root and run:

```sh
docker-compose down
```

---

## API Endpoints

All API endpoints are prefixed with `/api`.

### Auth Service (`http://localhost:8001`)

*   `POST /api/register`: Create a new user.
*   `POST /api/login`: Sign in a user and get an access token.
*   `GET /api/google/login`: Get the URL for Google OAuth login.
*   `POST /api/logout`: Sign out the current user.
*   `GET /api/me`: Get the current user's details.

### Core Service (`http://localhost:8002`)

*   `GET /api/profile/status`: Check if the current user's profile is complete.
*   `PUT /api/update_profile`: Create or update the user's profile.
*   `GET /api/subscriptions`: Get all subscriptions for the user.
*   `POST /api/subscriptions`: Add a new subscription.
*   `DELETE /api/subscriptions/{sub_id}`: Delete a specific subscription.
*   `GET /api/goals`: Get the user's financial goals.
*   `POST /api/goals`: Create or update a financial goal.

```