// =====================================================
// timer.js  -  reading timer (used inside every reading group card)
//
//  - choose the minutes (or 0 = stopwatch with no limit)
//  - Start / Pause / Resume
//  - Restart = start again from the beginning
//  - Reset   = stop and go back to the beginning (zero)
// The timer uses the real clock (Date.now), so it stays correct
// even if the tab is in the background, and it survives a page refresh.
// =====================================================
"use strict";

var timerWidgets = [];           // all timers that are on the page now
var timerClock = null;           // one setInterval for all of them
var audioContext = null;         // used for the "time is up" beep

// ---------- 1) Saved state (localStorage) ----------
// state = { duration: seconds (0 = stopwatch), before: seconds counted before the last pause, startedAt: time or null }
function loadTimerState(key) {
    try {
        var saved = JSON.parse(localStorage.getItem(key));
        if (saved != null && typeof saved.duration == "number") { return saved; }
    } catch (error) {
        // no saved state
    }
    return { duration: 25 * 60, before: 0, startedAt: null };    // default: 25 minutes
}

function saveTimerState(key, state) {
    try {
        localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
        // storage blocked: the timer still works until the page is closed
    }
}

// ---------- 2) Calculations ----------

// How many seconds have been counted so far
function elapsedSeconds(state) {
    var running = state.startedAt != null ? (Date.now() - state.startedAt) / 1000 : 0;
    return state.before + running;
}

// The number shown on the big display
function shownSeconds(state) {
    var elapsed = elapsedSeconds(state);
    if (state.duration > 0) {
        return Math.max(Math.ceil(state.duration - elapsed), 0);   // countdown
    }
    return Math.floor(elapsed);                                    // stopwatch
}

