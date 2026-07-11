/**
 * VitalPulse - Apple Watch Style Circular Clock Dial Component
 * Interactive time interval selector with 5-minute steps and major quarter markings.
 */

class AppleWatchClock {
    constructor(elementId, options = {}) {
        this.container = typeof elementId === 'string' ? document.getElementById(elementId) : elementId;
        if (!this.container) return;

        this.min = options.min || parseInt(this.container.dataset.min) || 5;
        this.max = options.max || parseInt(this.container.dataset.max) || 120;
        this.step = options.step || parseInt(this.container.dataset.step) || 5;
        this.value = options.value || parseInt(this.container.dataset.val) || 45;
        this.onChange = options.onChange || null;

        this.centerX = 130;
        this.centerY = 130;
        this.radius = 100;

        this.isDragging = false;
        this.init();
    }

    init() {
        this.renderSVG();
        this.setupEvents();
        this.updateVisuals(this.value, false);
    }

    formatTimeLabel(minutes) {
        if (minutes < 60) {
            return `${minutes} mins`;
        } else if (minutes === 60) {
            return `1 hr`;
        } else if (minutes === 120) {
            return `2 hrs`;
        } else {
            const hrs = Math.floor(minutes / 60);
            const mins = minutes % 60;
            return `${hrs}h ${mins}m`;
        }
    }

    formatQuarterLabel(minutes) {
        if (minutes < 60) return `${minutes}m`;
        if (minutes === 60) return `1h`;
        if (minutes === 120) return `2h`;
        const hrs = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hrs}h${mins}`;
    }

    renderSVG() {
        let ticksHTML = '';
        let labelsHTML = '';

        // Generate 24 ticks around the circle (every 5 mins from 5 to 120)
        for (let m = 5; m <= 120; m += 5) {
            const angleDeg = ((m / 120) * 360) - 90;
            const angleRad = (angleDeg * Math.PI) / 180;

            const isQuarter = (m % 15 === 0);
            const tickLen = isQuarter ? 14 : 7;
            const tickClass = isQuarter ? 'clock-tick quarter-tick' : 'clock-tick';

            const x1 = this.centerX + (this.radius - tickLen) * Math.cos(angleRad);
            const y1 = this.centerY + (this.radius - tickLen) * Math.sin(angleRad);
            const x2 = this.centerX + this.radius * Math.cos(angleRad);
            const y2 = this.centerY + this.radius * Math.sin(angleRad);

            ticksHTML += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${tickClass}" />`;

