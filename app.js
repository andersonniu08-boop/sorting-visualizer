import init, { sort } from './pkg/sorting_visualizer.js';

const ALGORITHM_NAMES = {
    bubble: 'Bubble Sort',
    insertion: 'Insertion Sort',
    selection: 'Selection Sort',
    merge: 'Merge Sort',
    quick: 'Quick Sort',
    heap: 'Heap Sort',
};

const COLORS = {
    bar: '#484f58',
    compare: '#f0883e',
    compareAlt: '#e05d44',
    swap: '#d29922',
    swappable: '#db6d28',
    sorted: '#3fb950',
    pivot: '#bc8cff',
    highlight: '#58a6ff',
};

class VisualizerApp {
    constructor() {
        this.wasm = null;
        this.array = [];
        this.events = [];
        this.eventIndex = 0;
        this.playing = false;
        this.paused = false;
        this.sortedIndices = new Set();
        this.compareA = null;
        this.compareB = null;
        this.swapA = null;
        this.swapB = null;
        this.startTime = 0;
        this.elapsedMs = 0;
        this.animationId = null;
        this.frameCount = 0;

        this.canvas = document.getElementById('visualizer');
        this.ctx = this.canvas.getContext('2d');

        this.algorithmSelect = document.getElementById('algorithm');
        this.speedSlider = document.getElementById('speed');
        this.sizeSlider = document.getElementById('size');
        this.sizeValue = document.getElementById('size-value');
        this.btnShuffle = document.getElementById('btn-shuffle');
        this.btnStart = document.getElementById('btn-start');
        this.btnPause = document.getElementById('btn-pause');
        this.btnResume = document.getElementById('btn-resume');
        this.btnReset = document.getElementById('btn-reset');

        this.statAlgorithm = document.getElementById('stat-algorithm');
        this.statComparisons = document.getElementById('stat-comparisons');
        this.statMutations = document.getElementById('stat-mutations');
        this.statTime = document.getElementById('stat-time');
        this.statSize = document.getElementById('stat-size');
        this.statProgress = document.getElementById('stat-progress');

        this.bindEvents();
    }

    async initWasm() {
        await init();
        this.wasm = { sort };
    }

    bindEvents() {
        this.btnShuffle.addEventListener('click', () => this.shuffle());
        this.btnStart.addEventListener('click', () => this.start());
        this.btnPause.addEventListener('click', () => this.pause());
        this.btnResume.addEventListener('click', () => this.resume());
        this.btnReset.addEventListener('click', () => this.reset());
        this.sizeSlider.addEventListener('input', () => this.onSizeChange());
    }

