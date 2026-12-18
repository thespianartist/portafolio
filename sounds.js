(() => {
  const toggles = [...document.querySelectorAll('[data-sound-toggle]')];
  const storageKey = 'uriel-portfolio-sfx';
  const patterns = {
    cursor: [{ hz: 740, length: 0.045, wave: 'square', gain: 0.18 }],
    confirm: [
      { hz: 520, length: 0.055, wave: 'square', gain: 0.2 },
      { hz: 780, length: 0.075, delay: 0.045, wave: 'square', gain: 0.19 }
    ],
    cancel: [
      { hz: 620, length: 0.06, wave: 'square', gain: 0.17 },
      { hz: 390, length: 0.09, delay: 0.045, wave: 'square', gain: 0.16 }
    ],
    modalOpen: [
      { hz: 390, length: 0.07, wave: 'triangle', gain: 0.16 },
      { hz: 520, length: 0.07, delay: 0.055, wave: 'triangle', gain: 0.17 },
      { hz: 780, length: 0.1, delay: 0.11, wave: 'square', gain: 0.16 }
    ],
    toggleOn: [
      { hz: 470, length: 0.055, wave: 'square', gain: 0.18 },
      { hz: 700, length: 0.08, delay: 0.045, wave: 'square', gain: 0.18 }
    ],
    toggleOff: [
      { hz: 700, length: 0.055, wave: 'square', gain: 0.16 },
      { hz: 440, length: 0.09, delay: 0.045, wave: 'square', gain: 0.16 }
    ],
    toast: [
      { hz: 660, length: 0.06, wave: 'triangle', gain: 0.17 },
      { hz: 880, length: 0.085, delay: 0.055, wave: 'triangle', gain: 0.16 }
    ],
    error: [
      { hz: 300, length: 0.1, wave: 'square', gain: 0.17 },
      { hz: 245, length: 0.12, delay: 0.085, wave: 'square', gain: 0.17 }
    ],
    save: [
      { hz: 520, length: 0.06, wave: 'triangle', gain: 0.16 },
      { hz: 660, length: 0.06, delay: 0.045, wave: 'triangle', gain: 0.16 },
      { hz: 880, length: 0.12, delay: 0.09, wave: 'triangle', gain: 0.17 }
    ]
  };

  let enabled = true;
  let context;
  let master;

  try {
    enabled = localStorage.getItem(storageKey) !== 'off';
  } catch (_) {
    // Keep sounds enabled when browser storage is unavailable.
  }

  function syncToggles() {
    toggles.forEach(button => {
      button.setAttribute('aria-pressed', String(enabled));
      button.setAttribute('aria-label', enabled ? 'Mute interface sounds' : 'Enable interface sounds');
      button.textContent = enabled ? 'SFX ON' : 'SFX OFF';
    });
  }

  function prepareAudio() {
    if (!context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;
      context = new AudioContextClass();
      master = context.createGain();
      master.gain.value = 0.32;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume();
    return true;
  }

  function play(name) {
    if (!enabled || !patterns[name] || !prepareAudio()) return;
    const start = context.currentTime;

    patterns[name].forEach(note => {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const begins = start + (note.delay || 0);
      const ends = begins + note.length;

      oscillator.type = note.wave;
      oscillator.frequency.setValueAtTime(note.hz, begins);
      envelope.gain.setValueAtTime(0.0001, begins);
      envelope.gain.exponentialRampToValueAtTime(note.gain, begins + 0.008);
      envelope.gain.exponentialRampToValueAtTime(0.0001, ends);
      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.start(begins);
      oscillator.stop(ends + 0.015);
    });
  }

  function setEnabled(next) {
    if (enabled === next) return;
    if (next) {
      enabled = true;
      prepareAudio();
      try { localStorage.setItem(storageKey, 'on'); } catch (_) {}
      syncToggles();
      play('toggleOn');
    } else {
      play('toggleOff');
      enabled = false;
      try { localStorage.setItem(storageKey, 'off'); } catch (_) {}
      syncToggles();
    }
  }

  const controlSelector = 'a[href], button, input, select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])';

  document.addEventListener('pointerdown', prepareAudio, true);
  document.addEventListener('keydown', prepareAudio, true);

  document.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return;
    const control = event.target.closest?.(controlSelector);
    if (!control || control.contains(event.relatedTarget) || control.matches(':disabled')) return;
    play('cursor');
  });

  document.addEventListener('focusin', event => {
    if (event.target.matches?.(':focus-visible')) play('cursor');
  });

  document.addEventListener('click', event => {
    const control = event.target.closest?.(controlSelector);
    if (!control || control.matches(':disabled')) return;

    if (control.hasAttribute('data-sound-toggle')) {
      setEnabled(!enabled);
      return;
    }

    if (control.dataset.sound && patterns[control.dataset.sound]) {
      play(control.dataset.sound);
      return;
    }

    if (control.matches('.menu-toggle')) {
      play(control.getAttribute('aria-expanded') === 'true' ? 'modalOpen' : 'cancel');
      return;
    }

    if (control.matches('a[href], button, [role="button"]')) play('confirm');
  });

  document.addEventListener('change', event => {
    if (event.target.matches?.('input[type="checkbox"], input[type="radio"], select')) {
      play(event.target.checked === false ? 'toggleOff' : 'toggleOn');
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menuButton = document.querySelector('.menu-toggle[aria-expanded="true"]');
    const nav = document.querySelector('.main-nav.open');
    if (!menuButton || !nav) return;
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    play('cancel');
  });

  window.portfolioSfx = {
    play,
    setEnabled,
    get enabled() { return enabled; }
  };

  syncToggles();
})();
