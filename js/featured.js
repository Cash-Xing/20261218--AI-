// =====================================================================
// 本月精選酒款：幣別切換
// =====================================================================

// ===== 精選酒款：幣別切換（ExchangeRate-API） =====
// open.er-api.com/v6/latest/TWD：以新台幣為基準，回傳 1 元台幣可以換多少外幣
var exchangeRates = null;   // 第一次切換外幣時才去拿，拿到後存起來
var CURRENCY_LABELS = { USD: 'US$', JPY: 'JP¥', EUR: '€' };
var rateNote = document.getElementById('rateNote');

// Intl.NumberFormat：依照幣別自動加上符號與千分位，例如 US$81.00、￥13,077
function formatPrice(amount, code) {
    if (code === 'TWD') {
        return 'NT$ ' + amount.toLocaleString('zh-TW');
    }
    var digits = code === 'JPY' ? 0 : 2;   // 日圓沒有小數
    return new Intl.NumberFormat('zh-TW', {
        style: 'currency', currency: code, minimumFractionDigits: digits, maximumFractionDigits: digits
    }).format(amount);
}

function renderPrices(code, rate) {
    document.querySelectorAll('#featured .price').forEach(function (el) {
        el.textContent = formatPrice(Number(el.dataset.twd) * rate, code);
    });
}

async function setCurrency(code) {
    if (code === 'TWD') {
        renderPrices('TWD', 1);
        rateNote.classList.add('d-none');
        return;
    }
    rateNote.classList.remove('d-none');
    try {
        if (!exchangeRates) {
            rateNote.innerHTML = spinnerHtml('正在取得最新匯率…');
            var data = await getJSON('https://open.er-api.com/v6/latest/TWD');
            if (data.result !== 'success') {
                throw new Error(data['error-type'] || 'rate error');
            }
            exchangeRates = data;
        }
        var rate = exchangeRates.rates[code];
        var unit = code === 'JPY' ? 100 : 1;   // 日圓用 100 円來比較好讀
        var updated = new Date(exchangeRates.time_last_update_unix * 1000).toLocaleDateString('zh-TW');
        renderPrices(code, rate);
        rateNote.innerHTML = `<i class="bi bi-currency-exchange me-1" aria-hidden="true"></i>參考匯率：${unit} ${CURRENCY_LABELS[code]} ≈ NT$ ${(unit / rate).toFixed(2)}（ExchangeRate-API，${updated} 更新），實際以新台幣結帳。`;
    } catch (error) {
        document.getElementById('curTWD').checked = true;
        renderPrices('TWD', 1);
        rateNote.innerHTML = '<i class="bi bi-wifi-off me-1" aria-hidden="true"></i>匯率載入失敗，先以新台幣顯示。';
    }
}

document.querySelectorAll('input[name="currency"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
        setCurrency(radio.value);
    });
});
