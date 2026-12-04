/* 多邻国 · 手动记录面板（v466：改为墨墨 / 炭炭同款页面）
 * 数据源复用 engProgress.dailyLog（每日计划里的多邻国打卡也写这里），形状：
 *   { score:number, dailyLog:{ 'YYYY-MM-DD':{min:分钟, delta:经验} } }
 * 不新建 localStorage key，保证「每日计划打卡」与本页面天然同步。
 * 续火花 'growth:多邻国' 仍由 duoStreaks + streak.js 的种子口径维护。
 */
const DUO = {
  _recOpen: false,
  KEY: 'engProgress',
  mount: null,
  get() {
    let d = S.get(this.KEY, null);
    if (!d || typeof d !== 'object') d = { score: 0, dailyLog: {} };
    if (!d.dailyLog || typeof d.dailyLog !== 'object') d.dailyLog = {};
    return d;
  },
  set(obj) { S.set(this.KEY, obj); },
  render(mount) { if (!mount) return; this.mount = mount; this.draw(); },
  draw() {
    const mount = this.mount; if (!mount) return;
    const ep = this.get();
    const data = ep.dailyLog || {};
    const dates = Object.keys(data).sort();
    mount.innerHTML =
      '<div class="bbdc-head"><div class="bbdc-title">多邻国 · 学习记录</div>' +
      '<button class="bbdc-refresh" data-dadd>＋ 记一笔</button></div>' +
      '<div class="bbdc-updated" data-ddate></div>' +
      '<div id="duoBody" class="bbdc-body"></div>';
    const el = mount.querySelector('[data-ddate]');
    if (el) el.textContent = dates.length ? ('最近更新 ' + dates[dates.length - 1]) : '还没有记录，点右上角记一笔吧～';
    const body = mount.querySelector('#duoBody');
    body.innerHTML = dates.length ? this.dashboard(data) : this.emptyState();
    mount.querySelector('[data-dadd]').onclick = () => this.openForm();
    this.bindRecent(body);
  },
  emptyState() {
    return '<div class="bbdc-empty">还没有记录呀～<br>点右上角 <b>＋ 记一笔</b>，记下当天学了多久、得了多少经验，枝枝帮你画连续天数和热力图。</div>';
  },
  bindRecent(body) {
    const rows = body.querySelectorAll('[data-dedit]') || [];
    body.querySelectorAll('[data-ddel]').forEach(b => b.onclick = (e) => { e.stopPropagation(); this.del(b.dataset.ddel); });
    const clearAll = () => rows.forEach(r => { if (r.classList) r.classList.remove('rec-long'); });
    rows.forEach(r => {
      let timer = null, long = false;
      const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };
      if (r.addEventListener) {
        r.addEventListener('pointerdown', () => {
          long = false; cancel();
          timer = setTimeout(() => { long = true; clearAll(); if (r.classList) r.classList.add('rec-long'); }, 500);
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => r.addEventListener(ev, cancel));
        r.addEventListener('contextmenu', e => { e.preventDefault(); });
      }
      r.onclick = (e) => {
        if (long) { long = false; if (e && e.stopPropagation) e.stopPropagation(); return; }
        clearAll(); this.openForm(r.dataset.dedit);
      };
    });
    const fold = body.querySelector('[data-dfold]');
    const moreBtn = body.querySelector('[data-dmore]');
    if (fold && moreBtn) {
      moreBtn.onclick = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const open = fold.classList.contains('is-open');
        this._recOpen = !open;
        if (open) { fold.classList.remove('is-open'); moreBtn.textContent = moreBtn.dataset.label || '展开'; }
        else { fold.classList.add('is-open'); moreBtn.textContent = '收起'; }
        clearAll();
      };
    }
  },
  openForm(date) {
    const mount = this.mount; if (!mount) return;
    const ep = this.get();
    const d = date || todayStr();
    const cur = (ep.dailyLog[d]) || {};
    const old = mount.querySelector('#duoForm'); if (old) old.remove();
    const form = document.createElement('div');
    form.id = 'duoForm'; form.className = 'bbdc-form';
    const isEdit = !!(cur.min || cur.delta);
    form.innerHTML =
      (date ? '<div class="bbdc-form-date">' + date + '</div>' : '') +
      '<div class="bbdc-form-row"><label>学习时长（分钟）<input class="bbdc-num" type="text" inputmode="numeric" data-fm value="' + (cur.min || '') + '" placeholder="如实填，比如 15"></label></div>' +
      '<div class="bbdc-form-row"><label>获得经验（没有填 0）<input class="bbdc-num" type="text" inputmode="numeric" data-fx value="' + (cur.delta || '') + '" placeholder="0"></label></div>' +
      '<div class="bbdc-form-actions"><button class="bbdc-btn ghost" data-fc>取消</button>' +
      '<button class="bbdc-btn" data-fs>' + (isEdit ? '更新' : '保存') + '</button></div>';
    mount.querySelector('#duoBody').before(form);
    form.querySelector('[data-fc]').onclick = () => form.remove();
    form.querySelector('[data-fs]').onclick = () => {
      const mins = parseInt(form.querySelector('[data-fm]').value, 10) || 0;
      const xp = parseInt(form.querySelector('[data-fx]').value, 10) || 0;
      const obj = this.get();
      if (mins || xp) obj.dailyLog[d] = { min: mins, delta: xp };
      else delete obj.dailyLog[d];
      this.set(obj);
      // 火花口径：多邻国打卡日写入 duoStreaks，历史种子不倒退
      if (mins || xp) {
        const arr = S.get('duoStreaks', []) || [];
        if (arr.indexOf(d) < 0) {
          arr.push(d);
          S.set('duoStreaks', arr.filter(x => x >= addDays(todayStr(), -60)));
        }
      }
      form.remove(); this.draw();
    };
    try { form.querySelector('[data-fm]').focus(); } catch (e) {}
  },
  del(date) {
    const obj = this.get();
    delete obj.dailyLog[date];
    this.set(obj);
    this.draw();
  },
  dashboard(data) {
    const dates = Object.keys(data).sort();
    let totalMin = 0, totalXp = 0;
    dates.forEach(dt => { const v = data[dt] || {}; totalMin += Number(v.min) || 0; totalXp += Number(v.delta) || 0; });
    let streak = 0;
    try {
      if (window.Streak && Streak.ensureItems) {
        const it = Streak.ensureItems().find(x => x.id === 'growth:多邻国');
        if (it) streak = Streak.curStreak(it);
      }
    } catch (e) { streak = 0; }
    const stats = '<div class="bbdc-stats">' +
      this.stat(streak, '连续天数') + this.stat((totalMin / 60).toFixed(1), '累计时长(h)') +
      this.stat(totalXp, '累计经验') + this.stat(dates.length, '学习天数') + '</div>';
    const last30 = []; let c = todayStr();
    for (let i = 0; i < 30; i++) { last30.push(c); c = addDays(c, -1); }
    last30.reverse();
    const bars = '<div class="bbdc-bars">' + last30.map(dt => {
      const t = Number((data[dt] || {}).min) || 0;
      return '<div class="bbdc-bar" title="' + dt + (t ? (': ' + t + ' 分钟') : ': 未学习') + '"><div class="bbdc-bar-f" style="height:' + (t ? Math.max(2, Math.min(64, Math.round(t / 1.5))) : 2) + 'px"></div><span class="bbdc-bar-d">' + dt.slice(5) + '</span></div>';
    }).join('') + '</div>';
    const hmDates = []; let h = todayStr();
    for (let i = 0; i < 140; i++) { hmDates.push(h); h = addDays(h, -1); }
    hmDates.reverse();
    const hm = '<div class="bbdc-hm">' + hmDates.map(dt => {
      const t = Number((data[dt] || {}).min) || 0;
      const lvl = t > 0 ? (t <= 10 ? 1 : t <= 20 ? 2 : t <= 40 ? 3 : 4) : 0;
      return '<div class="bbdc-cell lvl' + lvl + '" title="' + dt + (t ? (': ' + t + ' 分钟') : '') + '"></div>';
    }).join('') + '</div>';
    const recent = dates.slice(-10).reverse();
    const rowHTML = dt => {
      const v = data[dt] || {}; const parts = [];
      if (v.min) parts.push(v.min + ' 分');
      if (v.delta) parts.push('经验 +' + v.delta);
      return '<div class="bbdc-rec" data-dedit="' + dt + '"><span class="bbdc-rec-d">' + dt + '</span>' +
        '<span class="bbdc-rec-v">' + (parts.join(' · ') || '—') + '</span>' +
        '<button class="bbdc-rec-x" data-ddel="' + dt + '">×</button></div>';
    };
    const shown = recent.slice(0, 3), rest = recent.slice(3);
    const recentHTML = '<div class="bbdc-card"><h3>最近记录</h3><div class="bbdc-recent">' +
      shown.map(rowHTML).join('') +
      (rest.length ? '<div class="bbdc-rec-fold' + (this._recOpen ? ' is-open' : '') + '" data-dfold>' + rest.map(rowHTML).join('') + '</div>' +
        '<button class="bbdc-more-btn" data-dmore data-label="展开 ' + rest.length + ' 条">' + (this._recOpen ? '收起' : '展开 ' + rest.length + ' 条') + '</button>' : '') +
      '</div></div>';
    return stats +
      '<div class="bbdc-card"><h3>学习热力图（按分钟）</h3>' + hm + '</div>' +
      '<div class="bbdc-card"><h3>近 30 天学习时长</h3>' + bars + '</div>' + recentHTML;
  },
  stat(n, label) {
    return '<div class="bbdc-stat"><div class="n">' + n + '</div><div class="l">' + label + '</div></div>';
  }
};
window.DUO = DUO;
