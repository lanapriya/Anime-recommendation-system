window.addEventListener("DOMContentLoaded", () => {

    if(localStorage.getItem("theme") === "light"){
        document.body.classList.add("light-mode");
    }

});

async function getAnime() {
    const response = await fetch("/top-anime");
    const data = await response.json();
    displayAnime(data);
}

// ---------------- DISPLAY ANIME ----------------
function displayAnime(animeList) {

    const container = document.getElementById("anime-container");

    if(!container) return;

    container.innerHTML = "";

    animeList.forEach(anime => {

        const fallbackTrailers = {
            "Attack on Titan":"MGRm4IzK1SQ",
            "Demon Slayer":"VQGCKyvzIM4",
            "Jujutsu Kaisen":"4A_X-Dvl0ws",
            "Spy x Family":"ofXigq9aIpo",
            "Chainsaw Man":"eyonP1AgC0k"
        };
        
        const youtubeId =
        anime.trailer?.youtube_id ||
        fallbackTrailers[anime.title?.trim()] ||
        "MGRm4IzK1SQ";

        const trailerUrl = youtubeId
    ? `https://www.youtube.com/embed/${youtubeId}?rel=0`
    : "";

        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <img src="${anime.images.jpg.large_image_url}">
            
            <h3>${anime.title}</h3>
            
            <p>⭐ ${anime.score || "N/A"}</p>

            <button onclick="window.location.href='/anime_search/${anime.title}'">
            View Details
            </button>

        <button onclick="openTrailer('${youtubeId}')">
        ▶ Trailer
        </button>

<button 
    class="fav-btn"
    data-title="${anime.title}"
    data-image="${anime.images.jpg.large_image_url}"
    data-score="${anime.score}"
    >
    🤍
    </button>

            <a href="/similar/${anime.title}">
                <button>Similar</button>
            </a>
        `;

        container.appendChild(card);
    });

    markFavorites();
}

async function liveSearch() {

    const query = document.getElementById("searchInput").value;

    if (query.length < 1) {
        document.getElementById("searchResults").innerHTML = "";
        return;
    }

    const res = await fetch(`/search/${query}`);
    const data = await res.json();

    const box = document.getElementById("searchResults");
    box.innerHTML = "";

    if (data.length === 0) {
        box.innerHTML = "<div>No results</div>";
        return;
    }

    data.slice(0, 5).forEach(anime => {
        box.innerHTML += `
            <div onclick="goToAnime(${anime.mal_id})">
                ${anime.title}
            </div>
        `;
    });
}

function goToDetails(title, id){

    fetch('/add_history', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({title})
    });

    window.location.href = "/anime/" + id;
}

function searchAnime(){

    const query = document.getElementById("searchInput").value;

    if(!query){
        alert("Enter anime name");
        return;
    }

    window.location.href = `/search_page/${query}`;
}
// ---------------- HERO TRAILER ----------------
async function loadHeroTrailer(){

    try{

        const res = await fetch("/top-anime");
        const data = await res.json();

        // ONLY anime with youtube trailer
        const valid = data.filter(anime =>
            anime.trailer &&
            anime.trailer.youtube_id &&
            anime.trailer.youtube_id !== null
        );

        // fallback if API fails
        const fallback = [
            "MGRm4IzK1SQ", // AOT
            "VQGCKyvzIM4", // Demon Slayer
            "d6kBeJjTGnY", // Naruto
            "S8_YwFLCh4U"  // One Piece
        ];

        let trailerId = "";

        if(valid.length > 0){

            const random =
                valid[Math.floor(Math.random() * valid.length)];

            trailerId = random.trailer.youtube_id;

        }else{

            trailerId =
                fallback[Math.floor(Math.random()*fallback.length)];
        }

        document.getElementById("heroTrailer").src =
            `https://www.youtube.com/embed/${trailerId}?autoplay=1&mute=1`;

    }catch(err){

        console.log(err);

        document.getElementById("heroTrailer").src =
            `https://www.youtube.com/embed/MGRm4IzK1SQ?autoplay=1&mute=1`;
    }
}

// ---------------- TOP ANIME ----------------
async function loadTopAnime() {
    const res = await fetch("/top-anime");
    const data = await res.json();

    displayAnime(data.slice(0, 12));
}

// ---------------- FAVORITES ----------------
function toggleFavorite(btn, title, image, score){

    if(btn.innerText === "🤍"){
        btn.innerText = "❤️";

        fetch('/add_favorite', {
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body: JSON.stringify({title, image, score})
        });

    } else {
        btn.innerText = "🤍";

        fetch('/remove_favorite', {
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body: JSON.stringify({title})
        });
    }
}

function openTrailer(youtubeId){

    if(!youtubeId){
        alert("Trailer not available");
        return;
    }

    const modal = document.getElementById("trailerModal");
    const frame = document.getElementById("trailerFrame");

    frame.src =
    `https://www.youtube.com/embed/${youtubeId}?autoplay=1`;

    modal.style.display = "flex";
}

function closeTrailer(){

    document.getElementById("trailer-modal").style.display = "none";

    document.getElementById("trailer-frame").src = "";
}

async function markFavorites(){

    const res = await fetch('/favorites');
    const favs = await res.json();

    const titles = favs.map(f => f.title);

    document.querySelectorAll(".fav-btn").forEach(btn => {

        const title = btn.dataset.title;

        if(titles.includes(title)){
            btn.innerText = "❤️";
        }
    });
}

function addToFavorites(title, image, score) {
    fetch('/add_favorite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, image, score })
    })
    .then(res => res.json())
    .then(data => alert(data.message));
}

