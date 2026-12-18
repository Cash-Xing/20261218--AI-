// =====================================================================
// 品飲活動：分享 QR code、報名表單
// =====================================================================

// ===== 分享活動（QR Server 圖片 API） =====
// QR code 不用 fetch：把內容放進網址，直接當成 <img> 的 src，伺服器就會回傳 QR code 圖片
var shareBody = document.getElementById('shareBody');

document.getElementById('shareModal').addEventListener('show.bs.modal', function (event) {
    var card = event.relatedTarget.closest('.event-card');
    var url = location.href.split('#')[0] + '#' + card.id;   // 例如 …/index.html#event-1
    var qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=' + encodeURIComponent(url);
    var isLocal = location.protocol === 'file:' || ['localhost', '127.0.0.1'].indexOf(location.hostname) !== -1;

    shareBody.innerHTML = `
        <p class="fw-bold mb-1">${escapeHtml(card.dataset.title)}</p>
        <p class="small text-muted mb-3">${formatYmd(card.dataset.date.replace(/-/g, ''))}</p>
        <img src="${qrUrl}" alt="這場活動網址的 QR code" width="200" height="200" class="img-fluid rounded mb-3">
        <div class="input-group input-group-sm mb-2">
            <input type="text" class="form-control" value="${escapeHtml(url)}" readonly aria-label="活動連結" id="shareUrl">
            <button class="btn btn-dark" type="button" id="shareCopy"><i class="bi bi-copy me-1" aria-hidden="true"></i>複製</button>
        </div>
        ${navigator.share ? `<button class="btn btn-warning btn-sm w-100" type="button" id="shareNative">
            <i class="bi bi-share me-1" aria-hidden="true"></i>用其他 App 分享</button>` : ''}
        ${isLocal ? `<p class="small text-muted text-start mt-3 mb-0"><i class="bi bi-info-circle me-1" aria-hidden="true"></i>
            現在是在本機預覽，手機掃描後打不開這個網址；網站放上網路後就能正常使用。</p>` : ''}`;

    // Clipboard API：把文字放進剪貼簿
    document.getElementById('shareCopy').addEventListener('click', function () {
        var btn = this;
        navigator.clipboard.writeText(url).then(function () {
            btn.innerHTML = '<i class="bi bi-clipboard-check me-1" aria-hidden="true"></i>已複製';
            setTimeout(function () {
                btn.innerHTML = '<i class="bi bi-copy me-1" aria-hidden="true"></i>複製';
            }, 2000);
        }).catch(function () {
            document.getElementById('shareUrl').select();   // 不允許時，選取文字讓使用者自己複製
        });
    });

    // Web Share API：手機上會跳出 LINE、Messenger 等 App 讓使用者選
    var nativeBtn = document.getElementById('shareNative');
    if (nativeBtn) {
        nativeBtn.addEventListener('click', function () {
            navigator.share({ title: card.dataset.title, text: '一起來參加橡木桶洋酒館的品飲活動！', url: url })
                .catch(function () { /* 使用者取消分享，不用處理 */ });
        });
    }
});

// ===== 活動報名（表單驗證 + JSONPlaceholder） =====
var signupModalEl = document.getElementById('signupModal');
var signupForm = document.getElementById('signupForm');
var signupSubmit = document.getElementById('signupSubmit');
var signupError = document.getElementById('signupError');
var signupCard = null;   // 正在報名的那張活動卡片

signupModalEl.addEventListener('show.bs.modal', function (event) {
    signupCard = event.relatedTarget.closest('.event-card');
    document.getElementById('signupEvent').textContent =
        formatYmd(signupCard.dataset.date.replace(/-/g, '')) + '・' + signupCard.dataset.title;
    signupForm.reset();                          // 清空上次填的內容
    signupForm.classList.remove('was-validated');
    signupError.innerHTML = '';
});

signupForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    // checkValidity()：依照 required、pattern、type="email" 等規則檢查整張表單
    if (!signupForm.checkValidity()) {
        signupForm.classList.add('was-validated');   // 顯示紅框與錯誤訊息
        signupForm.querySelector(':invalid').focus(); // 游標移到第一個有問題的欄位
        return;
    }
    signupForm.classList.add('was-validated');
    signupError.innerHTML = '';
    setLoading(signupSubmit, true);
    try {
        var result = await postForm({
            event: signupCard.dataset.title,
            date: signupCard.dataset.date,
            name: document.getElementById('signupName').value,
            phone: document.getElementById('signupPhone').value,
            email: document.getElementById('signupEmail').value,
            people: Number(document.getElementById('signupPeople').value),
            note: document.getElementById('signupNote').value
        });
        bootstrap.Modal.getInstance(signupModalEl).hide();
        showToast(`報名成功！「${escapeHtml(signupCard.dataset.title)}」報名編號 #${escapeHtml(result.id)}<br><small class="text-white-50">練習用的假報名，不會收到確認信</small>`);
    } catch (error) {
        signupError.innerHTML = `<div class="alert alert-danger small mt-3 mb-0"><i class="bi bi-wifi-off me-1" aria-hidden="true"></i>送出失敗，請檢查網路後再試一次。</div>`;
    } finally {
        setLoading(signupSubmit, false, '送出報名');
    }
});
