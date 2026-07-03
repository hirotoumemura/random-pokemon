// ===== 設定 =====
const API = "https://pokeapi.co/api/v2";
const MAX_ID = 1025; // 現在の全国図鑑の最大番号

// タイプの日本語名
const TYPE_JA = {
  normal: "ノーマル", fire: "ほのお", water: "みず", electric: "でんき",
  grass: "くさ", ice: "こおり", fighting: "かくとう", poison: "どく",
  ground: "じめん", flying: "ひこう", psychic: "エスパー", bug: "むし",
  rock: "いわ", ghost: "ゴースト", dragon: "ドラゴン", dark: "あく",
  steel: "はがね", fairy: "フェアリー",
};

// タイプの色
const TYPE_COLOR = {
  normal: "#9099a1", fire: "#ff9d55", water: "#4d90d5", electric: "#f4d23c",
  grass: "#63bb5b", ice: "#73cec0", fighting: "#ce4069", poison: "#ab6ac8",
  ground: "#d97845", flying: "#8fa8dd", psychic: "#f97176", bug: "#90c12c",
  rock: "#c5b78c", ghost: "#5269ad", dragon: "#0b6dc3", dark: "#5a5366",
  steel: "#5a8ea1", fairy: "#ec8fe6",
};

// ステータスの日本語名
const STAT_JA = {
  hp: "HP", attack: "こうげき", defense: "ぼうぎょ",
  "special-attack": "とくこう", "special-defense": "とくぼう", speed: "すばやさ",
};

// ===== 要素 =====
const cardEl = document.querySelector("#card");
const emptyEl = document.querySelector("#empty");
const loadingEl = document.querySelector("#loading");
const errorEl = document.querySelector("#error");
const pokemonEl = document.querySelector("#pokemon");
const drawBtn = document.querySelector("#draw-btn");

const dexNoEl = document.querySelector("#dex-no");
const artworkEl = document.querySelector("#artwork");
const nameJaEl = document.querySelector("#name-ja");
const nameEnEl = document.querySelector("#name-en");
const typesEl = document.querySelector("#types");
const heightEl = document.querySelector("#height");
const weightEl = document.querySelector("#weight");
const flavorEl = document.querySelector("#flavor");
const statsEl = document.querySelector("#stats");

// ===== 表示切り替え =====
function showOnly(el) {
  [emptyEl, loadingEl, errorEl, pokemonEl].forEach((e) =>
    e.classList.toggle("hidden", e !== el)
  );
}

// ===== データ取得 =====
async function fetchRandomPokemon() {
  const id = Math.floor(Math.random() * MAX_ID) + 1;
  const [pokeRes, speciesRes] = await Promise.all([
    fetch(`${API}/pokemon/${id}`),
    fetch(`${API}/pokemon-species/${id}`),
  ]);
  if (!pokeRes.ok || !speciesRes.ok) throw new Error("APIエラー");
  const pokemon = await pokeRes.json();
  const species = await speciesRes.json();
  return { pokemon, species };
}

// ===== 日本語名・説明の抽出 =====
function pickJaName(species) {
  const names = species.names || [];
  const ja = names.find((n) => n.language.name === "ja");
  const kana = names.find((n) => n.language.name === "ja-Hrkt");
  return (ja || kana || {}).name || species.name;
}

function pickJaFlavor(species) {
  const entries = species.flavor_text_entries || [];
  const ja = entries.find(
    (e) => e.language.name === "ja" || e.language.name === "ja-Hrkt"
  );
  const text = (ja || {}).flavor_text || "";
  return text.replace(/[\f\n\r]/g, " ").trim();
}

// ===== 描画 =====
function renderPokemon({ pokemon, species }) {
  dexNoEl.textContent = "#" + String(pokemon.id).padStart(4, "0");

  const art =
    pokemon.sprites?.other?.["official-artwork"]?.front_default ||
    pokemon.sprites?.front_default ||
    "";
  artworkEl.src = art;
  artworkEl.alt = pickJaName(species);

  nameJaEl.textContent = pickJaName(species);
  nameEnEl.textContent = pokemon.name;

  // タイプ
  typesEl.innerHTML = "";
  pokemon.types.forEach((t) => {
    const key = t.type.name;
    const badge = document.createElement("span");
    badge.className = "type-badge";
    badge.textContent = TYPE_JA[key] || key;
    badge.style.background = TYPE_COLOR[key] || "#777";
    typesEl.append(badge);
  });

  heightEl.textContent = (pokemon.height / 10).toFixed(1) + " m";
  weightEl.textContent = (pokemon.weight / 10).toFixed(1) + " kg";

  flavorEl.textContent = pickJaFlavor(species);

  // ステータス（最大値を255として割合表示）
  statsEl.innerHTML = "";
  pokemon.stats.forEach((s) => {
    const key = s.stat.name;
    const val = s.base_stat;
    const row = document.createElement("div");
    row.className = "stat-row";

    const name = document.createElement("span");
    name.className = "stat-name";
    name.textContent = STAT_JA[key] || key;

    const value = document.createElement("span");
    value.className = "stat-val";
    value.textContent = val;

    const bar = document.createElement("div");
    bar.className = "stat-bar";
    const fill = document.createElement("div");
    fill.className = "stat-fill";
    bar.append(fill);

    row.append(name, value, bar);
    statsEl.append(row);

    // バーは次フレームで伸ばす（アニメーション用）
    requestAnimationFrame(() => {
      fill.style.width = Math.min(100, (val / 255) * 100) + "%";
    });
  });

  showOnly(pokemonEl);
}

// ===== メイン操作 =====
async function draw() {
  drawBtn.disabled = true;
  drawBtn.textContent = "さがしています…";
  showOnly(loadingEl);
  try {
    const data = await fetchRandomPokemon();
    renderPokemon(data);
  } catch (err) {
    console.error(err);
    showOnly(errorEl);
  } finally {
    drawBtn.disabled = false;
    drawBtn.textContent = "次のポケモン";
  }
}

// ===== イベント =====
drawBtn.addEventListener("click", draw);
