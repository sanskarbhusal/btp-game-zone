# 🎮 Game Recommender API

A simple **FastAPI**-based API for personalized game recommendations and finding similar games by ID.

## Features

- Find similar games by **game ID**.
- Get personalized recommendations based on **user preferences**.
- Interactive API documentation at:
- `/docs` (Swagger UI)
- `/redoc` (ReDoc)
- ⚡ Lightweight and easy to deploy.

---

## Requirements

- **Python** 3.8 or higher
- **pip** (Python package manager)

---

## Installation & Setup

### 1 Clone the Repository

```bash
git clone https://github.com/yourusername/game-recommender-api.git
cd game-recommender-api
```

### 2 Set Up a Virtual Environment

```bash
python -m venv venv
```

Activate the virtual environment:
**Linux/Mac:**

```bash
source venv/bin/activate
```

**Windows:**

```bash
venv\Scripts\activate
```

### 3 Install Dependencies

```bash
pip install -r requirements.txt
```

### 4 Configure Environment Variables

Create a `.env` file in the project root:

```
BACKEND_URL=your_backend_url_here
```

---

## ▶ Running the API

**Development Mode (auto-reload):**

```bash
uvicorn main:app --reload
```

**Production Mode:**

```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

API will be available at:
📍 [http://localhost:8000](http://localhost:8000)

---

## API Endpoints

### 1. **Root Endpoint**

**GET /**

**Response:**

```json
{
  "message": "Welcome to the Game Recommender API!",
  "description": "Use this API to get personalized game recommendations and discover similar games.",
  "endpoints": {
    "GET /recommended/{user_id}": "Get top recommended games for a user",
    "GET /similar/{game_id}": "Get games similar to a given game ID"
  },
  "docs": "/docs",
  "redoc": "/redoc"
}
```

---

### 2. **Get Similar Games**

**GET /similar/{game_id}**

**Example:**

```bash
curl http://localhost:8000/similar/123
```

**Response:**

```json
{
  "success": true,
  "message": "Similar games to '123'",
  "similar_games": [25, 1, 9, 27]
}
```

**Error Response:**

```json
{
  "success": false,
  "error": "Game not found in the database"
}
```

---

### 3. **Get Recommended Games**

**GET /recommended**

```json
{
  "headers": {
    "auth-token": "your_token_here"
  }
}
```

**Example:**

```bash
curl http://localhost:8000/recommended
```

**Response:**

```json
{
  "success": true,
  "recommended_games": [10, 15, 20, 25, 30]
}
```

**Error Response:**

```json
{
  "success": false,
  "error": "User not found or unable to fetch user data."
}
```

---

## Notes

- The API uses a pre-trained model (`game_recommender.pkl`) for **game similarity calculations**.
- Ensure the `BACKEND_URL` in the `.env` file points to a valid backend for fetching user data.
- The recommendation system prioritizes:

  - Liked games **(weight: 1.8)**
  - Recently played games **(weight: 1.3)**

---
