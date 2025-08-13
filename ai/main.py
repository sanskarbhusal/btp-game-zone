from fastapi import FastAPI
import requests
from dotenv import load_dotenv
import os
import pickle
import httpx


load_dotenv()


BACKEND_URL = os.getenv("BACKEND_URL")


app = FastAPI(
    title="Game Recommender API",
    description="An API that provides personalized game recommendations and finds similar games based on your preferences.",
    version="1.0.0"
)


#loading similar games
SIMILAR_MODEL_PATH = "./models/game_recommender.pkl"
with open(SIMILAR_MODEL_PATH, "rb") as f:
    data = pickle.load(f)

vectorizer = data["vectorizer"]
cosine_sim = data["cosine_sim"]
df = data["df"]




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



#HELPER FUNCTION TO GET SIMILAR GAMES

def similar_game(title, k=5):
    if title not in df["title"].values:
        return "Game not found in the DATABASE"

    index = df[df["title"] == title].index[0]
    similarity_scores = list(enumerate(cosine_sim[index]))
    similarity_scores[index] = (index,-1.0)
    similarity_scores = sorted(similarity_scores, key=lambda x: x[1], reverse=True)[ : k + 1]
    game_indices = [i[0] for i in similarity_scores]

    return df.iloc[game_indices][['id','title']]




@app.get("/similar/{game_title}")
def get_similar_games(game_title: str):
    similar_games = similar_game(game_title)
    
    if isinstance(similar_games, str):
        return {"error": similar_games}
    
    ids_list = similar_games["id"].tolist()

    return {
        "success": True,
        "message": f"Similar games to '{game_title}'",
        "similar_games": ids_list
        }
    




async def user_details(user_id):
    async with httpx.AsyncClient() as client:
        response1 = await client.get(f"{BACKEND_URL}/api/game/favorite/{user_id}")
        response2 = await client.get(f"{BACKEND_URL}/api/game/recently-played/{user_id}")
    if response1.status_code == 200 and response2.status_code == 200:
        return {
            "favorite_games": response1.json(),
            "recently_played_games": response2.json()
        }
    else:
        return None

@app.get("/recommended/{user_id}")
async def get_recommended_games(user_id: str):
    user_data = await user_details(user_id)  # user data will have two arrays 1. favorite games 2. recently played games
    
    if user_data is None:
        return {"error": "User not found or unable to fetch user data."}

    favorite_games = user_data["favorite_games"]
    recently_played_games = user_data["recently_played_games"]

    fav_ids = [game["id"] for game in favorite_games]
    rec_ids = [game["id"] for game in recently_played_games]

    # print(f"Favorite Game IDs: {fav_ids}")
    # print(f"Recently Played Game IDs: {rec_ids}")



    return {"userid": user_id,
            "favorite_games": favorite_games,
            "recently_played_games": recently_played_games,
            "message": "User data fetched successfully",
            "success": True
            }