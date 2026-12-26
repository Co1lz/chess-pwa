(() => {
  'use strict';

  /* ============================================================================
     CONSTANTS & INLINE SVG PIECES (Staunton-style, High-Contrast for Dark Mode)
     ============================================================================ */

  const STORAGE_KEY_STATE = 'chess_pwa_state_v1';
  const STORAGE_KEY_STATS = 'chess_pwa_stats_v1';

  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const AI_PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  const CAPTURE_SORT_ORDER = { q: 1, r: 2, b: 3, n: 4, p: 5 };

  // Piece-Square Tables (from White's perspective, index 0 = a8 .. 63 = h1)
  const PST = {
    p: [
       0,  0,  0,  0,  0,  0,  0,  0,
      50, 50, 50, 50, 50, 50, 50, 50,
      10, 10, 20, 30, 30, 20, 10, 10,
       5,  5, 10, 27, 27, 10,  5,  5,
       0,  0,  0, 24, 24,  0,  0,  0,
       5, -5,-10,  0,  0,-10, -5,  5,
       5, 10, 10,-22,-22, 10, 10,  5,
       0,  0,  0,  0,  0,  0,  0,  0
    ],
    n: [
      -50,-40,-30,-30,-30,-30,-40,-50,
      -40,-20,  0,  0,  0,  0,-20,-40,
      -30,  0, 12, 16, 16, 12,  0,-30,
      -30,  5, 16, 22, 22, 16,  5,-30,
      -30,  0, 16, 22, 22, 16,  0,-30,
      -30,  5, 12, 16, 16, 12,  5,-30,
      -40,-20,  0,  5,  5,  0,-20,-40,
      -50,-40,-30,-30,-30,-30,-40,-50
    ],
    b: [
      -20,-10,-10,-10,-10,-10,-10,-20,
      -10,  0,  0,  0,  0,  0,  0,-10,
      -10,  0,  8, 12, 12,  8,  0,-10,
      -10,  6,  8, 12, 12,  8,  6,-10,
      -10,  0, 12, 12, 12, 12,  0,-10,
      -10, 10, 10, 10, 10, 10, 10,-10,
      -10,  5,  0,  0,  0,  0,  5,-10,
      -20,-10,-10,-10,-10,-10,-10,-20
    ],
    r: [
       0,  0,  0,  0,  0,  0,  0,  0,
       6, 12, 12, 12, 12, 12, 12,  6,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
       0,  0,  0,  6,  6,  0,  0,  0
    ],
    q: [
      -20,-10,-10, -5, -5,-10,-10,-20,
      -10,  0,  0,  0,  0,  0,  0,-10,
      -10,  0,  5,  5,  5,  5,  0,-10,
       -5,  0,  5,  5,  5,  5,  0, -5,
        0,  0,  5,  5,  5,  5,  0, -5,
      -10,  5,  5,  5,  5,  5,  0,-10,
      -10,  0,  5,  0,  0,  0,  0,-10,
      -20,-10,-10, -5, -5,-10,-10,-20
    ],
    k: [
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -20,-30,-30,-40,-40,-30,-30,-20,
      -10,-20,-20,-20,-20,-20,-20,-10,
       20, 20,  0,  0,  0,  0, 20, 20,
       20, 30, 10,  0,  0, 10, 30, 20
    ]
  };

  function getPieceSVG(code) {
    if (!code) return '';
    const isWhite = code[0] === 'w';
    const type = code[1];
    const fill = isWhite ? '#f8fafc' : '#111318';
    const stroke = isWhite ? '#0f172a' : '#e2e8f0';
    const detail = isWhite ? '#0f172a' : '#cbd5e1';

    switch (type) {
      case 'p':
        return `<svg viewBox="0 0 45 45" aria-hidden="true">
          <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
      case 'r':
        return `<svg viewBox="0 0 45 45" aria-hidden="true">
          <g fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/>
            <path d="M34 14l-3 3H14l-3-3"/>
            <path d="M31 17v12.5H14V17"/>
            <path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/>
          </g>
          <path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="${detail}" stroke-width="1.2" stroke-linecap="round"/>
        </svg>`;
      case 'n':
        return `<svg viewBox="0 0 45 45" aria-hidden="true">
          <g fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/>
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/>
          </g>
          <circle cx="15" cy="15.5" r="1.2" fill="${detail}"/>
          <path d="M9.5 25.5a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0z" fill="${detail}"/>
          <path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="${detail}" opacity="${isWhite ? '0.18' : '0.45'}"/>
        </svg>`;
      case 'b':
        return `<svg viewBox="0 0 45 45" aria-hidden="true">
          <g fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/>
            <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/>
            <circle cx="22.5" cy="8" r="2.5"/>
          </g>
          <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none" stroke="${detail}" stroke-width="1.5" stroke-linecap="round"/>
        </svg>`;
      case 'q':
        return `<svg viewBox="0 0 45 45" aria-hidden="true">
          <g fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="6" cy="12" r="2.5"/>
            <circle cx="14" cy="9" r="2.5"/>
            <circle cx="22.5" cy="8" r="2.5"/>
            <circle cx="31" cy="9" r="2.5"/>
            <circle cx="39" cy="12" r="2.5"/>
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/>
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/>
          </g>
          <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0M11 38.5a35 35 1 0 0 23 0" fill="none" stroke="${detail}" stroke-width="1.3" stroke-linecap="round"/>
        </svg>`;
      case 'k':
        return `<svg viewBox="0 0 45 45" aria-hidden="true">
          <g fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22.5 11.63V6M20 8h5" fill="none"/>
            <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/>
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/>
          </g>
          <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none" stroke="${detail}" stroke-width="1.3" stroke-linecap="round"/>
        </svg>`;
      default:
        return '';
    }
  }

  /* ============================================================================
     WEB AUDIO API SOUND ENGINE (Zero External Audio Files)
     ============================================================================ */

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    init() {
      if (!this.enabled) return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    playTone(freq, endFreq, duration, type = 'sine', gainPeak = 0.08, delay = 0) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    move() {
      this.playTone(260, 140, 0.065, 'triangle', 0.08);
    }

    capture() {
      this.playTone(210, 80, 0.09, 'sawtooth', 0.075);
      this.playTone(340, 160, 0.06, 'triangle', 0.06, 0.02);
    }

    castle() {
      this.playTone(260, 150, 0.06, 'triangle', 0.075, 0);
      this.playTone(310, 180, 0.06, 'triangle', 0.075, 0.075);
    }

    check() {
      this.playTone(580, 580, 0.09, 'sine', 0.08, 0);
      this.playTone(760, 720, 0.14, 'sine', 0.08, 0.085);
    }

    gameOver() {
      this.playTone(440, 440, 0.18, 'triangle', 0.08, 0);
      this.playTone(349, 349, 0.22, 'triangle', 0.08, 0.14);
      this.playTone(261, 240, 0.34, 'triangle', 0.09, 0.3);
    }
  }

  /* ============================================================================
     CHESS RULES ENGINE (Full Legal Validation, Special Moves & Draw Detection)
     ============================================================================ */

  function createInitialBoard() {
    return [
      'br','bn','bb','bq','bk','bb','bn','br',
      'bp','bp','bp','bp','bp','bp','bp','bp',
      null,null,null,null,null,null,null,null,
      null,null,null,null,null,null,null,null,
      null,null,null,null,null,null,null,null,
      null,null,null,null,null,null,null,null,
      'wp','wp','wp','wp','wp','wp','wp','wp',
      'wr','wn','wb','wq','wk','wb','wn','wr'
    ];
  }

  function oppColor(c) {
    return c === 'w' ? 'b' : 'w';
  }

  function sqToAlgebraic(sq) {
    const r = Math.floor(sq / 8);
    const c = sq % 8;
    return FILES[c] + String(8 - r);
  }

  function algebraicToSq(str) {
    const c = FILES.indexOf(str[0]);
    const r = 8 - Number(str[1]);
    return r * 8 + c;
  }

  function findKing(board, color) {
    const target = color + 'k';
    for (let i = 0; i < 64; i++) {
      if (board[i] === target) return i;
    }
    return -1;
  }

  function isSquareAttacked(board, sq, byColor) {
    const r = Math.floor(sq / 8);
    const c = sq % 8;

    // Pawn attacks
    const pawnRow = byColor === 'w' ? r + 1 : r - 1;
    if (pawnRow >= 0 && pawnRow < 8) {
      const pCode = byColor + 'p';
      if (c > 0 && board[pawnRow * 8 + (c - 1)] === pCode) return true;
      if (c < 7 && board[pawnRow * 8 + (c + 1)] === pCode) return true;
    }

    // Knight attacks
    const nCode = byColor + 'n';
    const knightDeltas = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (let i = 0; i < 8; i++) {
      const nr = r + knightDeltas[i][0];
      const nc = c + knightDeltas[i][1];
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr * 8 + nc] === nCode) {
        return true;
      }
    }

    // King attacks
    const kCode = byColor + 'k';
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const kr = r + dr;
        const kc = c + dc;
        if (kr >= 0 && kr < 8 && kc >= 0 && kc < 8 && board[kr * 8 + kc] === kCode) {
          return true;
        }
      }
    }

    // Orthogonal (Rook / Queen)
    const rCode = byColor + 'r';
    const qCode = byColor + 'q';
    const ortho = [[-1,0],[1,0],[0,-1],[0,1]];
    for (let d = 0; d < 4; d++) {
      let nr = r + ortho[d][0];
      let nc = c + ortho[d][1];
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p) {
          if (p === rCode || p === qCode) return true;
          break;
        }
        nr += ortho[d][0];
        nc += ortho[d][1];
      }
    }

    // Diagonal (Bishop / Queen)
    const bCode = byColor + 'b';
    const diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
    for (let d = 0; d < 4; d++) {
      let nr = r + diag[d][0];
      let nc = c + diag[d][1];
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p) {
          if (p === bCode || p === qCode) return true;
          break;
        }
        nr += diag[d][0];
        nc += diag[d][1];
      }
    }

    return false;
  }

  function isKingInCheck(board, color) {
    const kSq = findKing(board, color);
    if (kSq === -1) return false;
    return isSquareAttacked(board, kSq, oppColor(color));
  }

  function applyMoveToState(state, move) {
    const board = state.board.slice();
    const castling = { ...state.castling };
    const piece = board[move.from];
    const color = piece[0];
    const type = piece[1];
    let captured = board[move.to];
    let epTarget = null;

    board[move.from] = null;

    // En passant capture removes the passed pawn
    if (move.enPassant) {
      const capSq = color === 'w' ? move.to + 8 : move.to - 8;
      captured = board[capSq];
      board[capSq] = null;
    }

    // Move piece (or promote)
    board[move.to] = move.promotion ? (color + move.promotion) : piece;

    // Castling rook movement
    if (move.castle === 'K') {
      if (color === 'w') {
        board[63] = null;
        board[61] = 'wr';
      } else {
        board[7] = null;
        board[5] = 'br';
      }
    } else if (move.castle === 'Q') {
      if (color === 'w') {
        board[56] = null;
        board[59] = 'wr';
      } else {
        board[0] = null;
        board[3] = 'br';
      }
    }

    // Set en passant square on 2-square pawn push
    if (type === 'p' && Math.abs(move.to - move.from) === 16) {
      epTarget = (move.from + move.to) >> 1;
    }

    // Update castling rights when king or rooks move or are captured
    if (type === 'k') {
      if (color === 'w') { castling.wK = false; castling.wQ = false; }
      else { castling.bK = false; castling.bQ = false; }
    }
    if (move.from === 63 || move.to === 63) castling.wK = false;
    if (move.from === 56 || move.to === 56) castling.wQ = false;
    if (move.from === 7 || move.to === 7) castling.bK = false;
    if (move.from === 0 || move.to === 0) castling.bQ = false;

    const halfMoveClock = (type === 'p' || captured) ? 0 : state.halfMoveClock + 1;
    const fullMoveNumber = color === 'b' ? state.fullMoveNumber + 1 : state.fullMoveNumber;

    return {
      board,
      turn: oppColor(color),
      castling,
      epTarget,
      halfMoveClock,
      fullMoveNumber,
      capturedPiece: captured
    };
  }

  function generatePseudoMovesForSquare(state, sq) {
    const board = state.board;
    const piece = board[sq];
    if (!piece) return [];

    const color = piece[0];
    const type = piece[1];
    const enemy = oppColor(color);
    const r = Math.floor(sq / 8);
    const c = sq % 8;
    const moves = [];

    if (type === 'p') {
      const dir = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;
      const promoRow = color === 'w' ? 0 : 7;
      const nr = r + dir;

      if (nr >= 0 && nr < 8) {
        const oneSq = nr * 8 + c;
        if (!board[oneSq]) {
          if (nr === promoRow) {
            for (const p of ['q', 'r', 'b', 'n']) {
              moves.push({ from: sq, to: oneSq, piece, promotion: p });
            }
          } else {
            moves.push({ from: sq, to: oneSq, piece });
            if (r === startRow) {
              const twoSq = (r + dir * 2) * 8 + c;
              if (!board[twoSq]) {
                moves.push({ from: sq, to: twoSq, piece });
              }
            }
          }
        }

        // Diagonal captures & en passant
        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (nc < 0 || nc > 7) continue;
          const capSq = nr * 8 + nc;
          const target = board[capSq];
          if (target && target[0] === enemy) {
            if (nr === promoRow) {
              for (const p of ['q', 'r', 'b', 'n']) {
                moves.push({ from: sq, to: capSq, piece, captured: target, promotion: p });
              }
            } else {
              moves.push({ from: sq, to: capSq, piece, captured: target });
            }
          } else if (state.epTarget === capSq) {
            const epCaptured = board[r * 8 + nc];
            if (epCaptured === enemy + 'p') {
              moves.push({ from: sq, to: capSq, piece, captured: epCaptured, enPassant: true });
            }
          }
        }
      }
    } else if (type === 'n') {
      const deltas = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      for (const [dr, dc] of deltas) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
        const to = nr * 8 + nc;
        const target = board[to];
        if (!target || target[0] === enemy) {
          moves.push({ from: sq, to, piece, captured: target || null });
        }
      }
    } else if (type === 'b' || type === 'r' || type === 'q') {
      const dirs = [];
      if (type === 'b' || type === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
      if (type === 'r' || type === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
      for (const [dr, dc] of dirs) {
        let nr = r + dr;
        let nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const to = nr * 8 + nc;
          const target = board[to];
          if (!target) {
            moves.push({ from: sq, to, piece });
          } else {
            if (target[0] === enemy) {
              moves.push({ from: sq, to, piece, captured: target });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
    } else if (type === 'k') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
          const to = nr * 8 + nc;
          const target = board[to];
          if (!target || target[0] === enemy) {
            moves.push({ from: sq, to, piece, captured: target || null });
          }
        }
      }

      // Castling
      if (!isSquareAttacked(board, sq, enemy)) {
        if (color === 'w' && sq === 60) {
          if (state.castling.wK && board[63] === 'wr' && !board[61] && !board[62] &&
              !isSquareAttacked(board, 61, 'b') && !isSquareAttacked(board, 62, 'b')) {
            moves.push({ from: 60, to: 62, piece, castle: 'K' });
          }
          if (state.castling.wQ && board[56] === 'wr' && !board[59] && !board[58] && !board[57] &&
              !isSquareAttacked(board, 59, 'b') && !isSquareAttacked(board, 58, 'b')) {
            moves.push({ from: 60, to: 58, piece, castle: 'Q' });
          }
        } else if (color === 'b' && sq === 4) {
          if (state.castling.bK && board[7] === 'br' && !board[5] && !board[6] &&
              !isSquareAttacked(board, 5, 'w') && !isSquareAttacked(board, 6, 'w')) {
            moves.push({ from: 4, to: 6, piece, castle: 'K' });
          }
          if (state.castling.bQ && board[0] === 'br' && !board[3] && !board[2] && !board[1] &&
              !isSquareAttacked(board, 3, 'w') && !isSquareAttacked(board, 2, 'w')) {
            moves.push({ from: 4, to: 2, piece, castle: 'Q' });
          }
        }
      }
    }

    return moves;
  }

  function generateLegalMoves(state, color = state.turn) {
    const legal = [];
    for (let sq = 0; sq < 64; sq++) {
      const p = state.board[sq];
      if (!p || p[0] !== color) continue;
      const pseudo = generatePseudoMovesForSquare(state, sq);
      for (let i = 0; i < pseudo.length; i++) {
        const m = pseudo[i];
        const next = applyMoveToState(state, m);
        if (!isKingInCheck(next.board, color)) {
          legal.push(m);
        }
      }
    }
    return legal;
  }

  function getPositionKey(state) {
    let bKey = '';
    for (let i = 0; i < 64; i++) {
      bKey += state.board[i] || '--';
    }
    const cKey =
      (state.castling.wK ? 'K' : '') +
      (state.castling.wQ ? 'Q' : '') +
      (state.castling.bK ? 'k' : '') +
      (state.castling.bQ ? 'q' : '') || '-';

    // Only include epTarget in repetition key if an en passant capture is actually legal
    let epKey = '-';
    if (state.epTarget !== null) {
      const legal = generateLegalMoves(state, state.turn);
      if (legal.some((m) => m.enPassant)) {
        epKey = String(state.epTarget);
      }
    }
    return `${bKey}|${state.turn}|${cKey}|${epKey}`;
  }

  function isInsufficientMaterial(board) {
    const pieces = [];
    for (let sq = 0; sq < 64; sq++) {
      const p = board[sq];
      if (!p || p[1] === 'k') continue;
      pieces.push({ color: p[0], type: p[1], sq });
      if (pieces.length > 2) return false;
    }
    if (pieces.length === 0) return true; // K vs K
    if (pieces.length === 1) {
      return pieces[0].type === 'b' || pieces[0].type === 'n'; // K+B vs K or K+N vs K
    }
    if (pieces.length === 2) {
      const [a, b] = pieces;
      if (a.type === 'b' && b.type === 'b' && a.color !== b.color) {
        const aLight = (Math.floor(a.sq / 8) + (a.sq % 8)) % 2;
        const bLight = (Math.floor(b.sq / 8) + (b.sq % 8)) % 2;
        return aLight === bLight;
      }
    }
    return false;
  }

  function hasSufficientMatingMaterial(board, color) {
    let minorCount = 0;
    for (let sq = 0; sq < 64; sq++) {
      const p = board[sq];
      if (!p || p[0] !== color || p[1] === 'k') continue;
      if (p[1] === 'p' || p[1] === 'r' || p[1] === 'q') return true;
      minorCount++;
      if (minorCount >= 2) return true;
    }
    return false;
  }

  function buildSAN(prevState, move, allLegalBefore, nextState, nextLegalMoves) {
    let san = '';
    if (move.castle === 'K') {
      san = 'O-O';
    } else if (move.castle === 'Q') {
      san = 'O-O-O';
    } else {
      const type = move.piece[1];
      const isCapture = Boolean(move.captured || move.enPassant);
      if (type === 'p') {
        if (isCapture) {
          san += FILES[move.from % 8] + 'x';
        }
        san += sqToAlgebraic(move.to);
        if (move.promotion) {
          san += '=' + move.promotion.toUpperCase();
        }
      } else {
        san += type.toUpperCase();
        // Disambiguation
        const ambiguous = allLegalBefore.filter(
          (m) => m.from !== move.from && m.to === move.to && m.piece === move.piece
        );
        if (ambiguous.length > 0) {
          const sameFile = ambiguous.some((m) => (m.from % 8) === (move.from % 8));
          const sameRank = ambiguous.some((m) => Math.floor(m.from / 8) === Math.floor(move.from / 8));
          if (!sameFile) {
            san += FILES[move.from % 8];
          } else if (!sameRank) {
            san += String(8 - Math.floor(move.from / 8));
          } else {
            san += sqToAlgebraic(move.from);
          }
        }
        if (isCapture) san += 'x';
        san += sqToAlgebraic(move.to);
      }
    }

    const inCheck = isKingInCheck(nextState.board, nextState.turn);
    if (inCheck) {
      san += nextLegalMoves.length === 0 ? '#' : '+';
    }
    return san;
  }

  /* ============================================================================
     CHESS AI (Easy / Medium / Hard Alpha-Beta Minimax Depth 3 + PST + Quiescence)
     ============================================================================ */

  function evaluateBoard(board, sideToMove) {
    let score = 0;
    for (let sq = 0; sq < 64; sq++) {
      const p = board[sq];
      if (!p) continue;
      const color = p[0];
      const type = p[1];
      const base = AI_PIECE_VALUES[type];
      if (color === 'w') {
        score += base + PST[type][sq];
      } else {
        const mirrored = (7 - Math.floor(sq / 8)) * 8 + (sq % 8);
        score -= (base + PST[type][mirrored]);
      }
    }
    return sideToMove === 'w' ? score : -score;
  }

  function orderMoves(moves) {
    return moves.slice().sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));
  }

  function scoreMoveOrder(m) {
    let s = 0;
    if (m.captured) {
      s += 10 * AI_PIECE_VALUES[m.captured[1]] - AI_PIECE_VALUES[m.piece[1]] + 1000;
    }
    if (m.promotion) {
      s += AI_PIECE_VALUES[m.promotion] + 800;
    }
    if (m.castle) s += 60;
    return s;
  }

  function quiescence(state, alpha, beta, qDepth) {
    const standPat = evaluateBoard(state.board, state.turn);
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;
    if (qDepth <= 0) return alpha;

    const captures = orderMoves(
      generateLegalMoves(state, state.turn).filter((m) => m.captured || m.promotion)
    );

    for (let i = 0; i < captures.length; i++) {
      const next = applyMoveToState(state, captures[i]);
      const score = -quiescence(next, -beta, -alpha, qDepth - 1);
      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return alpha;
  }

  function negamax(state, depth, alpha, beta, ply) {
    const legal = generateLegalMoves(state, state.turn);
    if (legal.length === 0) {
      if (isKingInCheck(state.board, state.turn)) {
        return -100000 + ply;
      }
      return 0; // Stalemate
    }
    if (state.halfMoveClock >= 100 || isInsufficientMaterial(state.board)) {
      return 0;
    }
    if (depth === 0) {
      return quiescence(state, alpha, beta, 3);
    }

    const ordered = orderMoves(legal);
    let best = -Infinity;
    for (let i = 0; i < ordered.length; i++) {
      const next = applyMoveToState(state, ordered[i]);
      const score = -negamax(next, depth - 1, -beta, -alpha, ply + 1);
      if (score > best) best = score;
      if (score > alpha) alpha = score;
      if (alpha >= beta) break;
    }
    return best;
  }

  function chooseAIMove(state, difficulty) {
    const legal = generateLegalMoves(state, state.turn);
    if (legal.length === 0) return null;
    if (legal.length === 1) return legal[0];

    if (difficulty === 'easy') {
      // Random-weighted: gives mild preference to captures/checks while remaining playful
      const weights = legal.map((m) => {
        let w = 10;
        if (m.captured) w += 12;
        if (m.promotion === 'q') w += 20;
        if (m.castle) w += 6;
        return w;
      });
      const total = weights.reduce((a, b) => a + b, 0);
      let r = Math.random() * total;
      for (let i = 0; i < legal.length; i++) {
        r -= weights[i];
        if (r <= 0) return legal[i];
      }
      return legal[legal.length - 1];
    }

    if (difficulty === 'medium') {
      // 1-ply greedy + positional evaluation with tiny jitter for natural play
      let bestScore = -Infinity;
      let bestMove = legal[0];
      for (let i = 0; i < legal.length; i++) {
        const m = legal[i];
        const next = applyMoveToState(state, m);
        const oppLegal = generateLegalMoves(next, next.turn);
        let score;
        if (oppLegal.length === 0) {
          score = isKingInCheck(next.board, next.turn) ? 99999 : 0;
        } else {
          score = -evaluateBoard(next.board, next.turn);
          if (isKingInCheck(next.board, next.turn)) score += 28;
        }
        score += (Math.random() - 0.5) * 14;
        if (score > bestScore) {
          bestScore = score;
          bestMove = m;
        }
      }
      return bestMove;
    }

    // Hard: Depth-3 alpha-beta minimax with piece-square tables & quiescence
    const ordered = orderMoves(legal);
    let bestScore = -Infinity;
    let bestMoves = [];
    let alpha = -Infinity;
    const beta = Infinity;

    for (let i = 0; i < ordered.length; i++) {
      const m = ordered[i];
      const next = applyMoveToState(state, m);
      const score = -negamax(next, 2, -beta, -alpha, 1);
      if (score > bestScore) {
        bestScore = score;
        bestMoves = [m];
      } else if (Math.abs(score - bestScore) <= 4) {
        bestMoves.push(m);
      }
      if (score > alpha) alpha = score;
    }

    return bestMoves[Math.floor(Math.random() * bestMoves.length)];
  }

  /* ============================================================================
     APPLICATION STATE, PERSISTENCE & UI CONTROLLER
     ============================================================================ */

  const sound = new SoundEngine();

  let game = null;
  let stats = { wins: 0, draws: 0, losses: 0 };
  let selectedSq = null;
  let legalMovesCache = [];
  let pendingPromotion = null;
  let aiTimeoutId = null;
  let clockIntervalId = null;
  let lastClockTick = null;
  let aiThinking = false;

  // Modal draft selections
  let modalDraft = {
    mode: 'ai',
    difficulty: 'medium',
    side: 'w',
    clock: 0
  };

  // DOM References
  const el = {
    board: document.getElementById('chessboard'),
    modeBadge: document.getElementById('modeBadge'),
    statWins: document.getElementById('statWins'),
    statDraws: document.getElementById('statDraws'),
    statLosses: document.getElementById('statLosses'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    soundIconOn: document.getElementById('soundIconOn'),
    soundIconOff: document.getElementById('soundIconOff'),
    newGameTopBtn: document.getElementById('newGameTopBtn'),
    statusBanner: document.getElementById('statusBanner'),
    turnDot: document.getElementById('turnDot'),
    statusText: document.getElementById('statusText'),
    statusAlertPill: document.getElementById('statusAlertPill'),
    topPlayerBar: document.getElementById('topPlayerBar'),
    topPlayerSwatch: document.getElementById('topPlayerSwatch'),
    topPlayerName: document.getElementById('topPlayerName'),
    topMaterialBadge: document.getElementById('topMaterialBadge'),
    topCapturedTray: document.getElementById('topCapturedTray'),
    topClockBox: document.getElementById('topClockBox'),
    topClockTime: document.getElementById('topClockTime'),
    bottomPlayerBar: document.getElementById('bottomPlayerBar'),
    bottomPlayerSwatch: document.getElementById('bottomPlayerSwatch'),
    bottomPlayerName: document.getElementById('bottomPlayerName'),
    bottomMaterialBadge: document.getElementById('bottomMaterialBadge'),
    bottomCapturedTray: document.getElementById('bottomCapturedTray'),
    bottomClockBox: document.getElementById('bottomClockBox'),
    bottomClockTime: document.getElementById('bottomClockTime'),
    undoBtn: document.getElementById('undoBtn'),
    flipBtn: document.getElementById('flipBtn'),
    resignBtn: document.getElementById('resignBtn'),
    newGameBtn: document.getElementById('newGameBtn'),
    gameOverCard: document.getElementById('gameOverCard'),
    gameOverBadge: document.getElementById('gameOverBadge'),
    gameOverTitle: document.getElementById('gameOverTitle'),
    gameOverSub: document.getElementById('gameOverSub'),
    rematchBtn: document.getElementById('rematchBtn'),
    moveCountBadge: document.getElementById('moveCountBadge'),
    moveHistoryList: document.getElementById('moveHistoryList'),
    detailMode: document.getElementById('detailMode'),
    detailDifficulty: document.getElementById('detailDifficulty'),
    detailClock: document.getElementById('detailClock'),
    detailHalfMove: document.getElementById('detailHalfMove'),
    resetStatsBtn: document.getElementById('resetStatsBtn'),
    newGameModal: document.getElementById('newGameModal'),
    closeNewGameModal: document.getElementById('closeNewGameModal'),
    cancelNewGameBtn: document.getElementById('cancelNewGameBtn'),
    startNewGameBtn: document.getElementById('startNewGameBtn'),
    modeControl: document.getElementById('modeControl'),
    difficultyGroup: document.getElementById('difficultyGroup'),
    difficultyControl: document.getElementById('difficultyControl'),
    sideGroup: document.getElementById('sideGroup'),
    sideControl: document.getElementById('sideControl'),
    clockControl: document.getElementById('clockControl'),
    promotionModal: document.getElementById('promotionModal'),
    promotionChoices: document.getElementById('promotionChoices'),
    cancelPromotionBtn: document.getElementById('cancelPromotionBtn')
  };

  function createFreshGame(options = {}) {
    const mode = options.mode || 'ai';
    const difficulty = options.difficulty || 'medium';
    let humanColor = options.humanColor || 'w';
    if (humanColor === 'random') {
      humanColor = Math.random() < 0.5 ? 'w' : 'b';
    }
    const timeLimit = Number(options.timeLimit || 0);
    const initialState = {
      board: createInitialBoard(),
      turn: 'w',
      castling: { wK: true, wQ: true, bK: true, bQ: true },
      epTarget: null,
      halfMoveClock: 0,
      fullMoveNumber: 1
    };

    const initialKey = getPositionKey(initialState);

    return {
      mode,
      difficulty,
      humanColor,
      flipped: mode === 'ai' && humanColor === 'b',
      timeLimit,
      clocks: { w: timeLimit * 1000, b: timeLimit * 1000 },
      clockStarted: false,
      state: initialState,
      history: [], // array of { prevState, move, san, posKey, clocksBefore }
      positionCounts: { [initialKey]: 1 },
      lastMove: null,
      status: 'playing', // 'playing' | 'checkmate' | 'stalemate' | 'draw_repetition' | 'draw_50' | 'draw_material' | 'timeout' | 'resigned'
      winner: null, // 'w' | 'b' | null
      statsRecorded: false,
      soundEnabled: sound.enabled
    };
  }

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_STATS);
      if (raw) {
        const parsed = JSON.parse(raw);
        stats = {
          wins: Number(parsed.wins) || 0,
          draws: Number(parsed.draws) || 0,
          losses: Number(parsed.losses) || 0
        };
      }
    } catch (_) {
      stats = { wins: 0, draws: 0, losses: 0 };
    }
  }

  function saveStats() {
    try {
      localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(stats));
    } catch (_) {}
  }

  function saveGame() {
    if (!game) return;
    game.soundEnabled = sound.enabled;
    try {
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(game));
    } catch (_) {}
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_STATE);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.state || !Array.isArray(parsed.state.board) || parsed.state.board.length !== 64) {
        return null;
      }
      sound.enabled = parsed.soundEnabled !== false;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function recordResultIfNeeded() {
    if (game.statsRecorded || game.status === 'playing') return;
    game.statsRecorded = true;
    if (!game.winner) {
      stats.draws++;
    } else if (game.mode === 'ai') {
      if (game.winner === game.humanColor) stats.wins++;
      else stats.losses++;
    } else {
      // In Pass & Play, count White wins under W and Black wins under L
      if (game.winner === 'w') stats.wins++;
      else stats.losses++;
    }
    saveStats();
    renderStats();
  }

  function cancelPendingAI() {
    if (aiTimeoutId !== null) {
      clearTimeout(aiTimeoutId);
      aiTimeoutId = null;
    }
    aiThinking = false;
  }

  function isHumanTurn() {
    if (game.status !== 'playing') return false;
    if (game.mode === 'pvp') return true;
    return game.state.turn === game.humanColor;
  }

  function computeCapturedAndMaterial() {
    const startCounts = { p: 8, n: 2, b: 2, r: 2, q: 1 };
    const current = {
      w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
      b: { p: 0, n: 0, b: 0, r: 0, q: 0 }
    };
    let whiteMat = 0;
    let blackMat = 0;

    for (let i = 0; i < 64; i++) {
      const p = game.state.board[i];
      if (!p) continue;
      const c = p[0];
      const t = p[1];
      if (t !== 'k') {
        current[c][t]++;
        if (c === 'w') whiteMat += PIECE_VALUES[t];
        else blackMat += PIECE_VALUES[t];
      }
    }

    const capturedByWhite = []; // black pieces missing from board
    const capturedByBlack = []; // white pieces missing from board
    for (const t of ['q', 'r', 'b', 'n', 'p']) {
      const missingBlack = Math.max(0, startCounts[t] - current.b[t]);
      for (let i = 0; i < missingBlack; i++) capturedByWhite.push('b' + t);
      const missingWhite = Math.max(0, startCounts[t] - current.w[t]);
      for (let i = 0; i < missingWhite; i++) capturedByBlack.push('w' + t);
    }

    capturedByWhite.sort((a, b) => CAPTURE_SORT_ORDER[a[1]] - CAPTURE_SORT_ORDER[b[1]]);
    capturedByBlack.sort((a, b) => CAPTURE_SORT_ORDER[a[1]] - CAPTURE_SORT_ORDER[b[1]]);

    return {
      capturedByWhite,
      capturedByBlack,
      diff: whiteMat - blackMat
    };
  }

  function formatClock(ms) {
    const clamped = Math.max(0, Math.ceil(ms / 1000));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function startClockLoop() {
    stopClockLoop();
    if (!game.timeLimit || game.status !== 'playing') return;
    lastClockTick = Date.now();
    clockIntervalId = setInterval(() => {
      if (game.status !== 'playing' || !game.timeLimit || !game.clockStarted) {
        lastClockTick = Date.now();
        return;
      }
      const now = Date.now();
      const delta = now - lastClockTick;
      lastClockTick = now;

      const active = game.state.turn;
      game.clocks[active] = Math.max(0, game.clocks[active] - delta);
      renderClocks();

      if (game.clocks[active] <= 0) {
        stopClockLoop();
        cancelPendingAI();
        const opponent = oppColor(active);
        if (hasSufficientMatingMaterial(game.state.board, opponent)) {
          game.status = 'timeout';
          game.winner = opponent;
        } else {
          game.status = 'draw_material';
          game.winner = null;
        }
        sound.gameOver();
        recordResultIfNeeded();
        saveGame();
        renderAll();
      }
    }, 200);
  }

  function stopClockLoop() {
    if (clockIntervalId !== null) {
      clearInterval(clockIntervalId);
      clockIntervalId = null;
    }
  }

  function executeMove(move, animate = true) {
    if (game.status !== 'playing') return;

    // Capture source square rect before re-render for smooth FLIP animation
    let fromRect = null;
    if (animate) {
      const fromEl = el.board.querySelector(`[data-sq="${move.from}"]`);
      if (fromEl) fromRect = fromEl.getBoundingClientRect();
    }

    const prevState = {
      board: game.state.board.slice(),
      turn: game.state.turn,
      castling: { ...game.state.castling },
      epTarget: game.state.epTarget,
      halfMoveClock: game.state.halfMoveClock,
      fullMoveNumber: game.state.fullMoveNumber
    };
    const clocksBefore = { ...game.clocks };
    const allLegalBefore = legalMovesCache.length ? legalMovesCache : generateLegalMoves(prevState, prevState.turn);

    const nextState = applyMoveToState(prevState, move);
    const nextLegal = generateLegalMoves(nextState, nextState.turn);
    const san = buildSAN(prevState, move, allLegalBefore, nextState, nextLegal);

    const posKey = getPositionKey(nextState);
    game.positionCounts[posKey] = (game.positionCounts[posKey] || 0) + 1;

    game.history.push({
      prevState,
      move,
      san,
      posKey,
      clocksBefore
    });

    game.state = {
      board: nextState.board,
      turn: nextState.turn,
      castling: nextState.castling,
      epTarget: nextState.epTarget,
      halfMoveClock: nextState.halfMoveClock,
      fullMoveNumber: nextState.fullMoveNumber
    };
    game.lastMove = { from: move.from, to: move.to };
    if (game.timeLimit > 0) {
      game.clockStarted = true;
      lastClockTick = Date.now();
    }

    selectedSq = null;
    legalMovesCache = nextLegal;

    // Evaluate game-ending conditions (Checkmate/Stalemate take precedence over draw rules)
    const inCheck = isKingInCheck(game.state.board, game.state.turn);
    if (nextLegal.length === 0) {
      if (inCheck) {
        game.status = 'checkmate';
        game.winner = oppColor(game.state.turn);
      } else {
        game.status = 'stalemate';
        game.winner = null;
      }
    } else if (isInsufficientMaterial(game.state.board)) {
      game.status = 'draw_material';
      game.winner = null;
    } else if (game.positionCounts[posKey] >= 3) {
      game.status = 'draw_repetition';
      game.winner = null;
    } else if (game.state.halfMoveClock >= 100) {
      game.status = 'draw_50';
      game.winner = null;
    }

    // Play crisp sound feedback
    if (game.status !== 'playing') {
      sound.gameOver();
      stopClockLoop();
      recordResultIfNeeded();
    } else if (inCheck) {
      sound.check();
    } else if (move.castle) {
      sound.castle();
    } else if (move.captured || move.enPassant) {
      sound.capture();
    } else {
      sound.move();
    }

    saveGame();
    renderAll();

    // Smooth FLIP slide animation for the moved piece
    if (animate && fromRect) {
      const toEl = el.board.querySelector(`[data-sq="${move.to}"]`);
      const pieceEl = toEl ? toEl.querySelector('.piece') : null;
      if (toEl && pieceEl) {
        const toRect = toEl.getBoundingClientRect();
        const dx = fromRect.left - toRect.left;
        const dy = fromRect.top - toRect.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          pieceEl.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          pieceEl.getBoundingClientRect(); // force layout
          pieceEl.classList.add('piece-animating');
          pieceEl.style.transform = 'translate3d(0, 0, 0)';
          pieceEl.addEventListener('transitionend', () => {
            pieceEl.classList.remove('piece-animating');
            pieceEl.style.transform = '';
          }, { once: true });
        }
      }
    }

    maybeScheduleAI();
  }

  function maybeScheduleAI() {
    cancelPendingAI();
    if (game.status !== 'playing' || game.mode !== 'ai') return;
    if (game.state.turn === game.humanColor) return;

    aiThinking = true;
    renderStatus();

    const delay = game.difficulty === 'hard' ? 280 : 240;
    aiTimeoutId = setTimeout(() => {
      aiTimeoutId = null;
      if (game.status !== 'playing' || game.mode !== 'ai' || game.state.turn === game.humanColor) {
        aiThinking = false;
        renderStatus();
        return;
      }
      const aiMove = chooseAIMove(game.state, game.difficulty);
      aiThinking = false;
      if (aiMove) {
        executeMove(aiMove, true);
      } else {
        renderStatus();
      }
    }, delay);
  }

  function undoMove() {
    if (game.history.length === 0) return;
    cancelPendingAI();
    closePromotionModal();

    // Determine how many plies to step back
    let plies = 1;
    if (game.mode === 'ai' && game.history.length >= 2) {
      // If it is currently the human's turn, undo both AI's reply and human's previous move
      if (game.state.turn === game.humanColor) {
        plies = 2;
      }
    }

    let restored = null;
    for (let i = 0; i < plies && game.history.length > 0; i++) {
      restored = game.history.pop();
    }
    if (!restored) return;

    game.state = restored.prevState;
    game.clocks = restored.clocksBefore || game.clocks;
    game.lastMove = game.history.length > 0
      ? { from: game.history[game.history.length - 1].move.from, to: game.history[game.history.length - 1].move.to }
      : null;
    game.status = 'playing';
    game.winner = null;
    game.statsRecorded = false;
    if (game.history.length === 0) {
      game.clockStarted = false;
    }

    // Rebuild exact repetition counts cleanly
    const initialSnap = game.history.length > 0 ? game.history[0].prevState : game.state;
    const counts = {};
    const firstKey = getPositionKey(initialSnap);
    counts[firstKey] = 1;
    for (let i = 0; i < game.history.length; i++) {
      const k = game.history[i].posKey;
      counts[k] = (counts[k] || 0) + 1;
    }
    game.positionCounts = counts;

    selectedSq = null;
    legalMovesCache = generateLegalMoves(game.state, game.state.turn);

    saveGame();
    renderAll();
    startClockLoop();
    maybeScheduleAI();
  }

  function handleSquareClick(sq) {
    if (!isHumanTurn() || aiThinking || pendingPromotion) return;

    const clickedPiece = game.state.board[sq];

    if (selectedSq !== null) {
      if (selectedSq === sq) {
        selectedSq = null;
        renderBoard();
        return;
      }

      const matchingMoves = legalMovesCache.filter((m) => m.from === selectedSq && m.to === sq);
      if (matchingMoves.length > 0) {
        if (matchingMoves.some((m) => m.promotion)) {
          openPromotionModal(matchingMoves);
        } else {
          executeMove(matchingMoves[0], true);
        }
        return;
      }
    }

    // Select a friendly piece
    if (clickedPiece && clickedPiece[0] === game.state.turn) {
      selectedSq = sq;
      renderBoard();
    } else if (selectedSq !== null) {
      selectedSq = null;
      renderBoard();
    }
  }

  function openPromotionModal(promoMoves) {
    pendingPromotion = promoMoves;
    const color = promoMoves[0].piece[0];
    const labels = { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' };
    el.promotionChoices.innerHTML = '';

    for (const type of ['q', 'r', 'b', 'n']) {
      const match = promoMoves.find((m) => m.promotion === type);
      if (!match) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'promo-option';
      btn.dataset.promo = type;
      btn.innerHTML = `${getPieceSVG(color + type)}<span>${labels[type]}</span>`;
      btn.addEventListener('click', () => {
        closePromotionModal();
        executeMove(match, true);
      });
      el.promotionChoices.appendChild(btn);
    }

    el.promotionModal.classList.remove('hidden');
  }

  function closePromotionModal() {
    pendingPromotion = null;
    el.promotionModal.classList.add('hidden');
  }

  /* ============================================================================
     RENDERING
     ============================================================================ */

  function renderStats() {
    el.statWins.textContent = String(stats.wins);
    el.statDraws.textContent = String(stats.draws);
    el.statLosses.textContent = String(stats.losses);
  }

  function renderSoundToggle() {
    el.soundToggleBtn.setAttribute('aria-pressed', String(sound.enabled));
    el.soundToggleBtn.title = sound.enabled ? 'Sound On' : 'Sound Off';
    el.soundIconOn.classList.toggle('hidden', !sound.enabled);
    el.soundIconOff.classList.toggle('hidden', sound.enabled);
  }

  function renderBoard() {
    const board = game.state.board;
    const inCheckColor = isKingInCheck(board, game.state.turn) ? game.state.turn : null;
    const checkedKingSq = inCheckColor ? findKing(board, inCheckColor) : -1;

    // Collect legal targets for currently selected piece
    const legalTargets = new Map();
    if (selectedSq !== null) {
      for (let i = 0; i < legalMovesCache.length; i++) {
        const m = legalMovesCache[i];
        if (m.from === selectedSq) {
          legalTargets.set(m.to, Boolean(m.captured || m.enPassant));
        }
      }
    }

    const fragment = document.createDocumentFragment();

    for (let displayIdx = 0; displayIdx < 64; displayIdx++) {
      const displayRow = Math.floor(displayIdx / 8);
      const displayCol = displayIdx % 8;
      const r = game.flipped ? 7 - displayRow : displayRow;
      const c = game.flipped ? 7 - displayCol : displayCol;
      const sq = r * 8 + c;
      const isLight = (r + c) % 2 === 0;
      const sqName = sqToAlgebraic(sq);

      const sqBtn = document.createElement('button');
      sqBtn.type = 'button';
      sqBtn.className = `square ${isLight ? 'light' : 'dark'}`;
      sqBtn.dataset.sq = String(sq);
      sqBtn.dataset.square = sqName;
      sqBtn.setAttribute('role', 'gridcell');
      sqBtn.setAttribute('aria-label', `${sqName}${board[sq] ? ' ' + describePiece(board[sq]) : ''}`);

      if (game.lastMove && (game.lastMove.from === sq || game.lastMove.to === sq)) {
        sqBtn.classList.add('last-move');
      }
      if (selectedSq === sq) {
        sqBtn.classList.add('selected');
      }
      if (checkedKingSq === sq) {
        sqBtn.classList.add('in-check');
      }
      if (legalTargets.has(sq)) {
        sqBtn.classList.add(legalTargets.get(sq) ? 'legal-capture' : 'legal-move');
      }

      // Rank coordinate on left column
      if (displayCol === 0) {
        const rankSpan = document.createElement('span');
        rankSpan.className = 'coord coord-rank';
        rankSpan.textContent = String(8 - r);
        sqBtn.appendChild(rankSpan);
      }

      // File coordinate on bottom row
      if (displayRow === 7) {
        const fileSpan = document.createElement('span');
        fileSpan.className = 'coord coord-file';
        fileSpan.textContent = FILES[c];
        sqBtn.appendChild(fileSpan);
      }

      if (board[sq]) {
        const pieceDiv = document.createElement('div');
        pieceDiv.className = 'piece';
        pieceDiv.innerHTML = getPieceSVG(board[sq]);
        sqBtn.appendChild(pieceDiv);
      }

      fragment.appendChild(sqBtn);
    }

    el.board.innerHTML = '';
    el.board.appendChild(fragment);
  }

  function describePiece(code) {
    const color = code[0] === 'w' ? 'White' : 'Black';
    const names = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
    return `${color} ${names[code[1]]}`;
  }

  function renderPlayersAndClocks() {
    const topColor = game.flipped ? 'w' : 'b';
    const bottomColor = game.flipped ? 'b' : 'w';
    const cap = computeCapturedAndMaterial();

    const getName = (color) => {
      if (game.mode === 'pvp') return color === 'w' ? 'White' : 'Black';
      if (color === game.humanColor) return 'You';
      const capDiff = game.difficulty.charAt(0).toUpperCase() + game.difficulty.slice(1);
      return `AI · ${capDiff}`;
    };

    const fillTray = (trayEl, pieces) => {
      trayEl.innerHTML = pieces.map((code) => `<span class="captured-icon">${getPieceSVG(code)}</span>`).join('');
    };

    // Top Player
    el.topPlayerSwatch.className = `player-swatch ${topColor === 'b' ? 'black' : ''}`;
    el.topPlayerName.textContent = getName(topColor);
    el.topPlayerBar.classList.toggle('active-turn', game.status === 'playing' && game.state.turn === topColor);
    fillTray(el.topCapturedTray, topColor === 'w' ? cap.capturedByWhite : cap.capturedByBlack);

    const topAdv = topColor === 'w' ? cap.diff : -cap.diff;
    el.topMaterialBadge.textContent = `+${topAdv}`;
    el.topMaterialBadge.classList.toggle('hidden', topAdv <= 0);

    // Bottom Player
    el.bottomPlayerSwatch.className = `player-swatch ${bottomColor === 'b' ? 'black' : ''}`;
    el.bottomPlayerName.textContent = getName(bottomColor);
    el.bottomPlayerBar.classList.toggle('active-turn', game.status === 'playing' && game.state.turn === bottomColor);
    fillTray(el.bottomCapturedTray, bottomColor === 'w' ? cap.capturedByWhite : cap.capturedByBlack);

    const bottomAdv = bottomColor === 'w' ? cap.diff : -cap.diff;
    el.bottomMaterialBadge.textContent = `+${bottomAdv}`;
    el.bottomMaterialBadge.classList.toggle('hidden', bottomAdv <= 0);

    renderClocks();
  }

  function renderClocks() {
    const show = game.timeLimit > 0;
    el.topClockBox.classList.toggle('hidden', !show);
    el.bottomClockBox.classList.toggle('hidden', !show);
    if (!show) return;

    const topColor = game.flipped ? 'w' : 'b';
    const bottomColor = game.flipped ? 'b' : 'w';

    const topMs = game.clocks[topColor];
    const bottomMs = game.clocks[bottomColor];

    el.topClockTime.textContent = formatClock(topMs);
    el.bottomClockTime.textContent = formatClock(bottomMs);

    el.topClockBox.classList.toggle('active', game.status === 'playing' && game.state.turn === topColor);
    el.bottomClockBox.classList.toggle('active', game.status === 'playing' && game.state.turn === bottomColor);

    el.topClockBox.classList.toggle('low-time', topMs <= 20000 && topMs > 0);
    el.bottomClockBox.classList.toggle('low-time', bottomMs <= 20000 && bottomMs > 0);
  }

  function getGameOverText() {
    const winnerName = game.winner === 'w' ? 'White' : game.winner === 'b' ? 'Black' : null;
    const movesCount = Math.ceil(game.history.length / 2);

    switch (game.status) {
      case 'checkmate':
        return {
          badge: 'CHECKMATE',
          title: `${winnerName} Wins`,
          sub: `Checkmate in ${movesCount} ${movesCount === 1 ? 'move' : 'moves'}`,
          draw: false
        };
      case 'stalemate':
        return {
          badge: 'STALEMATE',
          title: 'Draw',
          sub: 'No legal moves remaining',
          draw: true
        };
      case 'draw_repetition':
        return {
          badge: 'DRAW',
          title: 'Threefold Repetition',
          sub: 'Position repeated three times',
          draw: true
        };
      case 'draw_50':
        return {
          badge: 'DRAW',
          title: '50-Move Rule',
          sub: '100 half-moves without pawn move or capture',
          draw: true
        };
      case 'draw_material':
        return {
          badge: 'DRAW',
          title: 'Insufficient Material',
          sub: 'Neither side can force checkmate',
          draw: true
        };
      case 'timeout':
        return {
          badge: 'TIME OUT',
          title: `${winnerName} Wins`,
          sub: `${oppColor(game.winner) === 'w' ? 'White' : 'Black'} ran out of time`,
          draw: false
        };
      case 'resigned':
        return {
          badge: 'RESIGNATION',
          title: `${winnerName} Wins`,
          sub: `${oppColor(game.winner) === 'w' ? 'White' : 'Black'} resigned`,
          draw: false
        };
      default:
        return null;
    }
  }

  function renderStatus() {
    const inCheck = game.status === 'playing' && isKingInCheck(game.state.board, game.state.turn);
    const turnName = game.state.turn === 'w' ? 'White' : 'Black';

    el.statusBanner.classList.toggle('is-check', inCheck);
    el.statusBanner.classList.toggle('is-gameover', game.status !== 'playing');

    el.turnDot.className = 'turn-dot';
    if (aiThinking) {
      el.turnDot.classList.add('thinking');
    } else if (game.state.turn === 'b') {
      el.turnDot.classList.add('black');
    }

    if (game.status !== 'playing') {
      const info = getGameOverText();
      el.statusText.textContent = `${info.title} · ${info.sub}`;
      el.statusAlertPill.textContent = info.badge;
      el.statusAlertPill.className = `status-pill ${info.draw ? 'blue' : ''}`;
      el.gameOverCard.classList.remove('hidden');
      el.gameOverCard.classList.toggle('is-draw', info.draw);
      el.gameOverBadge.textContent = info.badge;
      el.gameOverTitle.textContent = info.title;
      el.gameOverSub.textContent = info.sub;
    } else {
      el.gameOverCard.classList.add('hidden');
      if (aiThinking) {
        el.statusText.textContent = `AI is thinking…`;
      } else {
        el.statusText.textContent = `${turnName} to move`;
      }
      if (inCheck) {
        el.statusAlertPill.textContent = 'CHECK';
        el.statusAlertPill.className = 'status-pill';
      } else {
        el.statusAlertPill.className = 'status-pill hidden';
      }
    }

    // Header badge & match details
    const diffCap = game.difficulty.charAt(0).toUpperCase() + game.difficulty.slice(1);
    el.modeBadge.textContent = game.mode === 'ai' ? `vs AI · ${diffCap}` : 'Pass & Play';
    el.detailMode.textContent = game.mode === 'ai' ? 'Play vs AI' : 'Pass & Play (2P)';
    el.detailDifficulty.textContent = game.mode === 'ai' ? diffCap : '—';
    el.detailClock.textContent = game.timeLimit ? `${game.timeLimit / 60} min` : 'No Limit';
    el.detailHalfMove.textContent = `${game.state.halfMoveClock} / 100`;

    // Buttons state
    el.undoBtn.disabled = game.history.length === 0;
    el.resignBtn.disabled = game.status !== 'playing';
  }

  function renderMoveHistory() {
    const totalPlies = game.history.length;
    el.moveCountBadge.textContent = `${totalPlies} ${totalPlies === 1 ? 'ply' : 'plies'}`;

    if (totalPlies === 0) {
      el.moveHistoryList.innerHTML = '<div class="empty-history">Make a move to begin the match.</div>';
      return;
    }

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < totalPlies; i += 2) {
      const moveNum = Math.floor(i / 2) + 1;
      const whiteItem = game.history[i];
      const blackItem = game.history[i + 1];

      const row = document.createElement('div');
      row.className = 'move-row';

      const numSpan = document.createElement('span');
      numSpan.className = 'move-num';
      numSpan.textContent = `${moveNum}.`;
      row.appendChild(numSpan);

      const wSpan = document.createElement('span');
      wSpan.className = 'move-san';
      if (i === totalPlies - 1) wSpan.classList.add('latest');
      if (whiteItem.san.endsWith('+') || whiteItem.san.endsWith('#')) wSpan.classList.add('is-check-san');
      wSpan.textContent = whiteItem.san;
      row.appendChild(wSpan);

      const bSpan = document.createElement('span');
      bSpan.className = 'move-san';
      if (blackItem) {
        if (i + 1 === totalPlies - 1) bSpan.classList.add('latest');
        if (blackItem.san.endsWith('+') || blackItem.san.endsWith('#')) bSpan.classList.add('is-check-san');
        bSpan.textContent = blackItem.san;
      }
      row.appendChild(bSpan);

      fragment.appendChild(row);
    }

    el.moveHistoryList.innerHTML = '';
    el.moveHistoryList.appendChild(fragment);
    el.moveHistoryList.scrollTop = el.moveHistoryList.scrollHeight;
  }

  function renderAll() {
    renderBoard();
    renderPlayersAndClocks();
    renderStatus();
    renderMoveHistory();
    renderSoundToggle();
    renderStats();
  }

  /* ============================================================================
     MODAL & EVENT WIRING
     ============================================================================ */

  function syncNewGameModalUI() {
    const syncGroup = (container, value) => {
      container.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.value === String(value));
      });
    };

    syncGroup(el.modeControl, modalDraft.mode);
    syncGroup(el.difficultyControl, modalDraft.difficulty);
    syncGroup(el.sideControl, modalDraft.side);
    syncGroup(el.clockControl, modalDraft.clock);

    const isAI = modalDraft.mode === 'ai';
    el.difficultyGroup.classList.toggle('hidden', !isAI);
    el.sideGroup.classList.toggle('hidden', !isAI);
  }

  function openNewGameModal() {
    modalDraft = {
      mode: game.mode,
      difficulty: game.difficulty,
      side: game.humanColor,
      clock: game.timeLimit
    };
    syncNewGameModalUI();
    el.newGameModal.classList.remove('hidden');
  }

  function closeNewGameModal() {
    el.newGameModal.classList.add('hidden');
  }

  function startNewMatch(opts) {
    cancelPendingAI();
    stopClockLoop();
    closePromotionModal();
    closeNewGameModal();

    game = createFreshGame(opts);
    selectedSq = null;
    legalMovesCache = generateLegalMoves(game.state, game.state.turn);
    saveGame();
    renderAll();
    startClockLoop();
    maybeScheduleAI();
  }

  function bindSegmented(container, key, parseNum = false) {
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      modalDraft[key] = parseNum ? Number(btn.dataset.value) : btn.dataset.value;
      syncNewGameModalUI();
    });
  }

  function bindEvents() {
    // Event delegation for chessboard clicks
    el.board.addEventListener('click', (e) => {
      const sqBtn = e.target.closest('.square');
      if (!sqBtn) return;
      handleSquareClick(Number(sqBtn.dataset.sq));
    });

    el.soundToggleBtn.addEventListener('click', () => {
      sound.enabled = !sound.enabled;
      if (sound.enabled) sound.move();
      renderSoundToggle();
      saveGame();
    });

    el.undoBtn.addEventListener('click', undoMove);

    el.flipBtn.addEventListener('click', () => {
      game.flipped = !game.flipped;
      saveGame();
      renderBoard();
      renderPlayersAndClocks();
    });

    el.resignBtn.addEventListener('click', () => {
      if (game.status !== 'playing') return;
      cancelPendingAI();
      stopClockLoop();
      const resigningColor = game.mode === 'ai' ? game.humanColor : game.state.turn;
      game.status = 'resigned';
      game.winner = oppColor(resigningColor);
      sound.gameOver();
      recordResultIfNeeded();
      saveGame();
      renderAll();
    });

    el.newGameBtn.addEventListener('click', openNewGameModal);
    el.newGameTopBtn.addEventListener('click', openNewGameModal);
    el.closeNewGameModal.addEventListener('click', closeNewGameModal);
    el.cancelNewGameBtn.addEventListener('click', closeNewGameModal);

    el.newGameModal.addEventListener('click', (e) => {
      if (e.target === el.newGameModal) closeNewGameModal();
    });

    el.cancelPromotionBtn.addEventListener('click', closePromotionModal);
    el.promotionModal.addEventListener('click', (e) => {
      if (e.target === el.promotionModal) closePromotionModal();
    });

    bindSegmented(el.modeControl, 'mode');
    bindSegmented(el.difficultyControl, 'difficulty');
    bindSegmented(el.sideControl, 'side');
    bindSegmented(el.clockControl, 'clock', true);

    el.startNewGameBtn.addEventListener('click', () => {
      startNewMatch({
        mode: modalDraft.mode,
        difficulty: modalDraft.difficulty,
        humanColor: modalDraft.side,
        timeLimit: modalDraft.clock
      });
    });

    el.rematchBtn.addEventListener('click', () => {
      startNewMatch({
        mode: game.mode,
        difficulty: game.difficulty,
        humanColor: game.humanColor,
        timeLimit: game.timeLimit
      });
    });

    el.resetStatsBtn.addEventListener('click', () => {
      stats = { wins: 0, draws: 0, losses: 0 };
      saveStats();
      renderStats();
    });

    // Keyboard Escape closes open modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!el.promotionModal.classList.contains('hidden')) closePromotionModal();
        else if (!el.newGameModal.classList.contains('hidden')) closeNewGameModal();
      }
    });
  }

  /* ============================================================================
     BOOTSTRAP
     ============================================================================ */

  function init() {
    loadStats();
    const saved = loadGame();
    game = saved || createFreshGame({ mode: 'ai', difficulty: 'medium', humanColor: 'w', timeLimit: 0 });
    legalMovesCache = generateLegalMoves(game.state, game.state.turn);

    bindEvents();
    renderAll();
    startClockLoop();
    maybeScheduleAI();
  }

  init();
})();
