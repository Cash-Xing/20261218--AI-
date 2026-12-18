# Bootstrap 練習

用 Bootstrap 5 練習各種元件與網格排版的課堂練習檔。

## 檔案說明

| 檔案 | 內容 |
|---|---|
| `index.html` | 綜合練習：虛構的西洋酒專賣店「橡木桶洋酒館」首頁，逐步加入各種元件 |
| `1.Card.html` | 卡片（Card）：基本卡片、搭配網格、圖片 overlay、背景色與邊框 |
| `2.navs and tabs.html` | 導覽（Nav）：用 `justify-content-*` 控制導覽對齊 |
| `backup copy.html` | 空白範本，開新練習時複製使用 |
| `bootstrap.css` | Bootstrap v5.1.1 樣式（本機檔） |
| `bootstrap.bundle.min.js` | Bootstrap v5.1.1 JavaScript，已內含 Popper |
| `themes/custom-themes.css` | `index.html` 的三套自訂主題（復古酒標、香檳黑金、霓虹酒吧） |
| `css/style.css` | `index.html` 的自訂樣式（固定高度、圖片裁切、動畫、深色區塊…） |
| `js/` | `index.html` 的 JavaScript，依網頁區塊分成好幾個檔案（見下方「JavaScript 檔案」） |

## 如何開啟

直接用瀏覽器打開 `.html` 檔即可，不需要安裝任何套件。

