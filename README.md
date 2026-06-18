# Sorting Visualizer

Real-time sorting algorithm visualizer powered by **Rust** and **WebAssembly**. Watch classic sorting algorithms animate step by step directly in the browser.

![Screenshot placeholder](/screenshots/demo.png)

## Algorithms

All sorting logic is implemented in **Rust** and compiled to **WebAssembly**:

| Algorithm      | Time (Average) | Time (Worst) | Space    |
|---------------|----------------|--------------|----------|
| Bubble Sort   | O(n²)         | O(n²)        | O(1)     |
| Insertion Sort| O(n²)         | O(n²)        | O(1)     |
| Selection Sort| O(n²)         | O(n²)        | O(1)     |
| Merge Sort    | O(n log n)    | O(n log n)   | O(n)     |
| Quick Sort    | O(n log n)    | O(n²)        | O(log n) |
| Heap Sort     | O(n log n)    | O(n log n)   | O(1)     |

## Features

- Dark-themed, modern UI
- Responsive layout
- Step-by-step animation of every comparison and swap
- Adjustable array size (10-200 elements)
- Configurable animation speed
- Live stats panel (comparisons, mutations, elapsed time, progress)
- Pause, resume, and reset controls
- Algorithm selection dropdown
- Shuffle to generate new random arrays

## Architecture

```
src/
├── lib.rs              # WASM bindings (exports to JavaScript)
├── events.rs           # SortEvent enum (Compare, Swap, Set, Sorted)
├── visualizer.rs       # Algorithm dispatch and stats computation
└── algorithms/
    ├── mod.rs
    ├── bubble.rs       # Bubble Sort
    ├── insertion.rs    # Insertion Sort
    ├── selection.rs    # Selection Sort
    ├── merge.rs        # Merge Sort
    ├── quick.rs        # Quick Sort
    └── heap.rs         # Heap Sort
```

**How it works:**

1. The browser UI (JavaScript) maintains the array and passes it to Rust via WebAssembly
2. Rust executes the selected sorting algorithm, recording every operation (comparisons, swaps, value writes, sorted markers) as events
3. The event log is returned to JavaScript
4. JavaScript replays the events frame-by-frame on an HTML5 canvas, animating the bars

All sorting logic resides in Rust — the browser only handles presentation.

## Build

### Prerequisites

- [Rust](https://rustup.rs/) (1.70+)
- [wasm-pack](https://rustwasm.github.io/wasm-pack/installer/)

```bash
# Install wasm-pack
cargo install wasm-pack

# Add WebAssembly target
rustup target add wasm32-unknown-unknown
```

### Compile

```bash
wasm-pack build --target web
```

This generates the `pkg/` directory containing the `.wasm` binary and JavaScript glue code.

## Run

Serve the project directory with any static file server:

```bash
# Python 3
python3 -m http.server 8080

# Node.js
npx serve .

# Rust
cargo install miniserve && miniserve .
```

Then open **http://localhost:8080** in your browser.

## Controls

| Control     | Action                                  |
|------------|------------------------------------------|
| Algorithm  | Select sorting algorithm                 |
| Speed      | Adjust animation playback speed          |
| Array Size | Set number of elements (10-200)          |
| Shuffle    | Generate a new random array              |
| Start      | Begin sorting animation                  |
| Pause      | Pause the animation                      |
| Resume     | Continue from where you stopped          |
| Reset      | Clear and return to initial shuffled state |

## Tech Stack

- **Rust** — Algorithm implementations and event generation
- **WebAssembly** — Compiles Rust to run in the browser
- **wasm-bindgen** — Rust/JavaScript interop
- **serde / serde_json** — JSON serialization of sort events
- **HTML5 Canvas** — Bar visualization rendering
- **CSS3** — Dark-themed styling with CSS custom properties

## License

MIT
