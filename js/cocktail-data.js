// =====================================================================
// 調酒配方用到的資料：API 網址、經典酒款、中英文對照表
// 只有資料，沒有畫面相關的程式
// =====================================================================

// ===== 調酒配方（TheCocktailDB API） =====
// API 說明：https://www.thecocktaildb.com/api.php
// 網址裡的 1 是官方提供的免費測試金鑰，不用註冊；只有前端也能直接呼叫
//   search.php?s=名稱   用名稱搜尋（找不到時回傳 { drinks: null }）
//   lookup.php?i=編號   用編號查一杯
//   random.php          隨機一杯
var COCKTAIL_API = 'https://www.thecocktaildb.com/api/json/v1/1/';

// 一開始先顯示的 8 款經典調酒（TheCocktailDB 的編號）
var CLASSIC_COCKTAILS = ['11003', '11000', '11007', '11001', '11005', '11004', '17212', '178325'];

// 中文名稱 ↔ 英文名稱：讓搜尋框可以輸入中文，卡片也能顯示中文名稱
var COCKTAIL_NAMES = {
    '內格羅尼': 'Negroni',
    '莫希托': 'Mojito',
    '瑪格麗特': 'Margarita',
    '古典雞尾酒': 'Old Fashioned',
    '不甜馬丁尼': 'Dry Martini',
    '馬丁尼': 'Martini',
    '威士忌酸酒': 'Whiskey Sour',
    '酸酒類': 'Sour',
    '黛綺莉': 'Daiquiri',
    '柯夢波丹': 'Cosmopolitan',
    '琴通寧': 'Gin And Tonic',
    '長島冰茶': 'Long Island Iced Tea',
    '濃縮咖啡馬丁尼': 'Espresso Martini',
    '艾普羅氣泡酒': 'Aperol Spritz',
    '湯姆可林': 'Tom Collins',
    '鳳梨可樂達': 'Pina Colada',
    '莫斯科騾子': 'Moscow Mule',
    '血腥瑪麗': 'Bloody Mary',
    '曼哈頓': 'Manhattan',
    '白色俄羅斯': 'White Russian',
    '帕洛瑪': 'Paloma',
    '林蔭大道': 'Boulevardier',
    '熱托迪': 'Hot Toddy',
    '愛爾蘭咖啡': 'Irish Coffee'
};

// 反過來查：英文名稱（小寫）→ 中文名稱
var COCKTAIL_NAMES_ZH = {};
Object.keys(COCKTAIL_NAMES).forEach(function (zh) {
    COCKTAIL_NAMES_ZH[COCKTAIL_NAMES[zh].toLowerCase()] = zh;
});

// API 回傳的分類、杯型、材料都是英文，常見的先翻成中文；沒有對照的就顯示英文
var CATEGORY_ZH = {
    'cocktail': '雞尾酒', 'ordinary drink': '經典調飲', 'shot': '一口飲',
    'punch / party drink': '派對調酒', 'coffee / tea': '咖啡 / 茶', 'beer': '啤酒調飲',
    'homemade liqueur': '自製利口酒', 'soft drink': '無酒精飲料', 'shake': '奶昔',
    'cocoa': '可可', 'other / unknown': '其他'
};
var ALCOHOLIC_ZH = { 'alcoholic': '含酒精', 'non alcoholic': '無酒精', 'optional alcohol': '酒精可加可不加' };
var GLASS_ZH = {
    'cocktail glass': '雞尾酒杯', 'old-fashioned glass': '古典杯', 'highball glass': '高球杯',
    'collins glass': '可林杯', 'martini glass': '馬丁尼杯', 'margarita/coupette glass': '瑪格麗特杯',
    'margarita glass': '瑪格麗特杯', 'coupe glass': '碟形杯', 'champagne flute': '香檳杯',
    'wine glass': '葡萄酒杯', 'shot glass': '一口杯', 'whiskey sour glass': '酸酒杯',
    'hurricane glass': '颶風杯', 'copper mug': '銅杯', 'beer mug': '啤酒杯', 'pint glass': '品脫杯',
    'irish coffee cup': '愛爾蘭咖啡杯', 'punch bowl': '調酒缽', 'mason jar': '梅森罐',
    'brandy snifter': '白蘭地杯', 'cordial glass': '利口酒杯', 'nick and nora glass': '尼克諾拉杯'
};
var INGREDIENT_ZH = {
    'gin': '琴酒', 'vodka': '伏特加', 'tequila': '龍舌蘭', 'rum': '蘭姆酒', 'light rum': '白蘭姆酒',
    'white rum': '白蘭姆酒', 'dark rum': '黑蘭姆酒', 'spiced rum': '香料蘭姆酒', 'bourbon': '波本威士忌',
    'whiskey': '威士忌', 'blended whiskey': '調和威士忌', 'scotch': '蘇格蘭威士忌', 'rye whiskey': '裸麥威士忌',
    'brandy': '白蘭地', 'cognac': '干邑白蘭地', 'campari': '金巴利', 'aperol': '艾普羅',
    'sweet vermouth': '甜香艾酒', 'dry vermouth': '不甜香艾酒', 'vermouth': '香艾酒',
    'triple sec': '橙皮酒', 'cointreau': '君度橙酒', 'kahlua': '卡魯哇咖啡酒', 'coffee liqueur': '咖啡香甜酒',
    'prosecco': '普羅賽克氣泡酒', 'champagne': '香檳', 'angostura bitters': '安格仕苦精', 'bitters': '苦精',
    'lime': '萊姆', 'lime juice': '萊姆汁', 'lemon': '檸檬', 'lemon juice': '檸檬汁', 'lemon peel': '檸檬皮',
    'orange': '柳橙', 'orange peel': '柳橙皮', 'orange juice': '柳橙汁', 'cranberry juice': '蔓越莓汁',
    'pineapple juice': '鳳梨汁', 'tomato juice': '番茄汁', 'sugar': '糖', 'sugar syrup': '糖漿',
    'simple syrup': '糖漿', 'powdered sugar': '糖粉', 'grenadine': '紅石榴糖漿', 'mint': '薄荷',
    'soda water': '蘇打水', 'club soda': '蘇打水', 'carbonated water': '氣泡水', 'tonic water': '通寧水',
    'ginger ale': '薑汁汽水', 'ginger beer': '薑汁啤酒', 'coca-cola': '可樂', 'cola': '可樂',
    'water': '水', 'ice': '冰塊', 'salt': '鹽', 'egg white': '蛋白', 'espresso': '濃縮咖啡',
    'cream': '鮮奶油', 'milk': '牛奶', 'coconut milk': '椰奶', 'cherry': '櫻桃',
    'maraschino cherry': '酒漬櫻桃', 'olive': '橄欖', 'sweet and sour': '酸甜汁'
};

// 查對照表：有中文就回傳中文，沒有就回傳空字串
function toChinese(table, english) {
    return (english && table[english.toLowerCase()]) || '';
}
