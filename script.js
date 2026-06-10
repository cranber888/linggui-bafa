const stems = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const branches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const baseDate = Date.UTC(2020, 2, 17);
const baseDayIndex = 55; // 2020-03-17 己未

const dailyStemValue = { 甲: 10, 己: 10, 乙: 9, 庚: 9, 丁: 8, 壬: 8, 戊: 7, 癸: 7, 丙: 7, 辛: 7 };
const dailyBranchValue = { 辰: 10, 戌: 10, 丑: 10, 未: 10, 申: 9, 酉: 9, 寅: 8, 卯: 8, 巳: 7, 午: 7, 亥: 7, 子: 7 };
const hourStemValue = { 甲: 9, 己: 9, 乙: 8, 庚: 8, 丙: 7, 辛: 7, 丁: 6, 壬: 6, 戊: 5, 癸: 5 };
const hourBranchValue = { 子: 9, 午: 9, 丑: 8, 未: 8, 寅: 7, 申: 7, 卯: 6, 酉: 6, 辰: 5, 戌: 5, 巳: 4, 亥: 4 };

const points = {
  1: { name: "申脉", pair: "后溪", trigram: "坎一", channel: "通阳跷脉", region: "目内眦、颈项、耳、肩膊、小肠、膀胱" },
  2: { name: "照海", pair: "列缺", trigram: "坤二", channel: "通阴跷脉", region: "肺系、咽喉、胸膈" },
  3: { name: "外关", pair: "足临泣", trigram: "震三", channel: "通阳维脉", region: "目锐眦、耳后、颈项、肩" },
  4: { name: "足临泣", pair: "外关", trigram: "巽四", channel: "通带脉", region: "目锐眦、耳后、颈项、肩" },
  5: {
    male: { name: "照海", pair: "列缺", trigram: "坤五", channel: "男寄坤，通阴跷脉", region: "肺系、咽喉、胸膈" },
    female: { name: "内关", pair: "公孙", trigram: "艮五", channel: "女寄艮，通阴维脉", region: "心、胸、胃" }
  },
  6: { name: "公孙", pair: "内关", trigram: "乾六", channel: "通冲脉", region: "心、胸、胃" },
  7: { name: "后溪", pair: "申脉", trigram: "兑七", channel: "通督脉", region: "目内眦、颈项、耳、肩膊、小肠、膀胱" },
  8: { name: "内关", pair: "公孙", trigram: "艮八", channel: "通阴维脉", region: "心、胸、胃" },
  9: { name: "列缺", pair: "照海", trigram: "离九", channel: "通任脉", region: "肺系、咽喉、胸膈" }
};

const hourRanges = [
  { branch: "子", start: "23:00", label: "23:00-01:00" },
  { branch: "丑", start: "01:00", label: "01:00-03:00" },
  { branch: "寅", start: "03:00", label: "03:00-05:00" },
  { branch: "卯", start: "05:00", label: "05:00-07:00" },
  { branch: "辰", start: "07:00", label: "07:00-09:00" },
  { branch: "巳", start: "09:00", label: "09:00-11:00" },
  { branch: "午", start: "11:00", label: "11:00-13:00" },
  { branch: "未", start: "13:00", label: "13:00-15:00" },
  { branch: "申", start: "15:00", label: "15:00-17:00" },
  { branch: "酉", start: "17:00", label: "17:00-19:00" },
  { branch: "戌", start: "19:00", label: "19:00-21:00" },
  { branch: "亥", start: "21:00", label: "21:00-23:00" }
];

function mod(n, m) {
  return ((n % m) + m) % m;
}

