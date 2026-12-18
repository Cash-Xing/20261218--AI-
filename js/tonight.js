// =====================================================================
// 今晚適合喝什麼（天氣推薦）與 Happy Hour 倒數
// =====================================================================

// ===== 今晚適合喝什麼（Open-Meteo 天氣 API） =====
// API 說明：https://open-meteo.com/en/docs
// 免費、不用金鑰，只有前端也能直接呼叫；給經緯度就能查那個地點的天氣
// 三間門市的座標 STORES 寫在 common.js

// 推薦規則：由上往下檢查，第一個符合的就是答案
// test 是判斷條件（feels = 體感溫度，rainy = 會不會下雨），ids 是 TheCocktailDB 的酒款編號
var TONIGHT_RULES = [
    {
        test: function (w) { return w.rainy; },
        title: '雨夜，來杯暖心的咖啡調酒',
        reason: '外面濕濕冷冷的，帶咖啡香、口感濃郁的調酒最適合窩在室內慢慢喝。',
        ids: ['13971', '17212', '12528']   // 愛爾蘭咖啡、濃縮咖啡馬丁尼、白色俄羅斯
    },
    {
        test: function (w) { return w.feels >= 28; },
        title: '悶熱的夜晚，來點冰涼氣泡',
        reason: '體感超過 28°C，加了大量冰塊和氣泡水的清爽調酒最消暑。',
        ids: ['11000', '11403', '11009']   // 莫希托、琴通寧、莫斯科騾子
    },
    {
        test: function (w) { return w.feels >= 23; },
        title: '微熱的晚上，酸甜清爽剛剛好',
        reason: '溫度舒服偏暖，萊姆、葡萄柚帶來的酸甜感喝起來最順口。',
        ids: ['11007', '11006', '17253']   // 瑪格麗特、黛綺莉、帕洛瑪
    },
    {
        test: function (w) { return w.feels >= 17; },
        title: '涼爽的夜晚，苦甜平衡的經典款',
        reason: '微涼的天氣適合喝點有層次的酒，苦味和甜味互相平衡，越喝越有味道。',
        ids: ['11003', '11004', '178325']  // 內格羅尼、威士忌酸酒、艾普羅氣泡酒
    },
    {
        test: function (w) { return w.feels >= 10; },
        title: '天冷了，烈酒為主的經典調酒最對味',
        reason: '以威士忌為基底、不加果汁的調酒，喝下去從胸口暖起來。',
        ids: ['11001', '11008', '17251']   // 古典雞尾酒、曼哈頓、林蔭大道
    },
    {
        test: function () { return true; },   // 以上都不符合：低於 10°C
        title: '寒流來襲，用熱調酒暖暖身',
        reason: '低於 10°C 的夜晚，加了熱水、熱咖啡的調酒最能驅寒。',
        ids: ['178345', '13971', '12528']  // 熱托迪、愛爾蘭咖啡、白色俄羅斯
    }
];

// Open-Meteo 用 WMO 天氣代碼表示天氣，轉成中文說明和 Bootstrap Icons 圖示
// 晚上的晴天要用月亮，所以晴天、多雲各準備白天和晚上兩種圖示
function describeWeather(code, isNight) {
    if (code === 0) return { text: '晴朗', icon: isNight ? 'moon-stars' : 'sun' };
    if (code <= 2) return { text: '晴時多雲', icon: isNight ? 'cloud-moon' : 'cloud-sun' };
    if (code === 3) return { text: '陰天', icon: 'clouds' };
    if (code <= 48) return { text: '有霧', icon: 'cloud-fog2' };
    if (code <= 57) return { text: '毛毛雨', icon: 'cloud-drizzle' };
    if (code <= 67) return { text: '下雨', icon: code >= 65 ? 'cloud-rain-heavy' : 'cloud-rain' };
    if (code <= 77) return { text: '下雪', icon: 'cloud-snow' };
    if (code <= 82) return { text: '陣雨', icon: 'cloud-rain-heavy' };
    if (code <= 86) return { text: '陣雪', icon: 'cloud-snow' };
    return { text: '雷雨', icon: 'cloud-lightning-rain' };
}