function displayFavorites(favorites) {

    const container = document.getElementById("anime-container");
    container.innerHTML = "";

    if (!favorites || favorites.length === 0) {
        container.innerHTML = "<h2>No favorites yet</h2>";
        return;
    }

    favorites.forEach(anime => {

        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <img src="${anime.image_url}">
            <h3>${anime.title}</h3>
            <p>⭐ ${anime.score}</p>

            <button onclick="window.location.href='/anime_search/${anime.title}'">
                View Details
            </button>

            <button onclick="removeFavorite('${anime.title}')">
                ❌ Remove
            </button>
        `;

        container.appendChild(card);
    });
}

function searchFromFavorite(title){

    fetch(`/search/${title}`)
    .then(res => res.json())
    .then(data => {
        if(data.length > 0){
            window.location.href = "/anime/" + data[0].mal_id;
        } else {
            alert("Details not found");
        }
    });
}

function loadFavorites() {

    console.log("Loading favorites...");

    fetch('/favorites')
        .then(response => response.json())
        .then(data => {
            console.log("DATA:", data);  
            displayFavorites(data);
        })
        .catch(err => console.log("ERROR:", err));
}

function removeFavorite(title){

    fetch('/remove_favorite', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({title})
    })
    .then(() => loadFavorites());
}

function clearFavorites(){

    fetch('/clear_favorites', { method: 'POST' })
    .then(() => loadFavorites());
}

// ---------------- SIMILAR ----------------
function getSimilarAnime(title) {

    fetch(`/ml_recommend/${title}`)
    .then(res => res.json())
    .then(data => {

        const container = document.getElementById("anime-container");
        container.innerHTML = "<h2>Similar Anime</h2>";

        data.recommendations.forEach(name => {

            const card = document.createElement("div");
            card.classList.add("card");

            card.innerHTML = `
                <img src="https://via.placeholder.com/200">
                <h3>${name}</h3>
            `;

            container.appendChild(card);
        });
    });
}

function displayHistory(history) {

    const container = document.getElementById("anime-container");
    container.innerHTML = "<h2>History</h2>";

    if (history.length === 0) {
        container.innerHTML += "<p>No history yet</p>";
        return;
    }
    

    history.forEach(item => {
        container.innerHTML += `
            <div class="card">
                <h3>${item.mood}</h3>
                <p>${item.time}</p>
            </div>
        `;
    });

    container.innerHTML += `
        <button onclick="clearHistory()">Clear History</button>
        <br><br>
        <button onclick="history.back()">⬅ Back</button>
    `;
}

function loadHistory(){

    fetch('/history')
    .then(res => res.json())
    .then(data => {

        const container = document.getElementById("anime-container");

        if(!container) return;

        container.innerHTML = "";

        if(data.length === 0){

            container.innerHTML = "<h2>No history yet</h2>";
            return;
        }

        data.forEach(item => {

            container.innerHTML += `
                <div class="card">
                    <h3>${item.mood}</h3>
                    <p>${item.time}</p>
                </div>
            `;
        });
    });
}

function clearHistory(){

    fetch('/clear_history', {
        method:'POST'
    })
    .then(() => loadHistory());
}

// Trailer click
document.addEventListener("click", function(e){

    if(e.target.classList.contains("trailer-btn")){

        const trailerId = e.target.dataset.trailer;

        if(!trailerId){
            alert("Trailer not available");
            return;
        }

        window.open(
            `https://www.youtube.com/watch?v=${trailerId}`,
            "_blank"
        );
    }
});

