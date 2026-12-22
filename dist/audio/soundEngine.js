// Procedural GBA-inspired 4-channel Web Audio chiptune engine (no external audio assets required)
const NOTE_FREQ = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5
};
const TRACKS = {
    title: {
        tempoMs: 210,
        waveLead: 'square',
        waveBass: 'triangle',
        lead: ['G4', 'C5', 'E5', 'G5', 'F5', 'E5', 'D5', null, 'E5', 'D5', 'C5', 'A4', 'B4', 'C5', 'D5', null],
        bass: ['C3', null, 'G3', null, 'F3', null, 'G3', null, 'A3', null, 'F3', null, 'G3', null, 'G3', null]
    },
    overworld: {
        // Cheerful Pallet/Cerulean-inspired British market-town stroll melody
        tempoMs: 185,
        waveLead: 'square',
        waveBass: 'triangle',
        lead: [
            'C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5', null,
            'A4', 'C5', 'D5', 'F5', 'E5', 'D5', 'C5', null,
            'G4', 'A4', 'B4', 'D5', 'C5', 'E5', 'G5', 'E5',
            'F5', 'E5', 'D5', 'C5', 'D5', 'B4', 'C5', null
        ],
        bass: [
            'C3', null, 'G3', null, 'C3', null, 'G3', null,
            'F3', null, 'C3', null, 'G3', null, 'C3', null,
            'G3', null, 'D3', null, 'A3', null, 'E3', null,
            'F3', null, 'G3', null, 'G3', null, 'C3', null
        ]
    },
    shop: {
        // Bouncy Poké Mart / boutique chime loop
        tempoMs: 170,
        waveLead: 'triangle',
        waveBass: 'sine',
        lead: ['E5', 'G5', 'A5', 'G5', 'E5', 'C5', 'D5', null, 'F5', 'A5', 'G5', 'E5', 'D5', 'E5', 'C5', null],
        bass: ['C3', 'G3', 'C3', 'G3', 'A3', 'E3', 'G3', null, 'F3', 'C3', 'G3', 'E3', 'G3', 'D3', 'C3', null]
    },
    pub: {
        // Cozy Warwickshire folk jig
        tempoMs: 165,
        waveLead: 'triangle',
        waveBass: 'triangle',
        lead: ['D5', 'Fs5', 'A5', 'G5', 'Fs5', 'E5', 'D5', 'A4', 'B4', 'D5', 'G5', 'Fs5', 'E5', 'D5', 'E5', null],
        bass: ['D3', null, 'A3', null, 'G3', null, 'D3', null, 'G3', null, 'D3', null, 'A3', null, 'D3', null]
    },
    museum: {
        // Serene Pewter Museum / St Andrew's church atmosphere
        tempoMs: 260,
        waveLead: 'sine',
        waveBass: 'triangle',
        lead: ['C5', null, 'E5', 'G5', 'F5', null, 'E5', 'D5', 'E5', null, 'C5', 'A4', 'B4', null, 'C5', null],
        bass: ['C3', null, 'E3', null, 'F3', null, 'G3', null, 'A3', null, 'F3', null, 'G3', null, 'C3', null]
    },
    mall: {
        // Upbeat Celadon Department Store / Rugby Central theme
        tempoMs: 160,
        waveLead: 'square',
        waveBass: 'triangle',
        lead: ['G4', 'C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5', 'A4', 'D5', 'E5', 'F5', 'E5', 'D5', 'C5', null],
        bass: ['C3', 'G3', 'E3', 'G3', 'C3', 'G3', 'E3', 'G3', 'F3', 'C3', 'D3', 'A3', 'G3', 'B3', 'C3', null]
    },
    park: {
        // Gentle Caldecott Park breeze
        tempoMs: 220,
        waveLead: 'triangle',
        waveBass: 'sine',
        lead: ['G4', 'B4', 'D5', 'G5', 'Fs5', 'E5', 'D5', null, 'E5', 'D5', 'B4', 'A4', 'B4', 'G4', null, null],
        bass: ['G3', null, 'D3', null, 'E3', null, 'B3', null, 'C3', null, 'D3', null, 'G3', null, 'D3', null]
    },
    battle: {
        // Energetic GBA Wild Encounter battle beat
        tempoMs: 120,
        waveLead: 'square',
        waveBass: 'sawtooth',
        lead: ['E5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'E5', 'C5', 'D5', 'E5', 'G5', 'A5', 'B5', 'A5', 'G5'],
        bass: ['E3', 'E3', 'G3', 'E3', 'D3', 'D3', 'A3', 'D3', 'C3', 'C3', 'G3', 'C3', 'D3', 'E3', 'G3', 'E3']
    }
};
export class SoundEngine {
    ctx = null;
    enabled = true;
    currentTheme = null;
    stepIdx = 0;
    timer = null;
    unlocked = false;
    unlock() {
        if (this.unlocked)
            return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            if (this.ctx.state === 'suspended') {
                void this.ctx.resume();
            }
            this.unlocked = true;
            if (this.currentTheme && this.enabled) {
                this.startLoop();
            }
        }
        catch {
            this.enabled = false;
        }
    }
    isEnabled() {
        return this.enabled;
    }
    toggle() {
        this.enabled = !this.enabled;
        if (!this.enabled) {
            this.stopLoop();
        }
        else {
            this.unlock();
            if (this.currentTheme)
                this.startLoop();
        }
        return this.enabled;
    }
    setTheme(theme) {
        if (this.currentTheme === theme && this.timer !== null)
            return;
        this.currentTheme = theme;
        this.stepIdx = 0;
        this.stopLoop();
        if (this.enabled && this.unlocked) {
            this.startLoop();
        }
    }
    stopLoop() {
        if (this.timer !== null) {
            window.clearInterval(this.timer);
            this.timer = null;
        }
    }
    startLoop() {
        this.stopLoop();
        if (!this.currentTheme || !this.enabled || !this.ctx)
            return;
        const track = TRACKS[this.currentTheme];
        this.timer = window.setInterval(() => {
            if (!this.enabled || !this.ctx || this.ctx.state !== 'running')
                return;
            const i = this.stepIdx % track.lead.length;
            const leadNote = track.lead[i];
            const bassNote = track.bass[i % track.bass.length];
            if (leadNote && NOTE_FREQ[leadNote]) {
                this.playTone(NOTE_FREQ[leadNote], track.tempoMs / 1000 * 0.78, track.waveLead, 0.032);
            }
            if (bassNote && NOTE_FREQ[bassNote]) {
                this.playTone(NOTE_FREQ[bassNote], track.tempoMs / 1000 * 0.85, track.waveBass, 0.028);
            }
            this.stepIdx++;
        }, track.tempoMs);
    }
    playTone(freq, duration, type, volume, delay = 0) {
        if (!this.ctx || !this.enabled)
            return;
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
    }
    playSfx(kind) {
        if (!this.enabled)
            return;
        this.unlock();
        if (!this.ctx)
            return;
        switch (kind) {
            case 'blip':
                this.playTone(680, 0.035, 'square', 0.035);
                break;
            case 'select':
                this.playTone(587, 0.05, 'square', 0.045);
                this.playTone(880, 0.06, 'square', 0.045, 0.045);
                break;
            case 'door':
                this.playTone(320, 0.07, 'triangle', 0.06);
                this.playTone(460, 0.08, 'triangle', 0.06, 0.06);
                this.playTone(640, 0.11, 'square', 0.04, 0.12);
                break;
            case 'bump':
                this.playTone(115, 0.07, 'triangle', 0.065);
                break;
            case 'buy':
                this.playTone(523.25, 0.07, 'square', 0.05);
                this.playTone(659.25, 0.07, 'square', 0.05, 0.07);
                this.playTone(1046.5, 0.14, 'square', 0.055, 0.14);
                break;
            case 'stamp':
                this.playTone(523.25, 0.08, 'square', 0.055);
                this.playTone(659.25, 0.08, 'square', 0.055, 0.08);
                this.playTone(783.99, 0.08, 'square', 0.055, 0.16);
                this.playTone(1046.5, 0.22, 'square', 0.06, 0.24);
                break;
            case 'heal':
                this.playTone(440, 0.09, 'triangle', 0.06);
                this.playTone(554.37, 0.09, 'triangle', 0.06, 0.1);
                this.playTone(659.25, 0.09, 'triangle', 0.06, 0.2);
                this.playTone(880, 0.22, 'triangle', 0.065, 0.3);
                break;
            case 'hit':
                this.playTone(180, 0.06, 'sawtooth', 0.06);
                this.playTone(110, 0.08, 'sawtooth', 0.05, 0.05);
                break;
            case 'catch':
                this.playTone(392, 0.1, 'square', 0.055);
                this.playTone(523.25, 0.1, 'square', 0.055, 0.12);
                this.playTone(659.25, 0.1, 'square', 0.055, 0.24);
                this.playTone(783.99, 0.28, 'square', 0.06, 0.36);
                break;
        }
    }
}
