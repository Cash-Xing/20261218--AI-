// =====================================================================
// 調酒配方區塊
// 搜尋、隨機一杯、詳細內容 Modal、朗讀、下酒菜、今日一杯、我的收藏、最近看過
// =====================================================================

// 材料分散在 strIngredient1～15 和 strMeasure1～15 這 30 個欄位，整理成一個陣列
function getIngredients(drink) {
    var list = [];
    for (var i = 1; i <= 15; i++) {
        var name = drink['strIngredient' + i];
        if (name && name.trim()) {
            list.push({ name: name.trim(), measure: (drink['strMeasure' + i] || '').trim() });
        }
    }
    return list;
}

// 份量是 oz（盎司）時，在後面補上大約幾 ml（1 oz ≈ 30 ml）
// 例如 "1 1/2 oz" → "1 1/2 oz（約 45 ml）"、"2-3 oz" → "2-3 oz（約 60–90 ml）"
function addMilliliters(measure) {
    var match = measure.match(/^([\d\s\/.\-]+)\s*oz/i);
    if (!match) {
        return measure;
    }
    // 把 "1 1/2" 這種帶分數換成小數 1.5
    function toNumber(text) {
        return text.trim().split(/\s+/).reduce(function (sum, part) {
            var fraction = part.split('/');
            return sum + (fraction.length === 2 ? fraction[0] / fraction[1] : Number(part));
        }, 0);
    }
    var ml = match[1].split('-').map(function (part) {
        return Math.round(toNumber(part) * 30);
    });
    if (ml.some(isNaN)) {
        return measure;
    }
    return measure + '（約 ' + ml.join('–') + ' ml）';
}

// 把做法拆成一步一步：中文用「。」分句，英文用 . ! ? 分句
function toSteps(text, lang) {
    if (!text) {
        return [];
    }
    var parts = lang === 'zh'
        ? text.split('。').map(function (s) { return s.trim() ? s.trim() + '。' : ''; })
        : (text.match(/[^.!?]+[.!?]*/g) || []).map(function (s) { return s.trim(); });
    return parts.filter(function (s) { return s.length > 1; });
}

var cocktailResults = document.getElementById('cocktailResults');
var cocktailStatus = document.getElementById('cocktailStatus');
var cocktailInput = document.getElementById('cocktailInput');
var cocktailModalEl = document.getElementById('cocktailModal');

// 已經拿到的酒款資料先存起來（編號 → 資料），打開 Modal 時直接拿，不用再呼叫一次 API
var cocktailCache = {};

// 產生一張卡片的 HTML（反引號 ` ` 是「樣板字串」，可以跨行，並用 ${ } 放入變數）
// index：第幾張卡片（map() 會自動傳進來），用來讓卡片一張接一張翻轉進場
function cocktailCardHtml(drink, index) {
    cocktailCache[drink.idDrink] = drink;
    var zhName = COCKTAIL_NAMES_ZH[drink.strDrink.toLowerCase()];
    var category = toChinese(CATEGORY_ZH, drink.strCategory) || drink.strCategory;
    var firstIngredients = getIngredients(drink).slice(0, 3).map(function (item) {
        return toChinese(INGREDIENT_ZH, item.name) || item.name;
    }).join('、');

    // 沿用「本月精選酒款」的 product-card：滑鼠移上去卡片浮起、圖片放大
    // stretched-link：讓整張卡片都可以點；data-id 告訴 Modal 要顯示哪一杯
    // 每張晚 60 毫秒開始翻轉，最多延遲到第 12 張，避免搜尋結果很多時後面要等太久
    var delay = Math.min(index || 0, 12) * 60;
    return `
        <div class="col flip-in" style="animation-delay: ${delay}ms;">
            <div class="card product-card h-100 border-0 shadow-sm">
                <div class="position-relative">
                    <div class="ratio ratio-1x1 overflow-hidden rounded-top">
                        <img src="${escapeHtml(drink.strDrinkThumb)}/large" alt="${escapeHtml(drink.strDrink)}" loading="lazy">
                    </div>
                    <!-- 收藏愛心：fav-btn 讓它蓋在 stretched-link 上面 -->
                    ${favButtonHtml(drink.idDrink, 'btn-light btn-sm rounded-circle position-absolute top-0 end-0 m-2 fav-btn')}
                </div>
                <div class="card-body">
                    <small class="text-muted">${escapeHtml(category)}</small>
                    <h3 class="h6 card-title fw-bold mt-1 mb-1">
                        <a href="#" class="stretched-link text-reset text-decoration-none" data-bs-toggle="modal"
                            data-bs-target="#cocktailModal" data-id="${escapeHtml(drink.idDrink)}">${escapeHtml(drink.strDrink)}</a>
                    </h3>
                    ${zhName ? `<p class="small mb-1">${escapeHtml(zhName)}</p>` : ''}
                    <small class="text-muted d-block text-truncate">
                        <i class="bi bi-droplet me-1" aria-hidden="true"></i>${escapeHtml(firstIngredients)}
                    </small>
                </div>
            </div>
        </div>`;
}

