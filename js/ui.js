const $ = (id) => document.getElementById(id);

export class UI {
  constructor() {
    this.el = {
      hud: $('hud'), menu: $('menu'), help: $('help'), result: $('result'), pause: $('pause'), loading: $('loading'),
      hpFill: $('hpFill'), hpText: $('hpText'), mpFill: $('mpFill'), mpText: $('mpText'),
      xpFill: $('xpFill'), xpText: $('xpText'), lvlText: $('lvlText'),
      waveText: $('waveText'), enemyText: $('enemyText'), soulText: $('soulText'), soulFill: $('soulFill'), soulBadge: $('soulBadge'),
      bossBar: $('bossBar'), bossFill: $('bossFill'), bossPhase: $('bossPhase'),
      waveTag: $('waveTag'), skillHint: $('skillHint'), desktopHint: $('desktopHint'),
      mobileControls: $('mobileControls'), joystick: $('joystick'), stick: $('stick'),
      btnArise: $('btnArise'), btnSkill: $('btnSkill'), btnDash: $('btnDash'), btnAttack: $('btnAttack'),
      btnMute: $('btnMute'), btnPause: $('btnPause'), toastLayer: $('toastLayer'), bannerLayer: $('bannerLayer'),
      damageFlash: $('damageFlash'), healFlash: $('healFlash'), btnStart: $('btnStart'),
      btnHelp: $('btnHelp'), btnHelpClose: $('btnHelpClose'), btnHelpBack: $('btnHelpBack'),
      btnRetry: $('btnRetry'), btnToMenu: $('btnToMenu'), btnResume: $('btnResume'), btnPauseMenu: $('btnPauseMenu'),
      resultKicker: $('resultKicker'), resultTitle: $('resultTitle'), resultBody: $('resultBody'),
      rsLevel: $('rsLevel'), rsKills: $('rsKills'), rsTime: $('rsTime'), rsDamage: $('rsDamage'),
      joystick: $('joystick'), stick: $('stick')
    };
    this.last = {};
    this.toasts = [];
    this.bannerTimer = null;
    this.hintTimer = null;
    this.isTouch = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
    this.hpLow = false;
    this._wireStatic();
  }

  _wireStatic() {
    const e = this.el;
    e.btnHelp?.addEventListener('click', () => { this.showHelp(true); });
    e.btnHelpClose?.addEventListener('click', () => this.showHelp(false));
    e.btnHelpBack?.addEventListener('click', () => this.showHelp(false));
    e.btnMute?.addEventListener('click', () => {
      this.onMute?.();
    });
    e.btnPause?.addEventListener('click', () => {
      this.onClick?.();
      this.onPause?.();
    });
    // unlock audio + UI blip on any first press
    const unlock = () => { this.onFirstInput?.(); };
    document.addEventListener('pointerdown', unlock, { once: true });
    document.addEventListener('keydown', unlock, { once: true });
  }

  on(callbacks) {
    Object.assign(this, callbacks);
    const e = this.el;
    e.btnStart?.addEventListener('click', () => { this.onClick?.(); this.onStart?.(); });
    e.btnRetry?.addEventListener('click', () => { this.onClick?.(); this.onRetry?.(); });
    e.btnToMenu?.addEventListener('click', () => { this.onClick?.(); this.onToMenu?.(); });
    e.btnResume?.addEventListener('click', () => { this.onClick?.(); this.onResume?.(); });
    e.btnPauseMenu?.addEventListener('click', () => { this.onClick?.(); this.onToMenu?.(); });
  }

  setLoading(done) {
    if (done) {
      this.el.loading.classList.add('gone');
      setTimeout(() => this.el.loading.classList.add('hidden'), 700);
    }
  }

  showHUD(show) {
    this.el.hud.classList.toggle('hidden', !show);
    this.el.hud.setAttribute('aria-hidden', show ? 'false' : 'true');
    if (show) {
      this.el.mobileControls.classList.remove('hidden');
      this.el.desktopHint.classList.toggle('hidden', this.isTouch);
      this.el.skillHint.classList.remove('hidden');
      clearTimeout(this.hintTimer);
      this.hintTimer = setTimeout(() => this.el.skillHint.classList.add('hidden'), 16000);
    }
  }

  showMenu(show) {
    this.el.menu.classList.toggle('hidden', !show);
    if (show) {
      this.el.result.classList.add('hidden');
      this.el.pause.classList.add('hidden');
      this.el.help.classList.add('hidden');
      this.showHUD(false);
      this.hideBoss();
      this.clearToasts();
    }
  }

