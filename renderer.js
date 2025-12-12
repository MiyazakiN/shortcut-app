/* ============================================
   効果音
============================================ */
const seCorrect = new Audio("sound/correct.mp3");
const seWrong   = new Audio("sound/wrong.mp3");

/* ============================================
   画面切り替え
============================================ */
function showScreen(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
}

/* ============================================
   一覧データ
============================================ */
const categories = [
    {
        title: "テキスト操作",
        items: [
            { key: "Ctrl + C", desc: "コピー" },
            { key: "Ctrl + X", desc: "切り取り" },
            { key: "Ctrl + V / Ctrl + Shift + V", desc: "貼り付け" },
            { key: "Ctrl + A", desc: "全選択" },
            { key: "Ctrl + H", desc: "置換" },
            { key: "Ctrl + Z", desc: "元に戻す" }
        ]
    },
    {
        title: "ファイル操作",
        items: [
            { key: "Ctrl + N", desc: "新規作成" },
            { key: "Ctrl + O", desc: "開く" },
            { key: "Ctrl + S", desc: "保存" },
            { key: "Ctrl + P", desc: "印刷" },
            { key: "Ctrl + W", desc: "タブ/ウィンドウを閉じる" }
        ]
    },
    {
        title: "Windows操作",
        items: [
            { key: "Win + Tab", desc: "ウィンドウ切り替え" },
            { key: "Win + D", desc: "デスクトップ表示" },
            { key: "Win + L", desc: "ロック" },
            { key: "Win + ← / →", desc: "画面分割" },
            { key: "PrtSc", desc: "全画面コピー" },
            { key: "Win + PrtSc", desc: "全画面保存" },
            { key: "Win + Shift + S", desc: "範囲スクショ" }
        ]
    },
    {
        title: "ブラウザ操作",
        items: [
            { key: "Ctrl + T", desc: "新しいタブ" },
            { key: "Ctrl + Tab", desc: "次のタブ" },
            { key: "Ctrl + Shift + Tab", desc: "前のタブ" },
            { key: "Ctrl + R", desc: "更新" },
            { key: "Ctrl + F", desc: "ページ内検索" }
        ]
    }
];

function renderList() {
    const keyword = document.getElementById("searchBox").value;
    const container = document.getElementById("shortcutList");
    container.innerHTML = "";

    categories.forEach(cat => {
        const filtered = cat.items.filter(i =>
            i.key.includes(keyword) || i.desc.includes(keyword)
        );

        if (filtered.length === 0) return;

        const title = document.createElement("div");
        title.className = "category-title";
        title.textContent = cat.title;
        container.appendChild(title);

        const box = document.createElement("div");
        box.className = "category-box";

        const grid = document.createElement("div");
        grid.className = "item-grid";

        filtered.forEach(item => {
            const div = document.createElement("div");
            div.className = "shortcut-item";
            div.innerHTML = `
                <div class="key">${item.key}</div>
                <div class="desc">${item.desc}</div>
            `;
            grid.appendChild(div);
        });

        box.appendChild(grid);
        container.appendChild(box);
    });
}
renderList();

/* ============================================
   クイズデータ
============================================ */
const quizPool = [
    { q: "コピーのショートカットキーは？", keys: ["ctrl", "c"] },
    { q: "切り取りのショートカットキーは？", keys: ["ctrl", "x"] },
    { q: "貼り付けのショートカットキーは？", keys: ["ctrl", "v"] },
    { q: "保存のショートカットキーは？", keys: ["ctrl", "s"] },
    { q: "印刷のショートカットキーは？", keys: ["ctrl", "p"] },
    { q: "全選択のショートカットキーは？", keys: ["ctrl", "a"] },
    { q: "元に戻すのショートカットキーは？", keys: ["ctrl", "z"] },
    { q: "置換のショートカットキーは？", keys: ["ctrl", "h"] },
    { q: "更新のショートカットキーは？", keys: ["ctrl", "r"] },
    { q: "ページ内検索のショートカットキーは？", keys: ["ctrl", "f"] }
];

let quizOrder = [];
let quizIndex = 0;
let score = 0;
let wrongList = [];
let pressed = [];
let reviewMode = false;

/* ============================================
   クイズ開始
============================================ */
function startQuiz(isReview = false) {
    reviewMode = isReview;
    pressed = [];
    score = 0;

    quizOrder = isReview ? [...wrongList] : [...quizPool].sort(() => Math.random() - 0.5);
    if (!isReview) wrongList = [];

    quizIndex = 0;
    showScreen("quizScreen");
    showQuestion();
}

/* カードUIで出題描画 */
function showQuestion() {
    pressed = [];

    const q = quizOrder[quizIndex].q;

    document.getElementById("quizContainer").innerHTML = `
        <div class="quiz-card">
            <div id="quizQuestion">${q}</div>
        </div>

        <div class="quiz-card">
            <div id="pressedKeys"></div>
        </div>

        <div class="quiz-card">
            <div id="quizResult"></div>
        </div>
    `;
}

/* ============================================
   ブラウザ用キー入力
============================================ */
window.addEventListener("keydown", (e) => {
    const key = normalizeKey(e.key);

    if (!pressed.includes(key)) pressed.push(key);

    document.getElementById("pressedKeys").textContent =
        "Pressed: " + pressed.join(" + ");

    checkAnswer();
});

function normalizeKey(key) {
    key = key.toLowerCase();

    if (key === "control") return "ctrl";
    if (key === "meta") return "win"; // Windowsキー・Commandキー対策
    if (key === "arrowleft") return "←";
    if (key === "arrowright") return "→";

    return key;
}

/* ============================================
   正誤判定
============================================ */
function checkAnswer() {
    const correct = quizOrder[quizIndex].keys.slice().sort();
    const user = pressed.slice().sort();

    if (user.length < correct.length) return;

    const isCorrect = user.every((v, i) => v === correct[i]);

    if (isCorrect) {
        seCorrect.currentTime = 0;
        seCorrect.play();
        score++;
        document.getElementById("quizResult").textContent = "✨ 正解！ ✨";

    } else {
        seWrong.currentTime = 0;
        seWrong.play();
        document.getElementById("quizResult").textContent = "❌ 不正解...";
        wrongList.push(quizOrder[quizIndex]);
    }

    setTimeout(() => nextQuiz(), 900);
}

/* 次の問題 */
function nextQuiz() {
    quizIndex++;

    if (quizIndex >= quizOrder.length) {
        endQuiz();
        return;
    }
    showQuestion();
}

/* ============================================
   結果画面
============================================ */
function endQuiz() {
    showScreen("quizScreen");

    let msg = `結果：${score}/${quizOrder.length}`;

    if (!reviewMode && wrongList.length > 0) {
        msg += `<br><button class="menu-btn" onclick="startQuiz(true)">
                間違えた問題を復習する（${wrongList.length} 問）
                </button>`;
    } else if (reviewMode) {
        msg += "<br><div class='finish-msg'>復習おつかれさま！</div>";
    }

    document.getElementById("quizContainer").innerHTML = `
        <div class="quiz-card">
            <div id="quizQuestion">${msg}</div>
        </div>
    `;
}