// 狀態訊息：type 是 Bootstrap 的 alert 顏色（secondary、danger…）
function showCocktailMessage(type, html) {
    cocktailResults.innerHTML = '';
    cocktailStatus.innerHTML = `<div class="alert alert-${type} d-flex align-items-center gap-2 flex-wrap" role="alert">${html}</div>`;
}

// 記住上一次要載入什麼，連線失敗時「再試一次」按鈕會用到
var lastCocktailLoad = null;
// 每次載入都給一個編號；如果使用者連按好幾次，比較慢回來的舊結果就丟掉，不會蓋掉新結果
var cocktailRequestId = 0;

// 送出一個或多個 API 請求，把所有結果合併成卡片顯示出來
// async / await：等 fetch 拿到資料再往下執行，寫起來像一般由上往下的程式
async function loadCocktails(urls, label) {
    var requestId = ++cocktailRequestId;
    lastCocktailLoad = function () { return loadCocktails(urls, label); };

    // 載入中：Bootstrap 的 Spinner
    cocktailResults.innerHTML = '';
    cocktailStatus.innerHTML = spinnerHtml('正在調製「' + label + '」…', 'text-muted py-4');

    try {
        // Promise.all：多個請求同時送出，全部回來後才繼續
        var responses = await Promise.all(urls.map(function (url) {
            return getJSON(url);
        }));

        if (requestId !== cocktailRequestId) {
            return [];   // 已經有更新的請求了，這次的結果不要了
        }

        // 每個回應都長這樣：{ drinks: [ … ] }，找不到時是 { drinks: null }
        var drinks = [];
        responses.forEach(function (data) {
            (data.drinks || []).forEach(function (drink) {
                drinks.push(drink);
            });
        });

        if (drinks.length === 0) {
            showCocktailMessage('secondary',
                `<i class="bi bi-search" aria-hidden="true"></i>找不到「${escapeHtml(label)}」的調酒，試試其他英文名稱，或按「隨機一杯」。`);
            return [];
        }

        cocktailStatus.innerHTML = `<p class="small text-muted mb-3">${escapeHtml(label)}：共 ${drinks.length} 款</p>`;
        cocktailResults.innerHTML = drinks.map(cocktailCardHtml).join('');
        resetParallax();   // 這一區變高了，下面品酒知識的視差圖片要重新計算位置
        return drinks;
    } catch (error) {
        if (requestId === cocktailRequestId) {
            showCocktailMessage('danger',
                `<i class="bi bi-wifi-off" aria-hidden="true"></i>連不上調酒資料庫，請確認網路後再試一次。
                 <button type="button" class="btn btn-sm btn-outline-danger ms-auto" data-retry>
                    <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>再試一次</button>`);
        }
        return [];
    }
}

// 用名稱搜尋（可以輸入中文對照表裡的名稱）
function searchCocktails(keyword) {
    var query = COCKTAIL_NAMES[keyword] || keyword;
    return loadCocktails([COCKTAIL_API + 'search.php?s=' + encodeURIComponent(query)], keyword);
}

// 一開始的經典調酒：8 個 lookup 請求同時送出
function loadClassicCocktails() {
    var urls = CLASSIC_COCKTAILS.map(function (id) {
        return COCKTAIL_API + 'lookup.php?i=' + id;
    });
    return loadCocktails(urls, '經典調酒');
}

// 搜尋表單：preventDefault() 取消表單原本「重新整理頁面」的行為
document.getElementById('cocktailForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var keyword = cocktailInput.value.trim();
    if (keyword) {
        searchCocktails(keyword);
    } else {
        loadClassicCocktails();   // 清空搜尋框再按搜尋，就回到經典調酒
    }
});

// 熱門關鍵字按鈕
document.querySelectorAll('#cocktailQuick [data-query]').forEach(function (btn) {
    btn.addEventListener('click', function () {
        cocktailInput.value = btn.textContent;
        loadCocktails([COCKTAIL_API + 'search.php?s=' + encodeURIComponent(btn.dataset.query)], btn.textContent);
    });
});

// ===== 隨機一杯（分割下拉按鈕） =====
// 任一杯：random.php 直接隨機
// 指定類型：先用 filter.php 拿到那一類的清單（只有名稱和編號），自己隨機挑一個，再用 lookup.php 查完整資料
var cocktailRandomBtn = document.getElementById('cocktailRandom');
var randomToggle = cocktailRandomBtn.nextElementSibling;   // 右邊的小箭頭
var randomListCache = {};

