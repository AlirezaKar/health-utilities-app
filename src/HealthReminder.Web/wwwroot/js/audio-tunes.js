/**
 * VitalPulse - Web Audio API Melodic Tune Synthesizer
 * Generates custom polyphonic audio alerts without needing external sound files.
 */

class AudioTuneEngine {
    constructor() {
        this.ctx = null;
        this.init();
    }

    init() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.ctx = new AudioContext();
            }
        } catch (e) {
            console.warn("Web Audio API not supported in this browser.", e);
        }
    }

    ensureResumed() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    /**
     * Play a selected tune by ID
     * @param {string} tuneId 
     */
    playTune(tuneId) {
        this.ensureResumed();
        if (!this.ctx) return;

        switch (tuneId) {
            case 'zen-chime':
                this.playZenChime();
                break;
            case 'gentle-harp':
                this.playGentleHarp();
                break;
            case 'marimba-drop':
                this.playMarimbaDrop();
                break;
            case 'digital-beep':
                this.playDigitalBeep();
                break;
            case 'cosmic-wave':
                this.playCosmicWave();
                break;
            case 'morning-dew':
                this.playMorningDew();
                break;
            default:
                this.playZenChime();
                break;
        }
    }

    // 1. Zen Chime: Calm harmonic bell acoustic frequencies
    playZenChime() {
        const now = this.ctx.currentTime;
        const freqs = [528, 660, 792, 1056]; // 528Hz Solfeggio chord
        
        freqs.forEach((f, index) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now + index * 0.15);
            
            gain.gain.setValueAtTime(0, now + index * 0.15);
            gain.gain.linearRampToValueAtTime(0.2, now + index * 0.15 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.15 + 2.0);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now + index * 0.15);
            osc.stop(now + index * 0.15 + 2.0);
        });
    }

    // 2. Gentle Harp: Soothing ascending arpeggio
    playGentleHarp() {
        const now = this.ctx.currentTime;
        // C major pentatonic scale ascending and descending
        const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
        
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + idx * 0.12);
            
            gain.gain.setValueAtTime(0, now + idx * 0.12);
            gain.gain.linearRampToValueAtTime(0.25, now + idx * 0.12 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 1.2);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now + idx * 0.12);
            osc.stop(now + idx * 0.12 + 1.2);
        });
    }

    // 3. Marimba Drop: Crisp wooden percussion
    playMarimbaDrop() {
        const now = this.ctx.currentTime;
        const drops = [
            { f: 659.25, t: 0.0 },  // E5
            { f: 880.00, t: 0.15 }, // A5
            { f: 987.77, t: 0.30 }, // B5
            { f: 1318.51, t: 0.45 } // E6
        ];

        drops.forEach(note => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(note.f, now + note.t);
            
            gain.gain.setValueAtTime(0, now + note.t);
            gain.gain.linearRampToValueAtTime(0.35, now + note.t + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, now + note.t + 0.4);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now + note.t);
            osc.stop(now + note.t + 0.4);
        });
    }

    // 4. Digital Beep: Clean classic Apple Watch digital alert
    playDigitalBeep() {
        const now = this.ctx.currentTime;
        const beeps = [
            { f: 1046.50, t: 0.0, d: 0.08 },
            { f: 1046.50, t: 0.12, d: 0.08 },
            { f: 1318.51, t: 0.24, d: 0.25 }
        ];

        beeps.forEach(b => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'square';
            osc.frequency.setValueAtTime(b.f, now + b.t);
            
            gain.gain.setValueAtTime(0.12, now + b.t);
            gain.gain.setValueAtTime(0, now + b.t + b.d);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now + b.t);
            osc.stop(now + b.t + b.d + 0.02);
        });
    }

    // 5. Cosmic Wave: Ambient atmospheric synth sweep
    playCosmicWave() {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 1.2);
        osc.frequency.exponentialRampToValueAtTime(600, now + 2.0);
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start(now);
        osc.stop(now + 2.2);
    }

    // 6. Morning Dew: Bright cheerful morning chime
    playMorningDew() {
        const now = this.ctx.currentTime;
        const chord = [392.00, 493.88, 587.33, 783.99]; // G major chord
        
        chord.forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + idx * 0.08);
            
            gain.gain.setValueAtTime(0, now + idx * 0.08);
            gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.08 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 1.5);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now + idx * 0.08);
            osc.stop(now + idx * 0.08 + 1.5);
        });
    }
}

// Global synthesizer instance
window.audioEngine = new AudioTuneEngine();
