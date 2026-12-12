// Keyboard control: number keys play the hand, E ends the turn,
// arrows move the target, Esc backs out of whatever is open.

export function bindKeyboard(handler) {
  window.addEventListener('keydown', (event) => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) {
      if (event.key === 'Enter') handler({ type: 'confirm-seed' });
      return;
    }
    const key = event.key;
    if (key >= '1' && key <= '9') handler({ type: 'play-index', index: Number(key) - 1 });
    else if (key === 'e' || key === 'E' || key === ' ') { event.preventDefault(); handler({ type: 'end-turn' }); }
    else if (key === 'Escape') handler({ type: 'escape' });
    else if (key === 'ArrowRight' || key === 'Tab') { event.preventDefault(); handler({ type: 'target-next' }); }
    else if (key === 'ArrowLeft') handler({ type: 'target-prev' });
    else if (key === 'Enter') handler({ type: 'confirm' });
    else if (key === 'd' || key === 'D') handler({ type: 'toggle-deck' });
    else if (key === 'm' || key === 'M') handler({ type: 'toggle-mute' });
  });
}

export function bindClicks(root, handler) {
  root.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    handler(el.dataset.action, el.dataset, el);
  });
}
