from fastapi import FastAPI
import requests
from dotenv import load_dotenv
import os


load_dotenv()


BACKEND_URL = os.getenv("BACKEND_URL")


app = FastAPI(
    title="Game Recommender API",
    description="An API that provides personalized game recommendations and finds similar games based on your preferences.",
    version="1.0.0"
)

@app.get("/")
def read_root():
    return {
        "message": "Welcome to the Game Recommender API!",
        "description": "Use this API to get personalized game recommendations and discover similar games.",
        "endpoints": {
            "GET /recommend/{profile_id}": "Get top recommended games based on user preferences",
            "GET /similar/{game_id}": "Get games similar to a given game ID",
        },
        "docs": "/docs",
        "redoc": "/redoc"
    }



#function to fetch all games from the database using API
def fetch_all_games():
    response = requests.get(f"{BACKEND_URL}/api/game")
    if response.status_code == 200:
        return response.json()
    return {"error": "Failed to fetch games"}



@app.get("/similar/{game_id}")
def get_similar_games(game_id: str):
    all_games = fetch_all_games()
    if "error" in all_games:
        return {"error": "Failed to fetch games"}

    # Placeholder for actual recommendation logic
    similar_games = [
        game for game in all_games if game["id"] != game_id
    ][:3]  # Get top 3 similar games

    return {"game_id": game_id, "similar_games": similar_games}



@app.get("/recommended/{user_id}")
def get_recommended_games(user_id:str):
    return {"userid":user_id}
    
    