var tonightWeather = document.getElementById('tonightWeather');
var tonightPicks = document.getElementById('tonightPicks');
var tonightRequestId = 0;

// 顯示推薦：標題、原因，再加上 3 杯酒的按鈕
function showTonightRule(rule) {
    document.getElementById('tonightTitle').textContent = rule.title;
    document.getElementById('tonightReason').textContent = rule.reason;

    // 先放一個「全部看看」按鈕，再放每一杯的按鈕（名稱從 COCKTAIL_NAMES 反查中文）
    var label = '今晚推薦';
    tonightPicks.innerHTML =
        `<button type="button" class="btn btn-warning btn-sm" data-pick="all">
            <i class="bi bi-stars me-1" aria-hidden="true"></i>看推薦的 3 杯</button>` +
        rule.ids.map(function (id) {
            return `<button type="button" class="btn btn-outline-dark btn-sm rounded-pill" data-pick="${id}">${escapeHtml(TONIGHT_NAMES[id] || id)}</button>`;
        }).join('');

    tonightPicks.querySelectorAll('[data-pick]').forEach(function (btn) {
        btn.addEventListener('click', async function () {
            var urls = rule.ids.map(function (id) { return COCKTAIL_API + 'lookup.php?i=' + id; });
            cocktailInput.value = '';
            var drinks = await loadCocktails(urls, label);
            // 點的是單一杯：載入後直接打開那一杯的 Modal
            if (drinks.length && btn.dataset.pick !== 'all') {
                var link = cocktailResults.querySelector(`[data-id="${btn.dataset.pick}"]`);
                if (link) {
                    bootstrap.Modal.getOrCreateInstance(cocktailModalEl).show(link);
                }
            }
        });
    });
}

// 推薦酒款的中文名稱（按鈕上顯示用）
var TONIGHT_NAMES = {
    '13971': '愛爾蘭咖啡', '17212': '濃縮咖啡馬丁尼', '12528': '白色俄羅斯',
    '11000': '莫希托', '11403': '琴通寧', '11009': '莫斯科騾子',
    '11007': '瑪格麗特', '11006': '黛綺莉', '17253': '帕洛瑪',
    '11003': '內格羅尼', '11004': '威士忌酸酒', '178325': '艾普羅氣泡酒',
    '11001': '古典雞尾酒', '11008': '曼哈頓', '17251': '林蔭大道',
    '178345': '熱托迪'
};