  showHelp(show) {
    this.el.help.classList.toggle('hidden', !show);
    this.el.menu.classList.toggle('hidden', show);
  }

  showPause(show) {
    this.el.pause.classList.toggle('hidden', !show);
  }

  showResult(win, stats) {
    const e = this.el;
    e.result.classList.remove('hidden');
    e.result.classList.toggle('win', win);
    e.resultKicker.textContent = win ? 'PORTÃO FECHADO' : 'VOCÊ MORREU';
    e.resultTitle.textContent = win ? 'O MONARCA DESPERTOU' : 'O PORTÃO PERMANECE ABERTO';
    e.resultBody.textContent = win
      ? 'Vesper caiu de joelhos. As sombras reconhecem seu novo mestre. O Sistema registra a caçada como concluída.'
      : 'As sombras reivindicaram seu corpo. Mas o Sistema oferece outra chance. Erga-se e tente novamente.';
    e.rsLevel.textContent = stats.level;
    e.rsKills.textContent = stats.kills;
    e.rsTime.textContent = this.fmtTime(stats.time);
    e.rsDamage.textContent = stats.damage >= 1000 ? (stats.damage / 1000).toFixed(1) + 'k' : stats.damage;
    e.btnRetry.querySelector('span').textContent = win ? 'CAÇAR NOVAMENTE' : 'TENTAR NOVAMENTE';
    this.showHUD(false);
    this.hideBoss();
  }

  fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  }

  update(game, dt) {
    const p = game.player;
    const e = this.el;
    const hpP = Math.max(0, p.hp / p.maxHp);
    e.hpFill.style.transform = `scaleX(${hpP})`;
    e.mpFill.style.transform = `scaleX(${Math.max(0, p.mp / p.maxMp)})`;
    e.xpFill.style.transform = `scaleX(${Math.max(0, Math.min(1, p.xp / p.xpNext))})`;
    const hpKey = `${Math.ceil(p.hp)}/${p.maxHp}`;
    if (hpKey !== this.last.hp) { e.hpText.textContent = hpKey; this.last.hp = hpKey; }
    const mpKey = `${Math.ceil(p.mp)}/${p.maxMp}`;
    if (mpKey !== this.last.mp) { e.mpText.textContent = mpKey; this.last.mp = mpKey; }
    const xpKey = `${Math.floor(p.xp / p.xpNext * 100)}%`;
    if (xpKey !== this.last.xp) { e.xpText.textContent = xpKey; this.last.xp = xpKey; }
    if (this.last.lvl !== p.level) { e.lvlText.textContent = p.level; this.last.lvl = p.level; }

    const waveKey = `${game.waveIndex + 1}`;
    if (this.last.wave !== waveKey) {
      e.waveText.textContent = game.bossFight ? 'FINAL' : `${game.waveIndex + 1} / ${game.waveCount}`;
      e.waveTag.querySelector('b').textContent = game.bossFight ? '★' : game.waveIndex + 1;
      this.last.wave = waveKey;
    }
    const aliveCount = game.enemies.filter(x => x.alive).length + (game.boss?.alive ? 1 : 0);
    const enemyKey = game.bossFight ? (game.boss?.alive ? 'VESPER' : '0') : `${aliveCount}`;
    if (this.last.enemies !== enemyKey) { e.enemyText.textContent = enemyKey; this.last.enemies = enemyKey; }
    if (this.last.souls !== p.souls) {
      e.soulText.textContent = p.souls;
      e.soulFill.style.transform = `scaleX(${p.souls / p.maxSouls})`;
      e.soulBadge.textContent = p.souls;
      e.soulBadge.classList.toggle('zero', p.souls === 0);
      e.btnArise.classList.toggle('disabled', p.souls === 0);
      this.last.souls = p.souls;
    }

    // cooldowns
    this.setCooldown(e.btnSkill, p.skillCd / 2.1);
    this.setCooldown(e.btnDash, p.dashCd / 1.35);
    this.setCooldown(e.btnArise, p.ariseCd / 1.2);
    this.setCooldown(e.btnAttack, p.attackCd / .25);
    e.btnSkill.classList.toggle('disabled', p.mp < 22 && p.skillCd <= 0);

    // low hp
    const low = hpP <= .28 && p.alive;
    if (low !== this.hpLow) {
      this.hpLow = low;
      e.damageFlash.classList.toggle('low', low);
    }

    // boss bar
    if (game.boss) {
      const ratio = Math.max(0, game.boss.hp / game.boss.maxHp);
      e.bossFill.style.transform = `scaleX(${ratio})`;
    }
  }

  setCooldown(btn, ratio) {
    if (!btn) return;
    const r = Math.max(0, Math.min(1, ratio || 0));
    if (r > 0.001) {
      btn.classList.add('cooling');
      btn.style.setProperty('--cd', r.toFixed(3));
    } else {
      btn.classList.remove('cooling');
    }
  }

  levelUp(player) {
    this.toast('gold', 'NÍVEL AUMENTOU', `Você alcançou o nível ${player.level}. Vida, mana e dano elevados.`, 3600);
    clearTimeout(this._lvT);
    this.banner('gold', 'SISTEMA', 'NÍVEL ' + player.level, 'ATRIBUTOS RESTAURADOS');
    this.flash('#7fdcff', .25);
  }

  bossPhase(n) {
    this.el.bossPhase.textContent = n === 2 ? 'FASE II' : 'FASE I';
  }

  showBoss(boss) {
    this.el.bossBar.classList.remove('hidden');
    this.el.bossPhase.textContent = 'FASE I';
    this.el.bossFill.style.transform = 'scaleX(1)';
    this.el.enemyText.textContent = 'VESPER';
  }

  hideBoss() {
    this.el.bossBar.classList.add('hidden');
  }

  toast(kind = 'blue', title = '', body = '', ms = 4200) {
    const layer = this.el.toastLayer;
    if (!layer) return;
    const div = document.createElement('div');
    div.className = `toast ${kind}`;
    div.innerHTML = `<div class="toast-head"><span>◈</span> NOTIFICAÇÃO DO SISTEMA <em>${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</em></div><div class="toast-title"></div><div class="toast-body"></div>`;
    div.querySelector('.toast-title').textContent = title;
    div.querySelector('.toast-body').textContent = body;
    layer.appendChild(div);
    this.toasts.push(div);
    while (this.toasts.length > 3) this.removeToast(this.toasts[0]);
    const timer = setTimeout(() => this.removeToast(div), ms);
    div._timer = timer;
  }

  removeToast(div) {
    if (!div || !div.parentElement) return;
    clearTimeout(div._timer);
    const i = this.toasts.indexOf(div);
    if (i >= 0) this.toasts.splice(i, 1);
    div.classList.add('out');
    setTimeout(() => div.remove(), 320);
  }

  clearToasts() {
    this.toasts.forEach(t => t.remove());
    this.toasts = [];
  }

  banner(kind = 'blue', kicker = '', title = '', sub = '') {
    const layer = this.el.bannerLayer;
    layer.innerHTML = '';
    const div = document.createElement('div');
    div.className = `banner ${kind}`;
    div.innerHTML = `<div class="b-kicker"></div><div class="b-title"></div><div class="b-sub"></div>`;
    div.querySelector('.b-kicker').textContent = kicker;
    div.querySelector('.b-title').textContent = title;
    div.querySelector('.b-sub').textContent = sub;
    layer.appendChild(div);
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => { layer.innerHTML = ''; }, 2800);
  }

  flash(color = '#ff3355', strength = .55) {
    const f = this.el.damageFlash;
    f.style.background = `radial-gradient(circle at 50% 50%, transparent 28%, ${color} 100%)`;
    f.style.opacity = strength;
    f.classList.add('on');
    clearTimeout(this._flashT);
    this._flashT = setTimeout(() => { f.classList.remove('on'); f.style.opacity = ''; }, 110);
  }

  hurtFlash() {
    this.flash('rgba(255,24,64,.65)', .85);
  }

  healFlash() {
    const f = this.el.healFlash;
    f.style.opacity = .85;
    clearTimeout(this._healT);
    this._healT = setTimeout(() => { f.style.opacity = 0; }, 120);
  }

  flashMP() {
    const bar = this.el.mpFill.parentElement;
    bar.animate([{ boxShadow: 'inset 0 0 14px rgba(255,59,92,.9)' }, { boxShadow: 'inset 0 0 0 rgba(255,59,92,0)' }], { duration: 500 });
  }

  hint(text) {
    const h = this.el.skillHint;
    if (!h) return;
    h.classList.remove('hidden');
    h.innerHTML = text;
    clearTimeout(this.hintTimer);
    this.hintTimer = setTimeout(() => h.classList.add('hidden'), 7000);
  }

  setMuted(m) {
    this.el.btnMute.classList.toggle('muted', m);
  }
}