async function randomCocktail(filter, label) {
    var icon = cocktailRandomBtn.querySelector('.bi');
    cocktailRandomBtn.disabled = true;   // 載入中先停用，避免連按
    randomToggle.disabled = true;
    icon.classList.add('shaking');   // 搖酒動畫
    cocktailInput.value = '';
    lastCocktailLoad = function () { return randomCocktail(filter, label); };

    try {
        var url = COCKTAIL_API + 'random.php';
        if (filter) {
            if (!randomListCache[filter]) {
                var data = await getJSON(COCKTAIL_API + 'filter.php?' + filter);
                randomListCache[filter] = data.drinks || [];
            }
            var list = randomListCache[filter];
            var pick = list[Math.floor(Math.random() * list.length)];
            url = COCKTAIL_API + 'lookup.php?i=' + pick.idDrink;
        }
        // 至少搖 0.7 秒，動畫才看得出來（Promise.all 等兩件事都完成）
        var results = await Promise.all([loadCocktails([url], label), wait(700)]);
        var drinks = results[0];
        if (drinks.length) {
            // show() 可以傳入「是誰打開的」，Modal 的 event.relatedTarget 就會是這張卡片的連結
            bootstrap.Modal.getOrCreateInstance(cocktailModalEl).show(cocktailResults.querySelector('[data-id]'));
        }
    } catch (error) {
        showCocktailMessage('danger',
            `<i class="bi bi-wifi-off" aria-hidden="true"></i>連不上調酒資料庫，請確認網路後再試一次。
             <button type="button" class="btn btn-sm btn-outline-danger ms-auto" data-retry>
                <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>再試一次</button>`);
        lastCocktailLoad = function () { return randomCocktail(filter, label); };
    } finally {
        icon.classList.remove('shaking');
        cocktailRandomBtn.disabled = false;
        randomToggle.disabled = false;
    }
}

cocktailRandomBtn.addEventListener('click', function () {
    randomCocktail('', '隨機推薦');
});

// 下拉選單的每個選項：data-random 是要送給 filter.php 的條件
document.querySelectorAll('[data-random]').forEach(function (item) {
    item.addEventListener('click', function () {
        var name = item.textContent.trim();
        randomCocktail(item.dataset.random, item.dataset.random ? '隨機推薦・' + name : '隨機推薦');
    });
});

// 「再試一次」按鈕是後來才產生的，所以把監聽加在外層（事件委派）
cocktailStatus.addEventListener('click', function (event) {
    if (event.target.closest('[data-retry]') && lastCocktailLoad) {
        lastCocktailLoad();
    }
});

// Modal 打開前：依照被點的卡片，把那杯酒的內容填進去
cocktailModalEl.addEventListener('show.bs.modal', function (event) {
    var drink = cocktailCache[event.relatedTarget.dataset.id];
    var zhName = COCKTAIL_NAMES_ZH[drink.strDrink.toLowerCase()];

    // 標題列的收藏按鈕改成這一杯；並記到「最近看過」
    modalFav.dataset.favId = drink.idDrink;
    renderFavButton(modalFav);
    addRecent(drink);
    var ingredients = getIngredients(drink);
    var stepsZh = toSteps(drink['strInstructionsZH-HANT'], 'zh');
    var stepsEn = toSteps(drink.strInstructions, 'en');
    var hasZh = stepsZh.length > 0;

    function stepsHtml(steps) {
        return '<ol class="ps-3 mb-0">' + steps.map(function (step) {
            return `<li class="mb-1">${escapeHtml(step)}</li>`;
        }).join('') + '</ol>';
    }

    document.getElementById('cocktailModalTitle').innerHTML =
        escapeHtml(drink.strDrink) + (zhName ? ` <small class="text-muted fw-normal">${escapeHtml(zhName)}</small>` : '');

    document.getElementById('cocktailModalBody').innerHTML = `
        <div class="row g-4">
            <div class="col-md-5">
                <img src="${escapeHtml(drink.strDrinkThumb)}" alt="${escapeHtml(drink.strDrink)}" class="img-fluid rounded w-100 mb-3">
                <div class="d-flex flex-wrap gap-2">
                    <span class="badge bg-warning text-dark">${escapeHtml(toChinese(ALCOHOLIC_ZH, drink.strAlcoholic) || drink.strAlcoholic)}</span>
                    <span class="badge bg-dark">${escapeHtml(toChinese(CATEGORY_ZH, drink.strCategory) || drink.strCategory)}</span>
                    <span class="badge bg-secondary"><i class="bi bi-cup me-1" aria-hidden="true"></i>${escapeHtml(toChinese(GLASS_ZH, drink.strGlass) || drink.strGlass)}</span>
                </div>
            </div>
            <div class="col-md-7">
                <h3 class="h6 fw-bold"><i class="bi bi-list-check me-1" aria-hidden="true"></i>材料（${ingredients.length} 種）</h3>
                <ul class="list-group list-group-flush mb-4">
                    ${ingredients.map(function (item) {
                        var zh = toChinese(INGREDIENT_ZH, item.name);
                        return `
                        <li class="list-group-item d-flex justify-content-between gap-3 px-0">
                            <span>${zh ? escapeHtml(zh) + ` <small class="text-muted">${escapeHtml(item.name)}</small>` : escapeHtml(item.name)}</span>
                            <span class="text-muted text-end">${escapeHtml(addMilliliters(item.measure)) || '適量'}</span>
                        </li>`;
                    }).join('')}
                </ul>

                <div class="d-flex align-items-center justify-content-between mb-2">
                    <div class="d-flex align-items-center gap-2">
                        <h3 class="h6 fw-bold mb-0"><i class="bi bi-journal-text me-1" aria-hidden="true"></i>做法</h3>
                        ${canSpeak ? `<button type="button" class="btn btn-outline-secondary btn-sm py-0" id="speakSteps" aria-pressed="false">
                            <i class="bi bi-volume-up me-1" aria-hidden="true"></i>朗讀</button>` : ''}
                    </div>
                    ${hasZh ? `
                    <!-- 中文 / English 切換：Bootstrap 的 Pills，data-bs-toggle="pill" 不用寫 JavaScript 就能切換 -->
                    <ul class="nav nav-pills recipe-tabs small" role="tablist">
                        <li class="nav-item" role="presentation">
                            <button class="nav-link rounded-pill active" data-bs-toggle="pill" data-bs-target="#recipeZh"
                                type="button" role="tab" aria-controls="recipeZh" aria-selected="true">中文</button>
                        </li>
                        <li class="nav-item" role="presentation">
                            <button class="nav-link rounded-pill" data-bs-toggle="pill" data-bs-target="#recipeEn"
                                type="button" role="tab" aria-controls="recipeEn" aria-selected="false">English</button>
                        </li>
                    </ul>` : ''}
                </div>
                <div class="tab-content">
                    ${hasZh ? `
                    <div class="tab-pane fade show active" id="recipeZh" role="tabpanel">
                        ${stepsHtml(stepsZh)}
                        <p class="small text-muted mt-2 mb-0"><i class="bi bi-translate me-1" aria-hidden="true"></i>中文為機器翻譯，看不懂的地方請切換到英文原文。</p>
                    </div>` : ''}
                    <div class="tab-pane fade ${hasZh ? '' : 'show active'}" id="recipeEn" role="tabpanel" lang="en">
                        ${stepsHtml(stepsEn)}
                    </div>
                </div>
            </div>
        </div>

        <!-- 下酒菜推薦（TheMealDB），由 loadPairing() 填入 -->
        <div class="border-top mt-4 pt-3">
            <h3 class="h6 fw-bold mb-1"><i class="bi bi-egg-fried me-1" aria-hidden="true"></i>下酒菜推薦</h3>
            <p class="small text-muted mb-3" id="pairingReason"></p>
            <div class="row row-cols-1 row-cols-sm-3 g-3" id="pairingList"></div>
            <p class="small text-muted mt-2 mb-0">料理資料：<a href="https://www.themealdb.com/" target="_blank" rel="noopener">TheMealDB</a>（菜名為英文）</p>
        </div>`;

    loadPairing(ingredients);
});

