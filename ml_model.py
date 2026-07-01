import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Load dataset
df = pd.read_csv("dataset/anime_dataset.csv")

# Fill missing genres
df["genre"] = df["genre"].fillna("")

# Fill missing ratings (use 0)
df["rating"] = df["rating"].fillna(0)

# Fill missing members (popularity)
df["members"] = df["members"].fillna(0)

# TF-IDF vector for genres
vectorizer = TfidfVectorizer(stop_words="english")
genre_matrix = vectorizer.fit_transform(df["genre"])

# Cosine similarity on genres
genre_similarity = cosine_similarity(genre_matrix, genre_matrix)

def recommend_similar(title):
    title_lower = title.lower()
    
    if title_lower not in df["name"].str.lower().values:
        return df.sample(6)["name"].tolist()

    index = df[df["name"].str.lower() == title_lower].index[0]

    # Get genre similarity scores
    scores = list(enumerate(genre_similarity[index]))

    # Sort by similarity
    scores = sorted(scores, key=lambda x: x[1], reverse=True)[1:50]  # top 50 similar by genre

    # Now weigh by rating and popularity
    weighted_scores = []
    for i, sim in scores:
        rating = df.iloc[i]["rating"]
        members = df.iloc[i]["members"]
        weight = sim * (1 + rating/10) * (1 + members/100000)  # simple weighted score
        weighted_scores.append((i, weight))

    # Sort by weighted score
    weighted_scores = sorted(weighted_scores, key=lambda x: x[1], reverse=True)

    # Take top 5
    recommendations = [df.iloc[i]["name"] for i, _ in weighted_scores[:5]]

    return recommendations