// 3725 -> "1:02:05",  125 -> "02:05"
function formatTime(totalSeconds) {
    var hours = Math.floor(totalSeconds / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;
    var text = String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
    return hours > 0 ? hours + ":" + text : text;
}

// ---------- 3) The sound ----------
// Browsers only allow sound after a click, so we create it in the Start button.
function prepareSound() {
    try {
        if (audioContext == null) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    } catch (error) {
        audioContext = null;
    }
}

function playBeep() {
    if (audioContext != null) {
        for (var i = 0; i < 3; i++) {                     // three short beeps
            var oscillator = audioContext.createOscillator();
            var gain = audioContext.createGain();
            oscillator.frequency.value = 880;
            gain.gain.value = 0.15;
            oscillator.connect(gain);
            gain.connect(audioContext.destination);
            oscillator.start(audioContext.currentTime + i * 0.35);
            oscillator.stop(audioContext.currentTime + i * 0.35 + 0.2);
        }
    }
    if (navigator.vibrate) { navigator.vibrate([200, 100, 200]); }
}

// ---------- 4) One tick for all timers (4 times per second) ----------
function tickTimers() {
    for (var i = timerWidgets.length - 1; i >= 0; i--) {
        var widget = timerWidgets[i];
        if (!widget.element.isConnected) {                // the card was removed from the page
            timerWidgets.splice(i, 1);
        } else {
            widget.update(true);
        }
    }
}

// ---------- 5) Build the timer ----------
// key = where to save it, for example "rt_timer_3"
function createTimerWidget(key) {
    var state = loadTimerState(key);
    var element = makeElement("div", "timerBox");

    // --- the big number ---
    var display = makeElement("div", "timerDisplay", "00:00");
    element.appendChild(display);
    var label = makeElement("div", "timerLabel");
    element.appendChild(label);

    // --- quick choices: 15, 25, 45, 60 minutes ---
    var presets = makeElement("div", "timerPresets");
    var choices = [15, 25, 45, 60];
    for (var i = 0; i < choices.length; i++) {
        (function (minutes) {
            var chip = makeElement("button", "chip", minutes + " " + t("timer.min"));
            chip.type = "button";
            chip.addEventListener("click", function () { setDuration(minutes); });
            presets.appendChild(chip);
        })(choices[i]);
    }
    element.appendChild(presets);

    // --- custom minutes ---
    var custom = makeElement("div", "timerCustom");
    var input = makeElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "600";
    input.value = state.duration / 60;
    input.title = t("timer.minutes");
    input.setAttribute("aria-label", t("timer.minutes"));
    var setButton = makeElement("button", "button small secondary", t("timer.set"));
    setButton.type = "button";
    custom.appendChild(input);
    custom.appendChild(setButton);
    element.appendChild(custom);
    element.appendChild(makeElement("p", "small", t("timer.hint")));

    // --- the buttons ---
    var buttons = makeElement("div", "timerButtons");
    var startButton = makeElement("button", "button small", t("timer.start"));
    var restartButton = makeElement("button", "button small secondary", t("timer.restart"));
    var resetButton = makeElement("button", "button small danger", t("timer.reset"));
    startButton.type = restartButton.type = resetButton.type = "button";
    buttons.appendChild(startButton);
    buttons.appendChild(restartButton);
    buttons.appendChild(resetButton);
    element.appendChild(buttons);

    var message = makeElement("p", "timerMessage");
    element.appendChild(message);

    // --- show the current state on the screen ---
    // fromTick = true when the clock called it (needed to detect "time is up")
    function update(fromTick) {
        // countdown finished?
        if (state.duration > 0 && state.startedAt != null && elapsedSeconds(state) >= state.duration) {
            state.before = state.duration;
            state.startedAt = null;
            saveTimerState(key, state);
            message.textContent = t("timer.done");
            if (fromTick) { playBeep(); }
        }

        var running = state.startedAt != null;
        display.textContent = formatTime(shownSeconds(state));
        display.classList.toggle("running", running);
        label.textContent = state.duration > 0 ? state.duration / 60 + " " + t("timer.min") : t("timer.stopwatch");

        if (running) {
            startButton.textContent = t("timer.pause");
        } else if (state.before > 0 && !(state.duration > 0 && state.before >= state.duration)) {
            startButton.textContent = t("timer.resume");
        } else {
            startButton.textContent = t("timer.start");
        }
    }

    // --- actions ---
    function setDuration(minutes) {
        if (isNaN(minutes) || minutes < 0 || minutes > 600) {
            message.textContent = t("timer.invalid");
            return;
        }
        state = { duration: Math.round(minutes * 60), before: 0, startedAt: null };
        input.value = minutes;
        message.textContent = "";
        saveTimerState(key, state);
        update(false);
    }

    startButton.addEventListener("click", function () {
        prepareSound();
        message.textContent = "";
        if (state.startedAt != null) {                    // running -> pause
            state.before = elapsedSeconds(state);
            state.startedAt = null;
        } else {                                          // paused -> start / resume
            if (state.duration > 0 && state.before >= state.duration) {
                state.before = 0;                         // it was finished: begin again
            }
            state.startedAt = Date.now();
        }
        saveTimerState(key, state);
        update(false);
    });

    restartButton.addEventListener("click", function () {   // from the beginning, and run
        prepareSound();
        message.textContent = "";
        state.before = 0;
        state.startedAt = Date.now();
        saveTimerState(key, state);
        update(false);
    });

    resetButton.addEventListener("click", function () {     // zero, and stop
        message.textContent = "";
        state.before = 0;
        state.startedAt = null;
        saveTimerState(key, state);
        update(false);
    });

    setButton.addEventListener("click", function () { setDuration(parseFloat(input.value)); });

    // register this timer so the clock updates it
    timerWidgets.push({ element: element, update: update });
    if (timerClock == null) {
        timerClock = setInterval(tickTimers, 250);
    }
    update(false);

    // is a running timer already finished while the page was closed?
    element.isRunning = function () { return state.startedAt != null; };
    return element;
}