// 關閉視窗時停止朗讀
cocktailModalEl.addEventListener('hide.bs.modal', function () {
    if (canSpeak) {
        speechSynthesis.cancel();
    }
});

// ===== 朗讀做法（Web Speech API 的語音合成，瀏覽器內建、不用連網） =====
var canSpeak = 'speechSynthesis' in window;

function setSpeakButton(button, speaking) {
    button.innerHTML = speaking
        ? '<i class="bi bi-stop-fill me-1" aria-hidden="true"></i>停止'
        : '<i class="bi bi-volume-up me-1" aria-hidden="true"></i>朗讀';
    button.setAttribute('aria-pressed', speaking);
}

// 朗讀按鈕是每次打開視窗才產生的，所以用事件委派
document.getElementById('cocktailModalBody').addEventListener('click', function (event) {
    var button = event.target.closest('#speakSteps');
    if (!button) {
        return;
    }
    if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
        setSpeakButton(button, false);
        return;
    }
    // 唸目前顯示的那個語言（中文頁籤或 English 頁籤）
    var pane = document.querySelector('#cocktailModalBody .tab-pane.active');
    var isEnglish = pane.id === 'recipeEn';
    var steps = Array.from(pane.querySelectorAll('li')).map(function (li, i) {
        return (isEnglish ? 'Step ' + (i + 1) + '. ' : '第' + (i + 1) + '步，') + li.textContent.replace(/[。.]\s*$/, '');   // 去掉句尾標點，避免接起來變「。。」
    });
    // SpeechSynthesisUtterance：一段要唸的文字；lang 決定用哪種語言的聲音
    var utterance = new SpeechSynthesisUtterance(steps.join(isEnglish ? ' ' : '。'));
    utterance.lang = isEnglish ? 'en-US' : 'zh-TW';
    utterance.rate = 0.95;
    utterance.onend = function () { setSpeakButton(button, false); };
    utterance.onerror = function () { setSpeakButton(button, false); };
    speechSynthesis.speak(utterance);
    setSpeakButton(button, true);
});