function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatTime(date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function parseLocalDate(dateText) {
  const [year, month, day] = dateText.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function getDayIndex(date) {
  const utcDate = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((utcDate - baseDate) / 86400000);
  return mod(baseDayIndex + days, 60);
}

function getGanzhiFromIndex(index) {
  return {
    stem: stems[mod(index, 10)],
    branch: branches[mod(index, 12)],
    text: `${stems[mod(index, 10)]}${branches[mod(index, 12)]}`
  };
}

function getHourBranchIndex(hour) {
  if (hour === 23 || hour === 0) return 0;
  return Math.floor((hour + 1) / 2);
}

function getHourRange(branch) {
  return hourRanges.find((item) => item.branch === branch)?.label || "";
}

function getHourGanzhi(dayStem, hourBranchIndex) {
  const startStemByDayStem = {
    甲: 0, 己: 0,
    乙: 2, 庚: 2,
    丙: 4, 辛: 4,
    丁: 6, 壬: 6,
    戊: 8, 癸: 8
  };
  const stem = stems[mod(startStemByDayStem[dayStem] + hourBranchIndex, 10)];
  const branch = branches[hourBranchIndex];
  return { stem, branch, text: `${stem}${branch}` };
}

function getSelectedPoint(remainder, gender) {
  return remainder === 5 ? points[5][gender] : points[remainder];
}

function calculate() {
  const dateText = document.querySelector("#dateInput").value;
  const timeText = document.querySelector("#timeInput").value;
  const gender = document.querySelector("input[name='gender']:checked").value;
  const lateZiNext = document.querySelector("#lateZiNext").checked;
  if (!dateText || !timeText) return;

  const date = parseLocalDate(dateText);
  const [hour] = timeText.split(":").map(Number);
  if (lateZiNext && hour === 23) {
    date.setDate(date.getDate() + 1);
  }

  const day = getGanzhiFromIndex(getDayIndex(date));
  const hourBranchIndex = getHourBranchIndex(hour);
  const hourGanzhi = getHourGanzhi(day.stem, hourBranchIndex);
  const isYang = ["甲", "丙", "戊", "庚", "壬"].includes(day.stem);
  const divisor = isYang ? 9 : 6;

  const numbers = {
    dayStem: dailyStemValue[day.stem],
    dayBranch: dailyBranchValue[day.branch],
    hourStem: hourStemValue[hourGanzhi.stem],
    hourBranch: hourBranchValue[hourGanzhi.branch]
  };
  const sum = numbers.dayStem + numbers.dayBranch + numbers.hourStem + numbers.hourBranch;
  const rawRemainder = sum % divisor;
  const remainder = rawRemainder === 0 ? divisor : rawRemainder;
  const selected = getSelectedPoint(remainder, gender);

  document.querySelector("#mainPoint").textContent = selected.name;
  document.querySelector("#pairPoint").textContent = `先取 ${selected.name}，配 ${selected.pair}`;
  document.querySelector("#dayGanzhi").textContent = day.text;
  document.querySelector("#hourGanzhi").textContent = `${hourGanzhi.text}（${branches[hourBranchIndex]}时 ${getHourRange(hourGanzhi.branch)}）`;
  document.querySelector("#dayNature").textContent = `${isYang ? "阳日" : "阴日"} / 除 ${divisor}`;
  document.querySelector("#remainder").textContent = remainder;
  document.querySelector("#formula").textContent = `${day.stem}${numbers.dayStem} + ${day.branch}${numbers.dayBranch} + ${hourGanzhi.stem}${numbers.hourStem} + ${hourGanzhi.branch}${numbers.hourBranch} = ${sum}；${sum} ÷ ${divisor} 余 ${remainder}`;
  document.querySelector("#mainMeta").textContent = `${selected.trigram}，${selected.channel}`;
  document.querySelector("#pairMeta").textContent = `${selected.pair}为固定配穴。传统配对包括公孙-内关、后溪-申脉、足临泣-外关、列缺-照海。`;
  document.querySelector("#regionText").textContent = selected.region;

  renderPalace(remainder);
}

function renderPalace(active = 0) {
  const grid = document.querySelector("#palaceGrid");
  grid.innerHTML = "";
  for (let i = 1; i <= 9; i += 1) {
    const item = i === 5 ? { name: "照海 / 内关", trigram: "坤五 / 艮五", channel: "男照海，女内关" } : points[i];
    const card = document.createElement("article");
    card.className = `palace-card${i === active ? " active" : ""}`;
    card.innerHTML = `<b>${i} ${item.name}</b><span>${item.trigram}<br>${item.channel}</span>`;
    grid.appendChild(card);
  }
}

function setNow() {
  const now = new Date();
  document.querySelector("#dateInput").value = formatDate(now);
  document.querySelector("#timeInput").value = formatTime(now);
  calculate();
}

document.querySelector("#calcForm").addEventListener("submit", (event) => {
  event.preventDefault();
  calculate();
});
document.querySelector("#nowBtn").addEventListener("click", setNow);
document.querySelectorAll("input").forEach((input) => input.addEventListener("change", calculate));

renderPalace();
setNow();
