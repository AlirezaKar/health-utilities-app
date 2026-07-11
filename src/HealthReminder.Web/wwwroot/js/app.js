/**
 * VitalPulse - Frontend Application Logic & Wellness Timer Engine
 * Handles UI interactions, API/local state synchronization, circular clocks, and live timers.
 */

// Global Application State
let appState = {
    settings: {
        isHydrationEnabled: true,
        hydrationIntervalMinutes: 45,
        glassesPerReminder: 1,
        dailyTargetGlasses: 8,
        hydrationTune: "zen-chime",

        isStandingEnabled: true,
        standingIntervalMinutes: 45,
        standingTune: "gentle-harp",

        enableEyeStrainReminder: false,
        eyeStrainIntervalMinutes: 20,
        eyeStrainTune: "marimba-drop",

        volumePercent: 80,
        soundEnabled: true,
        desktopNotificationsEnabled: true
    },
    todayHydration: {
        date: new Date().toISOString(),
        totalGlassesDrank: 3,
        targetGlasses: 8,
        progressPercentage: 37.5,
        logs: []
    },
    availableTunes: [
        { id: "zen-chime", name: "Zen Chime", category: "Calm" },
        { id: "gentle-harp", name: "Gentle Harp", category: "Melodic" },
        { id: "marimba-drop", name: "Marimba Drop", category: "Vibrant" },
        { id: "digital-beep", name: "Watch Beep", category: "Modern" },
        { id: "cosmic-wave", name: "Cosmic Wave", category: "Ambient" },
        { id: "morning-dew", name: "Morning Dew", category: "Energizing" }
    ],
    areRemindersRunning: false
};

// Internal Timers State (in seconds remaining)
let activeTimers = {
    hydration: 45 * 60,
    standing: 45 * 60,
    eyeStrain: 20 * 60,
    intervalId: null,
    currentAlarmType: null
};

// Initialize Application on DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
    initSidebar();
    initNavigation();
    initCircularClocks();
    loadStateFromBackendOrLocal();
    renderAllViews();
    startTimerEngine();
});

/* ==========================================
   1. Sidebar & Navigation
   ========================================== */
function initSidebar() {
    const toggleBtn = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    if (!toggleBtn || !sidebar) return;

    toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        // Trigger resize event for any canvas/SVG components if needed
        window.dispatchEvent(new Event('resize'));
    });
}

function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const tabId = item.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    const masterBtn = document.getElementById('master-toggle-btn');
    if (masterBtn) {
        masterBtn.addEventListener('click', () => {
            toggleMasterRunning();
        });
    }
}

function switchTab(tabId) {
    // Update nav links
    document.querySelectorAll('.nav-item').forEach(el => {
        if (el.getAttribute('data-tab') === tabId) {
            el.classList.add('active');
        } else {
            el.classList.remove('active');
        }
    });

    // Update tab panes
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.add('hidden');
    });
    const targetPane = document.getElementById(`tab-${tabId}`);
    if (targetPane) {
        targetPane.classList.remove('hidden');
    }

    // Update Header Titles
    const titleEl = document.getElementById('page-title');
    const subtitleEl = document.getElementById('page-subtitle');
    if (titleEl && subtitleEl) {
        switch (tabId) {
            case 'dashboard':
                titleEl.textContent = 'Dashboard Overview';
                subtitleEl.textContent = 'Monitor your daily wellness goals and active timers.';
                break;
            case 'hydration':
                titleEl.textContent = 'Hydration Reminder';
                subtitleEl.textContent = 'Configure water intake targets and reminder frequency.';
                break;
            case 'rest':
                titleEl.textContent = 'Rest & Eye Strain Reminder';
                subtitleEl.textContent = 'Set intervals for standing up, physical movement, and 20-20-20 eye rest.';
                break;
            case 'settings':
                titleEl.textContent = 'Settings & Tunes Configuration';
                subtitleEl.textContent = 'Customize individual audio tones and global notification preferences.';
                break;
        }
    }
}

/* ==========================================
   2. Apple Watch Circular Clocks Initialization
   ========================================== */