// ===== 下酒菜推薦（TheMealDB：和 TheCocktailDB 同一個團隊的料理資料庫） =====
// filter.php?c=分類 或 filter.php?a=國家：回傳那一類的料理（只有名稱、照片、編號）
// lookup.php?i=編號：回傳完整資料（分類、國家、做法影片）
var MEAL_API = 'https://www.themealdb.com/api/json/v1/1/';
var MEAL_CATEGORY_ZH = {
    beef: '牛肉', breakfast: '早餐', chicken: '雞肉', dessert: '甜點', goat: '山羊肉', lamb: '羊肉',
    miscellaneous: '其他', pasta: '義大利麵', pork: '豬肉', seafood: '海鮮', side: '配菜',
    starter: '前菜', vegan: '純素', vegetarian: '蔬食'
};
var MEAL_AREA_ZH = {
    american: '美式', british: '英式', canadian: '加拿大', chinese: '中式', french: '法式', greek: '希臘',
    indian: '印度', irish: '愛爾蘭', italian: '義式', jamaican: '牙買加', japanese: '日式', mexican: '墨西哥',
    moroccan: '摩洛哥', spanish: '西班牙', thai: '泰式', turkish: '土耳其', vietnamese: '越南',
    argentina: '阿根廷', argentinian: '阿根廷', algerian: '阿爾及利亞', croatian: '克羅埃西亞', dutch: '荷蘭',
    egyptian: '埃及', filipino: '菲律賓', kenyan: '肯亞', malaysian: '馬來西亞', norwegian: '挪威', polish: '波蘭',
    portuguese: '葡萄牙', russian: '俄式', tunisian: '突尼西亞', ukrainian: '烏克蘭'
};

// 搭配規則：依照材料裡的基酒，決定要找哪一類料理（由上往下，第一個符合的就用）
var PAIRING_RULES = [
    { test: /tequila|mezcal/, filter: 'a=Mexican', reason: '龍舌蘭調酒，配墨西哥料理最對味。' },
    { test: /rum|cacha/, filter: 'a=Jamaican', reason: '蘭姆酒來自加勒比海，配牙買加的香料料理。' },
    { test: /whisk|bourbon|scotch|rye/, filter: 'c=Beef', reason: '威士忌的煙燻與橡木桶香，和牛肉料理很搭。' },
    { test: /brandy|cognac|coffee|kahlua|baileys|cream|cacao|chocolate/, filter: 'c=Dessert', reason: '甜潤的白蘭地或咖啡、奶酒調酒，配甜點剛好。' },
    // \b：單字邊界，避免 ginger（薑汁）也被當成 gin
    { test: /\bgin\b|vodka|champagne|prosecco|wine/, filter: 'c=Seafood', reason: '清爽的琴酒、伏特加或氣泡酒，適合配海鮮。' },
    { test: /.*/, filter: 'c=Starter', reason: '來點開胃前菜，邊吃邊喝。' }
];

var mealListCache = {};
var pairingRequestId = 0;

// 從陣列隨機挑 n 個（先打亂順序再取前面幾個）
function pickRandom(list, n) {
    return list.slice().sort(function () { return Math.random() - 0.5; }).slice(0, n);
}

async function loadPairing(ingredients) {
    var requestId = ++pairingRequestId;
    var names = ingredients.map(function (item) { return item.name.toLowerCase(); }).join(' ');
    var rule = PAIRING_RULES.find(function (r) { return r.test.test(names); });
    var listEl = document.getElementById('pairingList');
    document.getElementById('pairingReason').textContent = rule.reason;
    listEl.innerHTML = '<div class="col">' + spinnerHtml('正在挑選下酒菜…') + '</div>';

    try {
        var meals = mealListCache[rule.filter];
        if (!meals) {
            meals = (await getJSON(MEAL_API + 'filter.php?' + rule.filter)).meals || [];
            mealListCache[rule.filter] = meals;
        }
        // 隨機挑 3 道，再分別查完整資料（Promise.all 同時查）
        var details = await Promise.all(pickRandom(meals, 3).map(function (meal) {
            return getJSON(MEAL_API + 'lookup.php?i=' + meal.idMeal)
                .then(function (data) { return data.meals[0]; });
        }));
        if (requestId !== pairingRequestId) {
            return;   // 使用者已經換看別杯酒了
        }
        listEl.innerHTML = details.map(function (meal) {
            var category = MEAL_CATEGORY_ZH[(meal.strCategory || '').toLowerCase()] || meal.strCategory;
            var area = MEAL_AREA_ZH[(meal.strArea || '').toLowerCase()] || meal.strArea;
            return `
                <div class="col">
                    <div class="card h-100 pairing-card">
                        <img src="${escapeHtml(meal.strMealThumb)}/preview" alt="${escapeHtml(meal.strMeal)}" class="card-img-top" loading="lazy">
                        <div class="card-body p-2">
                            <p class="small fw-bold mb-1">${escapeHtml(meal.strMeal)}</p>
                            <span class="badge bg-secondary">${escapeHtml(area)}</span>
                            <span class="badge bg-warning text-dark">${escapeHtml(category)}</span>
                        </div>
                        ${meal.strYoutube ? `<div class="card-footer bg-transparent border-0 p-2 pt-0">
                            <a href="${escapeHtml(meal.strYoutube)}" target="_blank" rel="noopener" class="small">
                                <i class="bi bi-youtube me-1" aria-hidden="true"></i>看做法影片</a></div>` : ''}
                    </div>
                </div>`;
        }).join('');
    } catch (error) {
        if (requestId === pairingRequestId) {
            listEl.innerHTML = '<div class="col-12"><p class="small text-muted mb-0"><i class="bi bi-wifi-off me-1" aria-hidden="true"></i>暫時查不到料理資料。</p></div>';
        }
    }
}

