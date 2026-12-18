// =====================================================================
// 共用工具：好幾個區塊都會用到的函式與資料
// 要比其他 js 檔先載入（index.html 裡排在最前面）
// =====================================================================

// ===== 安全地把文字放進 HTML =====
// 把 API 給的文字放進 HTML 之前，先把 < > & " ' 轉成安全的寫法
// 這樣就算資料裡有 HTML 標籤，也只會顯示成文字，不會被瀏覽器當成程式執行
function escapeHtml(text) {
    return String(text == null ? '' : text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ===== 呼叫 API，拿回 JSON 資料 =====
// fetch() 只有在「完全連不上」時才會出錯；伺服器回傳 404、500 這類錯誤時不會，
// 所以要自己檢查 response.ok，不是 OK 就丟出錯誤，讓呼叫的地方用 try / catch 處理
// options：和 fetch 的第二個參數一樣（method、headers、body、signal…），可以省略
async function getJSON(url, options) {
    var response = await fetch(url, options);
    if (!response.ok) {
        throw new Error('HTTP ' + response.status);
    }
    return response.json();
}

// 等幾毫秒再繼續（搭配 await 使用）
function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

// ===== 「載入中」圖示 =====
// extraClass：額外加在外層的 class，預設是灰色文字
function spinnerHtml(text, extraClass) {
    return `<div class="d-flex align-items-center gap-2 ${extraClass || 'text-muted'}">
                <div class="spinner-border spinner-border-sm text-warning" role="status" aria-hidden="true"></div>
                <span>${escapeHtml(text)}</span>
            </div>`;
}

// ===== 捲動到某個區塊附近才執行 =====
// IntersectionObserver：瀏覽器內建，可以知道某個元素有沒有進入畫面
// rootMargin '300px 0px'：還差 300px 進入畫面時就先開始，使用者捲到時資料差不多好了
function whenNearViewport(element, callback) {
    if (!('IntersectionObserver' in window)) {
        callback();   // 很舊的瀏覽器不支援，就直接執行
        return;
    }
    var observer = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
            observer.disconnect();   // 只需要執行一次
            callback();
        }
    }, { rootMargin: '300px 0px' });
    observer.observe(element);
}

// ===== 台灣時間與日期 =====
var WEEKDAYS = '日一二三四五六';

// 不管使用者電腦設在哪個時區，營業時間和假日都用台灣時間（Asia/Taipei）判斷
// formatToParts()：把日期拆成年、月、日、時、分…一塊一塊，方便取用
function taipeiNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date()).forEach(function (part) {
        parts[part.type] = part.value;
    });
    return {
        ymd: parts.year + parts.month + parts.day,   // 例如 "20261218"
        year: Number(parts.year),
        month: Number(parts.month),
        day: Number(parts.day),
        hour: Number(parts.hour) % 24,               // 有些瀏覽器午夜會給 "24"
        minute: Number(parts.minute)
    };
}

// "20261225" → 往後（或往前）幾天的日期，一樣是 "YYYYMMDD"
function shiftYmd(ymd, days) {
    var date = new Date(Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6, 8) + days));
    return date.toISOString().slice(0, 10).replace(/-/g, '');
}

// "20261225" → "12/25（五）"
function formatYmd(ymd) {
    var weekday = new Date(Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6, 8))).getUTCDay();
    return +ymd.slice(4, 6) + '/' + +ymd.slice(6, 8) + '（' + WEEKDAYS[weekday] + '）';
}

// ===== 三間門市的座標（今晚推薦、找最近門市都會用到） =====
var STORES = {
    taipei: { name: '台北信義門市', lat: 25.0340, lng: 121.5645 },
    taichung: { name: '台中勤美門市', lat: 24.1510, lng: 120.6634 },
    kaohsiung: { name: '高雄駁二門市', lat: 22.6200, lng: 120.2817 }
};

// ===== Toast 通知 =====
// 每次都產生一個新的 Toast，顯示完（hidden.bs.toast）就從畫面上移除
// html：通知內容（呼叫的地方要自己先 escapeHtml）；icon：Bootstrap Icons 的名稱
function showToast(html, icon) {
    var toastEl = document.createElement('div');
    toastEl.className = 'toast align-items-center text-white bg-dark border-0';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.setAttribute('aria-atomic', 'true');
    toastEl.innerHTML = `
        <div class="d-flex">
            <div class="toast-body"><i class="bi bi-${icon || 'check-circle-fill'} text-warning me-2" aria-hidden="true"></i>${html}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="關閉"></button>
        </div>`;
    document.getElementById('toastArea').appendChild(toastEl);
    toastEl.addEventListener('hidden.bs.toast', function () { toastEl.remove(); });
    new bootstrap.Toast(toastEl, { delay: 5000 }).show();
}

// ===== 送出表單（JSONPlaceholder：練習用的假後端） =====
// POST 到 /posts 會回傳 201 和一個假的 id，但不會真的儲存
function postForm(data) {
    return getJSON('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: JSON.stringify(data)   // 把物件轉成 JSON 文字送出
    });
}

// 送出中：按鈕停用並顯示 Spinner；完成後恢復原本的文字
function setLoading(button, loading, text) {
    button.disabled = loading;
    button.innerHTML = loading
        ? '<span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>送出中…'
        : text;
}