function initCircularClocks() {
    // Hydration Clock
    initAppleClock('clock-hydro', (val) => {
        appState.settings.hydrationIntervalMinutes = val;
        const disp = document.getElementById('display-hydro-interval');
        if (disp) disp.textContent = `${val} mins`;
        const tbl = document.getElementById('table-hydro-interval');
        if (tbl) tbl.textContent = val;
        resetIndividualTimer('hydration');
    });

    // Standing Rest Clock
    initAppleClock('clock-rest', (val) => {
        appState.settings.standingIntervalMinutes = val;
        const disp = document.getElementById('display-rest-interval');
        if (disp) disp.textContent = `${val} mins`;
        const tbl = document.getElementById('table-rest-interval');
        if (tbl) tbl.textContent = val;
        resetIndividualTimer('standing');
    });

    // Eye Strain Clock
    initAppleClock('clock-eye', (val) => {
        appState.settings.eyeStrainIntervalMinutes = val;
        const disp = document.getElementById('display-eye-interval');
        if (disp) disp.textContent = `${val} mins`;
        const tbl = document.getElementById('table-eye-interval');
        if (tbl && appState.settings.enableEyeStrainReminder) tbl.textContent = `${val} mins`;
        resetIndividualTimer('eyeStrain');
    });
}

/* ==========================================
   3. Backend Sync & State Loading
   ========================================== */
async function loadStateFromBackendOrLocal() {
    try {
        const res = await fetch('/api/reminders/state');
        if (res.ok) {
            const data = await res.json();
            appState = data;
            console.log("Synchronized state with ASP.NET Core backend:", appState);
        }
    } catch (e) {
        console.log("Running in standalone browser demo mode (Local State).");
    }

    // Sync timers with loaded settings
    resetIndividualTimer('hydration');
    resetIndividualTimer('standing');
    resetIndividualTimer('eyeStrain');
    renderAllViews();
}

function renderAllViews() {
    renderDashboard();
    renderHydrationSetup();
    renderRestSetup();
    renderSettingsTab();
    updateMasterStatusVisuals();
}

/* ==========================================
   4. Rendering Functions
   ========================================== */
function renderDashboard() {
    const { settings, todayHydration } = appState;
    
    // Water stats
    const waterCurr = document.getElementById('dash-water-current');
    const waterTarg = document.getElementById('dash-water-target');
    const waterProg = document.getElementById('dash-water-progress');
    if (waterCurr) waterCurr.textContent = todayHydration.totalGlassesDrank;
    if (waterTarg) waterTarg.textContent = todayHydration.targetGlasses;
    if (waterProg) waterProg.style.width = `${todayHydration.progressPercentage}%`;

    // Table stats
    const tHydroPer = document.getElementById('table-hydro-per');
    const tHydroDaily = document.getElementById('table-hydro-daily');
    const tHydroTune = document.getElementById('table-hydro-tune');
    if (tHydroPer) tHydroPer.textContent = settings.glassesPerReminder;
    if (tHydroDaily) tHydroDaily.textContent = settings.dailyTargetGlasses;
    if (tHydroTune) tHydroTune.textContent = getTuneName(settings.hydrationTune);

    const tRestTune = document.getElementById('table-rest-tune');
    if (tRestTune) tRestTune.textContent = getTuneName(settings.standingTune);

    const tEyeInterval = document.getElementById('table-eye-interval');
    const tEyeTune = document.getElementById('table-eye-tune');
    const tEyeStatus = document.getElementById('table-eye-status');
    if (tEyeInterval) tEyeInterval.textContent = settings.enableEyeStrainReminder ? `${settings.eyeStrainIntervalMinutes} mins` : "Unified with Rest";
    if (tEyeTune) tEyeTune.textContent = settings.enableEyeStrainReminder ? getTuneName(settings.eyeStrainTune) : "(Uses Rest Tune)";
    if (tEyeStatus) {
        tEyeStatus.className = `status-badge ${settings.enableEyeStrainReminder ? "enabled" : "unified"}`;
        tEyeStatus.textContent = settings.enableEyeStrainReminder ? "Independent" : "Unified";
    }
}

