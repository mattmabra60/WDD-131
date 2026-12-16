
const STORAGE_KEY = "songs";
const form = document.getElementById("song-form");
const songList = document.getElementById("song-list");

// Get songs from localStorage
function getSongs() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

// Save a new song
function saveSongs(title, artist) {
    const songs = getSongs();

    const song = {
        id: "song-" + Date.now(),
        title,
        artist
    };

    songs.push(song);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
}

// Remove a song
function removeSongs(id) {
    const songs = getSongs();

    const updatedSongs = songs.filter((song) => song.id !== id);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSongs));

    renderSongs();
}

// Display songs on the page
function renderSongs() {
    const songs = getSongs();
    let html = "";

    songs.forEach((song) => {
        html += `
            <li>
                ${song.title} -- ${song.artist}
                <button type="button" id="${song.id}">
                    Remove
                </button>
            </li>
        `;
    });

    songList.innerHTML = html;

    songs.forEach((song) => {
        const btn = document.getElementById(song.id);
        btn.addEventListener("click", () => removeSongs(song.id));
    });
}

// Handle form submission
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value;
    const artist = document.getElementById("artist").value;

    saveSongs(title, artist);

    renderSongs();

    form.reset();
});

// Display saved songs when the page loads
renderSongs();
