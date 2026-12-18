// =====================================================================
// 捲動視差（Ukiyo.js）
// 輪播圖與品酒知識左圖的視差；其他區塊高度改變時呼叫 resetParallax()
// =====================================================================

// 使用者在系統裡開啟「減少動態效果」時，就不啟用視差
var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// typeof Ukiyo !== 'undefined'：確認套件有從 CDN 載入成功（例如沒網路時就跳過），
// 否則這裡出錯會讓下面年齡確認的程式也跟著停止
if (!reduceMotion && typeof Ukiyo !== 'undefined') {
    // 找出所有 class="ukiyo" 的元素（輪播的 3 張圖 + 品酒知識的左圖），套用視差效果
    // 個別圖片寫在 data-u-* 的設定會優先於這裡的預設值
    var parallax = new Ukiyo('.ukiyo', {
        willChange: true   // 提示瀏覽器這個元素會移動，捲動起來更順
    });

    // 品酒知識的手風琴展開／收合後，區塊高度會改變
    // 監聽 Bootstrap 的 shown / hidden 事件，請 Ukiyo 重新計算圖片尺寸
    var knowledgeAccordion = document.getElementById('knowledgeAccordion');
    knowledgeAccordion.addEventListener('shown.bs.collapse', function () {
        parallax.reset();
    });
    knowledgeAccordion.addEventListener('hidden.bs.collapse', function () {
        parallax.reset();
    });
}

// 版面高度改變後，請 Ukiyo 重新計算視差圖片的尺寸
function resetParallax() {
    if (typeof parallax !== 'undefined') {
        parallax.reset();
    }
}
