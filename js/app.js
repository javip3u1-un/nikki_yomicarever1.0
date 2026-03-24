const app = document.getElementById("app");

let state = {
  user: JSON.parse(localStorage.getItem("y_user")) || null,
  date: null,
  selectedNews: [],
  diary: "",
  history: JSON.parse(localStorage.getItem("y_history")) || {}
};

// 画面切替
function show(screen) {
  if (screen === "welcome") renderWelcome();
  if (screen === "register") renderRegister();
  if (screen === "date") renderDate();
  if (screen === "news") renderNews();
  if (screen === "diary") renderDiary();
  if (screen === "preview") renderPreview();
}

// Welcome
function renderWelcome() {
  app.innerHTML = `
    <h1>よみカレ</h1>
    <button onclick="show('register')">はじめる</button>
  `;
}

// 登録
function renderRegister() {
  app.innerHTML = `
    <h2>記者登録</h2>
    <input id="name" placeholder="名前"><br>
    <button onclick="saveUser()">保存</button>
  `;
}

function saveUser() {
  const name = document.getElementById("name").value;
  state.user = { name };
  localStorage.setItem("y_user", JSON.stringify(state.user));
  show("date");
}

// 日付選択
function renderDate() {
  let html = `<h2>日付選択</h2>`;
  for (let i = 1; i <= 30; i++) {
    html += `<button onclick="selectDate('${i}')">${i}</button>`;
  }
  app.innerHTML = html;
}

function selectDate(d) {
  state.date = d.padStart(2, "0");
  show("news");
}

// ニュース選択
function renderNews() {
  const today = "03-" + state.date;
  const news = NEWS_DB.filter(n => n.date === today);

  let html = `<h2>ニュース選択</h2>`;

  news.forEach((n, i) => {
    html += `
      <div>
        <input type="checkbox" onclick="toggleNews(${i})">
        ${n.title}
      </div>
    `;
  });

  html += `<button onclick="show('diary')">次へ</button>`;
  app.innerHTML = html;

  state.filteredNews = news;
}

function toggleNews(i) {
  const item = state.filteredNews[i];
  const idx = state.selectedNews.indexOf(item);

  if (idx > -1) {
    state.selectedNews.splice(idx, 1);
  } else {
    if (state.selectedNews.length < 3) {
      state.selectedNews.push(item);
    }
  }
}

// 日記
function renderDiary() {
  app.innerHTML = `
    <h2>日記入力</h2>
    <textarea id="diary"></textarea><br>
    <button onclick="saveDiary()">次へ</button>
  `;
}

function saveDiary() {
  state.diary = document.getElementById("diary").value;
  show("preview");
}

// プレビュー（新聞）
function renderPreview() {
  const key = state.date;

  state.history[key] = {
    diary: state.diary,
    news: state.selectedNews
  };

  localStorage.setItem("y_history", JSON.stringify(state.history));

  let html = `
    <div id="paper" class="paper">
      <div class="header">よみカレスポーツ</div>

      <div class="headline">
        【激震】${state.diary.substring(0, 20)}！！
      </div>

      <div class="sub">
        ${state.user.name}記者 / 03-${state.date}
      </div>

      <div class="section">
        <h3>本日の出来事</h3>
        <p>${state.diary}</p>
      </div>
  `;

  state.selectedNews.forEach(n => {
    html += `
      <div class="box">
        <strong>${n.title}</strong>
        <p>${n.content}</p>
      </div>
    `;
  });

  html += `
      <div class="section">
        <h3>今日の運勢</h3>
        <p>ラッキーカラー：ゴールド</p>
      </div>
    </div>

    <button onclick="downloadImage()">画像保存</button>
    <button onclick="show('date')">戻る</button>
  `;

  app.innerHTML = html;
}

// 画像保存
function downloadImage() {
  const paper = document.getElementById("paper");

  html2canvas(paper).then(canvas => {
    const link = document.createElement("a");
    link.download = "yomicale.png";
    link.href = canvas.toDataURL();
    link.click();
  });
}

// 初期起動
show(state.user ? "date" : "welcome");