// ===== 用編號打開調酒 Modal（今日一杯、我的收藏、最近看過共用） =====
// 資料不在 cocktailCache 裡（例如重新整理後的收藏），就先用 lookup.php 查一次
async function openCocktail(id) {
    if (!cocktailCache[id]) {
        try {
            var data = await getJSON(COCKTAIL_API + 'lookup.php?i=' + encodeURIComponent(id));
            cocktailCache[id] = data.drinks[0];
        } catch (error) {
            showToast('連不上調酒資料庫，請稍後再試。', 'wifi-off');
            return;
        }
    }
    var trigger = document.createElement('a');   // 假的「觸發元素」，讓 Modal 知道要顯示哪一杯
    trigger.dataset.id = id;
    bootstrap.Modal.getOrCreateInstance(cocktailModalEl).show(trigger);
}

// 所有 data-open-cocktail 的按鈕（事件委派：這些按鈕都是後來才產生的）
document.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-open-cocktail]');
    if (!btn) {
        return;
    }
    var tooltip = bootstrap.Tooltip.getInstance(btn);
    if (tooltip) {
        tooltip.hide();   // 先把提示文字收起來，不然會留在畫面上
    }
    var id = btn.dataset.openCocktail;
    // 在收藏面板裡按的：等面板完全關閉（hidden.bs.offcanvas）再打開 Modal，兩個不會疊在一起
    if (btn.closest('#favOffcanvas')) {
        favOffcanvasEl.addEventListener('hidden.bs.offcanvas', function () { openCocktail(id); }, { once: true });
        bootstrap.Offcanvas.getInstance(favOffcanvasEl).hide();
    } else {
        openCocktail(id);
    }
});

// ===== 我的收藏（存在 localStorage） =====
// localStorage 只能存文字，所以用 JSON.stringify() 把陣列轉成文字，讀出來再用 JSON.parse() 轉回陣列
var FAV_KEY = 'favCocktails';
var favOffcanvasEl = document.getElementById('favOffcanvas');
var favBody = document.getElementById('favBody');
var favCount = document.getElementById('favCount');
var modalFav = document.getElementById('modalFav');

function readList(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        return [];   // 資料壞掉就當作沒有
    }
}

function isFav(id) {
    return readList(FAV_KEY).some(function (item) { return item.id === id; });
}

// 收藏要存的資料：編號、英文名、中文名、照片（重新整理後不用再查 API 就能顯示清單）
function drinkSummary(drink) {
    return {
        id: drink.idDrink,
        name: drink.strDrink,
        zh: COCKTAIL_NAMES_ZH[drink.strDrink.toLowerCase()] || '',
        thumb: drink.strDrinkThumb
    };
}

// 卡片上的圓形愛心按鈕
function favButtonHtml(id, classes) {
    var on = isFav(id);
    return `<button type="button" class="btn ${classes}" data-fav-id="${escapeHtml(id)}" aria-pressed="${on}"
                aria-label="${on ? '取消收藏' : '加入收藏'}"><i class="bi bi-heart${on ? '-fill text-danger' : ''}" aria-hidden="true"></i></button>`;
}

// 依照目前是否收藏，更新按鈕外觀；有 data-fav-label 的按鈕會顯示文字（Modal、今日一杯）
function renderFavButton(el) {
    var on = isFav(el.dataset.favId);
    el.setAttribute('aria-pressed', on);
    if ('favLabel' in el.dataset) {
        el.classList.toggle('btn-danger', on);
        el.classList.toggle('btn-outline-danger', !on);
        el.innerHTML = `<i class="bi bi-heart${on ? '-fill' : ''} me-1" aria-hidden="true"></i>${on ? '已收藏' : '收藏'}`;
    } else {
        el.setAttribute('aria-label', on ? '取消收藏' : '加入收藏');
        el.innerHTML = `<i class="bi bi-heart${on ? '-fill text-danger' : ''}" aria-hidden="true"></i>`;
    }
}

function updateFavCount() {
    var count = readList(FAV_KEY).length;
    favCount.firstChild.textContent = count;
    favCount.classList.toggle('d-none', count === 0);   // 沒有收藏就不顯示徽章
}

function toggleFav(id) {
    var list = readList(FAV_KEY);
    var index = list.findIndex(function (item) { return item.id === id; });
    if (index >= 0) {
        var removed = list.splice(index, 1)[0];
        showToast(`已將 ${escapeHtml(removed.name)} 移出收藏`, 'heartbreak');
    } else {
        var drink = cocktailCache[id];
        if (!drink) {
            return;
        }
        list.unshift(drinkSummary(drink));   // 新收藏放最前面
        showToast(`已收藏 ${escapeHtml(drink.strDrink)}，按「我的收藏」可以再找到它`, 'heart-fill');
    }
    localStorage.setItem(FAV_KEY, JSON.stringify(list));

    // 同一杯可能同時出現在好幾個地方（卡片、今日一杯、Modal），全部一起更新
    document.querySelectorAll(`[data-fav-id="${id}"]`).forEach(renderFavButton);
    updateFavCount();
    if (favOffcanvasEl.classList.contains('show')) {
        renderFavList();
    }
}

