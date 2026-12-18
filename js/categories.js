// =====================================================================
// 酒款分類：維基百科介紹（Offcanvas）
// =====================================================================

// ===== 酒款百科（Wikipedia REST API） =====
// /page/summary/條目名稱：回傳條目的摘要、縮圖與網址
// Accept-Language: zh-tw：要求把內容轉成台灣正體中文
var wikiCache = {};
var wikiRequestId = 0;
var wikiBody = document.getElementById('wikiBody');

document.getElementById('wikiOffcanvas').addEventListener('show.bs.offcanvas', function (event) {
    var link = event.relatedTarget;   // 被點的那張分類圖片上的連結
    if (link) {
        loadWiki(link.dataset.wiki, link.dataset.name);
    }
});

async function loadWiki(title, name) {
    var requestId = ++wikiRequestId;
    var pageUrl = 'https://zh.wikipedia.org/zh-tw/' + encodeURIComponent(title);
    document.getElementById('wikiTitle').innerHTML =
        `<i class="bi bi-book me-2 text-warning" aria-hidden="true"></i>${escapeHtml(name)}`;
    wikiBody.innerHTML = spinnerHtml('正在查詢維基百科…', 'text-white-50');

    try {
        var data = wikiCache[title];
        if (!data) {
            data = await getJSON('https://zh.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title), {
                headers: { 'Accept-Language': 'zh-tw' }
            });
            wikiCache[title] = data;   // 存起來，下次打開同一種酒就不用再查
        }
        if (requestId !== wikiRequestId) {
            return;
        }
        wikiBody.innerHTML = `
            ${data.thumbnail ? `<img src="${escapeHtml(data.thumbnail.source)}" alt="${escapeHtml(name)}" class="img-fluid rounded w-100 mb-3 wiki-img">` : ''}
            <p class="lh-lg">${escapeHtml(data.extract)}</p>
            <a href="${pageUrl}" target="_blank" rel="noopener" class="btn btn-outline-warning btn-sm">
                <i class="bi bi-box-arrow-up-right me-1" aria-hidden="true"></i>在維基百科閱讀全文</a>
            <p class="small text-white-50 mt-4 mb-0">內容來自中文維基百科，依 CC BY-SA 4.0 授權使用。</p>`;
    } catch (error) {
        if (requestId === wikiRequestId) {
            wikiBody.innerHTML = `
                <p class="text-white-50"><i class="bi bi-wifi-off me-1" aria-hidden="true"></i>暫時連不上維基百科。</p>
                <a href="${pageUrl}" target="_blank" rel="noopener" class="btn btn-outline-warning btn-sm">直接開啟維基百科</a>`;
        }
    }
}
