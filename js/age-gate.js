// =====================================================================
// 年齡確認視窗
// =====================================================================

// 不記住答案：每次打開或重新整理網頁都會再問一次
//（想改成同一個分頁只問一次，可以用 sessionStorage 記下「已確認」）
var ageModalEl = document.getElementById('ageModal');
var ageModal = new bootstrap.Modal(ageModalEl);

// 先幫 <body> 加上 age-check，讓 CSS 只把「這個視窗」的背景遮罩變暗、變模糊
// 關閉後（hidden.bs.modal）拿掉，其他 Modal 的遮罩維持 Bootstrap 預設
document.body.classList.add('age-check');
ageModalEl.addEventListener('hidden.bs.modal', function () {
    document.body.classList.remove('age-check');
});

ageModal.show();   // 網頁一載入就打開視窗

// 按「我已年滿 18 歲」：關閉視窗
document.getElementById('ageYes').addEventListener('click', function () {
    ageModal.hide();
});

// 按「未滿 18 歲」：藏起詢問區，顯示拒絕訊息（視窗不關閉，看不到後面的網頁）
document.getElementById('ageNo').addEventListener('click', function () {
    document.getElementById('ageAsk').classList.add('d-none');
    document.getElementById('ageDenied').classList.remove('d-none');
});
