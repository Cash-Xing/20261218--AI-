// ===== 主題初始化（在 <head> 載入，畫面顯示前就套用上次選的主題） =====
// 主題分兩種：
// 1. 自訂主題（themes/custom-themes.css）：Bootstrap 維持本機的 bootstrap.css，
//    在 <html> 加上 data-skin="主題名稱"，讓 CSS 裡 html[data-skin="…"] 的規則生效
// 2. Bootswatch 主題：直接把 Bootstrap 的 CSS 換成 Bootswatch 的版本，並拿掉 data-skin
var CUSTOM_THEMES = ['vintage', 'noir', 'neon'];

function applyTheme(name) {
    var link = document.getElementById('themeStylesheet');
    var isCustom = CUSTOM_THEMES.indexOf(name) !== -1;
    var href = (name === 'default' || isCustom)
        ? './bootstrap.css'
        : 'https://cdn.jsdelivr.net/npm/bootswatch@5.1.3/dist/' + name + '/bootstrap.min.css';

    // 網址一樣就不重新設定，避免 CSS 重新載入時畫面閃一下
    if (link.getAttribute('href') !== href) {
        link.href = href;
    }

    if (isCustom) {
        document.documentElement.setAttribute('data-skin', name);
    } else {
        document.documentElement.removeAttribute('data-skin');
    }
}

// 放在 <head> 裡、在畫面顯示之前就執行：套用上次選的主題，避免先閃一下預設樣式
// localStorage：存在瀏覽器裡，關掉再打開也會記得（sessionStorage 則是關掉分頁就清除）
try {
    applyTheme(localStorage.getItem('theme') || 'default');
} catch (e) { /* 瀏覽器不允許 localStorage 時就用預設樣式 */ }
