"use strict";

const letters = ["А", "Б", "В"];
const doorNames = ["слева", "сверху", "справа"];
const roundSeconds = [21, 19, 17, 16, 14, 12, 10, 8, 6, 4];
const positions = [
  { approach: [21, 53], entrance: [4, 53], facing: -1 },
  { approach: [50, 32], entrance: [50, 8], facing: 1 },
  { approach: [79, 53], entrance: [96, 53], facing: 1 },
];

const doors = [...document.querySelectorAll(".door")];
const hero = document.querySelector("#hero");
const cutscene = document.querySelector("#cutscene");
const blackout = document.querySelector("#blackout");
const roundLabel = document.querySelector("#round");
const timer = document.querySelector("#timer");
const timerValue = document.querySelector("#timer-value");
const progress = document.querySelector("#progress");
const instruction = document.querySelector("#instruction");
const question = document.querySelector("#question");
const options = document.querySelector("#options");
const restart = document.querySelector("#restart");
const sound = document.querySelector("#sound");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let questions = [];
let attempt = [];
let round = 0;
let phase = "loading";
let deadline = 0;
let countdown;
let audio;
let soundBuffers;
let activeSound;
let soundEnabled = true;

const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [items[index], items[swap]] = [items[swap], items[index]];
  }
  return items;
}

function unlockAudio() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio || !soundEnabled) return;
  if (!audio) {
    audio = new Audio();
    soundBuffers = Object.fromEntries(["door", "shot", "success"].map(name => [
      name,
      fetch(`./assets/retro/${name}.wav`)
        .then(response => response.arrayBuffer())
        .then(bytes => audio.decodeAudioData(bytes))
        .catch(() => null),
    ]));
  }
  audio.resume().catch(() => {});
}

async function playSound(name) {
  if (!soundEnabled || !soundBuffers) return;
  const buffer = await soundBuffers[name];
  if (!buffer || !soundEnabled || audio.state !== "running") return;
  activeSound?.stop();
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const volume = audio.createGain();
  volume.gain.value = name === "shot" ? 0.55 : 0.45;
  source.connect(volume).connect(audio.destination);
  source.onended = () => {
    if (activeSound === source) activeSound = null;
  };
  activeSound = source;
  source.start();
}

function updateProgress() {
  const complete = round === questions.length;
  roundLabel.textContent = complete ? `${round} из ${round}` : `Раунд ${round + 1} из ${questions.length}`;
  [...progress.children].forEach((marker, index) => {
    marker.classList.toggle("is-passed", index < round);
    marker.classList.toggle("is-current", index === round);
  });
}

function updateTimer() {
  const seconds = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
  const label = `${seconds} с`;
  if (timerValue.textContent !== label) timerValue.textContent = label;
  timer.classList.toggle("is-urgent", seconds <= 5);
  if (seconds === 0) runTimeout();
}

function lockAnswers() {
  phase = "transition";
  clearInterval(countdown);
  for (const button of [...doors, ...options.children]) button.disabled = true;
}

async function runTimeout() {
  if (phase !== "answering") return;
  const moveFocus = document.activeElement.matches(".door, .option");
  lockAnswers();
  instruction.textContent = "Время вышло · возврат к первому раунду";
  blackout.hidden = false;
  await wait(500);
  playSound("door");
  await wait(1050);
  blackout.classList.add("is-fired");
  playSound("shot");
  await wait(1750);
  startAttempt(moveFocus);
}

function showRound(moveFocus) {
  const current = attempt[round];
  phase = "answering";
  hero.className = "hero";
  hero.removeAttribute("style");
  cutscene.classList.remove("is-fired");
  cutscene.hidden = true;
  blackout.classList.remove("is-fired");
  blackout.hidden = true;
  restart.hidden = true;
  options.hidden = false;
  instruction.textContent = "Выбери дверь с правильным ответом";
  question.textContent = current.question;
  options.replaceChildren();

  for (const [index, answer] of current.choices.entries()) {
    const door = doors[index];
    door.classList.remove("is-selected", "is-open");
    door.setAttribute("aria-label", `Дверь ${letters[index]} ${doorNames[index]}. ${answer.text}`);
    door.disabled = false;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    const letter = document.createElement("span");
    letter.className = "letter";
    letter.textContent = letters[index];
    const text = document.createElement("span");
    text.textContent = answer.text;
    button.append(letter, text);
    button.addEventListener("click", () => choose(index));
    options.append(button);
  }

  updateProgress();
  deadline = performance.now() + roundSeconds[round] * 1000;
  timer.hidden = false;
  updateTimer();
  countdown = setInterval(updateTimer, 100);
  if (moveFocus) question.focus({ preventScroll: true });
}