function renderHydrationSetup() {
    const { settings, todayHydration } = appState;
    const inpPer = document.getElementById('input-hydro-per');
    const inpDaily = document.getElementById('input-hydro-daily');
    if (inpPer) inpPer.value = settings.glassesPerReminder;
    if (inpDaily) inpDaily.value = settings.dailyTargetGlasses;

    // Update Water Glasses Visual Grid
    const grid = document.getElementById('glasses-grid');
    if (grid) {
        let gridHTML = '';
        const target = todayHydration.targetGlasses;
        const drank = todayHydration.totalGlassesDrank;
        for (let i = 1; i <= target; i++) {
            const isFilled = i <= drank;
            gridHTML += `
                <div class="water-glass-icon ${isFilled ? 'filled' : ''}" title="Glass #${i}">
                    <div class="glass-water-level"></div>
                </div>
            `;
        }
        grid.innerHTML = gridHTML;
    }
}

function renderRestSetup() {
    const { settings } = appState;
    const checkEye = document.getElementById('check-enable-eye');
    const eyeControls = document.getElementById('eye-independent-controls');
    const triangle = document.getElementById('eye-dropdown-triangle');
    const body = document.getElementById('eye-strain-body');
    const selectEyeTune = document.getElementById('select-eye-tune');

    if (checkEye) checkEye.checked = settings.enableEyeStrainReminder;
    if (eyeControls) {
        if (settings.enableEyeStrainReminder) {
            eyeControls.classList.remove('disabled-opacity');
        } else {
            eyeControls.classList.add('disabled-opacity');
        }
    }
    if (selectEyeTune) {
        selectEyeTune.disabled = !settings.enableEyeStrainReminder;
    }
}

function renderSettingsTab() {
    const { settings } = appState;
    const sHydro = document.getElementById('select-hydro-tune');
    const sRest = document.getElementById('select-rest-tune');
    const sEye = document.getElementById('select-eye-tune');
    const cSound = document.getElementById('check-sound-enabled');
    const cNotif = document.getElementById('check-notif-enabled');

    if (sHydro) sHydro.value = settings.hydrationTune;
    if (sRest) sRest.value = settings.standingTune;
    if (sEye) sEye.value = settings.eyeStrainTune;
    if (cSound) cSound.checked = settings.soundEnabled;
    if (cNotif) cNotif.checked = settings.desktopNotificationsEnabled;
}

function getTuneName(id) {
    const t = appState.availableTunes.find(x => x.id === id);
    return t ? t.name : id;
}

/* ==========================================
   5. Interactive Controls & Actions
   ========================================== */
function adjustInput(inputId, delta, min, max) {
    const el = document.getElementById(inputId);
    if (!el) return;
    let val = parseInt(el.value) || min;
    val = Math.max(min, Math.min(max, val + delta));
    el.value = val;

    if (inputId === 'input-hydro-per') {
        appState.settings.glassesPerReminder = val;
    } else if (inputId === 'input-hydro-daily') {
        appState.settings.dailyTargetGlasses = val;
        appState.todayHydration.targetGlasses = val;
        appState.todayHydration.progressPercentage = Math.min(100, Math.round((appState.todayHydration.totalGlassesDrank / val) * 100 * 10) / 10);
    }
    renderDashboard();
    renderHydrationSetup();
}

function toggleEyeStrainSection() {
    const triangle = document.getElementById('eye-dropdown-triangle');
    const body = document.getElementById('eye-strain-body');
    if (!triangle || !body) return;

    const isOpen = triangle.classList.contains('open');
    if (isOpen) {
        triangle.classList.remove('open');
        body.classList.add('collapsed-section');
    } else {
        triangle.classList.add('open');
        body.classList.remove('collapsed-section');
    }
}

function onEyeStrainToggleChanged(isChecked) {
    appState.settings.enableEyeStrainReminder = isChecked;
    renderRestSetup();
    renderDashboard();
    resetIndividualTimer('eyeStrain');
}

async function logHydrationDrink(glassesCount = 1) {
    appState.todayHydration.totalGlassesDrank += glassesCount;
    const target = appState.todayHydration.targetGlasses;
    appState.todayHydration.progressPercentage = Math.min(100, Math.round((appState.todayHydration.totalGlassesDrank / target) * 100 * 10) / 10);
    
    renderDashboard();
    renderHydrationSetup();

    // Sync with backend if available
    try {
        await fetch(`/api/reminders/hydration/log?glasses=${glassesCount}`, { method: 'POST' });
    } catch (e) {}

    // Show visual confirmation
    const btn = event ? event.target : null;
    if (btn) {
        const origText = btn.textContent;
        btn.textContent = '✓ Logged!';
        btn.classList.add('btn-success');
        setTimeout(() => {
            btn.textContent = origText;
            btn.classList.remove('btn-success');
        }, 1500);
    }
}

