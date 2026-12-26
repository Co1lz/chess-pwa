# Chess PWA

A minimalist, pitch-black, mobile-first Progressive Web App (PWA) for playing Chess, built with pure vanilla HTML, CSS, and JavaScript — zero external frameworks or image dependencies.

## Features

- **Full Legal Rules Engine**:
  - Complete move validation for Pawns, Knights, Bishops, Rooks, Queens, and Kings.
  - Special moves: Kingside & Queenside **Castling** (with rights and attacked-square validation), **En Passant**, and **Pawn Promotion** modal (`Q`, `R`, `B`, `N`).
  - Automatic detection of **Check**, **Checkmate**, **Stalemate**, **Threefold Repetition**, **50-Move Rule**, and **Insufficient Material**.
- **Game Modes & AI**:
  - **Play vs AI** with 3 difficulty levels:
    - **Easy** — random-weighted move selection.
    - **Medium** — 1-ply greedy tactical & positional evaluation.
    - **Hard** — depth-3 alpha-beta minimax with MVV-LVA move ordering, bounded quiescence search, and piece-square tables.
  - **Pass & Play** (2-player local mode).
  - Side selection (**White**, **Black**, or **Random**), **Undo Move**, **Flip Board**, and optional game clocks (**No Limit**, **3 min**, **5 min**, **10 min**).
- **Live Game UI & Persistence**:
  - Crisp inline SVG Staunton chess pieces and smooth CSS move animations.
  - Captured pieces tray with live material advantage score (e.g., `+3`).
  - Scrollable **Move History** in Standard Algebraic Notation (`e4`, `Nf3`, `O-O`, `exd5`, `e8=Q#`).
  - Optional Web Audio API synthesized sound effects (no external audio files).
  - Automatic `localStorage` persistence for active games and win/loss/draw statistics.
  - iOS Add to Home Screen & PWA `manifest.json` support.

## Project Structure

```text
chess-pwa/
├── index.html      # App layout, modals, and iOS PWA meta tags
├── style.css       # Pitch-black minimalist theme, responsive layout, animations
├── script.js       # Chess engine, AI, Web Audio SFX, UI, and localStorage persistence
├── manifest.json   # Web App Manifest for PWA installation
├── icon.svg        # Vector app icon
├── .gitignore
└── README.md
```

## Running Locally

Open `index.html` directly in any modern browser, or serve locally:

```bash
npx serve .
# or
python -m http.server 8080
```