async function loadTonight(storeKey) {
    var store = STORES[storeKey];
    var requestId = ++tonightRequestId;

    tonightWeather.innerHTML = spinnerHtml('查詢' + store.name + '附近的天氣…', 'text-white-50');

    // current：現在的天氣；hourly：未來每小時的預報（用來找今晚 21:00）
    // timezone=Asia/Taipei：時間用台灣時間回傳
    var url = 'https://api.open-meteo.com/v1/forecast'
        + '?latitude=' + store.lat + '&longitude=' + store.lng
        + '&current=temperature_2m'
        + '&hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability'
        + '&daily=sunset'   // 每天的日落時間（給 Happy Hour 倒數用）
        + '&forecast_days=2&timezone=Asia%2FTaipei';

    try {
        var data = await getJSON(url);
        if (requestId !== tonightRequestId) {
            return;   // 使用者已經換了別的門市
        }

        // 在每小時預報裡，找「還沒過去的第一個 21:00」
        // 時間格式像 "2026-12-18T21:00"，同樣格式的字串可以直接比大小
        var nowHour = data.current.time.slice(0, 13);   // 例如 "2026-12-18T11"
        var i = data.hourly.time.findIndex(function (time) {
            return time.endsWith('T21:00') && time.slice(0, 13) >= nowHour;
        });
        var isToday = data.hourly.time[i].slice(0, 10) === data.current.time.slice(0, 10);

        var tonight = {
            temp: data.hourly.temperature_2m[i],
            feels: data.hourly.apparent_temperature[i],
            code: data.hourly.weather_code[i],
            rain: data.hourly.precipitation_probability[i]
        };
        // 天氣代碼 51 以上是毛毛雨、雨、雪、雷雨；或降雨機率 60% 以上，都當作會下雨
        tonight.rainy = tonight.code >= 51 || tonight.rain >= 60;
        var weather = describeWeather(tonight.code, true);

        tonightWeather.innerHTML = `
            <p class="small text-white-50 mb-2"><i class="bi bi-geo-alt-fill me-1" aria-hidden="true"></i>${escapeHtml(store.name)}・${isToday ? '今晚' : '明晚'} 21:00</p>
            <div class="d-flex align-items-center gap-3">
                <i class="bi bi-${weather.icon} display-4 text-warning" aria-hidden="true"></i>
                <div>
                    <div class="display-6 fw-bold lh-1">${Math.round(tonight.temp)}°C</div>
                    <div class="text-white-50">${weather.text}</div>
                </div>
            </div>
            <ul class="list-unstyled small text-white-50 mt-3 mb-0">
                <li><i class="bi bi-thermometer-half me-1" aria-hidden="true"></i>體感 ${Math.round(tonight.feels)}°C</li>
                <li><i class="bi bi-umbrella me-1" aria-hidden="true"></i>降雨機率 ${tonight.rain}%</li>
                <li><i class="bi bi-clock me-1" aria-hidden="true"></i>現在 ${Math.round(data.current.temperature_2m)}°C</li>
            </ul>`;

        // find()：找出第一條符合條件的規則
        showTonightRule(TONIGHT_RULES.find(function (rule) { return rule.test(tonight); }));

        // 今天、明天的日落時間，例如 "2026-12-18T17:07"（台灣時間）
        setHappyHourSunsets(data.daily.sunset);
    } catch (error) {
        if (requestId !== tonightRequestId) {
            return;
        }
        tonightWeather.innerHTML = `
            <p class="text-white-50 mb-2"><i class="bi bi-wifi-off me-1" aria-hidden="true"></i>暫時查不到天氣。</p>
            <button type="button" class="btn btn-outline-light btn-sm" data-weather-retry>
                <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>再試一次</button>`;
        // 查不到天氣時，先推薦「涼爽」那一組經典款
        showTonightRule(TONIGHT_RULES[3]);
        setHappyHourSunsets(null);
        document.getElementById('tonightReason').textContent = '暫時查不到天氣，先推薦幾款一年四季都好喝的經典調酒。';
    }
}

function selectedStore() {
    return document.querySelector('input[name="tonightStore"]:checked').value;
}

// 換門市：change 事件在選到另一個 radio 時觸發
document.querySelectorAll('input[name="tonightStore"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
        loadTonight(radio.value);
    });
});

tonightWeather.addEventListener('click', function (event) {
    if (event.target.closest('[data-weather-retry]')) {
        loadTonight(selectedStore());
    }
});

// ===== Happy Hour 倒數（Open-Meteo 的日落時間） =====
// 天氣查詢（loadTonight）成功後會呼叫 setHappyHourSunsets()，把今天和明天的日落時間交給這裡
var happyHourEl = document.getElementById('happyHour');
var happySunsets = null;
var HAPPY_HOUR_MS = 2 * 60 * 60 * 1000;   // Happy Hour 長度：2 小時

function setHappyHourSunsets(list) {
    // "2026-12-18T17:07" 是台灣時間，補上 +08:00 才能換算成正確的時間點
    happySunsets = list ? list.map(function (time) {
        return { at: new Date(time + ':00+08:00').getTime(), label: time.slice(11, 16) };
    }) : null;
    updateHappyHour();
}

// 毫秒 → "01:23:45"
function formatCountdown(ms) {
    var total = Math.max(0, Math.floor(ms / 1000));
    return [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60].map(function (n) {
        return String(n).padStart(2, '0');
    }).join(':');
}

