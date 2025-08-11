from fastapi import FastAPI
import requests
from dotenv import load_dotenv
import os
import pickle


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
    



@app.get("/recommended/{user_id}")
def get_recommended_games(user_id:str):
    return {"userid":user_id}
    
    