// =====================================================================
// 台灣國定假日：活動的連假標籤、頁尾的營業狀態與下一個假日
// =====================================================================

// ===== 國定假日（Taiwan Calendar，放在 jsDelivr 上的 JSON 檔） =====
// 每一年一個檔案，每一天一筆：{ date: "20261225", week: "五", isHoliday: true, description: "行憲紀念日" }
var CALENDAR_URL = 'https://cdn.jsdelivr.net/gh/ruyut/TaiwanCalendar/data/';
var calendarDays = {};   // "20261225" → 那一天的資料

function isHoliday(ymd) {
    return Boolean(calendarDays[ymd] && calendarDays[ymd].isHoliday);
}

// 「真正的」假日名稱：有說明、而且不是「補假」
function holidayName(ymd) {
    var day = calendarDays[ymd];
    return day && day.isHoliday && day.description && day.description !== '補假' ? day.description : '';
}

async function loadCalendar(years) {
    // 某一年的檔案還沒發布時（404）就跳過那一年，不要讓其他年份也失敗
    var lists = await Promise.all(years.map(function (year) {
        return getJSON(CALENDAR_URL + year + '.json').catch(function () { return []; });
    }));
    lists.forEach(function (list) {
        list.forEach(function (day) {
            calendarDays[day.date] = day;
        });
    });
}

// 活動日期如果在 3 天以上的連假裡，就加上「○○連假」標籤
function markLongWeekends() {
    document.querySelectorAll('.event-card[data-date]').forEach(function (card) {
        var ymd = card.dataset.date.replace(/-/g, '');
        if (!isHoliday(ymd)) {
            return;
        }
        // 往前、往後一直找，直到遇到不放假的那一天
        var start = ymd;
        var end = ymd;
        while (isHoliday(shiftYmd(start, -1))) start = shiftYmd(start, -1);
        while (isHoliday(shiftYmd(end, 1))) end = shiftYmd(end, 1);

        var days = 1;
        var name = '';
        for (var d = start; d !== end; d = shiftYmd(d, 1)) {
            days++;
            name = name || holidayName(d);
        }
        name = name || holidayName(end);
        if (days < 3 || !name) {
            return;   // 一般週末不算連假
        }

        var badge = document.createElement('span');
        badge.className = 'badge bg-danger';
        badge.innerHTML = `<i class="bi bi-balloon me-1" aria-hidden="true"></i>${escapeHtml(name)}連假（${days} 天）`;
        // 放在 QR 分享按鈕前面
        var row = card.querySelector('.event-badges');
        row.insertBefore(badge, row.querySelector('[data-bs-target="#shareModal"]'));
    });
}

// 頁尾：下一個國定假日
function showNextHoliday() {
    var today = taipeiNow().ymd;
    var el = document.getElementById('nextHoliday');
    if (holidayName(today)) {
        el.innerHTML = `<i class="bi bi-calendar-heart me-1" aria-hidden="true"></i>今天是${escapeHtml(holidayName(today))}，門市照常營業`;
        return;
    }
    // Object.keys() 拿到所有日期，排序後找第一個「今天之後」的國定假日
    var next = Object.keys(calendarDays).sort().find(function (ymd) {
        return ymd > today && holidayName(ymd);
    });
    if (next) {
        el.innerHTML = `<i class="bi bi-calendar-heart me-1" aria-hidden="true"></i>下一個國定假日：${formatYmd(next)}${escapeHtml(holidayName(next))}，門市照常營業`;
    }
}

// 頁尾：今天營業中嗎？（每分鐘更新一次）
function updateStoreToday() {
    var now = taipeiNow();
    var minutes = now.hour * 60 + now.minute;
    var label = '今天 ' + formatYmd(now.ymd);
    var html;
    if (minutes < 12 * 60) {
        html = `<span class="badge bg-secondary me-1">準備中</span>${label}・12:00 開門`;
    } else if (minutes < 22 * 60) {
        html = `<span class="badge bg-success me-1">營業中</span>${label}・營業到 22:00`;
    } else {
        html = `<span class="badge bg-secondary me-1">已打烊</span>${label}・明天 12:00 見`;
    }
    document.getElementById('storeToday').innerHTML = html;
}

updateStoreToday();
setInterval(updateStoreToday, 60 * 1000);

// 需要的年份：今年、明年，再加上活動所在的年份（Set 會自動去掉重複的）
var calendarYears = new Set([taipeiNow().year, taipeiNow().year + 1]);
document.querySelectorAll('.event-card[data-date]').forEach(function (card) {
    calendarYears.add(Number(card.dataset.date.slice(0, 4)));
});
loadCalendar(Array.from(calendarYears)).then(function () {
    markLongWeekends();
    showNextHoliday();
});