function renderFavList() {
    var list = readList(FAV_KEY);
    if (list.length === 0) {
        favBody.innerHTML = `
            <div class="text-center text-muted py-5">
                <i class="bi bi-heart fs-1 d-block mb-3" aria-hidden="true"></i>
                <p class="mb-1">還沒有收藏的調酒。</p>
                <p class="small mb-0">點調酒卡片右上角的 <i class="bi bi-heart" aria-hidden="true"></i>，就能加到這裡。</p>
            </div>`;
        return;
    }
    favBody.innerHTML = `
        <p class="small text-muted">共 ${list.length} 杯，存在這台電腦的瀏覽器裡。</p>
        <ul class="list-group list-group-flush">
            ${list.map(function (item) {
                return `
                <li class="list-group-item d-flex align-items-center gap-3 px-0">
                    <img src="${escapeHtml(item.thumb)}/small" alt="" width="56" height="56" class="rounded flex-shrink-0">
                    <div class="flex-grow-1 text-truncate">
                        <div class="fw-bold text-truncate">${escapeHtml(item.name)}</div>
                        <small class="text-muted">${escapeHtml(item.zh)}</small>
                    </div>
                    <button type="button" class="btn btn-warning btn-sm text-nowrap" data-open-cocktail="${escapeHtml(item.id)}">看做法</button>
                    <button type="button" class="btn btn-outline-secondary btn-sm" data-fav-remove="${escapeHtml(item.id)}"
                        aria-label="把 ${escapeHtml(item.name)} 移出收藏"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
                </li>`;
            }).join('')}
        </ul>`;
}

// 愛心按鈕、收藏清單的「移除」按鈕（事件委派）
document.addEventListener('click', function (event) {
    var heart = event.target.closest('[data-fav-id]');
    var remove = event.target.closest('[data-fav-remove]');
    if (heart && heart.dataset.favId) {
        event.preventDefault();
        toggleFav(heart.dataset.favId);
    } else if (remove) {
        toggleFav(remove.dataset.favRemove);
    }
});

favOffcanvasEl.addEventListener('show.bs.offcanvas', renderFavList);
updateFavCount();

// ===== 最近看過（最多 5 杯，同樣存在 localStorage） =====
var RECENT_KEY = 'recentCocktails';
var recentRow = document.getElementById('recentRow');
var recentList = document.getElementById('recentList');

function addRecent(drink) {
    var list = readList(RECENT_KEY).filter(function (item) { return item.id !== drink.idDrink; });
    list.unshift(drinkSummary(drink));
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 5)));
}

function renderRecent() {
    // 重新產生前，先把舊的 Tooltip 清掉（dispose），不然提示框會殘留
    recentList.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
        var tooltip = bootstrap.Tooltip.getInstance(el);
        if (tooltip) {
            tooltip.dispose();
        }
    });
    var list = readList(RECENT_KEY);
    recentRow.classList.toggle('d-none', list.length === 0);
    recentList.innerHTML = list.map(function (item) {
        var label = item.zh ? item.zh + '｜' + item.name : item.name;
        return `<button type="button" class="recent-avatar" data-open-cocktail="${escapeHtml(item.id)}"
                    data-bs-toggle="tooltip" title="${escapeHtml(label)}" aria-label="再看一次 ${escapeHtml(label)}">
                    <img src="${escapeHtml(item.thumb)}/small" alt=""></button>`;
    }).join('');
    // Tooltip 不會自動啟用，要用 JavaScript 一個一個建立
    recentList.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
        new bootstrap.Tooltip(el, { trigger: 'hover' });
    });
}

// Modal 關閉後才更新「最近看過」，避免打開的瞬間頭像順序跳動
cocktailModalEl.addEventListener('hidden.bs.modal', renderRecent);

document.getElementById('recentClear').addEventListener('click', function () {
    localStorage.removeItem(RECENT_KEY);
    renderRecent();
});

renderRecent();

// ===== 今日一杯（每天依日期挑一杯） =====
// 先拿「經典雞尾酒」分類的清單，依編號排好，再用「從 1970/1/1 算起第幾天」除以清單長度取餘數
// 同一天每個人算出來都一樣，隔天自動換下一杯
var todayBox = document.getElementById('todayDrink');

// 載入中：Bootstrap 5.1 的 Placeholder（骨架畫面），先畫出大概的樣子
function todaySkeletonHtml() {
    return `
        <div class="card bg-dark text-white border-0 shadow overflow-hidden" aria-hidden="true">
            <div class="row g-0">
                <div class="col-md-5 col-xl-4 today-media placeholder-glow">
                    <span class="placeholder bg-secondary w-100 h-100"></span>
                </div>
                <div class="col-md-7 col-xl-8">
                    <div class="card-body p-4 p-lg-5 placeholder-glow">
                        <span class="placeholder bg-warning col-4 mb-3"></span>
                        <span class="placeholder placeholder-lg col-7 mb-2"></span>
                        <span class="placeholder col-3 mb-4"></span>
                        <span class="placeholder col-10"></span>
                        <span class="placeholder col-8"></span>
                    </div>
                </div>
            </div>
        </div>`;
}

