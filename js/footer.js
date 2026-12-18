// =====================================================================
// 頁尾：電子報訂閱
// =====================================================================

// ===== 電子報訂閱（表單驗證 + JSONPlaceholder） =====
var newsletterForm = document.getElementById('newsletterForm');
newsletterForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!newsletterForm.checkValidity()) {
        newsletterForm.classList.add('was-validated');
        return;
    }
    var button = newsletterForm.querySelector('[type="submit"]');
    var original = button.innerHTML;
    setLoading(button, true);
    try {
        await postForm({ email: document.getElementById('newsletterEmail').value });
        newsletterForm.reset();
        newsletterForm.classList.remove('was-validated');
        showToast('訂閱成功！下個月起會收到新品與活動消息<br><small class="text-white-50">練習用的假訂閱，不會真的寄信</small>', 'envelope-check-fill');
    } catch (error) {
        showToast('訂閱失敗，請檢查網路後再試一次。', 'wifi-off');
    } finally {
        setLoading(button, false, original);
    }
});
