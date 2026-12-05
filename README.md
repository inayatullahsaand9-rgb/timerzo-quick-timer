# Timerzo Quick Timer

A small, free countdown timer for the Chrome toolbar, made by [Timerzo](https://timerzo.net/).

Click the icon, pick a time, and get a desktop alert when time is up. The timer keeps running after you close the popup, and the toolbar badge shows the minutes left.

![Timerzo Quick Timer popup](screenshots/popup.png)

## Features

- One click timers: 1, 5, 10, 15, 25, 30 and 45 minutes, and 1 hour
- Custom time from 1 to 1440 minutes
- Pause, resume and stop
- Minutes left shown on the toolbar icon
- Desktop notification when the timer ends
- Light and dark mode
- No account, no tracking, no remote code

## Install from source

1. Download this repository as a ZIP and unzip it, or clone it.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** in the top right corner.
4. Click **Load unpacked** and choose the folder that has `manifest.json`.
5. Pin the Timerzo icon to your toolbar.

## How it works

| File | What it does |
|---|---|
| `manifest.json` | Manifest V3 settings and permissions |
| `background.js` | Runs the countdown with `chrome.alarms`, updates the badge and shows the notification |
| `popup.html`, `popup.css`, `popup.js` | The popup you see when you click the icon |

Permissions used:

- `alarms` to keep the timer running in the background
- `notifications` to alert you when time is up
- `storage` to remember the running timer on your computer

## Need more than a quick timer?

The [Timerzo website](https://timerzo.net/) has full screen timers, a [Pomodoro timer](https://timerzo.net/pomodoro-timer/), an [online stopwatch](https://timerzo.net/stopwatch/), a [world clock](https://timerzo.net/world-clock/) and live countdowns such as the [Ramadan 2027 countdown](https://timerzo.net/days-until-ramadan/) and the [Eid ul Fitr 2027 countdown](https://timerzo.net/days-until-eid/).

## License

MIT License. See `LICENSE`.
