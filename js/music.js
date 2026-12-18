// =====================================================================
// 店內音樂（iTunes Search API）
// =====================================================================

// ===== 店內音樂（iTunes Search API） =====
// attribute=artistTerm：只用「演出者名稱」搜尋，結果比較準
// 每首歌都有 previewUrl（30 秒試聽）和 artworkUrl100（100×100 封面）
var musicAudio = document.getElementById('musicAudio');
var musicList = document.getElementById('musicList');
var musicStatus = document.getElementById('musicStatus');
var musicToggle = document.getElementById('musicToggle');
var musicProgress = document.getElementById('musicProgress');
var musicTracks = [];
var currentTrack = -1;   // 目前清單裡正在播放第幾首（-1 表示不在這份清單裡）
var musicRequestId = 0;

async function loadMusic(artist) {
    var requestId = ++musicRequestId;
    musicList.innerHTML = '';
    currentTrack = -1;
    musicStatus.innerHTML = spinnerHtml('正在挑選曲目…', 'text-white-50 py-3');

    try {
        var data = await getJSON('https://itunes.apple.com/search?term=' + encodeURIComponent(artist)
            + '&media=music&entity=song&attribute=artistTerm&limit=25&country=TW');
        if (requestId !== musicRequestId) {
            return;
        }
        // 篩選：要有試聽、不要限制級歌詞、同一首歌只留一個版本（去掉括號裡的版本說明再比較）
        var seen = {};
        musicTracks = data.results.filter(function (track) {
            var key = track.trackName.replace(/\s*[(\[].*$/, '').toLowerCase();
            if (!track.previewUrl || track.trackExplicitness === 'explicit' || seen[key]) {
                return false;
            }
            seen[key] = true;
            return true;
        }).slice(0, 8);

        if (musicTracks.length === 0) {
            musicStatus.innerHTML = '<p class="text-white-50">這個風格暫時沒有可以試聽的曲目。</p>';
            return;
        }
        musicStatus.innerHTML = '';
        musicList.innerHTML = musicTracks.map(function (track, index) {
            return `
                <div class="col">
                    <button type="button" class="track w-100 d-flex align-items-center gap-3 p-2 rounded text-start" data-index="${index}">
                        <img src="${escapeHtml(track.artworkUrl100)}" alt="" width="48" height="48" class="rounded flex-shrink-0" loading="lazy">
                        <span class="flex-grow-1 text-truncate">
                            <span class="d-block fw-bold text-truncate">${escapeHtml(track.trackName)}</span>
                            <small class="d-block text-white-50 text-truncate">${escapeHtml(track.artistName)}</small>
                        </span>
                        <i class="bi bi-play-circle fs-4 text-warning flex-shrink-0" aria-hidden="true"></i>
                    </button>
                </div>`;
        }).join('');
    } catch (error) {
        if (requestId === musicRequestId) {
            musicStatus.innerHTML = `<p class="text-white-50"><i class="bi bi-wifi-off me-1" aria-hidden="true"></i>連不上音樂資料庫。
                <button type="button" class="btn btn-outline-light btn-sm ms-2" data-music-retry>再試一次</button></p>`;
        }
    }
}

function playTrack(index) {
    var track = musicTracks[index];
    currentTrack = index;
    musicAudio.src = track.previewUrl;
    musicAudio.play().catch(function () { });
    document.getElementById('nowTitle').textContent = track.trackName;
    document.getElementById('nowArtist').textContent = track.artistName;
    var artwork = document.getElementById('nowArtwork');
    artwork.src = track.artworkUrl100.replace('100x100', '200x200');   // 換大一點的封面
    artwork.classList.remove('d-none');
    musicToggle.disabled = false;
}

// 依照播放狀態更新：播放鍵圖示、正在播放的曲目外框
function updateMusicUi() {
    var playing = !musicAudio.paused;
    musicToggle.innerHTML = `<i class="bi bi-${playing ? 'pause' : 'play'}-fill" aria-hidden="true"></i>`;
    musicToggle.setAttribute('aria-label', playing ? '暫停' : '播放');
    musicList.querySelectorAll('.track').forEach(function (btn) {
        var isCurrent = Number(btn.dataset.index) === currentTrack;
        btn.classList.toggle('active', isCurrent);
        btn.querySelector('.bi').className = 'bi bi-' + (isCurrent && playing ? 'pause' : 'play') + '-circle fs-4 text-warning flex-shrink-0';
    });
}

// 點曲目：點正在播的那首就暫停 / 繼續，點別首就換歌（事件委派，曲目是後來才產生的）
musicList.addEventListener('click', function (event) {
    var btn = event.target.closest('.track');
    if (!btn) {
        return;
    }
    var index = Number(btn.dataset.index);
    if (index === currentTrack) {
        musicAudio.paused ? musicAudio.play() : musicAudio.pause();
    } else {
        playTrack(index);
    }
});

musicToggle.addEventListener('click', function () {
    musicAudio.paused ? musicAudio.play() : musicAudio.pause();
});

musicStatus.addEventListener('click', function (event) {
    if (event.target.closest('[data-music-retry]')) {
        loadMusic(document.querySelector('input[name="musicGenre"]:checked').value);
    }
});

// <audio> 的事件：play、pause 更新按鈕；timeupdate 更新進度條；ended 自動播下一首
musicAudio.addEventListener('play', updateMusicUi);
musicAudio.addEventListener('pause', updateMusicUi);
musicAudio.addEventListener('timeupdate', function () {
    var percent = musicAudio.duration ? musicAudio.currentTime / musicAudio.duration * 100 : 0;
    musicProgress.style.width = percent + '%';
    musicProgress.setAttribute('aria-valuenow', Math.round(percent));
});
musicAudio.addEventListener('ended', function () {
    if (currentTrack !== -1 && currentTrack < musicTracks.length - 1) {
        playTrack(currentTrack + 1);
    } else {
        updateMusicUi();
    }
});

document.querySelectorAll('input[name="musicGenre"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
        loadMusic(radio.value);   // 換風格時，正在播的歌會繼續播完
    });
});

whenNearViewport(document.getElementById('music'), function () {
    loadMusic(document.querySelector('input[name="musicGenre"]:checked').value);
});