function startAttempt(moveFocus) {
  round = 0;
  attempt = shuffle([...questions]).map(item => ({
    question: item.question,
    choices: shuffle(item.answers.map((text, index) => ({
      text,
      correct: index === item.correctIndex,
    }))),
  }));
  showRound(moveFocus);
}

function moveHero([x, y]) {
  hero.style.setProperty("--hero-x", `${x}%`);
  hero.style.setProperty("--hero-y", `${y}%`);
}

async function enterDoor(index) {
  const { approach, entrance, facing } = positions[index];
  const walkTime = reducedMotion.matches ? 0 : 420;
  const enterTime = reducedMotion.matches ? 0 : 210;
  hero.style.setProperty("--facing", facing);
  hero.style.setProperty("--walk-time", `${walkTime}ms`);
  hero.style.setProperty("--enter-time", `${enterTime}ms`);
  hero.classList.add("is-walking");
  moveHero(approach);
  await wait(walkTime);

  doors[index].classList.add("is-open");
  await wait(reducedMotion.matches ? 0 : 230);
  hero.classList.replace("is-walking", "is-entering");
  moveHero(entrance);
  await wait(enterTime);
}

async function choose(index) {
  if (phase !== "answering") return;
  if (performance.now() >= deadline) {
    updateTimer();
    return;
  }
  const moveFocus = document.activeElement.matches(".door, .option");
  lockAnswers();
  unlockAudio();

  const current = attempt[round];
  const buttons = [...options.children];
  buttons[index].classList.add("is-selected");
  doors[index].classList.add("is-selected");
  await enterDoor(index);

  if (!current.choices[index].correct) {
    cutscene.hidden = false;
    await wait(360);
    cutscene.classList.add("is-fired");
    playSound("shot");
    await wait(reducedMotion.matches ? 0 : 390);
    buttons[index].classList.add("is-wrong");
    instruction.textContent = "Неверная дверь · возврат к первому раунду";
    await wait(3000);
    startAttempt(moveFocus);
    return;
  }

  buttons[index].classList.add("is-correct");
  playSound("success");
  await wait(170);
  round += 1;
  if (round < questions.length) {
    showRound(moveFocus);
    return;
  }

  phase = "won";
  timer.hidden = true;
  updateProgress();
  instruction.textContent = "Все ответы верны";
  question.textContent = `Победа! ${round} из ${round}`;
  options.hidden = true;
  restart.hidden = false;
  restart.focus({ preventScroll: true });
}

doors.forEach((door, index) => door.addEventListener("click", () => choose(index)));
sound.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  sound.setAttribute("aria-pressed", String(soundEnabled));
  if (soundEnabled) unlockAudio();
  else activeSound?.stop();
});
restart.addEventListener("click", () => {
  if (phase === "ready" || phase === "won") {
    unlockAudio();
    restart.textContent = "Играть снова";
    startAttempt(true);
  }
  if (phase === "error") loadQuestions();
});

async function loadQuestions() {
  phase = "loading";
  restart.hidden = true;
  question.textContent = "Загружаем вопросы…";
  try {
    const response = await fetch("./questions.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    questions = await response.json();
    progress.replaceChildren(...questions.map(() => document.createElement("span")));
    phase = "ready";
    updateProgress();
    timerValue.textContent = `${roundSeconds[0]} с`;
    timer.hidden = false;
    instruction.textContent = "На каждом раунде времени всё меньше";
    question.textContent = "Десять раундов на время";
    restart.textContent = "Начать игру";
    restart.hidden = false;
  } catch {
    phase = "error";
    question.textContent = "Не удалось загрузить вопросы";
    instruction.textContent = "Проверь интернет и попробуй снова";
    restart.textContent = "Попробовать снова";
    restart.hidden = false;
    return;
  }
}

loadQuestions();
