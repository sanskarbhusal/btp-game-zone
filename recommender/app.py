from fastapi import FastAPI, BackgroundTasks
import pandas as pd
import numpy as np
import pickle

app = FastAPI()

csv_file_path = "data/Game Details Processed.csv"
df = pd.read_csv(csv_file_path)

cosine_sim = pickle.load(open("similarities/cosine_sim.pkl", "rb"))
fuzzy_sim = pickle.load(open("similarities/fuzzy_similarity_matrix.pkl", "rb"))

# Converting to the same scale for both
cosine_sim = cosine_sim * 1000

@app.get("/recommend")
def recommend(game_id: int, background_tasks: BackgroundTasks):
    if game_id not in df['id'].values:
        return {"error": "Game not found"}

    game_idx = df.index[df['id'] == game_id].tolist()[0]

    cos_scores = np.array(cosine_sim[game_idx])
    fuzzy_scores = np.array(fuzzy_sim[game_idx])
    combined_scores = 0.7 * cos_scores + 0.3 * fuzzy_scores

    recommended_indices = np.argsort(combined_scores)[::-1]
    recommended_indices = [idx for idx in recommended_indices if idx != game_idx][:5]

    recommended_ids = df.iloc[recommended_indices]['id'].tolist()
    return {"recommendations": recommended_ids}