            if (isQuarter) {
                const labelRadius = this.radius - 26;
                const lx = this.centerX + labelRadius * Math.cos(angleRad);
                const ly = this.centerY + labelRadius * Math.sin(angleRad);
                labelsHTML += `<text x="${lx}" y="${ly}" class="clock-label">${this.formatQuarterLabel(m)}</text>`;
            }
        }

        const circumference = 2 * Math.PI * this.radius;

        this.container.innerHTML = `
            <svg viewBox="0 0 260 260" class="clock-svg">
                <!-- Background Ring -->
                <circle cx="${this.centerX}" cy="${this.centerY}" r="${this.radius}" class="clock-bg-ring" />
                
                <!-- Progress Ring -->
                <circle cx="${this.centerX}" cy="${this.centerY}" r="${this.radius}" 
                        class="clock-progress-ring" 
                        stroke-dasharray="${circumference}" 
                        stroke-dashoffset="${circumference}" 
                        transform="rotate(-90 ${this.centerX} ${this.centerY})" />
                
                <!-- Ticks & Labels -->
                <g class="clock-ticks-group">
                    ${ticksHTML}
                    ${labelsHTML}
                </g>
                
                <!-- Draggable Handle -->
                <circle cx="${this.centerX}" cy="${this.centerY - this.radius}" r="12" class="clock-handle" />
                
                <!-- Center Text Display -->
                <g class="clock-center-text-group">
                    <text x="${this.centerX}" y="${this.centerY - 6}" text-anchor="middle" class="clock-val-display">${this.formatTimeLabel(this.value)}</text>
                    <text x="${this.centerX}" y="${this.centerY + 18}" text-anchor="middle" class="clock-sub-display">INTERVAL</text>
                </g>
            </svg>
        `;

        this.progressRing = this.container.querySelector('.clock-progress-ring');
        this.handle = this.container.querySelector('.clock-handle');
        this.valDisplay = this.container.querySelector('.clock-val-display');
        this.circumference = circumference;
    }

    setupEvents() {
        const svg = this.container.querySelector('.clock-svg');
        
        const onStart = (e) => {
            e.preventDefault();
            this.isDragging = true;
            this.updateFromEvent(e);
        };

        const onMove = (e) => {
            if (!this.isDragging) return;
            e.preventDefault();
            this.updateFromEvent(e);
        };

        const onEnd = () => {
            if (this.isDragging) {
                this.isDragging = false;
                if (this.onChange) {
                    this.onChange(this.value);
                }
            }
        };

        svg.addEventListener('mousedown', onStart);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onEnd);

        svg.addEventListener('touchstart', onStart, { passive: false });
        window.addEventListener('touchmove', onMove, { passive: false });
        window.addEventListener('touchend', onEnd);
    }

    updateFromEvent(e) {
        const rect = this.container.getBoundingClientRect();
        const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches && e.touches.length > 0 ? e.touches[0].clientY : e.clientY;

        const x = clientX - rect.left - rect.width / 2;
        const y = clientY - rect.top - rect.height / 2;

        let angleDeg = (Math.atan2(y, x) * 180) / Math.PI + 90;
        if (angleDeg < 0) angleDeg += 360;

        // Convert angle to minutes (0 to 120 mins)
        let rawMinutes = (angleDeg / 360) * 120;
        
        // Snap to step of 5
        let snappedMinutes = Math.round(rawMinutes / this.step) * this.step;
        
        // Clamp between min (5) and max (120)
        // Note: if user dragged very close to top (angle near 0), snapped might be 0 or 120.
        if (snappedMinutes <= 0) snappedMinutes = 120; // 0 degrees top represents 120 mins
        snappedMinutes = Math.max(this.min, Math.min(this.max, snappedMinutes));

        if (snappedMinutes !== this.value) {
            this.setValue(snappedMinutes);
        }
    }

    setValue(newValue, triggerCallback = true) {
        this.value = Math.max(this.min, Math.min(this.max, newValue));
        this.updateVisuals(this.value, triggerCallback);
    }

    updateVisuals(val, triggerCallback = true) {
        if (!this.valDisplay) return;

        this.valDisplay.textContent = this.formatTimeLabel(val);

        const progressFraction = val / 120;
        const offset = this.circumference * (1 - progressFraction);
        this.progressRing.style.strokeDashoffset = offset;

        const angleDeg = ((val / 120) * 360) - 90;
        const angleRad = (angleDeg * Math.PI) / 180;
        const hx = this.centerX + this.radius * Math.cos(angleRad);
        const hy = this.centerY + this.radius * Math.sin(angleRad);

        this.handle.setAttribute('cx', hx);
        this.handle.setAttribute('cy', hy);

        if (triggerCallback && this.onChange) {
            this.onChange(val);
        }
    }
}

// Global registry for initialized clocks
window.appleClocks = {};

function initAppleClock(elementId, onChangeCallback) {
    const el = document.getElementById(elementId);
    if (!el) return null;
    const clock = new AppleWatchClock(el, {
        onChange: onChangeCallback
    });
    window.appleClocks[elementId] = clock;
    return clock;
}

function setClockValue(elementId, val) {
    const clock = window.appleClocks[elementId];
    if (clock) {
        clock.setValue(val, true);
    }
}
