const $ = (id) => document.getElementById(id);
let state = { endAt: 0, pausedLeft: 0, label: '' };
let total = 0;

function fmt(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(sec)}` : `${p(m)}:${p(sec)}`;
}

function send(msg) {
  return new Promise((res) => chrome.runtime.sendMessage(msg, res));
}

function render() {
  const running = state.endAt > Date.now();
  const paused = state.pausedLeft > 0;
  const left = running ? state.endAt - Date.now() : (paused ? state.pausedLeft : 0);
  $('clock').textContent = running || paused ? fmt(left) : '00:00';
  $('state').textContent = running ? `${state.label || 'Timer'} running` : paused ? 'Paused' : 'Pick a time to start';
  const t = total || left;
  $('bar').style.width = t ? ((1 - left / t) * 100).toFixed(1) + '%' : '0';
  $('pauseBtn').hidden = !running;
  $('resumeBtn').hidden = !paused;
  $('stopBtn').hidden = !(running || paused);
}

async function start(mins) {
  const ms = Math.round(mins * 60000);
  total = ms;
  const label = mins >= 60 && mins % 60 === 0 ? `${mins / 60} hour timer` : `${mins} minute timer`;
  try { await chrome.storage.local.set({ total: ms }); } catch (e) {}
  state = await send({ type: 'start', ms, label });
  render();
}

document.getElementById('presets').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-m]');
  if (b) start(Number(b.dataset.m));
});

$('custom').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = Number($('mins').value);
  if (v >= 1 && v <= 1440) start(v);
});

$('pauseBtn').onclick = async () => { state = await send({ type: 'pause' }); render(); };
$('resumeBtn').onclick = async () => { state = await send({ type: 'resume' }); render(); };
$('stopBtn').onclick = async () => { state = await send({ type: 'stop' }); total = 0; render(); };

(async () => {
  const s = await chrome.storage.local.get(['endAt', 'pausedLeft', 'label', 'total']);
  state = { endAt: s.endAt || 0, pausedLeft: s.pausedLeft || 0, label: s.label || '' };
  total = s.total || 0;
  render();
  setInterval(render, 250);
})();

chrome.storage.onChanged.addListener((ch, area) => {
  if (area !== 'local') return;
  if (ch.endAt) state.endAt = ch.endAt.newValue || 0;
  if (ch.pausedLeft) state.pausedLeft = ch.pausedLeft.newValue || 0;
  if (ch.label) state.label = ch.label.newValue || '';
  if (ch.total) total = ch.total.newValue || 0;
  render();
});
