import { createJourney } from './journey.mjs';

const journey = createJourney();
const $ = selector => document.querySelector(selector);
const dialog = $('#story-dialog');
const village = $('#village');
const universe = $('#universe');
const tree = $('#tree-trigger');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const lightStories = {
  window: {
    kicker: 'THE FIRST LITTLE LIGHT · 01',
    title: '窗边的一杯热饮',
    text: '小屋的窗台上，放着一杯刚刚温好的热饮。\n\n没有人知道它是为谁准备的。只知道每个经过这里的人，都会不自觉地放慢脚步。',
  },
  street: {
    kicker: 'THE SECOND LITTLE LIGHT · 02',
    title: '街角的一盏灯',
    text: '小镇的街灯总比别处亮得晚一些。\n\n因为有人觉得，冬夜那么长，总该有一盏灯，为还在路上的人留着。',
  },
  gift: {
    kicker: 'THE THIRD LITTLE LIGHT · 03',
    title: '树下的一份礼物',
    text: '树下有一个没有署名的礼盒。\n\n打开它，里面只有一张小纸条：“最好的惊喜，是你愿意慢慢发现。”',
  },
};

const starStories = [
  {
    kicker: 'A LITTLE STAR · 01',
    title: '第一颗星',
    text: '有些温柔，就像星光。\n\n不必说得很大声，也能在很远的地方，被好好看见。',
  },
  {
    kicker: 'A LITTLE STAR · 02',
    title: '第二颗星',
    text: '希望你的冬天有热饮，有好梦，也有一些意想不到的小惊喜。\n\n比如此刻，刚好为你亮起的这一整片星光。',
  },
  {
    kicker: 'A CHRISTMAS LETTER · 03',
    title: '写给你的圣诞信',
    text: '这个冬天有很多值得期待的事。\n\n其中有一件，是希望你打开这份礼物时，刚好会笑。\n\n圣诞快乐。愿所有温柔的事情，都慢慢向你靠近。',
  },
];

function showStory(story, action) {
  $('#dialog-kicker').textContent = story.kicker;
  $('#dialog-title').textContent = story.title;
  $('#dialog-text').textContent = story.text;
  $('#dialog-next').firstChild.textContent = action + ' ';
  dialog.showModal();
}

function updateProgress() {
  const count = journey.state.lit.size;
  $('#progress').innerHTML = `${String(count).padStart(2, '0')} <i>/</i> 03`;
  $('#progress-bar').style.width = `${count / 3 * 100}%`;
  if (count === 3) {
    tree.classList.remove('locked');
    tree.setAttribute('aria-label', '点亮树顶星星，进入星河');
    $('#instruction').textContent = '三盏灯都亮了。点亮树顶的星星，去看看吧。';
    $('#footer-hint').textContent = '点击树顶的星星，开启惊喜';
  }
}

function light(id, element) {
  journey.light(id);
  element.classList.add('is-lit');
  updateProgress();
  showStory(lightStories[id], '收下这束光');
}

function activate(element, callback) {
  element.addEventListener('click', callback);
  element.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      callback();
    }
  });
}

document.querySelectorAll('[data-light]').forEach(element => {
  activate(element, () => light(element.dataset.light, element));
});

let departing = false;
activate(tree, () => {
  if (departing) return;
  if (!journey.enterUniverse()) {
    showStory({
      kicker: 'A LITTLE MORE MAGIC',
      title: '星星还在等一等',
      text: '先去小镇里找找那些闪烁的光点吧。\n\n当三盏灯都亮起，树顶的星星会带你去一个特别的地方。',
    }, '继续探索');
    return;
  }
  departing = true;
  village.classList.add('is-departing');
  window.setTimeout(() => {
    village.hidden = true;
    village.classList.remove('is-departing');
    universe.hidden = false;
    $('#intro').hidden = true;
    $('#village-footer').hidden = true;
    $('#universe-intro').hidden = false;
    resizeGalaxy();
    drawGalaxy();
    departing = false;
  }, reducedMotion ? 0 : 1100);
});

function returnToVillage() {
  journey.returnToVillage();
  universe.hidden = true;
  village.hidden = false;
  $('#intro').hidden = false;
  $('#village-footer').hidden = false;
  $('#universe-intro').hidden = true;
}

$('#back-button').addEventListener('click', returnToVillage);
$('.brand').addEventListener('click', event => {
  event.preventDefault();
  if (!dialog.open && !departing) returnToVillage();
});
document.querySelectorAll('[data-star]').forEach(button => {
  button.addEventListener('click', () => showStory(starStories[Number(button.dataset.star)], '把星光收好'));
});
$('#dialog-close').addEventListener('click', () => dialog.close());
$('#dialog-next').addEventListener('click', () => dialog.close());

// Both scenes use locally generated artwork; no images or personal data are sent anywhere.
const snowCanvas = $('#snow');
const snowContext = snowCanvas.getContext('2d');
let snowflakes = [];
let snowWidth = 0;
let snowHeight = 0;

function resizeSnow() {
  snowWidth = window.innerWidth;
  snowHeight = window.innerHeight;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  snowCanvas.width = snowWidth * ratio;
  snowCanvas.height = snowHeight * ratio;
  snowContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  const amount = Math.min(110, Math.max(35, Math.floor(snowWidth / 12)));
  snowflakes = Array.from({ length: amount }, () => ({
    x: Math.random() * snowWidth,
    y: Math.random() * snowHeight,
    size: Math.random() * 1.7 + .4,
    speed: Math.random() * .55 + .2,
    drift: Math.random() * .4 - .2,
    opacity: Math.random() * .48 + .15,
  }));
}