// Favorite click
document.addEventListener("click", function(e){

    if(e.target.classList.contains("fav-btn")){

        const btn = e.target;

        const title = btn.dataset.title;
        const image = btn.dataset.image;
        const score = btn.dataset.score;

        fetch('/add_favorite', {
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body: JSON.stringify({title, image, score})
        })
        .then(res => res.json())
        .then(data => {

            if(data.status === "added"){
                btn.innerText = "❤️";
            }else{
                btn.innerText = "🤍";
            }
        });
    }
});

// ---------------- CHATBOT ----------------
function toggleChat(){
    const body = document.getElementById("chatBody");
    body.style.display = body.style.display === "block" ? "none" : "block";
}

function sendMessage(){

    const input = document.getElementById("chatInput");
    const msg = input.value.trim();

    if(msg === "") return;

    const lower = msg.toLowerCase();

    const chat = document.getElementById("chatMessages");

    // USER MESSAGE
    chat.innerHTML += `
        <p class="user-msg">${msg}</p>
    `;

    let reply = "";

    // greetings
    if(lower.includes("hi") || lower.includes("hello")){
        const greetings = [
            "Hey 👋 How's your anime mood today?",
            "Hello ✨ Need anime recommendations?",
            "Hi 😄 What kind of anime are you looking for?"
        ];
        reply = greetings[Math.floor(Math.random()*greetings.length)];
    }

    // emotions
    else if(lower.includes("sad") || lower.includes("depressed")){
        const sadAnime = [
            "You should try Your Lie in April 😢",
            "I recommend A Silent Voice for emotional storytelling 💙",
            "Clannad After Story is deeply emotional."
        ];
        reply = sadAnime[Math.floor(Math.random()*sadAnime.length)];
    }

    // romance
    else if(lower.includes("romance") || lower.includes("love")){
        const romance = [
            "Horimiya is wholesome and beautiful 💖",
            "Your Name is a must watch romance movie ✨",
            "Try Toradora for classic romance anime."
        ];
        reply = romance[Math.floor(Math.random()*romance.length)];
    }

    // action
    else if(lower.includes("action") || lower.includes("fight")){
        const action = [
            "Attack on Titan is peak action 🔥",
            "Jujutsu Kaisen has amazing animation ⚔️",
            "Demon Slayer is visually stunning."
        ];
        reply = action[Math.floor(Math.random()*action.length)];
    }

    // comedy
    else if(lower.includes("funny") || lower.includes("comedy")){
        const comedy = [
            "Spy x Family is super fun 😄",
            "Try Grand Blue for crazy comedy 😂",
            "Nichijou is random and hilarious."
        ];
        reply = comedy[Math.floor(Math.random()*comedy.length)];
    }

    // best anime
    else if(lower.includes("best anime")){
        reply =
        "Top rated anime include Fullmetal Alchemist Brotherhood, Attack on Titan and Steins Gate ⭐";
    }

    // recommendation
    else if(lower.includes("recommend")){
        const recs = [
            "Try Vinland Saga 🔥",
            "You may enjoy Death Note 🧠",
            "Hunter x Hunter is highly recommended ✨",
            "Try Cyberpunk Edgerunners ⚡"
        ];
        reply = recs[Math.floor(Math.random()*recs.length)];
    }

    // thanks
    else if(lower.includes("thank")){
        reply = "You're welcome 💙";
    }

    // bye
    else if(lower.includes("bye")){
        reply = "Bye 👋 Enjoy your anime journey!";
    }

    // fallback AI-like response
    else{

        const smartReplies = [
            `Interesting question about "${msg}" 🤔`,
            `I think "${msg}" could match several anime genres ✨`,
            `That's a good topic! Try exploring similar anime recommendations.`,
            `AnimeVerse AI is still learning 😄 but I suggest checking top anime.`,
            `You can use search for "${msg}" and discover related anime.`
        ];

        reply =
        smartReplies[Math.floor(Math.random()*smartReplies.length)];
    }

    // typing effect
    setTimeout(() => {

        chat.innerHTML += `
            <p class="bot-msg">${reply}</p>
        `;

        chat.scrollTop = chat.scrollHeight;

    }, 600);

    input.value = "";
}