function updateHappyHour() {
    if (!happySunsets) {
        happyHourEl.innerHTML = '<i class="bi bi-sunset me-1" aria-hidden="true"></i>Happy Hour：每天日落起 2 小時，全品項調酒 9 折';
        return;
    }
    var now = Date.now();
    var today = happySunsets[0];
    if (now < today.at) {
        happyHourEl.innerHTML = `<i class="bi bi-sunset me-1" aria-hidden="true"></i>今天 ${today.label} 日落・距離 Happy Hour（調酒 9 折）還有 <span class="font-monospace">${formatCountdown(today.at - now)}</span>`;
    } else if (now < today.at + HAPPY_HOUR_MS) {
        happyHourEl.innerHTML = `<i class="bi bi-stars me-1" aria-hidden="true"></i>Happy Hour 進行中！全品項調酒 9 折，還剩 <span class="font-monospace">${formatCountdown(today.at + HAPPY_HOUR_MS - now)}</span>`;
        sendHappyHourNotice(today);
    } else {
        happyHourEl.innerHTML = `<i class="bi bi-moon-stars me-1" aria-hidden="true"></i>今天的 Happy Hour 已結束，明天 ${happySunsets[1].label} 日落見`;
    }
}

// setInterval：每 1000 毫秒（1 秒）執行一次，讓倒數一直更新
setInterval(updateHappyHour, 1000);

// ----- Happy Hour 開始時提醒（Notification API） -----
// 只在網頁開著的時候有效；關掉網頁就不會提醒（要背景提醒得用 Service Worker，比較進階）
var happyNotifyBtn = document.getElementById('happyNotify');
var happyNotifyOn = false;      // 使用者有沒有按「提醒我」
var happyNotifiedAt = null;     // 已經提醒過哪一天的 Happy Hour，避免每秒都跳通知

function setNotifyButton(on) {
    happyNotifyOn = on;
    happyNotifyBtn.innerHTML = on
        ? '<i class="bi bi-bell-fill me-1" aria-hidden="true"></i>已設定提醒（點一下取消）'
        : '<i class="bi bi-bell me-1" aria-hidden="true"></i>開始時提醒我';
    happyNotifyBtn.setAttribute('aria-pressed', on);
}

function sendHappyHourNotice(today) {
    if (!happyNotifyOn || happyNotifiedAt === today.at) {
        return;
    }
    happyNotifiedAt = today.at;
    // new Notification(標題, 選項)：跳出作業系統的通知
    new Notification('Happy Hour 開始了！', {
        body: '橡木桶洋酒館：接下來 2 小時全品項調酒 9 折。',
        tag: 'happy-hour'   // 同一個 tag 只會顯示一則，不會重複
    });
    showToast('Happy Hour 開始了！全品項調酒 9 折', 'stars');
    setNotifyButton(false);
}

// 瀏覽器不支援，或不是安全連線（https / localhost）時，不顯示按鈕
if ('Notification' in window && window.isSecureContext) {
    happyNotifyBtn.classList.remove('d-none');
    setNotifyButton(false);
}

happyNotifyBtn.addEventListener('click', async function () {
    if (happyNotifyOn) {
        setNotifyButton(false);
        showToast('已取消 Happy Hour 提醒', 'bell-slash');
        return;
    }
    var now = Date.now();
    if (happySunsets && now >= happySunsets[0].at && now < happySunsets[0].at + HAPPY_HOUR_MS) {
        showToast('Happy Hour 正在進行中，現在來就有 9 折！', 'stars');
        return;
    }
    if (happySunsets && now >= happySunsets[0].at + HAPPY_HOUR_MS) {
        showToast(`今天的 Happy Hour 已結束，明天 ${happySunsets[1].label} 日落見`, 'moon-stars');
        return;
    }
    // requestPermission()：瀏覽器跳出「允許通知嗎？」，回傳 granted（允許）、denied（封鎖）或 default（沒選）
    var permission = await Notification.requestPermission();
    if (permission === 'granted') {
        setNotifyButton(true);
        happyNotifiedAt = null;
        showToast('設定好了！Happy Hour 開始時會通知你<br><small class="text-white-50">網頁要保持開啟才收得到</small>', 'bell-fill');
    } else if (permission === 'denied') {
        showToast('通知被封鎖了，可以點網址列左邊的圖示重新允許。', 'bell-slash');
    }
});

// ===== 開始載入 =====
// 和調酒配方一樣，捲動到附近才查天氣
whenNearViewport(document.getElementById('cocktails'), function () {
    loadTonight(selectedStore());
});
