// Keyboard input. Letter keys place tiles, Backspace takes one back,
// Enter strikes the anvil, P pauses, M mutes, Space or Enter confirms on
// the menus. Pointer input lives on the buttons themselves, in render.js.
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

export function createInput(handlers) {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) handlers.confirm();
      event.preventDefault();
      return;
    }
    if (PAUSE.has(event.code)) {
      if (!event.repeat) handlers.pause();
      event.preventDefault();
      return;
    }
    if (MUTE.has(event.code)) {
      if (!event.repeat) handlers.mute();
      return;
    }
    if (event.code === 'Backspace') {
      if (!event.repeat) handlers.backspace();
      event.preventDefault();
      return;
    }
    if (/^Key[A-Z]$/.test(event.code)) {
      if (!event.repeat) handlers.letter(event.code.slice(3));
    }
  });
  // A key released while the tab is hidden never sends keyup; nothing here
  // is held, so there is nothing to let go of.
  window.addEventListener('blur', () => {});
}
