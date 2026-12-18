// =====================================================================
// 切換主題下拉選單
// applyTheme() 寫在 js/theme-init.js（<head> 載入）
// =====================================================================

// ===== 切換主題 =====
// applyTheme() 寫在 js/theme-init.js（在 <head> 載入），這裡直接拿來用
var themeLink = document.getElementById('themeStylesheet');
var themeButtons = document.querySelectorAll('[data-theme]');

// 把目前使用中的主題，在下拉選單裡標成 active
function markActiveTheme(name) {
    themeButtons.forEach(function (btn) {
        btn.classList.toggle('active', btn.dataset.theme === name);
    });
}

var currentTheme = 'default';
try {
    currentTheme = localStorage.getItem('theme') || 'default';
} catch (e) { }
markActiveTheme(currentTheme);

themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
        var name = btn.dataset.theme;
        applyTheme(name);   // 畫面會立刻套用新主題
        markActiveTheme(name);
        try {
            localStorage.setItem('theme', name);
        } catch (e) { }
        // 自訂主題不會重新載入 CSS，等新字型下載完再重算一次版面
        document.fonts.ready.then(resetParallax);
    });
});

// Bootswatch 主題的字型、間距不同，CSS 載入完成後重新計算視差
themeLink.addEventListener('load', resetParallax);
