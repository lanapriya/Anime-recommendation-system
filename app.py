from flask import Flask, render_template, request, jsonify, redirect, session
from ml_model import recommend_similar
import requests
import sqlite3

app = Flask(__name__)
app.secret_key = "anime_secret_key"

# ---------------- DATABASE ----------------
def init_db():
    conn = sqlite3.connect('database/anime.db')
    cursor = conn.cursor()

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS favorites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT UNIQUE,
            image_url TEXT,
            score REAL
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mood TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            email TEXT UNIQUE,
            password TEXT
        )
    ''')

    conn.commit()
    conn.close()

init_db()

# ---------------- SAFE API FETCH ----------------
def fetch_anime(url):

    try:
        response = requests.get(
            url,
            headers={"User-Agent": "Mozilla/5.0"},
            timeout=10
        )

        data = response.json().get("data", [])

        if len(data) == 0:
            raise Exception("Empty API")

        return data

    except:

        print("API FAILED → USING FALLBACK")

        return [

            {
                "mal_id": 1,
                "title": "Naruto",
                "score": 8.5,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/13/17405.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "QczGoCmX-pI"
                }
            },

            {
                "mal_id": 2,
                "title": "Attack on Titan",
                "score": 9.0,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/10/47347.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "MGRm4IzK1SQ"
                }
            },

            {
                "mal_id": 3,
                "title": "Demon Slayer",
                "score": 8.7,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/1286/99889.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "VQGCKyvzIM4"
                }
            },

            {
                "mal_id": 4,
                "title": "One Piece",
                "score": 8.9,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/6/73245.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "S8_YwFLCh4U"
                }
            },

            {
                "mal_id": 5,
                "title": "Death Note",
                "score": 9.0,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/9/9453.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "NlJZ-YgAt-c"
                }
            },

            {
                "mal_id": 6,
                "title": "Jujutsu Kaisen",
                "score": 8.8,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/1171/109222.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "4A_X-Dvl0ws"
                }
            },

            {
                "mal_id": 7,
                "title": "Spy x Family",
                "score": 8.6,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/1441/122795.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "ofXigq9aIpo"
                }
            },

            {
                "mal_id": 8,
                "title": "Chainsaw Man",
                "score": 8.7,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/1806/126216.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "eyonP1AgC0k"
                }
            },

            {
                "mal_id": 9,
                "title": "Tokyo Ghoul",
                "score": 8.0,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/1498/134443.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "vGuQeQsoRgU"
                }
            },

            {
                "mal_id": 10,
                "title": "Your Name",
                "score": 8.9,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/5/87048.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "xU47nhruN-Q"
                }
            },

            {
                "mal_id": 11,
                "title": "Bleach",
                "score": 8.2,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/3/40451.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "78WIYzX_m98"
                }
            },

            {
                "mal_id": 12,
                "title": "Blue Lock",
                "score": 8.4,
                "images": {
                    "jpg": {
                        "large_image_url":
                        "https://cdn.myanimelist.net/images/anime/1258/126929.jpg"
                    }
                },
                "trailer": {
                    "youtube_id": "IVsII3dLbWc"
                }
            }

        ]
# ---------------- AUTH ----------------
@app.route("/login")
def login_page():
    return render_template("login.html")

@app.route("/signup", methods=["POST"])
def signup():
    data = request.get_json()
    try:
        conn = sqlite3.connect('database/anime.db')
        cursor = conn.cursor()

        cursor.execute(
            "INSERT INTO users (username,email,password) VALUES (?,?,?)",
            (data["username"], data["email"], data["password"])
        )

        conn.commit()
        conn.close()

        return jsonify({"status": "success", "message": "Account created"})
    except:
        return jsonify({"status": "error", "message": "User already exists"})

@app.route("/login_user", methods=["POST"])
def login_user():
    data = request.get_json()

    conn = sqlite3.connect('database/anime.db')
    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM users WHERE email=? AND password=?",
        (data["email"], data["password"])
    )

    user = cursor.fetchone()
    conn.close()

    if user:
        session["user"] = user[1]
        return jsonify({"status": "success"})
    else:
        return jsonify({"status": "error", "message": "Invalid login"})

@app.route("/logout")
def logout():
    session.pop("user", None)
    return redirect("/login")

@app.route("/")
def home():
    if "user" not in session:
        return redirect("/login")
    return render_template("index.html")

# ---------------- API ROUTES ----------------
@app.route("/top-anime")
def top_anime():

    return jsonify(
        fetch_anime(
            "https://api.jikan.moe/v4/top/anime?limit=12"
        )
    )
@app.route("/genre_page/<int:genre_id>")
def genre_page(genre_id):

    try:
        url = f"https://api.jikan.moe/v4/anime?genres={genre_id}"
        data = requests.get(url).json()
        anime_list = data.get("data", [])
    except:
        anime_list = []

    return render_template("genre.html", anime_list=anime_list)

@app.route("/mood_page/<string:mood>")
def mood_page(mood):

    mood_map = {
        "happy": 4,
        "sad": 8,
        "excited": 1,
        "relaxed": 36
    }

    genre_id = mood_map.get(mood, 1)

    try:
        url = f"https://api.jikan.moe/v4/anime?genres={genre_id}"
        data = requests.get(url).json()
        anime_list = data.get("data", [])
    except:
        anime_list = []

    return render_template("mood.html", anime_list=anime_list, mood=mood)

# ---------------- FAVORITES ----------------
@app.route('/favorites')
def get_favorites():
    conn = sqlite3.connect('database/anime.db')
    cursor = conn.cursor()

    cursor.execute("SELECT title, image_url, score FROM favorites")
    rows = cursor.fetchall()

    conn.close()

    return jsonify([
        {"title": r[0], "image_url": r[1], "score": r[2]} for r in rows
    ])

@app.route('/add_favorite', methods=['POST'])
def add_favorite():

    data = request.get_json()
    title = data.get('title')
    image = data.get('image')
    score = data.get('score')

    conn = sqlite3.connect('database/anime.db')
    cursor = conn.cursor()

    # check if already exists
    cursor.execute("SELECT * FROM favorites WHERE title=?", (title,))
    exists = cursor.fetchone()

    if exists:
        # remove if exists (toggle OFF)
        cursor.execute("DELETE FROM favorites WHERE title=?", (title,))
        conn.commit()
        conn.close()
        return jsonify({"status": "removed"})
    else:
        # add if not exists (toggle ON)
        cursor.execute(
            "INSERT INTO favorites (title, image_url, score) VALUES (?, ?, ?)",
            (title, image, score)
        )
        conn.commit()
        conn.close()
        return jsonify({"status": "added"})

@app.route('/remove_favorite', methods=['POST'])
def remove_favorite():
    data = request.get_json()

    conn = sqlite3.connect('database/anime.db')
    cursor = conn.cursor()
    cursor.execute("DELETE FROM favorites WHERE title=?", (data['title'],))
    conn.commit()
    conn.close()

    return jsonify({"message": "Removed"})

@app.route('/clear_favorites', methods=['POST'])
def clear_favorites():
    conn = sqlite3.connect('database/anime.db')
    cursor = conn.cursor()
    cursor.execute("DELETE FROM favorites")
    conn.commit()
    conn.close()

    return jsonify({"message": "Cleared"})

@app.route("/favorites_page")
def favorites_page():
    return render_template("favorites.html")

# ---------------- HISTORY ----------------
@app.route('/history')
def get_history():
    conn = sqlite3.connect('database/anime.db')
    cursor = conn.cursor()

    cursor.execute("SELECT mood, timestamp FROM history ORDER BY timestamp DESC")
    rows = cursor.fetchall()
    conn.close()

    return jsonify([
        {"mood": r[0], "time": r[1]} for r in rows
    ])

@app.route('/add_history', methods=['POST'])
def add_history():

    data = request.get_json()

    conn = sqlite3.connect('database/anime.db')
    cursor = conn.cursor()

    cursor.execute(
        "INSERT INTO history (mood) VALUES (?)",
        (data['title'],)
    )

    conn.commit()
    conn.close()

    return jsonify({"status":"success"})

@app.route("/history_page")
def history_page():
    return render_template("history.html")


@app.route('/clear_history', methods=['POST'])
def clear_history():
    conn = sqlite3.connect('database/anime.db')
    cursor = conn.cursor()
    cursor.execute("DELETE FROM history")
    conn.commit()
    conn.close()

    return jsonify({"message": "Cleared"})

# ---------------- ML ----------------
@app.route('/ml_recommend/<string:title>')
def ml_recommend(title):
    return jsonify({"recommendations": recommend_similar(title)})

# ---------------- PAGES ----------------
@app.route("/anime/<int:anime_id>")
def anime_details(anime_id):

    try:
        url = f"https://api.jikan.moe/v4/anime/{anime_id}"
        response = requests.get(url, timeout=5).json()
        anime = response.get("data", {})

    except:
        anime = {
            "title": "Demo Anime",
            "score": 8.5,
            "episodes": 24,
            "synopsis": "Demo fallback anime",
            "trailer": {"youtube_id": "MGRm4IzK1SQ"}
        }

    return render_template("anime_details.html", anime=anime)

@app.route("/genres")
def genres():
    return render_template("genres.html")

@app.route("/moods")
def moods():
    return render_template("moods.html")

@app.route("/foryou")
def for_you():

    conn = sqlite3.connect('database/anime.db')
    cursor = conn.cursor()

    # Get favorite anime titles
    cursor.execute("SELECT title FROM favorites")
    favs = cursor.fetchall()

    conn.close()

    recommendations = []

    # ML recommendations from favorites
    for fav in favs:
        title = fav[0]

        try:
            recs = recommend_similar(title)

            for r in recs:
                if r not in recommendations and r.lower() != title.lower():
                    recommendations.append(r)

        except:
            pass

    # fallback
    if len(recommendations) == 0:
        recommendations = recommend_similar("Naruto")

    # limit
    recommendations = recommendations[:12]

    anime_cards = []

    for name in recommendations:

        try:
            url = f"https://api.jikan.moe/v4/anime?q={name}&limit=1"

            response = requests.get(
                url,
                headers={"User-Agent":"Mozilla/5.0"},
                timeout=5
            )

            data = response.json().get("data", [])

            if data:
                anime_cards.append(data[0])

        except:
            pass

    return render_template(
        "foryou.html",
        anime_list=anime_cards
    )
       
@app.route("/similar/<string:title>")
def similar_page(title):

    recs = recommend_similar(title)

    anime_list = []

    for name in recs:
        try:
            url = f"https://api.jikan.moe/v4/anime?q={name}&limit=1"
            res = requests.get(url, timeout=5).json()

            if res["data"]:
                anime_list.append(res["data"][0])

        except:
            continue

    return render_template("similar.html", anime_list=anime_list, title=title)

@app.route("/search/<query>")
def search(query):

    try:
        url = f"https://api.jikan.moe/v4/anime?q={query}&limit=10"
        data = requests.get(url).json()

        return jsonify(data.get("data", []))

    except:
        return jsonify([])

@app.route("/anime_search/<title>")
def anime_search(title):

    url = f"https://api.jikan.moe/v4/anime?q={title}&limit=1"
    data = requests.get(url).json()

    if data["data"]:
        mal_id = data["data"][0]["mal_id"]
        return redirect(f"/anime/{mal_id}")
    else:
        return "Anime not found"
    
@app.route("/search_page/<query>")
def search_page(query):

    try:
        url = f"https://api.jikan.moe/v4/anime?q={query}&limit=20"
        data = requests.get(url).json()
        anime_list = data.get("data", [])
    except:
        anime_list = []

    return render_template(
        "search.html",
        anime_list=anime_list,
        query=query
    )
# ---------------- RUN ----------------
if __name__ == "__main__":
    app.run(debug=True)