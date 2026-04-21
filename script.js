const carousel = document.getElementById('carousel');
const playlistList = document.getElementById('playlistList');
const categoriesList = document.getElementById('categoriesList');
const albumSelect = document.getElementById('albumSelect');
const progress = document.getElementById('progress');
const mainPage = document.getElementById('mainPage');
const createPage = document.getElementById('createPage');
const playBtn = document.getElementById("playBtn");

const audio = new Audio();

let currentAlbum = null;
let currentSongIndex = 0;
let albums = JSON.parse(localStorage.getItem("albums")) || [];
let editIndex = null;

function showCreate() {
    mainPage.style.display = "none";
    createPage.style.display = "block";
}

function showMain() {
    createPage.style.display = "none";
    mainPage.style.display = "block";
}

function createOrUpdateAlbum() {
    const name = document.getElementById('albumName').value;
    const imageUrl = document.getElementById('albumImage').value;

    if (!name) return;

    if (editIndex === null) {
        albums.push({ name, image: imageUrl, songs: [] });
    } else {
        albums[editIndex].name = name;
        albums[editIndex].image = imageUrl;
    }

    document.getElementById('albumName').value = "";
    document.getElementById('albumImage').value = "";
    editIndex = null;

    updateUI();
}

function addSongFromInput() {
    const index = albumSelect.value;
    const title = document.getElementById('songTitle').value;
    const file = document.getElementById('songFile').value;

    if (index === "") {
        alert("Please select an album");
        return;
    }

    if (!title || !file) return;

    albums[index].songs.push({ title, file });

    document.getElementById('songTitle').value = "";
    document.getElementById('songFile').value = "";

    updateUI();
}

function updateUI() {
    localStorage.setItem("albums", JSON.stringify(albums));

    carousel.innerHTML = "";
    albumSelect.innerHTML = '<option value="">Select Album</option>';
    categoriesList.innerHTML = "";

    albums.forEach((album, i) => {
        
        const card = document.createElement('div');
        card.className = 'card';

        card.innerHTML = `
            <div class="album-menu-wrapper">
                ${album.image ? `<img src="${album.image}">` : ""}
                <div class="album-top">
                    <strong>${album.name}</strong>
                    <span class="menu-btn">⋯</span>
                </div>
                <div class="menu-dropdown">
                    <div onclick="renameAlbum(${i})">Rename</div>
                    <div onclick="deleteAlbum(${i})">Delete</div>
                </div>
            </div>
        `;

        const menuBtn = card.querySelector(".menu-btn");
        const menu = card.querySelector(".menu-dropdown");

        menuBtn.onclick = (e) => {
            e.stopPropagation();
            document.querySelectorAll(".menu-dropdown").forEach(m => {
                if (m !== menu) m.style.display = "none";
            });
            menu.style.display = menu.style.display === "flex" ? "none" : "flex";
        };

        card.onclick = (e) => {
            card.addEventListener("click", () => openAlbum(i));
            if (!e.target.classList.contains("menu-btn")) {
                openAlbum(i);
            }
        };

        carousel.appendChild(card);

        const option = document.createElement('option');
        option.value = i;
        option.text = album.name;
        albumSelect.appendChild(option);

        const cat = document.createElement('div');
        cat.className = 'album';
        cat.innerText = album.name;
        cat.onclick = () => openAlbum(i);
        categoriesList.appendChild(cat);
    });
}

    document.addEventListener("click", () => {
    document.querySelectorAll(".menu-dropdown").forEach(m => {
        m.style.display = "none";
    });
});

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  });
});


