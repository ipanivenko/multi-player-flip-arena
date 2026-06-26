export class SoundEffect {
    constructor() {
        // We create one context for the whole class to share
        this.context = new (window.AudioContext || window.webkitAudioContext)();
    }

    play(type) {
        // Ensure context is active (browsers suspend audio until a click occurs)
        if (this.context.state === 'suspended') {
            this.context.resume();
        }

        switch (type) {
            case 'warning':
                this.#playWarnSound();
                break;
            case 'start':
                this.#playStartSound();
                break;
            case 'flip':
                this.#playFlipSound();
                break;
            case 'pause':
                this.#playPauseSound();
                break;
            case 'resume':
                this.#playResumeSound();
                break;
            case 'quit':
                this.#playQuitSound();
                break;
            case 'win':
                this.#playWinSound();
                break;
            default:
                console.warn(`Sound type ${type} not recognized`);
        }
    }

    #playWarnSound() {
        // Safety: AudioContext may be suspended until user interaction
        if (!this.context) return;

        const now = this.context.currentTime;

        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        // Square wave = clear UI warning tone
        osc.type = "square";

        // Two-step pitch: attention grab
        osc.frequency.setValueAtTime(880, now);          // A5
        osc.frequency.linearRampToValueAtTime(660, now + 0.15); // E5

        // Volume envelope (quick beep)
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.start(now);
        osc.stop(now + 0.2);
    }


    #playStartSound() {
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, this.context.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, this.context.currentTime + 0.6);

        gain.gain.setValueAtTime(0.2, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + 0.6);

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.start();
        osc.stop(this.context.currentTime + 0.6);
    }

    // Private method for the Flip sound (A short "Blip")
    #playFlipSound() {
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.type = 'sine';
        // Randomize pitch slightly for the "Arena" feel
        const freq = 400 + Math.random() * 50;
        osc.frequency.setValueAtTime(freq, this.context.currentTime);

        gain.gain.setValueAtTime(0.1, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.start();
        osc.stop(this.context.currentTime + 0.1);
    }

    #playWinSound() {
        // A "Fanfare" effect using two oscillators for a richer sound
        const notes = [440, 554.37, 659.25]; // A Major Chord (A, C#, E)

        notes.forEach((freq, index) => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();

            osc.type = 'sine';
            // Stagger the notes slightly for a "strum" effect
            const startTime = this.context.currentTime + (index * 0.1);

            osc.frequency.setValueAtTime(freq, startTime);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.5, startTime + 0.8);

            gain.gain.setValueAtTime(0.1, startTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.8);

            osc.connect(gain);
            gain.connect(this.context.destination);

            osc.start(startTime);
            osc.stop(startTime + 0.8);
        });
    }

    #playPauseSound() {
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.type = 'triangle';
        // Slide DOWN from 400Hz to 200Hz
        osc.frequency.setValueAtTime(400, this.context.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, this.context.currentTime + 0.2);

        gain.gain.setValueAtTime(0.1, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + 0.2);

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.start();
        osc.stop(this.context.currentTime + 0.2);
    }

    #playResumeSound() {
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.type = 'sine';
        // Quick "Blip" UP from 200Hz to 500Hz
        osc.frequency.setValueAtTime(200, this.context.currentTime);
        osc.frequency.exponentialRampToValueAtTime(500, this.context.currentTime + 0.1);

        gain.gain.setValueAtTime(0.1, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.start();
        osc.stop(this.context.currentTime + 0.1);
    }

    #playQuitSound() {
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        // Sawtooth sounds more "mechanical/buzzing" - good for an exit/quit
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, this.context.currentTime);
        osc.frequency.linearRampToValueAtTime(50, this.context.currentTime + 0.4);

        gain.gain.setValueAtTime(0.1, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + 0.4);

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.start();
        osc.stop(this.context.currentTime + 0.4);
    }
}

const SFX = new SoundEffect();
export default SFX;