async function resetHydrationLog() {
    if (!confirm("Are you sure you want to reset today's water intake log to 0?")) return;
    appState.todayHydration.totalGlassesDrank = 0;
    appState.todayHydration.progressPercentage = 0;
    renderDashboard();
    renderHydrationSetup();

    try {
        await fetch('/api/reminders/hydration/reset', { method: 'POST' });
    } catch (e) {}
}

async function saveHydrationSettings() {
    await saveAllSettings();
    alert("Hydration reminder preferences and targets saved successfully!");
}

async function saveRestSettings() {
    await saveAllSettings();
    alert("Standing & Eye Strain reminder preferences saved successfully!");
}

async function saveAllSettings() {
    const sHydro = document.getElementById('select-hydro-tune');
    const sRest = document.getElementById('select-rest-tune');
    const sEye = document.getElementById('select-eye-tune');
    const cSound = document.getElementById('check-sound-enabled');
    const cNotif = document.getElementById('check-notif-enabled');

    if (sHydro) appState.settings.hydrationTune = sHydro.value;
    if (sRest) appState.settings.standingTune = sRest.value;
    if (sEye) appState.settings.eyeStrainTune = sEye.value;
    if (cSound) appState.settings.soundEnabled = cSound.checked;
    if (cNotif) appState.settings.desktopNotificationsEnabled = cNotif.checked;

    renderDashboard();
    renderSettingsTab();

    try {
        await fetch('/api/reminders/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(appState.settings)
        });
    } catch (e) {}
}

function previewTune(tuneId) {
    if (window.audioEngine) {
        window.audioEngine.playTune(tuneId);
    }
}

function requestNotificationPermission() {
    if ("Notification" in window) {
        Notification.requestPermission().then(permission => {
            if (permission !== "granted") {
                alert("Desktop notifications were disabled by browser preferences.");
            }
        });
    }
}

/* ==========================================
   6. Wellness Timer Engine & Live Alerts
   ========================================== */
function toggleMasterRunning() {
    appState.areRemindersRunning = !appState.areRemindersRunning;
    updateMasterStatusVisuals();

    if (appState.areRemindersRunning) {
        // Ensure Web Audio context is resumed on user click
        if (window.audioEngine) window.audioEngine.ensureResumed();
        // Reset timers to current interval values when started
        resetIndividualTimer('hydration');
        resetIndividualTimer('standing');
        resetIndividualTimer('eyeStrain');
    }

    try {
        fetch(`/api/reminders/toggle?forceState=${appState.areRemindersRunning}`, { method: 'POST' });
    } catch (e) {}
}

function updateMasterStatusVisuals() {
    const isRunning = appState.areRemindersRunning;
    const masterBtn = document.getElementById('master-toggle-btn');
    const dot = document.getElementById('global-status-dot');
    const statusText = document.querySelector('.status-text');
    const dashStatus = document.getElementById('dash-system-status');
    const dashNextType = document.getElementById('dash-next-type');

    if (isRunning) {
        if (masterBtn) {
            masterBtn.classList.add('running');
            masterBtn.innerHTML = `<span class="btn-icon">⏸</span><span class="btn-text">Pause Reminders</span>`;
        }
        if (dot) dot.className = 'dot running';
        if (statusText) statusText.textContent = 'Reminders Active';
        if (dashStatus) dashStatus.textContent = 'Active / Monitoring';
        if (dashNextType) dashNextType.textContent = 'Counting down...';
    } else {
        if (masterBtn) {
            masterBtn.classList.remove('running');
            masterBtn.innerHTML = `<span class="btn-icon">▶</span><span class="btn-text">Start Reminders</span>`;
        }
        if (dot) dot.className = 'dot paused';
        if (statusText) statusText.textContent = 'Reminders Paused';
        if (dashStatus) dashStatus.textContent = 'Paused / Idle';
        const timerEl = document.getElementById('dash-next-timer');
        if (timerEl) timerEl.textContent = '--:--';
        if (dashNextType) dashNextType.textContent = 'Click Start Reminders to begin';
    }
}

