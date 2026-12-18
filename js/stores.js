// =====================================================================
// 門市據點：找最近門市、地址查詢、互動地圖、附近車站
// =====================================================================

// ===== 找離我最近的門市（Geolocation + OSRM） =====
// Geolocation：瀏覽器內建，會先詢問使用者是否允許；只能在 https 或本機（localhost）使用
// OSRM table：一次算出「我的位置」到每間門市的開車距離（公尺）與時間（秒）
var nearestBtn = document.getElementById('nearestBtn');
var nearestStatus = document.getElementById('nearestStatus');

// 兩個經緯度之間的直線距離（公里），公式叫做 Haversine
function distanceKm(lat1, lng1, lat2, lng2) {
    var toRad = Math.PI / 180;
    var a = Math.pow(Math.sin((lat2 - lat1) * toRad / 2), 2)
        + Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.pow(Math.sin((lng2 - lng1) * toRad / 2), 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatKm(km) {
    return (km < 10 ? km.toFixed(1) : Math.round(km)) + ' 公里';
}

function formatMinutes(minutes) {
    return minutes < 60 ? minutes + ' 分鐘' : Math.floor(minutes / 60) + ' 小時 ' + (minutes % 60) + ' 分';
}

nearestBtn.addEventListener('click', function () {
    if (!('geolocation' in navigator)) {
        nearestStatus.textContent = '你的瀏覽器不支援定位功能。';
        return;
    }
    nearestBtn.disabled = true;
    nearestStatus.innerHTML = spinnerHtml('正在取得你的位置…（瀏覽器會先詢問是否允許）', 'text-white-50');
    navigator.geolocation.getCurrentPosition(function (position) {
        showNearestStore(position.coords.latitude, position.coords.longitude, "你");
    }, showLocationError, {
        timeout: 10000,          // 最多等 10 秒
        maximumAge: 5 * 60000    // 5 分鐘內取得過的位置可以直接用
    });
});

// lat、lng：起點座標；fromLabel：起點的名稱（定位時是「你」，輸入地址時是那個地點）
async function showNearestStore(lat, lng, fromLabel) {
    var keys = Object.keys(STORES);   // STORES 是「今晚適合喝什麼」定義的三間門市座標

    // 先算直線距離；路線服務連不上時就用這個
    var results = keys.map(function (key) {
        return { key: key, km: distanceKm(lat, lng, STORES[key].lat, STORES[key].lng), minutes: null };
    });

    nearestStatus.innerHTML = spinnerHtml('正在計算開車路線…', 'text-white-50');
    nearestBtn.disabled = true;
    addressBtn.disabled = true;
    try {
        // OSRM 的座標順序是「經度,緯度」，第 0 個是我的位置，後面是三間門市
        var coords = [lng + ',' + lat].concat(keys.map(function (key) {
            return STORES[key].lng + ',' + STORES[key].lat;
        })).join(';');
        var data = await getJSON('https://router.project-osrm.org/table/v1/driving/' + coords
            + '?sources=0&annotations=duration,distance');
        if (data.code !== 'Ok') {
            throw new Error(data.code);
        }
        results.forEach(function (item, i) {
            var meters = data.distances[0][i + 1];
            if (meters !== null) {
                item.km = meters / 1000;
                item.minutes = Math.round(data.durations[0][i + 1] / 60);
            }
        });
    } catch (error) {
        // 算不出路線（例如在海外）就維持直線距離
    }

    // 由近到遠排序，第一個就是最近的門市
    results.sort(function (a, b) { return a.km - b.km; });
    results.forEach(function (item) {
        var badge = document.querySelector(`[data-distance="${item.key}"]`);
        badge.textContent = formatKm(item.km) + (item.minutes !== null ? '・' + formatMinutes(item.minutes) : '');
        badge.classList.remove('d-none');
    });

    var nearest = results[0];
    // 用 JavaScript 切換頁籤，等於幫使用者點了那一間門市
    bootstrap.Tab.getOrCreateInstance(document.getElementById('tab-' + nearest.key)).show();
    nearestStatus.innerHTML = `<i class="bi bi-geo-alt-fill text-warning me-1" aria-hidden="true"></i>離${escapeHtml(fromLabel)}最近的是 <strong class="text-white">${escapeHtml(STORES[nearest.key].name)}</strong>，`
        + (nearest.minutes !== null ? `開車約 ${formatMinutes(nearest.minutes)}（${formatKm(nearest.km)}）。` : `直線距離約 ${formatKm(nearest.km)}。`)
        + '<br><span class="text-white-50">位置只用來計算距離（會傳給 OSRM 路線服務），不會被儲存。</span>';
    nearestBtn.disabled = false;
    addressBtn.disabled = false;

    // 在互動地圖上標出起點（地圖還沒建立的話，先記下來，建立時再畫）
    startPoint = { lat: lat, lng: lng, label: fromLabel };
    drawStartPoint();
}

function showLocationError(error) {
    var messages = {
        1: '你沒有允許使用位置，可以點網址列左邊的圖示重新允許。',   // PERMISSION_DENIED
        2: '目前無法取得位置，請確認裝置的定位功能有打開。',         // POSITION_UNAVAILABLE
        3: '定位逾時，請再試一次。'                                   // TIMEOUT
    };
    nearestStatus.innerHTML = `<i class="bi bi-exclamation-circle me-1" aria-hidden="true"></i>${messages[error.code] || '定位失敗，請再試一次。'}`;
    nearestBtn.disabled = false;
}

// ===== 輸入地址找最近門市（Nominatim：OpenStreetMap 的地址查詢） =====
// search?q=地址：回傳符合的地點與經緯度；countrycodes=tw 只找台灣
// 使用規定：每秒最多 1 次，所以只在按下「查詢」時才查，不做邊打字邊查
var addressForm = document.getElementById('addressForm');
var addressInput = document.getElementById('addressInput');
var addressBtn = document.getElementById('addressBtn');

addressForm.addEventListener('submit', async function (event) {
    event.preventDefault();   // 不要真的送出表單（會重新整理網頁）
    addressInput.value = addressInput.value.trim();
    if (!addressForm.checkValidity()) {
        addressForm.classList.add('was-validated');
        return;
    }
    addressForm.classList.remove('was-validated');
    addressBtn.disabled = true;
    nearestStatus.innerHTML = spinnerHtml('正在查詢地址…', 'text-white-50');
    try {
        var places = await getJSON('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=tw&accept-language=zh-TW&q='
            + encodeURIComponent(addressInput.value));
        if (places.length === 0) {
            nearestStatus.innerHTML = `<i class="bi bi-question-circle me-1" aria-hidden="true"></i>找不到「${escapeHtml(addressInput.value)}」，試試更完整的地址或知名地標。`;
            addressBtn.disabled = false;
            return;
        }
        // name 是地點名稱；沒有的話就用使用者輸入的文字
        showNearestStore(Number(places[0].lat), Number(places[0].lon), '「' + (places[0].name || addressInput.value) + '」');
    } catch (error) {
        nearestStatus.innerHTML = '<i class="bi bi-wifi-off me-1" aria-hidden="true"></i>地址查詢服務暫時連不上，請稍後再試。';
        addressBtn.disabled = false;
    }
});

// ===== 全部門市互動地圖（Leaflet + OpenStreetMap 圖磚） =====
var storesMap = null;      // 第一次切到「全部門市」頁籤才建立
var startPoint = null;     // 找最近門市時的起點
var startMarker = null;

function buildStoresMap() {
    if (typeof L === 'undefined') {
        document.getElementById('storesMap').innerHTML =
            '<p class="p-3 mb-0"><i class="bi bi-wifi-off me-1" aria-hidden="true"></i>地圖套件載入失敗，請確認網路連線。</p>';
        return;
    }
    // scrollWheelZoom: false：避免捲動網頁經過地圖時，被地圖「吃掉」變成縮放
    storesMap = L.map('storesMap', { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(storesMap);

    // 點一下地圖後才允許滾輪縮放
    storesMap.on('click', function () { storesMap.scrollWheelZoom.enable(); });

    var bounds = [];
    Object.keys(STORES).forEach(function (key) {
        var store = STORES[key];
        // divIcon：用 HTML 當標記，這裡放 Bootstrap Icons 的定位圖示
        var icon = L.divIcon({
            className: 'store-pin',
            html: '<i class="bi bi-geo-alt-fill" aria-hidden="true"></i>',
            iconSize: [36, 36],
            iconAnchor: [18, 34],     // 圖示尖端對準門市位置
            popupAnchor: [0, -30]
        });
        L.marker([store.lat, store.lng], { icon: icon, title: store.name }).addTo(storesMap)
            .bindPopup(`<strong>${escapeHtml(store.name)}</strong><br>
                <button type="button" class="btn btn-dark btn-sm mt-2" data-show-store="${key}">看這間門市</button>`);
        bounds.push([store.lat, store.lng]);
    });
    // fitBounds：自動縮放到剛好看得到全部門市
    storesMap.fitBounds(bounds, { padding: [40, 40] });
    drawStartPoint();
}

function drawStartPoint() {
    if (!storesMap || !startPoint) {
        return;
    }
    if (startMarker) {
        startMarker.remove();
    }
    startMarker = L.marker([startPoint.lat, startPoint.lng], {
        icon: L.divIcon({ className: 'me-pin', iconSize: [18, 18] }),
        title: '起點'
    }).addTo(storesMap).bindPopup(escapeHtml(startPoint.label) + '的位置');
}

// shown.bs.tab：頁籤切換完成（地圖容器已經顯示）才建立地圖
// Leaflet 在看不見的容器裡算不出大小，所以之後每次切回來都要 invalidateSize() 重新計算
document.getElementById('tab-all').addEventListener('shown.bs.tab', function () {
    if (!storesMap) {
        buildStoresMap();
    } else {
        storesMap.invalidateSize();
    }
});

// 地圖標記泡泡裡的「看這間門市」按鈕（泡泡是後來產生的，所以用事件委派）
document.getElementById('storesMap').addEventListener('click', function (event) {
    var btn = event.target.closest('[data-show-store]');
    if (btn) {
        bootstrap.Tab.getOrCreateInstance(document.getElementById('tab-' + btn.dataset.showStore)).show();
    }
});

// ===== 門市附近的捷運站（Overpass API：查詢 OpenStreetMap 的資料） =====
// 用 Overpass 的查詢語言，一次問三間門市 1 公里內的車站；
// 台中勤美附近沒有捷運，所以另外問 300 公尺內的公車站
var OVERPASS_SERVERS = [
    'https://overpass-api.de/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter'   // 備用伺服器
];
var TRANSIT_TYPES = { subway: '捷運', light_rail: '輕軌', train: '火車' };

function overpassQuery() {
    var parts = Object.keys(STORES).map(function (key) {
        var s = STORES[key];
        return `node(around:1000,${s.lat},${s.lng})[railway=station];node(around:300,${s.lat},${s.lng})[highway=bus_stop];`;
    });
    return '[out:json][timeout:25];(' + parts.join('') + ');out body;';
}

// 同時問兩台伺服器，誰先成功就用誰（Promise.any）；25 秒都沒回應就放棄
function fetchOverpass(query) {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 25000);
    return Promise.any(OVERPASS_SERVERS.map(function (url) {
        return getJSON(url, { method: 'POST', body: 'data=' + encodeURIComponent(query), signal: controller.signal });
    })).finally(function () {
        clearTimeout(timer);
        controller.abort();   // 已經有答案了，取消另一台還沒回來的請求
    });
}

async function loadTransit() {
    var targets = document.querySelectorAll('[data-transit]');
    targets.forEach(function (el) {
        el.innerHTML = spinnerHtml('正在查詢附近的大眾運輸…（公用伺服器有時比較慢）', 'text-white-50');
    });
    try {
        var data = await fetchOverpass(overpassQuery());
        targets.forEach(function (el) {
            var store = STORES[el.dataset.transit];
            var stations = {};
            var busStops = {};
            data.elements.forEach(function (node) {
                var name = node.tags && node.tags.name;
                var meters = Math.round(distanceKm(store.lat, store.lng, node.lat, node.lon) * 1000);
                if (!name) return;
                if (node.tags.railway === 'station' && meters <= 1000) {
                    // 同一個站可能同時是捷運站和輕軌站，名稱相同只留最近的那筆
                    var type = TRANSIT_TYPES[node.tags.station] || '車站';
                    var label = name + '（' + type + '）';
                    if (!stations[label] || meters < stations[label]) stations[label] = meters;
                } else if (node.tags.highway === 'bus_stop' && meters <= 300) {
                    if (!busStops[name] || meters < busStops[name]) busStops[name] = meters;
                }
            });
            el.innerHTML = transitHtml(stations, busStops);
        });
    } catch (error) {
        targets.forEach(function (el) {
            el.innerHTML = '<i class="bi bi-wifi-off me-1" aria-hidden="true"></i>附近交通資訊暫時查不到。'
                + '<button type="button" class="btn btn-link btn-sm link-warning p-0 ms-1 align-baseline" data-transit-retry>再試一次</button>';
        });
    }
}

// { 名稱: 距離 } → 依距離排序，取最近的幾個，變成「象山（捷運）350 公尺」這種文字
function nearestList(map, max) {
    return Object.keys(map).sort(function (a, b) { return map[a] - map[b]; }).slice(0, max)
        .map(function (name) { return escapeHtml(name) + ' ' + map[name] + ' 公尺'; }).join('、');
}

function transitHtml(stations, busStops) {
    var html = '<i class="bi bi-train-front text-warning me-1" aria-hidden="true"></i><strong class="text-white">喝酒不開車，搭大眾運輸回家</strong><br>';
    if (Object.keys(stations).length) {
        html += '附近車站：' + nearestList(stations, 3);
    } else if (Object.keys(busStops).length) {
        html += '附近 1 公里內沒有捷運站；公車站：' + nearestList(busStops, 3);
    } else {
        html += '附近查不到車站，建議搭計程車或找代駕。';
    }
    return html + '<br><span class="text-white-50">資料來源：OpenStreetMap（Overpass API）</span>';
}

document.getElementById('stores').addEventListener('click', function (event) {
    if (event.target.closest('[data-transit-retry]')) {
        loadTransit();
    }
});

whenNearViewport(document.getElementById('stores'), loadTransit);
