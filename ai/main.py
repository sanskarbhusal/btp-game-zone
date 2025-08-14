from fastapi import FastAPI
from dotenv import load_dotenv
import os
import pickle
import httpx
import pandas as pd
from fastapi import Request, HTTPException
import jwt
from fastapi.middleware.cors import CORSMiddleware



load_dotenv()




BACKEND_URL = os.getenv("BACKEND_URL")


app = FastAPI(
    title="Game Recommender API",
    description="An API that provides personalized game recommendations and finds similar games based on your preferences.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],       
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


#loading similar games
SIMILAR_MODEL_PATH = "./models/game_recommenderr.pkl"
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



# GETTING USER ID FROM JWT TOKEN

JWT_SECRET = os.getenv("JWT_SECRET", "your_secret_key")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")

def get_user_id_from_jwt(request: Request) -> str:
    """
    Extracts and decodes the JWT token from the 'auth-token' header to get the user_id.
    """
    token = request.headers.get("auth-token")
    # print(f"Received token: {token}")
    # print(f"headers: {request.headers}")
    if not token:
        raise HTTPException(status_code=401, detail="'auth-token' header missing")

    try:
        # payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        payload = jwt.decode(token, options={"verify_signature": False})
        user_id = payload.get("id")
        if not user_id:
            raise HTTPException(status_code=401, detail="User ID not found in token")
        return user_id
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


#HELPER FUNCTION TO GET SIMILAR GAMES

# def similar_game(title, k=5):
#     if title not in df["title"].values:
#         return "Game not found in the DATABASE"

#     index = df[df["title"] == title].index[0]
#     similarity_scores = list(enumerate(cosine_sim[index]))
#     similarity_scores[index] = (index,-1.0)
#     similarity_scores = sorted(similarity_scores, key=lambda x: x[1], reverse=True)[ : k + 1]
#     game_indices = [i[0] for i in similarity_scores]

#     return df.iloc[game_indices][['id','title']]

def similar_game(id, k):
    if id not in df["id"].values:
        return "Game not found in the database"


    index = df[df["id"] == id].index[0]  # It gives the index of the dataframe of that specific

    similarity_scores = list(enumerate(cosine_sim[index]))  #Lists the similarity of that game with other remaining game

    similarity_scores[index] = (index,-1.0)  #Deletes the self game index . Since the similarity of the game with the self is always highest

    similarity_scores = sorted(similarity_scores, key=lambda x: x[1], reverse=True)[ : k + 1] # Sorts the top k similar games

    game_indices = [i[0] for i in similarity_scores]  #Returns the index of the similar games

    return df.iloc[game_indices]['id'].tolist() #Rteunrs the IDs of the similar game .





@app.get("/similar/{game_id}")
def get_similar_games(game_id: int):
    similar_games = similar_game(game_id, k=4)  # Get top 5 similar games
    
    if isinstance(similar_games, str):
        return {'success':False, "error": similar_games}
    


    return {
        "success": True,
        "message": f"Similar games to '{game_id}'",
        "similar_games": similar_games
        }
    




async def user_details(user_id, token):
    # print(user_id)
    headers = {"auth-token": token}
    async with httpx.AsyncClient() as client:
        response1 = await client.get(f"{BACKEND_URL}/api/game/favorite/{user_id}")
        response2 = await client.get(f"{BACKEND_URL}/api/game/recently-played", headers=headers)
        # print("Response: ", response1, response2)
    if response1.status_code == 200 and response2.status_code == 200:
        return {
            "favorite_games": response1.json(),
            "recently_played_games": response2.json()
        }
    else:
        return None
    


# Weights value
WEIGHTS = {
    "liked": 1.8,
    "recent": 1.3
}

def recommend_for_you(liked_games, recent_games, top_n=10):
    # creates the series based on game ids and its total sim scores
    scores = pd.Series(0, index=df['id'], dtype=float)
    
    # Process liked games
    for game in liked_games:
        if game in df["id"]:
            scores += cosine_sim[df[df["id"]==game].index.item()] * WEIGHTS["liked"]

    # Process recently played games
    for game in recent_games:
        if game in df["id"]:
            scores += cosine_sim[df[df["id"]==game].index.item()] * WEIGHTS["recent"]

    # Remove already played games
    exclude = set(recent_games)
    scores = scores.drop(exclude, errors="ignore")

    
    # Sort by sim score
    top_ids = scores.sort_values(ascending=False).head(top_n).index
    # take top k games based on sim score
    recommendations = df.set_index('id').loc[top_ids].reset_index()["id"]
    # Return top N with details
    return list(recommendations)

@app.get("/recommended")
async def get_recommended_games(request:Request):

    userId = get_user_id_from_jwt(request)  # Extract user_id from JWT token
    if userId is None:
        raise HTTPException(status_code=403, detail="Unauthorized access to user data")
    token = request.headers.get("auth-token")
    user_data = await user_details(userId, token)  # user data will have two arrays 1. favorite games 2. recently played games

    if user_data is None:
        return {"success":False,"error": "User not found or unable to fetch user data."}

    favorite_games = user_data["favorite_games"]
    recently_played_games = user_data["recently_played_games"]

    fav_ids = [game["id"] for game in favorite_games]
    rec_ids = [game["id"] for game in recently_played_games]

    recommend_games = recommend_for_you(fav_ids, rec_ids, top_n=5)


    # print(f"Favorite Game IDs: {fav_ids}")
    # print(f"Recently Played Game IDs: {rec_ids}")



    return {
            "success": True,
            "recommended_games": recommend_games
            }