function todayHtml(drink, now) {
    var zhName = COCKTAIL_NAMES_ZH[drink.strDrink.toLowerCase()];
    var steps = toSteps(drink['strInstructionsZH-HANT'], 'zh');
    var isEnglish = steps.length === 0;
    if (isEnglish) {
        steps = toSteps(drink.strInstructions, 'en');
    }
    var ingredients = getIngredients(drink).slice(0, 6);

    return `
        <div class="card bg-dark text-white border-0 shadow overflow-hidden">
            <div class="row g-0">
                <!-- 左：大圖（position-absolute 填滿整個欄位）＋斜貼緞帶 -->
                <div class="col-md-5 col-xl-4 position-relative today-media">
                    <img src="${escapeHtml(drink.strDrinkThumb)}/large" alt="${escapeHtml(drink.strDrink)}"
                        class="position-absolute top-0 start-0 w-100 h-100">
                    <span class="today-ribbon" aria-hidden="true">TODAY</span>
                </div>
                <!-- 右：文字；d-flex flex-column + mt-auto 把按鈕推到最下面 -->
                <div class="col-md-7 col-xl-8">
                    <div class="card-body p-4 p-lg-5 d-flex flex-column h-100">
                        <p class="eyebrow text-warning small fw-bold mb-2">
                            <i class="bi bi-calendar-event me-1" aria-hidden="true"></i>DRINK OF THE DAY・${formatYmd(now.ymd)}</p>
                        <h3 class="display-6 fw-bold mb-1">${escapeHtml(drink.strDrink)}</h3>
                        ${zhName ? `<p class="fs-5 text-white-50 mb-3">${escapeHtml(zhName)}</p>` : '<div class="mb-3"></div>'}
                        <div class="d-flex flex-wrap gap-2 mb-3">
                            <span class="badge bg-warning text-dark">${escapeHtml(toChinese(CATEGORY_ZH, drink.strCategory) || drink.strCategory)}</span>
                            <span class="badge bg-secondary"><i class="bi bi-cup me-1" aria-hidden="true"></i>${escapeHtml(toChinese(GLASS_ZH, drink.strGlass) || drink.strGlass)}</span>
                        </div>
                        <div class="d-flex flex-wrap gap-2 mb-3">
                            ${ingredients.map(function (item) {
                                return `<span class="badge rounded-pill border border-secondary fw-normal">${escapeHtml(toChinese(INGREDIENT_ZH, item.name) || item.name)}</span>`;
                            }).join('')}
                        </div>
                        ${steps.length ? `<p class="text-white-50 mb-4" ${isEnglish ? 'lang="en"' : ''}>
                            <i class="bi bi-quote me-1" aria-hidden="true"></i>${escapeHtml(steps.slice(0, 2).join(isEnglish ? ' ' : ''))}${steps.length > 2 ? '…' : ''}</p>` : ''}
                        <div class="mt-auto d-flex flex-wrap align-items-center gap-2">
                            <button type="button" class="btn btn-warning" data-open-cocktail="${escapeHtml(drink.idDrink)}">
                                <i class="bi bi-journal-text me-1" aria-hidden="true"></i>看完整做法</button>
                            <button type="button" class="btn btn-outline-danger" data-fav-id="${escapeHtml(drink.idDrink)}" data-fav-label></button>
                            <small class="text-white-50 ms-sm-auto"><i class="bi bi-arrow-repeat me-1" aria-hidden="true"></i>每天午夜換一杯</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;
}

async function loadTodayDrink() {
    todayBox.innerHTML = todaySkeletonHtml();
    try {
        var list = (await getJSON(COCKTAIL_API + 'filter.php?c=Cocktail')).drinks;
        list.sort(function (a, b) { return a.idDrink - b.idDrink; });
        var now = taipeiNow();
        var dayNumber = Math.floor(Date.UTC(now.year, now.month - 1, now.day) / 86400000);
        var pick = list[dayNumber % list.length];
        var drink = (await getJSON(COCKTAIL_API + 'lookup.php?i=' + pick.idDrink)).drinks[0];
        cocktailCache[drink.idDrink] = drink;
        todayBox.innerHTML = todayHtml(drink, now);
        renderFavButton(todayBox.querySelector('[data-fav-id]'));
    } catch (error) {
        todayBox.innerHTML = '';   // 載入失敗就不顯示這張卡片，不影響下面的調酒清單
    }
    resetParallax();   // 這一區高度變了，下面的視差圖片要重新計算
}

// ===== 開始載入 =====
// 捲動到調酒配方附近（還差 300px）才載入今日一杯和經典調酒，避免一打開網頁就送出一堆請求
// whenNearViewport() 寫在 common.js（裡面用的是瀏覽器內建的 IntersectionObserver）
whenNearViewport(document.getElementById('cocktails'), function () {
    loadTodayDrink();
    loadClassicCocktails();
});