function resetIndividualTimer(type) {
    const { settings } = appState;
    if (type === 'hydration') {
        activeTimers.hydration = settings.hydrationIntervalMinutes * 60;
    } else if (type === 'standing') {
        activeTimers.standing = settings.standingIntervalMinutes * 60;
    } else if (type === 'eyeStrain') {
        activeTimers.eyeStrain = settings.eyeStrainIntervalMinutes * 60;
    }
}

function startTimerEngine() {
    if (activeTimers.intervalId) clearInterval(activeTimers.intervalId);

    activeTimers.intervalId = setInterval(() => {
        if (!appState.areRemindersRunning) return;

        // Decrement active timers
        if (appState.settings.isHydrationEnabled) {
            activeTimers.hydration -= 1;
            if (activeTimers.hydration <= 0) {
                triggerAlarmModal('hydration');
                resetIndividualTimer('hydration');
            }
        }

        if (appState.settings.isStandingEnabled) {
            activeTimers.standing -= 1;
            if (activeTimers.standing <= 0) {
                if (!appState.settings.enableEyeStrainReminder) {
                    // Unified mode: trigger both standing and eye rest together!
                    triggerAlarmModal('combined');
                } else {
                    triggerAlarmModal('standing');
                }
                resetIndividualTimer('standing');
            }
        }

        if (appState.settings.enableEyeStrainReminder) {
            activeTimers.eyeStrain -= 1;
            if (activeTimers.eyeStrain <= 0) {
                triggerAlarmModal('eyeStrain');
                resetIndividualTimer('eyeStrain');
            }
        }

        updateNextTimerDisplay();
    }, 1000);
}

function updateNextTimerDisplay() {
    if (!appState.areRemindersRunning) return;

    let minSeconds = Infinity;
    let nextName = "None";

    if (appState.settings.isHydrationEnabled && activeTimers.hydration < minSeconds) {
        minSeconds = activeTimers.hydration;
        nextName = "Hydration Break";
    }
    if (appState.settings.isStandingEnabled && activeTimers.standing < minSeconds) {
        minSeconds = activeTimers.standing;
        nextName = appState.settings.enableEyeStrainReminder ? "Physical Rest & Stretch" : "Unified Rest & Eye Break";
    }
    if (appState.settings.enableEyeStrainReminder && activeTimers.eyeStrain < minSeconds) {
        minSeconds = activeTimers.eyeStrain;
        nextName = "Eye Rest (20-20-20)";
    }

    const timerEl = document.getElementById('dash-next-timer');
    const typeEl = document.getElementById('dash-next-type');

    if (minSeconds !== Infinity && timerEl && typeEl) {
        const mins = Math.floor(minSeconds / 60);
        const secs = minSeconds % 60;
        timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        typeEl.textContent = `Next: ${nextName}`;
    }
}

/* ==========================================
   7. Alarm Notifications & Modals
   ========================================== */
function triggerTestAlarm(type) {
    triggerAlarmModal(type);
}

