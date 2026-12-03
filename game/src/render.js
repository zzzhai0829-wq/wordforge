// The renderer paints the forge state into the DOM. It rebuilds the rack
// and the anvil only when their contents change, so clicks never land on
// a button that has just been replaced; the clock, heat and score update
// as text whenever they move.
import { GRADES, ROUND_TIME } from './config.js';
import { SCREEN_GAME_OVER, SCREEN_HOWTO, SCREEN_PLAY, SCREEN_ROUND_END, currentWord, heatBand, placedWord } from './forge.js';
import { ROUNDS } from './words.js';

function $(id) {
  return document.getElementById(id);
}

function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function createRenderer(handlers) {
  const els = {
    score: $('score'),
    best: $('best'),
    round: $('round'),
    streak: $('streak'),
    timer: $('timer'),
    heatLabel: $('heat-label'),
    heatFill: $('heat-fill'),
    heatValue: $('heat-value'),
    clueKicker: $('clue-kicker'),
    clue: $('clue'),
    clueHint: $('clue-hint'),
    slots: $('slots'),
    partsHint: $('parts-hint'),
    rack: $('rack'),
    forgeBtn: $('forge-btn'),
    clearBtn: $('clear-btn'),
    shuffleBtn: $('shuffle-btn'),
    message: $('message'),
    celebration: $('celebration'),
    celebrationWord: $('celebration-word'),
    celebrationParts: $('celebration-parts'),
    celebrationPoints: $('celebration-points'),
    howto: $('screen-howto'),
    roundScreen: $('screen-round'),
    roundTitle: $('round-title'),
    roundLine: $('round-line'),
    roundStats: $('round-stats'),
    overScreen: $('screen-over'),
    overTitle: $('over-title'),
    overGrade: $('over-grade'),
    overLine: $('over-line'),
    overStats: $('over-stats'),
    pauseScreen: $('screen-pause'),
    status: $('status'),
    mute: $('mute'),
  };

  let lastRackSig = '';
  let lastSlotSig = '';
  let lastCelebration = null;
  let lastAnnounced = '';

  $('start-btn').addEventListener('click', handlers.onStart);
  els.forgeBtn.addEventListener('click', handlers.onForge);
  els.clearBtn.addEventListener('click', handlers.onClear);
  els.shuffleBtn.addEventListener('click', handlers.onShuffle);
  $('next-btn').addEventListener('click', handlers.onNext);
  $('again-btn').addEventListener('click', handlers.onAgain);
  $('resume-btn').addEventListener('click', handlers.onResume);
  els.mute.addEventListener('click', handlers.onMute);

  function setText(el, value) {
    if (el.textContent !== value) el.textContent = value;
  }

  function announce(message) {
    if (message !== '' && message !== lastAnnounced) {
      els.status.textContent = message;
      lastAnnounced = message;
    }
  }

  function drawRack(state) {
    const sig = state.rack.map((tile) => `${tile.letter}${tile.used ? '1' : '0'}`).join('|');
    if (sig === lastRackSig) return;
    lastRackSig = sig;
    els.rack.replaceChildren();
    state.rack.forEach((tile, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tile';
      button.textContent = tile.letter;
      button.disabled = tile.used;
      button.dataset.letter = tile.letter;
      button.dataset.index = String(index);
      button.setAttribute('aria-label', `letter ${tile.letter}`);
      button.addEventListener('click', () => handlers.onTile(index));
      els.rack.appendChild(button);
    });
  }

  function drawSlots(state) {
    const sig = state.slots.map((tile) => (tile === null ? '_' : tile.letter)).join('');
    if (sig === lastSlotSig) return;
    lastSlotSig = sig;
    els.slots.replaceChildren();
    state.slots.forEach((tile, index) => {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = tile === null ? 'slot' : 'slot filled';
      cell.textContent = tile === null ? '' : tile.letter;
      cell.dataset.slot = String(index);
      cell.setAttribute('aria-label', tile === null ? `empty slot ${index + 1}` : `placed ${tile.letter}, click to take back`);
      cell.addEventListener('click', () => handlers.onSlot(index));
      els.slots.appendChild(cell);
    });
  }

  function drawCelebration(state) {
    const celebration = state.celebration;
    if (celebration === null) {
      els.celebration.hidden = true;
      lastCelebration = null;
      return;
    }
    if (lastCelebration !== celebration) {
      lastCelebration = celebration;
      setText(els.celebrationWord, celebration.word);
      setText(els.celebrationParts, celebration.parts.join(' + '));
      setText(els.celebrationPoints, `+${celebration.points} pts`);
      const inner = $('celebration-inner');
      inner.querySelectorAll('.spark').forEach((spark) => spark.remove());
      for (let i = 0; i < 16; i += 1) {
        const spark = document.createElement('span');
        spark.className = 'spark';
        const angle = Math.random() * Math.PI * 2;
        const dist = 70 + Math.random() * 130;
        spark.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
        spark.style.setProperty('--dy', `${Math.sin(angle) * dist - 40}px`);
        spark.style.left = `${20 + Math.random() * 60}%`;
        spark.style.top = `${20 + Math.random() * 60}%`;
        inner.appendChild(spark);
      }
    }
    els.celebration.hidden = false;
  }

  function statBox(value, label) {
    return `<div class="box"><b>${value}</b><span>${label}</span></div>`;
  }

  function draw(state, best, muted) {
    const word = currentWord(state);
    const band = heatBand(state);

    setText(els.score, String(state.score));
    setText(els.best, String(Math.max(best, state.score)));
    setText(els.round, `${Math.max(state.round, 1)} / 3`);
    setText(els.streak, `×${state.streak}`);
    setText(els.timer, formatTime(state.timeLeft));
    els.timer.classList.toggle('low', state.screen === SCREEN_PLAY && state.timeLeft <= 15);
    setText(els.heatLabel, `FURNACE · ${band.name}`);
    els.heatFill.style.width = `${state.heat}%`;
    setText(els.heatValue, `${Math.round(state.heat)}°`);
    setText(els.mute, muted ? '🔇' : '🔊');

    if (word !== null) {
      setText(els.clueKicker, `ROUND ${state.round} · ${ROUNDS[state.round - 1].name.toUpperCase()} — WORD ${state.wordIndex + 1} OF ${state.words.length}`);
      setText(els.clue, word.clue);
      setText(
        els.partsHint,
        `Two parts: ${word.parts[0].length} letters + ${word.parts[1].length} letters`,
      );
    }
    drawSlots(state);
    drawRack(state);
    els.forgeBtn.disabled = state.screen !== SCREEN_PLAY || state.slots.includes(null) || state.celebration !== null;
    setText(els.message, state.message);
    els.message.className = state.messageKind === 'bad' ? 'bad' : state.messageKind === 'good' ? 'good' : '';
    drawCelebration(state);

    els.howto.hidden = state.screen !== SCREEN_HOWTO;
    els.roundScreen.hidden = state.screen !== SCREEN_ROUND_END;
    els.overScreen.hidden = state.screen !== SCREEN_GAME_OVER;
    els.pauseScreen.hidden = !(state.paused && state.screen === SCREEN_PLAY);

    if (state.screen === SCREEN_ROUND_END) {
      setText(els.roundTitle, `Round ${state.round} complete!`);
      setText(
        els.roundLine,
        state.roundForged === state.words.length
          ? `Every word forged — the furnace is proud.`
          : `You forged ${state.roundForged} of ${state.words.length} words before the clock ran out.`,
      );
      els.roundStats.innerHTML =
        statBox(`+${state.roundScore}`, 'ROUND POINTS') +
        statBox(String(state.score), 'TOTAL SCORE') +
        statBox(`×${state.bestStreak}`, 'BEST STREAK');
      setText($('next-btn'), state.round >= 3 ? 'SEE RESULTS →' : 'NEXT ROUND →');
    }
    if (state.screen === SCREEN_GAME_OVER) {
      const grade = GRADES.find((entry) => state.score >= entry.min) ?? GRADES[GRADES.length - 1];
      setText(els.overTitle, 'The forge cools…');
      setText(els.overGrade, `${grade.title} — ${grade.line}`);
      setText(
        els.overLine,
        `You forged ${state.forged} word${state.forged === 1 ? '' : 's'} across 3 rounds.`,
      );
      els.overStats.innerHTML =
        statBox(String(state.score), 'FINAL SCORE') +
        statBox(String(state.forged), 'WORDS FORGED') +
        statBox(`×${state.bestStreak}`, 'BEST STREAK') +
        statBox(String(Math.max(best, state.score)), 'BEST EVER');
    }

    if (state.screen === SCREEN_PLAY && word !== null) {
      announce(`Round ${state.round}, word ${state.wordIndex + 1} of ${state.words.length}. ${word.clue}`);
    } else if (state.screen === SCREEN_ROUND_END) {
      announce(`Round ${state.round} complete. Score ${state.score}.`);
    } else if (state.screen === SCREEN_GAME_OVER) {
      announce(`Game over. Final score ${state.score}.`);
    }
  }

  return { draw, announce };
}