    shuffle() {
        this.reset();
        const size = parseInt(this.sizeSlider.value);
        this.array = Array.from({ length: size }, (_, i) => i + 1);
        for (let i = size - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.array[i], this.array[j]] = [this.array[j], this.array[i]];
        }
        this.sortedIndices.clear();
        this.clearHighlights();
        this.resizeCanvas();
        this.draw();
        this.updateStats(0, 0, 0);
        this.statSize.textContent = size;
        this.statAlgorithm.textContent = ALGORITHM_NAMES[this.algorithmSelect.value];
        this.statProgress.textContent = '0%';
    }

    start() {
        const algorithm = this.algorithmSelect.value;

        if (this.array.length === 0) {
            this.shuffle();
        }

        this.resetState();

        const resultJson = this.wasm.sort(algorithm, [...this.array]);
        const result = JSON.parse(resultJson);
        this.events = result.events;
        this.initialStats = result.stats;

        this.playing = true;
        this.startTime = performance.now();
        this.btnStart.disabled = true;
        this.btnPause.disabled = false;
        this.btnResume.disabled = true;
        this.btnShuffle.disabled = true;
        this.algorithmSelect.disabled = true;
        this.sizeSlider.disabled = true;

        this.loop();
    }

    pause() {
        this.paused = true;
        this.btnPause.disabled = true;
        this.btnResume.disabled = false;
    }

    resume() {
        this.paused = false;
        this.btnPause.disabled = false;
        this.btnResume.disabled = true;
        this.startTime = performance.now() - this.elapsedMs;
        this.loop();
    }

    reset() {
        this.resetState();
        this.sortedIndices.clear();
        this.clearHighlights();
        this.playing = false;
        this.paused = false;
        this.elapsedMs = 0;
        this.eventIndex = 0;
        this.events = [];

        this.btnStart.disabled = false;
        this.btnPause.disabled = true;
        this.btnResume.disabled = true;
        this.btnShuffle.disabled = false;
        this.algorithmSelect.disabled = false;
        this.sizeSlider.disabled = false;

        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }

        this.draw();
        this.statTime.textContent = '0.00s';
        this.statComparisons.textContent = '0';
        this.statMutations.textContent = '0';
        this.statProgress.textContent = '0%';
    }

    resetState() {
        this.eventIndex = 0;
        this.frameCount = 0;
        this.elapsedMs = 0;
        this.compareA = null;
        this.compareB = null;
        this.swapA = null;
        this.swapB = null;

        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    onSizeChange() {
        const size = parseInt(this.sizeSlider.value);
        this.sizeValue.textContent = size;
        if (!this.playing) {
            this.shuffle();
        }
    }

    loop() {
        if (!this.playing || this.paused) return;

        const speed = parseInt(this.speedSlider.value);
        const eventsPerFrame = this.getEventsPerFrame(speed);

        let processed = 0;
        const total = this.events.length;

        for (let i = 0; i < eventsPerFrame && this.eventIndex < total; i++) {
            const event = this.events[this.eventIndex];
            this.processEvent(event);
            this.eventIndex++;
            processed++;
        }

        this.elapsedMs = performance.now() - this.startTime;

        if (this.eventIndex >= total) {
            this.playing = false;
            this.btnStart.disabled = true;
            this.btnPause.disabled = true;
            this.btnResume.disabled = true;
            this.btnShuffle.disabled = false;
            this.algorithmSelect.disabled = false;
            this.sizeSlider.disabled = false;
        }

        this.draw();
        this.updateStats(processed, this.eventIndex, total);

        this.animationId = requestAnimationFrame(() => this.loop());
    }

    getEventsPerFrame(speed) {
        return Math.max(1, Math.floor(speed / 5));
    }

    processEvent(event) {
        switch (event.type) {
            case 'compare':
                this.compareA = event.a;
                this.compareB = event.b;
                this.swapA = null;
                this.swapB = null;
                break;
            case 'swap':
                [this.array[event.a], this.array[event.b]] = [this.array[event.b], this.array[event.a]];
                this.compareA = null;
                this.compareB = null;
                this.swapA = event.a;
                this.swapB = event.b;
                break;
            case 'set':
                this.array[event.a] = event.val;
                this.compareA = null;
                this.compareB = null;
                this.swapA = event.a;
                this.swapB = null;
                break;
            case 'sorted':
                this.sortedIndices.add(event.a);
                break;
        }
    }

    clearHighlights() {
        this.compareA = null;
        this.compareB = null;
        this.swapA = null;
        this.swapB = null;
    }

    updateStats(processed, current, total) {
        const comparisons = this.initialStats
            ? Math.min(this.initialStats.comparisons, Math.floor(this.initialStats.comparisons * (current / total)))
            : 0;
        const mutations = this.initialStats
            ? Math.min(this.initialStats.swaps + this.initialStats.sets,
                Math.floor((this.initialStats.swaps + this.initialStats.sets) * (current / total)))
            : 0;

        this.statComparisons.textContent = comparisons.toLocaleString();
        this.statMutations.textContent = mutations.toLocaleString();
        this.statTime.textContent = (this.elapsedMs / 1000).toFixed(2) + 's';
        this.statProgress.textContent = total > 0 ? Math.floor((current / total) * 100) + '%' : '0%';
    }

    draw() {
        this.resizeCanvas();

        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const n = this.array.length;

        ctx.clearRect(0, 0, w, h);

        if (n === 0) return;

        const barWidth = (w / n) * 0.85;
        const gap = (w / n) * 0.15;
        const maxVal = Math.max(...this.array, 1);

        for (let i = 0; i < n; i++) {
            const x = i * (barWidth + gap) + gap / 2;
            const barH = (this.array[i] / maxVal) * h;
            const y = h - barH;

            let color = COLORS.bar;

            if (this.sortedIndices.has(i)) {
                color = COLORS.sorted;
            } else if (this.compareA === i || this.compareB === i) {
                color = i === this.compareA ? COLORS.compare : COLORS.compareAlt;
            }

            if (this.swapA === i || this.swapB === i) {
                color = COLORS.swap;
            }

            ctx.fillStyle = color;
            this.roundRect(ctx, x, y, barWidth, barH, 3);
            ctx.fill();
        }
    }

    roundRect(ctx, x, y, w, h, r) {
        if (w < 2 * r) r = w / 2;
        if (h < 2 * r) r = h / 2;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.arcTo(x + w, y, x + w, y + r, r);
        ctx.lineTo(x + w, y + h - r);
        ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
        ctx.lineTo(x + r, y + h);
        ctx.arcTo(x, y + h, x, y + h - r, r);
        ctx.lineTo(x, y + r);
        ctx.arcTo(x, y, x + r, y, r);
        ctx.closePath();
    }

    resizeCanvas() {
        const wrapper = this.canvas.parentElement;
        const rect = wrapper.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        const displayWidth = rect.width - 32;
        const displayHeight = wrapper.clientHeight - 32;

        if (this.canvas.width !== displayWidth * dpr ||
            this.canvas.height !== displayHeight * dpr) {
            this.canvas.width = displayWidth * dpr;
            this.canvas.height = displayHeight * dpr;
            this.canvas.style.width = displayWidth + 'px';
            this.canvas.style.height = displayHeight + 'px';
            this.ctx.scale(dpr, dpr);
            this.ctx.imageSmoothingEnabled = false;
        }
    }
}

const app = new VisualizerApp();

app.initWasm().then(() => {
    app.shuffle();
}).catch(err => {
    console.error('Failed to initialize WASM:', err);
    document.body.innerHTML = '<div style="text-align:center;padding:80px;color:#f85149;font-family:sans-serif;"><h2>Failed to load WebAssembly</h2><p>' + err.message + '</p><p>Make sure you ran <code>wasm-pack build --target web</code></p></div>';
});

window.addEventListener('resize', () => {
    app.resizeCanvas();
    app.draw();
});
