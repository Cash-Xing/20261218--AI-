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
| 酒款分類 | 滿版網格（`g-0`、`row-cols-*`）、Ratio 固定比例、`stretched-link`、滑鼠移入放大效果 |
| 本月精選酒款 | `container-fluid` 滿版、Card 商品卡、Badge 標籤、`position-absolute` 疊放、`<del>` 特價、`d-grid` 滿寬按鈕 |
| 調酒配方 | 串接 TheCocktailDB API：`fetch` + `async/await` 取得資料、樣板字串產生 Card、`stretched-link` 整張卡片可點、共用一個 Modal（`show.bs.modal` + `relatedTarget` 填入內容）、Nav pills 切換中英文做法、Spinner 載入中、Alert 找不到與連線失敗、`IntersectionObserver` 捲動到附近才載入 |
| 今晚適合喝什麼 | 串接 Open-Meteo 天氣 API：`btn-check` 單選按鈕切換門市、查今晚 21:00 的氣溫與降雨機率，依體感溫度推薦 3 杯調酒 |
| 品酒知識 | 滿版左圖右文（`row g-0`、`col-lg-5` / `col-lg-7`）、Border 框線、Accordion 手風琴（`accordion-flush` + 自訂深色樣式）、左圖用 Ukiyo.js 做視差 |
| 品飲活動 | 卡片內再分欄（日期＋內容）、`list-inline`、Progress 名額、`mt-auto` 推到底部、`disabled` 按鈕、Alert 報名須知 |
| 頁尾 | `<footer>` 滿版、飲酒警語橫幅、多欄網格（`col-md-*` / `col-lg-*`）、`list-unstyled`、`link-light`、Input group 電子報、門市據點 List group 頁籤切換 Google 地圖（iframe）、`flex-column flex-md-row` 底部列 |
| 年齡確認視窗 | Modal（`data-bs-backdrop="static"`、`data-bs-keyboard="false"`）、載入時用 JavaScript 自動打開、`sessionStorage` 記住已確認、背景模糊 |
| 切換主題 | `dropdown-menu-end` 靠右選單；自訂主題在 `<html>` 加 `data-skin` 屬性，Bootswatch 主題換掉 `<link id="themeStylesheet">` 的 `href`；`localStorage` 記住選擇 |
| 自訂主題 | `themes/custom-themes.css`：復古酒標、香檳黑金、霓虹酒吧三套。用 CSS 變數覆寫 Bootstrap 的 `--bs-*` 變數，再補上寫死的顏色、字型與各自的特色效果 |
| 全頁圖示 | Bootstrap Icons 圖示字型（`<i class="bi bi-…">`），取代原本的 emoji 與文字符號 |

## 使用的外部套件

| 套件 | 用途 | 載入方式 |
|---|---|---|
| [Bootstrap Icons](https://icons.getbootstrap.com/) 1.13.2 | 全頁圖示 | jsDelivr CDN（需要連網） |
| [TheCocktailDB](https://www.thecocktaildb.com/) | 調酒配方（酒名、照片、材料、做法） | 免費測試金鑰 `1`，前端直接 `fetch`（需要連網） |
| [Open-Meteo](https://open-meteo.com/) | 門市附近今晚的天氣預報 | 免費、不需金鑰，前端直接 `fetch`（需要連網） |
| [Google Fonts](https://fonts.google.com/) | 自訂主題的字型（思源宋體、思源黑體、Playfair Display、Cormorant Garamond、Bebas Neue） | 在 `custom-themes.css` 裡用 `@import` 載入（需要連網） |
| [Bootswatch](https://bootswatch.com/) 5.1.3 | 切換主題（Lux、Darkly、Slate、Cyborg、Superhero、Sandstone、Vapor、Quartz、Sketchy） | jsDelivr CDN（需要連網，部分主題另外從 Google Fonts 載入字型） |
| [Ukiyo.js](https://github.com/yitengjun/ukiyo-js) 4.1.2 | 輪播圖與品酒知識左圖的捲動視差 | jsDelivr CDN（需要連網） |

## 注意事項

- 調酒配方的酒名與材料是英文，常見的分類、杯型、材料在 JavaScript 的對照表裡翻成中文；中文做法是 API 提供的機器翻譯，所以另外提供英文原文切換。
- 從 API 拿到的文字都先經過 `escapeHtml()` 再放進 HTML，避免資料裡的標籤被當成程式執行。
- 自訂主題只在 `<html>` 有 `data-skin` 屬性時生效，想新增一套主題，可以複製一組 `html[data-skin="…"]` 的調色盤，改顏色和字型就好。
- 選了 Bootswatch 主題後，關掉瀏覽器再打開仍會套用同一個主題；選「預設」就回到本機的 `bootstrap.css`。主題只會改 Bootstrap 元件的樣式，`<style>` 裡自訂的顏色（例如深色手風琴、門市清單）不會跟著變。
- 年齡確認視窗只在同一個分頁中記住一次；關掉分頁或瀏覽器後重新打開，會再問一次。
- 動畫與視差都會在系統開啟「減少動態效果」（`prefers-reduced-motion`）時自動關閉。

- 本機使用的是 **Bootstrap 5.1.1**。查官方文件時請切換到 5.1 版本，5.2 之後才有的 class（例如 `text-bg-*`、`text-body-secondary`）在這裡不會有效果。
- 每個 HTML 檔都保留了一段被註解掉的 CDN 連結（5.3.9 版），想改用 CDN 時再取消註解。
- 「橡木桶洋酒館」是練習用的虛構名稱，頁面上的酒款、價格與聯絡資訊都不是真的。
