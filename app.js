/* ═══════════════════════════════════════
   OUTWORLD SYSTEM — APP.JS
   ═══════════════════════════════════════ */

(function() {
  'use strict';

  // ═══ STATE ═══
  const state = {
    currentNode: 'node-landing',
    xp: 4520,
    maxXp: 6000,
    signalStrength: 68,
    hubCompletion: 65,
    completedQuests: new Set(),
    exitShown: false,
  };

  // ═══ 7-DAY COUNTDOWN (synchronized) ═══
  const VAULT_END = new Date();
  VAULT_END.setDate(VAULT_END.getDate() + 7);

  function getCountdown() {
    const now = new Date();
    let diff = VAULT_END - now;
    if (diff <= 0) return { days: 0, hours: 0, mins: 0, secs: 0, expired: true };
    const days = Math.floor(diff / 86400000); diff %= 86400000;
    const hours = Math.floor(diff / 3600000); diff %= 3600000;
    const mins = Math.floor(diff / 60000); diff %= 60000;
    const secs = Math.floor(diff / 1000);
    return { days, hours, mins, secs, expired: false };
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function updateAllTimers() {
    const t = getCountdown();
    if (t.expired) {
      window.location.href = '#missed-out';
      document.body.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;background:#050505;color:#fff;font-family:Orbitron,sans-serif;text-align:center;padding:24px;">
          <h1 style="font-size:clamp(32px,6vw,64px);margin-bottom:16px;color:#ff3333;">VAULT SEALED</h1>
          <p style="color:#888;font-size:16px;margin-bottom:32px;">The 7-day window has closed. Join the waitlist for next drop.</p>
          <input type="email" placeholder="Your email" style="padding:14px 24px;background:#111;border:1px solid #333;color:#fff;font-size:16px;width:300px;max-width:90%;margin-bottom:12px;"/>
          <button style="padding:14px 32px;background:#ff3333;color:#fff;border:none;font-family:Orbitron,sans-serif;font-size:13px;letter-spacing:2px;cursor:pointer;">JOIN WAITLIST</button>
        </div>`;
      return;
    }
    // Vault timer
    const vtD = document.getElementById('vtDays');
    const vtH = document.getElementById('vtHours');
    const vtM = document.getElementById('vtMins');
    if (vtD) { vtD.textContent = pad(t.days); vtH.textContent = pad(t.hours); vtM.textContent = pad(t.mins); }
    // Scarcity popup timer
    const scD = document.getElementById('scDays');
    const scH = document.getElementById('scHours');
    const scM = document.getElementById('scMins');
    const scS = document.getElementById('scSecs');
    if (scD) { scD.textContent = pad(t.days); scH.textContent = pad(t.hours); scM.textContent = pad(t.mins); scS.textContent = pad(t.secs); }
  }

  setInterval(updateAllTimers, 1000);
  updateAllTimers();

  // ═══ NODE NAVIGATION ═══
  function navigateTo(nodeId) {
    document.querySelectorAll('.node').forEach(n => n.classList.remove('active'));
    const target = document.getElementById(nodeId);
    if (target) {
      target.classList.add('active');
      state.currentNode = nodeId;
      window.scrollTo(0, 0);
    }
    // Update nav pills
    document.querySelectorAll('.nav-pill').forEach(p => {
      p.classList.toggle('active', p.dataset.target === nodeId);
    });
  }

  // Enter button → Hub
  document.getElementById('enterBtn')?.addEventListener('click', () => {
    const landing = document.getElementById('node-landing');
    landing.style.transition = 'opacity 0.6s, transform 0.6s';
    landing.style.opacity = '0';
    landing.style.transform = 'scale(1.05)';
    setTimeout(() => navigateTo('node-hub'), 600);
  });

  // Nav pills
  document.querySelectorAll('.nav-pill').forEach(pill => {
    pill.addEventListener('click', () => navigateTo(pill.dataset.target));
  });

  // Scarcity CTA → Vault
  document.getElementById('scarcityCta')?.addEventListener('click', () => {
    document.getElementById('scarcityPopup')?.classList.remove('active');
    navigateTo('node-vault');
  });

  // ═══ AUDIO WAVE BARS ═══
  const waveContainer = document.getElementById('audioWave');
  if (waveContainer) {
    for (let i = 0; i < 40; i++) {
      const bar = document.createElement('div');
      bar.className = 'wave-bar';
      const h = Math.random() * 40 + 10;
      bar.style.height = h + 'px';
      if (i < 18) bar.classList.add('active');
      waveContainer.appendChild(bar);
    }
  }

  // Play snippet button animation
  let isPlaying = false;
  document.getElementById('playSnippetBtn')?.addEventListener('click', function() {
    isPlaying = !isPlaying;
    const icon = this.querySelector('.material-symbols-outlined');
    if (icon) icon.textContent = isPlaying ? 'pause' : 'play_arrow';
    this.querySelector('span:last-child') && (this.childNodes[1].textContent = isPlaying ? ' PAUSE' : ' PLAY SNIPPET');
  });

  // ═══ XP & GAMIFICATION ═══
  function updateXP(amount) {
    state.xp = Math.min(state.xp + amount, state.maxXp);
    state.signalStrength = Math.min(100, state.signalStrength + Math.floor(amount / 20));
    state.hubCompletion = Math.min(100, state.hubCompletion + Math.floor(amount / 50));

    // XP display
    const xpDisp = document.getElementById('xpDisplay');
    if (xpDisp) xpDisp.textContent = state.xp.toLocaleString() + ' / ' + state.maxXp.toLocaleString();

    // XP bar
    const xpBar = document.getElementById('xpBarFill');
    if (xpBar) xpBar.style.width = (state.xp / state.maxXp * 100) + '%';

    // Signal strength
    const sig = document.getElementById('signalStrength');
    if (sig) sig.textContent = state.signalStrength;

    // Hub progress
    const hubFill = document.getElementById('hubProgressFill');
    const hubPct = document.getElementById('hubProgressPct');
    if (hubFill) hubFill.style.width = state.hubCompletion + '%';
    if (hubPct) hubPct.textContent = state.hubCompletion + '%';

    // Flash effect
    showNotification(`+${amount} XP Gained!`);
  }

  function showNotification(msg) {
    const notif = document.createElement('div');
    notif.textContent = msg;
    Object.assign(notif.style, {
      position: 'fixed', top: '20px', right: '20px', zIndex: '9000',
      padding: '12px 24px', background: 'var(--neon-gold)', color: '#000',
      fontFamily: 'Orbitron, sans-serif', fontSize: '13px', fontWeight: '700',
      letterSpacing: '2px', borderRadius: '4px',
      boxShadow: '0 4px 20px rgba(255,215,0,0.4)',
      animation: 'slideIn 0.3s ease-out',
    });
    document.body.appendChild(notif);
    setTimeout(() => {
      notif.style.opacity = '0';
      notif.style.transform = 'translateX(100px)';
      notif.style.transition = 'all 0.3s';
      setTimeout(() => notif.remove(), 300);
    }, 2000);
  }

  // Quest buttons
  document.querySelectorAll('.quest-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const xp = parseInt(this.dataset.xp);
      const card = this.closest('.quest-featured, .quest-card');
      const cardId = card?.id;
      if (cardId && state.completedQuests.has(cardId)) return;
      if (cardId) state.completedQuests.add(cardId);

      this.textContent = '✓ DONE';
      this.style.background = 'var(--neon-gold)';
      this.style.color = '#000';
      this.disabled = true;
      updateXP(xp);
    });
  });

  // ═══ GLITCH HOVER ═══
  document.querySelectorAll('button, .quest-card h4, .hub-hero-title').forEach(el => {
    el.classList.add('glitch-hover');
  });

  // ═══ VAULT FORM ═══
  document.getElementById('vaultForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('vaultEmail')?.value;
    if (email) {
      showNotification('Vault Access Granted!');
      updateXP(500);
      const lockIcon = document.querySelector('.vault-lock-icon');
      if (lockIcon) { lockIcon.textContent = 'lock_open'; lockIcon.style.color = '#00ff88'; }
    }
  });

  // ═══ EXIT INTENT ═══
  document.addEventListener('mouseleave', function(e) {
    if (e.clientY <= 0 && !state.exitShown && state.currentNode !== 'node-landing') {
      state.exitShown = true;
      document.getElementById('exitOverlay')?.classList.add('active');
    }
  });

  document.getElementById('exitCloseBtn')?.addEventListener('click', () => {
    document.getElementById('exitOverlay')?.classList.remove('active');
  });

  document.getElementById('exitForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('exitEmail')?.value;
    if (email) {
      showNotification('Secret Bonus Unlocked!');
      document.getElementById('exitOverlay')?.classList.remove('active');
      updateXP(200);
    }
  });

  // ═══ SCARCITY POPUP (after 60s on Hub or Vault) ═══
  let scarcityTimer = null;
  function startScarcityTimer() {
    if (scarcityTimer) return;
    scarcityTimer = setTimeout(() => {
      const popup = document.getElementById('scarcityPopup');
      if (popup && (state.currentNode === 'node-hub' || state.currentNode === 'node-vault')) {
        popup.classList.add('active');
      }
    }, 60000);
  }

  document.getElementById('scarcityClose')?.addEventListener('click', () => {
    document.getElementById('scarcityPopup')?.classList.remove('active');
  });

  // Start scarcity timer when navigating to hub/vault
  const origNav = navigateTo;

  // ═══ COPY REFERRAL ═══
  document.getElementById('copyRefBtn')?.addEventListener('click', function() {
    navigator.clipboard?.writeText('outworld.io/ref/agent-003');
    showNotification('Referral Link Copied!');
    updateXP(50);
  });

  // ═══ PREORDER BUTTON ═══
  document.getElementById('preorderBtn')?.addEventListener('click', () => {
    navigateTo('node-vault');
  });

  // ═══ ACCOUNT BUTTON ═══
  document.getElementById('accountBtn')?.addEventListener('click', () => {
    navigateTo('node-social');
  });

  // ═══ INITIALISE ═══
  // Generate audio wave
  updateAllTimers();

  // Start scarcity timer on first inner-page navigation
  const enterBtn = document.getElementById('enterBtn');
  if (enterBtn) {
    enterBtn.addEventListener('click', () => {
      setTimeout(startScarcityTimer, 1000);
    });
  }

  // Add CSS animation for notifications
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `;
  document.head.appendChild(style);

})();