function drawSnow() {
  snowContext.clearRect(0, 0, snowWidth, snowHeight);
  for (const flake of snowflakes) {
    snowContext.fillStyle = `rgba(241,246,233,${flake.opacity})`;
    snowContext.beginPath();
    snowContext.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
    snowContext.fill();
    if (!reducedMotion) {
      flake.y = (flake.y + flake.speed) % snowHeight;
      flake.x = (flake.x + flake.drift + snowWidth) % snowWidth;
    }
  }
  if (!reducedMotion) requestAnimationFrame(drawSnow);
}

const galaxy = $('#galaxy');
const galaxyContext = galaxy.getContext('2d');
let galaxyWidth = 0;
let galaxyHeight = 0;
const particles = Array.from({ length: 2400 }, (_, i) => ({
  height: Math.random(),
  angle: Math.random() * Math.PI * 2,
  radius: Math.sqrt(Math.random()),
  size: Math.random() * 1.65 + .25,
  opacity: Math.random() * .65 + .2,
  warm: i % 4 !== 0,
}));
const skyStars = Array.from({ length: 120 }, () => ({
  x: Math.random(), y: Math.random(), size: Math.random() * 1.4 + .25, opacity: Math.random() * .6 + .2,
}));

function resizeGalaxy() {
  galaxyWidth = window.innerWidth;
  galaxyHeight = window.innerHeight;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  galaxy.width = galaxyWidth * ratio;
  galaxy.height = galaxyHeight * ratio;
  galaxyContext.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function drawGalaxy() {
  const ctx = galaxyContext;
  const w = galaxyWidth;
  const h = galaxyHeight;
  ctx.clearRect(0, 0, w, h);
  for (const star of skyStars) {
    ctx.fillStyle = `rgba(232,222,210,${star.opacity})`;
    ctx.beginPath();
    ctx.arc(star.x * w, star.y * h, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  const mobile = w <= 700;
  const cx = w * (mobile ? .53 : .66);
  const top = h * (mobile ? .34 : .14);
  const height = h * (mobile ? .53 : .7);
  const radius = Math.min(w * (mobile ? .38 : .25), height * .48);
  const glow = ctx.createRadialGradient(cx, top + height * .62, 1, cx, top + height * .62, radius * 1.4);
  glow.addColorStop(0, 'rgba(207,163,126,.13)');
  glow.addColorStop(1, 'rgba(207,163,126,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - radius * 1.5, top, radius * 3, height * 1.2);
  for (const particle of particles) {
    const level = particle.height;
    const x = cx + Math.cos(particle.angle + level * 8) * radius * level * particle.radius;
    const y = top + level * height + Math.sin(particle.angle + level * 8) * radius * level * .22;
    ctx.fillStyle = particle.warm
      ? `rgba(255,215,164,${particle.opacity})`
      : `rgba(211,219,229,${particle.opacity})`;
    ctx.beginPath();
    ctx.arc(x, y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,218,165,.36)';
  ctx.lineWidth = 1;
  for (let arm = 0; arm < 3; arm++) {
    ctx.beginPath();
    for (let i = 0; i <= 250; i++) {
      const t = i / 250;
      const a = t * Math.PI * 11 + arm * Math.PI * 2 / 3;
      const x = cx + Math.cos(a) * radius * t;
      const y = top + t * height + Math.sin(a) * radius * t * .22;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe4b3';
  ctx.shadowColor = '#ffe1a4';
  ctx.shadowBlur = 18;
  ctx.font = '26px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('✦', cx, top + 8);
  ctx.shadowBlur = 0;
  ctx.font = '10px Georgia';
  ctx.fillStyle = 'rgba(232,215,190,.65)';
  ctx.fillText('✦  THE LITTLE WINTER  ✦', cx, Math.min(h - 25, top + height + 45));
}

window.addEventListener('resize', () => {
  resizeSnow();
  if (reducedMotion) drawSnow();
  if (!universe.hidden) {
    resizeGalaxy();
    drawGalaxy();
  }
});
resizeSnow();
drawSnow();

const musicButton = $('#music-button');
let audio;
let musicTimer;
let noteIndex = 0;
const notes = [392, 440, 493.88, 587.33, 493.88, 440, 392, 329.63, 349.23, 392, 440, 493.88, 440, 392, 349.23, 329.63];

function playNote() {
  const now = audio.currentTime;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = notes[noteIndex++ % notes.length];
  gain.gain.setValueAtTime(.0001, now);
  gain.gain.exponentialRampToValueAtTime(.035, now + .04);
  gain.gain.exponentialRampToValueAtTime(.0001, now + 1.3);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + 1.3);
}

musicButton.addEventListener('click', async () => {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
    await audio.suspend();
    musicButton.setAttribute('aria-pressed', 'false');
    musicButton.setAttribute('aria-label', '开启背景音乐');
    musicButton.querySelector('span').textContent = '音乐关';
    return;
  }
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    musicButton.querySelector('span').textContent = '浏览器不支持音乐';
    musicButton.disabled = true;
    return;
  }
  try {
    audio ||= new AudioContext();
    await audio.resume();
    playNote();
    musicTimer = setInterval(playNote, 480);
    musicButton.setAttribute('aria-pressed', 'true');
    musicButton.setAttribute('aria-label', '关闭背景音乐');
    musicButton.querySelector('span').textContent = '音乐开';
  } catch (error) {
    console.error('Unable to play music:', error);
    musicButton.querySelector('span').textContent = '音乐无法播放';
  }
});