function triggerAlarmModal(type) {
    activeTimers.currentAlarmType = type;
    const modal = document.getElementById('alarm-modal');
    const icon = document.getElementById('alarm-icon');
    const title = document.getElementById('alarm-title');
    const message = document.getElementById('alarm-message');
    const extra = document.getElementById('alarm-extra-content');
    const actionBtn = document.getElementById('alarm-action-btn');
    const snoozeBtn = document.getElementById('alarm-snooze-btn');

    if (!modal) return;

    let tuneToPlay = appState.settings.hydrationTune;
    let notifTitle = "VitalPulse Alert";
    let notifBody = "";

    if (type === 'hydration') {
        icon.textContent = "💧";
        title.textContent = "Time to Hydrate!";
        message.textContent = `Please drink ${appState.settings.glassesPerReminder} glass(es) of water (~${appState.settings.glassesPerReminder * 250}ml) to stay energized and healthy.`;
        extra.innerHTML = `
            <div class="mt-3">
                <button class="btn btn-primary w-100" onclick="logHydrationDrink(${appState.settings.glassesPerReminder}); closeAlarmModal();">
                    🥤 Drink & Log ${appState.settings.glassesPerReminder} Glass(es)
                </button>
            </div>
        `;
        actionBtn.textContent = "Done Without Logging";
        tuneToPlay = appState.settings.hydrationTune;
        notifTitle = "💧 Hydration Reminder";
        notifBody = `Time to drink ${appState.settings.glassesPerReminder} glass(es) of water!`;
    } 
    else if (type === 'standing') {
        icon.textContent = "🚶‍♂️";
        title.textContent = "Time to Stand Up & Move!";
        message.textContent = "You've been sitting for a while. Stand up, walk around for a minute, and do some light posture stretching.";
        extra.innerHTML = "";
        actionBtn.textContent = "Completed Break";
        tuneToPlay = appState.settings.standingTune;
        notifTitle = "🚶‍♂️ Physical Rest Reminder";
        notifBody = "Time to stand up, stretch your legs, and relieve posture strain.";
    } 
    else if (type === 'eyeStrain') {
        icon.textContent = "👁️";
        title.textContent = "Eye Strain Rest (20-20-20 Rule)";
        message.textContent = "Look away from your screen! Focus on an object at least 20 feet away for 20 seconds, and blink 10 times deeply.";
        extra.innerHTML = `
            <div class="timer-display-box mt-3" style="padding: 12px;">
                <span class="stat-subtext">20-Second Ocular Relaxation Timer</span>
                <div id="eye-countdown-big" class="time-big" style="font-size: 28px;">20s</div>
            </div>
        `;
        actionBtn.textContent = "Eyes Rested";
        tuneToPlay = appState.settings.eyeStrainTune;
        notifTitle = "👁️ Eye Rest Reminder";
        notifBody = "Look at an object 20 feet away for 20 seconds!";
        startEyeRelaxTimer();
    } 
    else if (type === 'combined') {
        icon.textContent = "🧘";
        title.textContent = "Complete Body & Eye Rest Break!";
        message.textContent = "Unified Break: Stand up, stretch your body, AND focus your eyes on a distant object 20 feet away for 20 seconds!";
        extra.innerHTML = `
            <div class="info-alert mt-3 text-left">
                <span>🌟 <strong>Unified Alert Mode:</strong> Triggered simultaneously because independent eye rest is disabled. Using your configured Standing Tune!</span>
            </div>
        `;
        actionBtn.textContent = "Completed Comprehensive Break";
        // Unified mode: "if this setting is enabled the reminder tune for the original restreminder is set as default for the complete reminder"
        tuneToPlay = appState.settings.standingTune;
        notifTitle = "🧘 Complete Wellness Break";
        notifBody = "Stand up, stretch, and focus your eyes on a distant object!";
    }

    // Play synthesized audio alert
    if (appState.settings.soundEnabled && window.audioEngine) {
        window.audioEngine.playTune(tuneToPlay);
    }

    // Show Desktop Notification
    if (appState.settings.desktopNotificationsEnabled && "Notification" in window && Notification.permission === "granted") {
        try {
            new Notification(notifTitle, { body: notifBody, icon: "💧" });
        } catch (e) {}
    }

    // Show modal
    modal.classList.remove('hidden');

    actionBtn.onclick = () => { closeAlarmModal(); };
    snoozeBtn.onclick = () => { snoozeCurrentAlarm(); };
}

function closeAlarmModal() {
    const modal = document.getElementById('alarm-modal');
    if (modal) modal.classList.add('hidden');
    if (window.eyeRelaxInterval) clearInterval(window.eyeRelaxInterval);
}

function snoozeCurrentAlarm() {
    closeAlarmModal();
    const type = activeTimers.currentAlarmType;
    if (type === 'hydration') activeTimers.hydration = 5 * 60;
    else if (type === 'standing') activeTimers.standing = 5 * 60;
    else if (type === 'eyeStrain') activeTimers.eyeStrain = 5 * 60;
    else if (type === 'combined') activeTimers.standing = 5 * 60;
    alert("Reminder snoozed for 5 minutes.");
}

function startEyeRelaxTimer() {
    let count = 20;
    if (window.eyeRelaxInterval) clearInterval(window.eyeRelaxInterval);
    window.eyeRelaxInterval = setInterval(() => {
        count -= 1;
        const el = document.getElementById('eye-countdown-big');
        if (el) el.textContent = `${Math.max(0, count)}s`;
        if (count <= 0) {
            clearInterval(window.eyeRelaxInterval);
            if (el) el.textContent = "✓ Complete!";
            if (window.audioEngine && appState.settings.soundEnabled) {
                window.audioEngine.playTune('digital-beep');
            }
        }
    }, 1000);
}