// ---------------- NAVIGATION ----------------
function showGenres() {
    document.getElementById("dynamic-section").innerHTML = `
        <h2>Select Genre</h2>
        <button onclick="goGenre(1)">Action</button>
        <button onclick="goGenre(22)">Romance</button>
        <button onclick="goGenre(4)">Comedy</button>
        <button onclick="goGenre(14)">Fantasy</button>
        <button onclick="goGenre(10)">Horror</button>
    `;
}

function goGenre(id){
    window.location.href = "/genre_page/" + id;
}

function showMoods() {
    document.getElementById("dynamic-section").innerHTML = `
        <h2>Select Mood</h2>
        <button onclick="goMood('happy')">Happy</button>
        <button onclick="goMood('sad')">Sad</button>
        <button onclick="goMood('excited')">Excited</button>
        <button onclick="goMood('relaxed')">Relaxed</button>
    `;
}

function goMood(mood){

    fetch('/add_history', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ mood })
    });

    window.location.href = "/mood_page/" + mood;
}

window.addEventListener("DOMContentLoaded", () => {

    // APPLY SAVED THEME TO EVERY PAGE
    if (localStorage.getItem("theme") === "light") {
        document.body.classList.add("light-mode");
    }

    const btn = document.getElementById("themeToggle");

    if (btn) {

        if (document.body.classList.contains("light-mode")) {
            btn.innerText = "🌙";
        }

        btn.onclick = () => {

            document.body.classList.toggle("light-mode");

            if (document.body.classList.contains("light-mode")) {
                localStorage.setItem("theme", "light");
                btn.innerText = "🌙";
            } else {
                localStorage.setItem("theme", "dark");
                btn.innerText = "☀️";
            }
        };
    }
});

const dropdown = document.querySelector(".dropdown");

if(dropdown){

    dropdown.addEventListener("click", function(e){

        e.stopPropagation();

        dropdown.classList.toggle("active");
    });

    document.addEventListener("click", function(){

        dropdown.classList.remove("active");
    });
}

// ---------------- INIT ----------------
window.onload = function () {

    // HOME PAGE ONLY
    if(document.getElementById("heroTrailer")){
        loadHeroTrailer();
    }

    // ONLY IF anime container exists AND not history/favorites
    if(
        document.getElementById("anime-container") &&
        !window.location.pathname.includes("history_page") &&
        !window.location.pathname.includes("favorites_page") &&
        !window.location.pathname.includes("search_page")
    ){
        loadTopAnime();
    }
};