> 範例圖片來自 [Unsplash](https://unsplash.com) 與 [picsum.photos](https://picsum.photos)，需要連上網路才會顯示。
>
> 頁尾的門市地圖使用 Google 地圖嵌入，同樣需要連網。

## index.html 目前進度

以西洋酒為主題，逐步加入元件。目前首頁的區塊已全部完成。

| 區塊 | 元件 |
|---|---|
| 頂部 | Navbar（`navbar-expand-xxl`，1400px 以下收合）、Dropdown（深色）、導覽列搜尋表單、切換主題下拉選單 |
| 主視覺 | Carousel 滿版輪播（淡入淡出、指示點、左右按鈕、文字垂直置中）、Ukiyo.js 捲動視差、文字依序浮入（CSS 動畫）、Ken Burns 緩慢放大 |
| 酒款分類 | 滿版網格（`g-0`、`row-cols-*`）、Ratio 固定比例、`stretched-link`、滑鼠移入放大效果；點圖片打開 Offcanvas 側邊面板，顯示維基百科的酒款介紹 |
| 本月精選酒款 | `container-fluid` 滿版、Card 商品卡、Badge 標籤、`position-absolute` 疊放、`<del>` 特價、`d-grid` 滿寬按鈕、產地國旗（flagcdn 圖片）、`btn-check` 切換幣別（ExchangeRate-API 即時匯率、`Intl.NumberFormat` 格式化） |
| 調酒配方 | 串接 TheCocktailDB API：`fetch` + `async/await` 取得資料、樣板字串產生 Card、`stretched-link` 整張卡片可點、共用一個 Modal（`show.bs.modal` + `relatedTarget` 填入內容）、Nav pills 切換中英文做法、Web Speech API 朗讀做法、TheMealDB 依基酒推薦 3 道下酒菜、「隨機一杯」分割下拉按鈕（任一杯／經典／無酒精／Shot）、搖酒動畫與卡片翻轉進場（CSS `@keyframes`）、「我的收藏」愛心＋數字徽章＋Offcanvas 清單（`localStorage`）、「最近看過」圓形頭像＋Tooltip、「今日一杯」深色橫向大卡片（依日期挑酒、斜貼緞帶、載入中用 Placeholder 骨架）、Spinner 載入中、Alert 找不到與連線失敗、`IntersectionObserver` 捲動到附近才載入 |
| 今晚適合喝什麼 | 串接 Open-Meteo 天氣 API：`btn-check` 單選按鈕切換門市、查今晚 21:00 的氣溫與降雨機率，依體感溫度推薦 3 杯調酒；用同一次查詢的日落時間做 Happy Hour 倒數（`setInterval` 每秒更新），Notification API 在 Happy Hour 開始時跳出通知 |
| 品酒知識 | 滿版左圖右文（`row g-0`、`col-lg-5` / `col-lg-7`）、Border 框線、Accordion 手風琴（`accordion-flush` + 自訂深色樣式）、左圖用 Ukiyo.js 做視差 |
| 品飲活動 | 卡片內再分欄（日期＋內容）、`list-inline`、Progress 名額、`mt-auto` 推到底部、`disabled` 按鈕、Alert 報名須知；依台灣國定假日資料自動加上「連假」標籤；分享 Modal 顯示 QR code、Clipboard API 複製連結、Web Share API 分享；「立即報名」打開報名表單 Modal：Bootstrap 表單驗證（`novalidate` + `was-validated`、`invalid-feedback`、`pattern`）、送出時按鈕顯示 Spinner、用 JSONPlaceholder 模擬送出、成功後顯示 Toast |
| 店內音樂 | 串接 iTunes Search API：`btn-check` 選風格、產生曲目清單、單一 `<audio>` 播放 30 秒試聽、Progress 播放進度、播完自動下一首 |
| 頁尾 | `<footer>` 滿版、飲酒警語橫幅、多欄網格（`col-md-*` / `col-lg-*`）、`list-unstyled`、`link-light`、Input group 電子報（`has-validation` 驗證後送出、Toast 通知）、門市據點 List group 頁籤切換 Google 地圖（iframe）、`flex-column flex-md-row` 底部列；依台灣時間顯示今日營業狀態與下一個國定假日；Geolocation 定位 + OSRM 路線距離找最近門市，並用 `bootstrap.Tab` 自動切到那間門市；也可以輸入地址（Nominatim 轉成經緯度）；Leaflet 互動地圖同時標出三間門市；Overpass API 列出各門市附近的捷運站或公車站 |
| 年齡確認視窗 | Modal（`data-bs-backdrop="static"`、`data-bs-keyboard="false"`）、每次載入都用 JavaScript 自動打開、背景加深並模糊（只套用在這個視窗，其他 Modal 維持預設遮罩） |
| 切換主題 | `dropdown-menu-end` 靠右選單；自訂主題在 `<html>` 加 `data-skin` 屬性，Bootswatch 主題換掉 `<link id="themeStylesheet">` 的 `href`；`localStorage` 記住選擇 |
| 自訂主題 | `themes/custom-themes.css`：復古酒標、香檳黑金、霓虹酒吧三套。用 CSS 變數覆寫 Bootstrap 的 `--bs-*` 變數，再補上寫死的顏色、字型與各自的特色效果 |
| 全頁圖示 | Bootstrap Icons 圖示字型（`<i class="bi bi-…">`），取代原本的 emoji 與文字符號 |

## JavaScript 檔案

`index.html` 只放 HTML，程式依區塊分成下面這些檔案，用一般的 `<script src>` 依序載入（沒有用 `type="module"`，所以直接雙擊打開 `.html` 檔也能執行）。
所有檔案共用同一個全域範圍：前面檔案宣告的函式，後面的檔案都可以直接使用，所以 **`common.js` 一定要最先載入**。

| 檔案 | 內容 |
|---|---|
| `js/theme-init.js` | 在 `<head>` 載入：`applyTheme()`，畫面顯示前就套用上次選的主題，避免閃一下 |
| `js/common.js` | 共用工具：`escapeHtml()`、`getJSON()`（呼叫 API 並檢查 `response.ok`）、`spinnerHtml()`、`whenNearViewport()`（捲動到附近才載入）、台灣時間與日期、門市座標 `STORES`、`showToast()`、`postForm()` |
| `js/parallax.js` | Ukiyo.js 視差、`resetParallax()` |
| `js/theme.js` | 切換主題下拉選單 |
| `js/categories.js` | 酒款分類：維基百科介紹 |
| `js/featured.js` | 本月精選酒款：幣別切換 |
| `js/cocktail-data.js` | 調酒用的資料：API 網址、經典酒款編號、中英文對照表 |
| `js/cocktails.js` | 調酒配方：搜尋、隨機一杯、詳細內容 Modal、朗讀、下酒菜、今日一杯、我的收藏、最近看過 |
| `js/tonight.js` | 今晚適合喝什麼、Happy Hour 倒數與通知 |
| `js/calendar.js` | 國定假日：活動連假標籤、頁尾營業狀態 |
| `js/events.js` | 品飲活動：分享 QR code、報名表單 |
| `js/music.js` | 店內音樂 |
| `js/stores.js` | 門市據點：找最近門市、地址查詢、互動地圖、附近車站 |
| `js/footer.js` | 頁尾電子報訂閱 |
| `js/age-gate.js` | 年齡確認視窗（放最後，其他程式都準備好才打開） |

## 使用的外部套件

| 套件 | 用途 | 載入方式 |
|---|---|---|
| [Bootstrap Icons](https://icons.getbootstrap.com/) 1.13.2 | 全頁圖示 | jsDelivr CDN（需要連網） |
| [TheCocktailDB](https://www.thecocktaildb.com/) | 調酒配方（酒名、照片、材料、做法） | 免費測試金鑰 `1`，前端直接 `fetch`（需要連網） |
| [Open-Meteo](https://open-meteo.com/) | 門市附近今晚的天氣預報 | 免費、不需金鑰，前端直接 `fetch`（需要連網） |
| [Google Fonts](https://fonts.google.com/) | 自訂主題的字型（思源宋體、思源黑體、Playfair Display、Cormorant Garamond、Bebas Neue） | 在 `custom-themes.css` 裡用 `@import` 載入（需要連網） |
| [Bootswatch](https://bootswatch.com/) 5.1.3 | 切換主題（Lux、Darkly、Slate、Cyborg、Superhero、Sandstone、Vapor、Quartz、Sketchy） | jsDelivr CDN（需要連網，部分主題另外從 Google Fonts 載入字型） |
| [Wikipedia REST API](https://zh.wikipedia.org/api/rest_v1/) | 酒款分類的百科介紹與圖片 | 不需金鑰，加上 `Accept-Language: zh-tw` 取得正體中文（需要連網） |
| [ExchangeRate-API](https://www.exchangerate-api.com/docs/free) | 精選酒款的外幣換算 | 免費開放端點 `open.er-api.com`，每天更新一次（需要連網） |
| [flagcdn](https://flagcdn.com/) | 精選酒款的產地國旗 | 直接當成 `<img>` 圖片網址（需要連網） |
| [TaiwanCalendar](https://github.com/ruyut/TaiwanCalendar) | 台灣國定假日與補假（活動連假標籤、頁尾下一個假日） | 透過 jsDelivr 讀取 JSON 檔（需要連網） |
| [QR Server](https://goqr.me/api/) | 活動分享的 QR code | 直接當成 `<img>` 圖片網址（需要連網） |
| [iTunes Search API](https://performance-partners.apple.com/search-api) | 店內音樂的曲目、封面與 30 秒試聽 | 不需金鑰，前端直接 `fetch`（需要連網） |
| [OSRM](https://project-osrm.org/) | 找最近門市時計算開車距離與時間 | 公開示範伺服器，只適合少量使用；連不上時改用直線距離（需要連網） |
| [TheMealDB](https://www.themealdb.com/) | 調酒視窗的下酒菜推薦（菜名、照片、做法影片） | 免費測試金鑰 `1`，前端直接 `fetch`（需要連網） |
| [JSONPlaceholder](https://jsonplaceholder.typicode.com/) | 報名表與電子報的「假後端」，送出後回傳假的編號 | 不需金鑰，`POST` 不會真的儲存（需要連網） |
| [Leaflet](https://leafletjs.com/) 1.9.4 + [OpenStreetMap](https://www.openstreetmap.org/) 圖磚 | 全部門市互動地圖 | jsDelivr CDN 載入 Leaflet，地圖圖磚來自 OpenStreetMap（需要連網） |
| [Nominatim](https://nominatim.org/) | 把輸入的地址轉成經緯度 | OpenStreetMap 的公用服務，每秒最多 1 次（需要連網） |
| [Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API) | 查詢門市附近的捷運站、公車站 | 公用伺服器，同時問兩台、誰先回應用誰（需要連網） |
| 瀏覽器內建 API | Web Speech（朗讀做法）、Notification（Happy Hour 通知）、Geolocation、Clipboard、Web Share | 不需連網，但通知與定位要使用者同意 |
| [Ukiyo.js](https://github.com/yitengjun/ukiyo-js) 4.1.2 | 輪播圖與品酒知識左圖的捲動視差 | jsDelivr CDN（需要連網） |

## 注意事項

- 調酒配方的酒名與材料是英文，常見的分類、杯型、材料在 JavaScript 的對照表裡翻成中文；中文做法是 API 提供的機器翻譯，所以另外提供英文原文切換。
- 從 API 拿到的文字都先經過 `escapeHtml()` 再放進 HTML，避免資料裡的標籤被當成程式執行。
- 自訂主題只在 `<html>` 有 `data-skin` 屬性時生效，想新增一套主題，可以複製一組 `html[data-skin="…"]` 的調色盤，改顏色和字型就好。
- 選了 Bootswatch 主題後，關掉瀏覽器再打開仍會套用同一個主題；選「預設」就回到本機的 `bootstrap.css`。主題只會改 Bootstrap 元件的樣式，`css/style.css` 裡自訂的顏色（例如深色手風琴、門市清單）不會跟著變。
- 年齡確認視窗不會記住答案，每次打開或重新整理網頁都會再問一次。
- 「找離我最近的門市」使用瀏覽器的 Geolocation，會先詢問是否允許位置；只能在 `https://` 或本機（`localhost`、`127.0.0.1`）使用，直接雙擊打開 `.html` 檔時可能無法定位。位置只用來計算距離，會送到 OSRM 計算路線，不會被儲存。
- 在本機預覽時，活動分享的 QR code 內容是本機網址，手機掃了打不開；網站放上網路後就正常。
- 酒款分類的介紹來自中文維基百科，依 CC BY-SA 4.0 授權，面板中附有原文連結。
- 外幣價格只是參考，匯率每天更新一次；Happy Hour 9 折是虛構的活動。
- 營業狀態、國定假日都以台灣時間（`Asia/Taipei`）判斷，不受電腦時區影響。
- 報名表和電子報是練習用的：資料會送到 JSONPlaceholder 測試伺服器，它只回傳假的編號，不會儲存也不會寄信。不要填真實的個人資料。
- 「我的收藏」和「最近看過」存在瀏覽器的 `localStorage`，換一台電腦或清除瀏覽資料就會消失。
- 「今日一杯」從 TheCocktailDB 的經典雞尾酒分類依日期挑選，同一天看到的都是同一杯，台灣時間午夜換下一杯。
- Happy Hour 通知只在網頁開著的時候有效；瀏覽器封鎖通知時，要從網址列左邊的圖示重新允許。
- 朗讀做法使用作業系統的語音，Windows 內建台灣中文語音；沒有中文語音的裝置會改用其他聲音或唸不出來。
- Overpass 和 Nominatim 都是免費公用伺服器，有時候比較慢或暫時連不上，頁面會顯示「再試一次」。
- 動畫與視差都會在系統開啟「減少動態效果」（`prefers-reduced-motion`）時自動關閉。

- 本機使用的是 **Bootstrap 5.1.1**。查官方文件時請切換到 5.1 版本，5.2 之後才有的 class（例如 `text-bg-*`、`text-body-secondary`）在這裡不會有效果。
- 每個 HTML 檔都保留了一段被註解掉的 CDN 連結（5.3.9 版），想改用 CDN 時再取消註解。
- 「橡木桶洋酒館」是練習用的虛構名稱，頁面上的酒款、價格與聯絡資訊都不是真的。