function openAlbum(index) {
  playlistList.innerHTML = `<h3>${albums[index].name}</h3>`;

  albums[index].songs.forEach((song, i) => {
    const row = document.createElement('div');
    row.className = 'song-row';

   row.innerHTML = `
  <div class="song-left">
    <span class="song-number">${i + 1}</span>
    <div class="song-info">
      <div class="song-title">${song.title}</div>
      <div class="song-artist">${albums[index].name}</div>
    </div>
  </div>

  <div class="song-right">
    ⋯
    <div class="song-menu">
      <div onclick="renameSong(${index}, ${i})">Rename</div>
      <div onclick="deleteSong(${index}, ${i})">Delete</div>
      <div onclick="repeatSong(${index}, ${i})">Repeat</div>
    </div>
  </div>
`;

    const menuBtn = row.querySelector(".song-right");
    const menu = row.querySelector(".song-menu");

      menuBtn.onclick = (e) => {
        e.stopPropagation();

      document.querySelectorAll(".song-menu").forEach(m => {
        if (m !== menu) m.style.display = "none";
  });

  menu.style.display = menu.style.display === "flex" ? "none" : "flex";
};

      row.onclick = () => {
      document.querySelectorAll('.song-row').forEach(el => el.classList.remove('active'));
      row.classList.add('active');
      playSong(song.file, index, i);
    };

    playlistList.appendChild(row);
  });
}

function renameSong(albumIndex, songIndex) {
  const newName = prompt("New song title:");
  if (!newName) return;

  albums[albumIndex].songs[songIndex].title = newName;
  updateUI();
  openAlbum(albumIndex);
}

function deleteSong(albumIndex, songIndex) {
  if (!confirm("Delete this song?")) return;

  albums[albumIndex].songs.splice(songIndex, 1);
  updateUI();
  openAlbum(albumIndex);
}

function repeatSong(albumIndex, songIndex) {
  const song = albums[albumIndex].songs[songIndex];

  audio.loop = !audio.loop;
  playSong(albums[albumIndex].songs[songIndex].file, albumIndex, songIndex);
}


function playSong(file, albumIndex, songIndex) {
    currentAlbum = albumIndex;
    currentSongIndex = songIndex;

    audio.src = file;
    audio.play();

    const album = albums[albumIndex];
    document.querySelectorAll('.song-row').forEach(el => el.classList.remove('active'));

    document.getElementById("nowPlaying").innerText =
        `${album.name} • ${album.songs[songIndex].title}`;

    document.getElementById("playerImage").src = album.image || "";
}

audio.ontimeupdate = () => {
    if (!isNaN(audio.duration)) {
        const percent = (audio.currentTime / audio.duration) * 100;
        progress.value = percent;
        progress.style.setProperty('--progress', percent + '%');

        document.getElementById("time").innerText =
            `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    }
    progress.style.setProperty('--progress', percent + '%');
};

audio.onended = () => {
    playBtn.innerText = "▶";
    progress.value = 0;
    progress.style.setProperty('--progress', '0%');
};

audio.onplay = () => {
    playBtn.innerText = "⏸";
    document.querySelector(".player").classList.add("playing");
};

audio.onpause = () => {
    playBtn.innerText = "▶";
    document.querySelector(".player").classList.remove("playing");
};

progress.oninput = () => {
    audio.currentTime = (progress.value / 100) * audio.duration;
};

function playPause() {
    if (audio.paused) {
        audio.play();
    } else {
        audio.pause();
    }
}

function nextSong() {
    if (currentAlbum === null) return;

    const album = albums[currentAlbum];
    currentSongIndex = (currentSongIndex + 1) % album.songs.length;

    playSong(album.songs[currentSongIndex].file, currentAlbum, currentSongIndex);
}

function prevSong() {
    if (currentAlbum === null) return;

    const album = albums[currentAlbum];
    currentSongIndex =
        (currentSongIndex - 1 + album.songs.length) % album.songs.length;

    playSong(album.songs[currentSongIndex].file, currentAlbum, currentSongIndex);
}

function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function renameAlbum(index) {
    const newName = prompt("Enter new album name:");
    if (!newName) return;

    albums[index].name = newName;
    updateUI();
}

function deleteAlbum(index) {
    if (!confirm("Delete this album?")) return;

    albums.splice(index, 1);
    updateUI();
}

function scrollToSection(id) {
  showMain();

  const section = document.getElementById(id);
  if (!section) return;

  section.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}


updateUI();