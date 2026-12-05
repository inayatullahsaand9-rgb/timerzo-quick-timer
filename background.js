// Timerzo Quick Timer: keeps the timer running when the popup is closed.
const END = 'tz-end', TICK = 'tz-tick';

async function getState() {
  const s = await chrome.storage.local.get(['endAt', 'pausedLeft', 'label']);
  return { endAt: s.endAt || 0, pausedLeft: s.pausedLeft || 0, label: s.label || '' };
}

function fmtBadge(ms) {
  const m = Math.ceil(ms / 60000);
  if (m >= 60) return Math.floor(m / 60) + 'h';
  return m + 'm';
}

async function updateBadge() {
  const { endAt, pausedLeft } = await getState();
  if (pausedLeft > 0) {
    await chrome.action.setBadgeBackgroundColor({ color: '#5F6878' });
    await chrome.action.setBadgeText({ text: fmtBadge(pausedLeft) });
    return;
  }
  const left = endAt - Date.now();
  if (endAt && left > 0) {
    await chrome.action.setBadgeBackgroundColor({ color: '#EE5A2F' });
    await chrome.action.setBadgeText({ text: fmtBadge(left) });
  } else {
    await chrome.action.setBadgeText({ text: '' });
  }
}

async function start(ms, label) {
  const endAt = Date.now() + ms;
  await chrome.storage.local.set({ endAt, pausedLeft: 0, label: label || '' });
  await chrome.alarms.clear(END);
  await chrome.alarms.create(END, { when: endAt });
  await chrome.alarms.create(TICK, { periodInMinutes: 0.5 });
  await updateBadge();
}

async function pause() {
  const { endAt } = await getState();
  const left = endAt - Date.now();
  if (left <= 0) return;
  await chrome.storage.local.set({ endAt: 0, pausedLeft: left });
  await chrome.alarms.clear(END);
  await chrome.alarms.clear(TICK);
  await updateBadge();
}

async function resume() {
  const { pausedLeft, label } = await getState();
  if (pausedLeft > 0) await start(pausedLeft, label);
}

async function stop() {
  await chrome.storage.local.set({ endAt: 0, pausedLeft: 0, label: '' });
  await chrome.alarms.clear(END);
  await chrome.alarms.clear(TICK);
  await updateBadge();
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === TICK) return updateBadge();
  if (alarm.name === END) {
    const { label } = await getState();
    await stop();
    chrome.notifications.create('tz-done-' + Date.now(), {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'Time is up',
      message: label ? label + ' is done.' : 'Your Timerzo timer is done.',
      priority: 2,
      requireInteraction: true
    });
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  (async () => {
    if (msg.type === 'start') await start(msg.ms, msg.label);
    else if (msg.type === 'pause') await pause();
    else if (msg.type === 'resume') await resume();
    else if (msg.type === 'stop') await stop();
    reply(await getState());
  })();
  return true;
});

chrome.runtime.onStartup.addListener(updateBadge);
chrome.runtime.onInstalled.addListener(updateBadge);
