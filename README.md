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

## 如何開啟

直接用瀏覽器打開 `.html` 檔即可，不需要安裝任何套件。

> 範例圖片來自 [Unsplash](https://unsplash.com) 與 [picsum.photos](https://picsum.photos)，需要連上網路才會顯示。
>
> 頁尾的門市地圖使用 Google 地圖嵌入，同樣需要連網。

## index.html 目前進度

以西洋酒為主題，逐步加入元件。目前首頁的區塊已全部完成。

| 區塊 | 元件 |
|---|---|
| 頂部 | Navbar（可收合）、Dropdown（深色）、導覽列搜尋表單 |
| 主視覺 | Carousel 滿版輪播（淡入淡出、指示點、左右按鈕、文字垂直置中）、Ukiyo.js 捲動視差、文字依序浮入（CSS 動畫）、Ken Burns 緩慢放大 |
| 酒款分類 | 滿版網格（`g-0`、`row-cols-*`）、Ratio 固定比例、`stretched-link`、滑鼠移入放大效果 |
| 本月精選酒款 | `container-fluid` 滿版、Card 商品卡、Badge 標籤、`position-absolute` 疊放、`<del>` 特價、`d-grid` 滿寬按鈕 |
| 品酒知識 | 滿版左圖右文（`row g-0`、`col-lg-5` / `col-lg-7`）、Border 框線、Accordion 手風琴（`accordion-flush` + 自訂深色樣式）、左圖用 Ukiyo.js 做視差 |
| 品飲活動 | 卡片內再分欄（日期＋內容）、`list-inline`、Progress 名額、`mt-auto` 推到底部、`disabled` 按鈕、Alert 報名須知 |
| 頁尾 | `<footer>` 滿版、飲酒警語橫幅、多欄網格（`col-md-*` / `col-lg-*`）、`list-unstyled`、`link-light`、Input group 電子報、門市據點 List group 頁籤切換 Google 地圖（iframe）、`flex-column flex-md-row` 底部列 |

## 使用的外部套件

| 套件 | 用途 | 載入方式 |
|---|---|---|
| [Ukiyo.js](https://github.com/yitengjun/ukiyo-js) 4.1.2 | 輪播圖與品酒知識左圖的捲動視差 | jsDelivr CDN（需要連網） |

## 注意事項

- 動畫與視差都會在系統開啟「減少動態效果」（`prefers-reduced-motion`）時自動關閉。

- 本機使用的是 **Bootstrap 5.1.1**。查官方文件時請切換到 5.1 版本，5.2 之後才有的 class（例如 `text-bg-*`、`text-body-secondary`）在這裡不會有效果。
- 每個 HTML 檔都保留了一段被註解掉的 CDN 連結（5.3.9 版），想改用 CDN 時再取消註解。
- 「橡木桶洋酒館」是練習用的虛構名稱，頁面上的酒款、價格與聯絡資訊都不是真的。
