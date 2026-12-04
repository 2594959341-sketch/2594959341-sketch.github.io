/* 语法学习 · B站英语兔《英语语法精讲合集》29 讲（v466 建）
 * 目录按公开整理（http://www.peterjxl.com/English/Yingyutu）逐集核对，共 29 集。
 * 数据存本地 localStorage（mumu_grammar），形状：
 *   { lessons:{ '1':{ done:1, date:'YYYY-MM-DD' } }, updated:'YYYY-MM-DD' }
 * 只记「哪一讲学过了」，不编造时长；后续要加影子跟读 / 看美剧学英语再另开页。
 */
const GRAMMAR = {
  KEY: 'mumu_grammar',
  TOTAL: 29,
  LESSONS: [
    { n: 1, g: '起步与总览', t: '请先看这里' },
    { n: 2, g: '起步与总览', t: '英语语法综述' },
    { n: 3, g: '动词系统', t: '动词分类' },
    { n: 4, g: '动词系统', t: '动词时态' },
    { n: 5, g: '动词系统', t: '动词语气（虚拟语气）' },
    { n: 6, g: '动词系统', t: '非谓语动词' },
    { n: 7, g: '动词系统', t: '独立主格' },
    { n: 8, g: '动词系统', t: '助动词 & 情态动词' },
    { n: 9, g: '动词系统', t: '系动词' },
    { n: 10, g: '动词系统', t: '使役动词' },
    { n: 11, g: '从句', t: '从句' },
    { n: 12, g: '词类', t: '冠词' },
    { n: 13, g: '词类', t: '介词' },
    { n: 14, g: '词类', t: '名词' },
    { n: 15, g: '词类', t: '代词' },
    { n: 16, g: '词类', t: '数词' },
    { n: 17, g: '词类', t: '形容词' },
    { n: 18, g: '词类', t: '副词' },
    { n: 19, g: '词类', t: '连词' },
    { n: 20, g: '词类', t: '叹词' },
    { n: 21, g: '词类', t: '限定词' },
    { n: 22, g: '词类', t: '构词法' },
    { n: 23, g: '句子与表达', t: '句子成分 & 分类' },
    { n: 24, g: '句子与表达', t: '被动' },
    { n: 25, g: '句子与表达', t: '倒装' },
    { n: 26, g: '句子与表达', t: '强调' },
    { n: 27, g: '句子与表达', t: '省略' },
    { n: 28, g: '句子与表达', t: '主谓一致' },
    { n: 29, g: '句子与表达', t: '英文标点' }
  ],
  GROUPS: ['起步与总览', '动词系统', '从句', '词类', '句子与表达'],
  mount: null,
  get() {
    let d = S.get(this.KEY, null);
    if (!d || typeof d !== 'object') d = { lessons: {}, updated: '' };
    if (!d.lessons || typeof d.lessons !== 'object') d.lessons = {};
    return d;
  },
  set(obj) { S.set(this.KEY, obj); },
  doneCount() {
    const d = this.get();
    return this.LESSONS.filter(l => d.lessons[l.n] && d.lessons[l.n].done).length;
  },
  render(mount) { if (!mount) return; this.mount = mount; this.draw(); },
  draw() {
    const mount = this.mount; if (!mount) return;
    const d = this.get();
    const done = this.doneCount();
    const pct = Math.round(done / this.TOTAL * 100);
    const groups = this.GROUPS.map(g => {
      const list = this.LESSONS.filter(l => l.g === g);
      return '<div class="gram-group"><div class="gram-gtitle">' + g + ' <span>' + list.filter(l => d.lessons[l.n] && d.lessons[l.n].done).length + '/' + list.length + '</span></div>' +
        list.map(l => {
          const v = d.lessons[l.n]; const on = !!(v && v.done);
          return '<div class="gram-row' + (on ? ' done' : '') + '" data-glesson="' + l.n + '">' +
            '<span class="gram-num">' + String(l.n).padStart(2, '0') + '</span>' +
            '<span class="gram-title">' + l.t + '</span>' +
            '<span class="gram-date" title="' + (on && v.at ? esc(v.at) : '') + '">' + (on && v.date ? (v.at ? String(v.at).slice(0, 12) : v.date.slice(5)) : '') + '</span>' +
            '<span class="gram-check">' + (on ? '✓' : '') + '</span></div>';
        }).join('') + '</div>';
    }).join('');
    mount.innerHTML =
      '<div class="bbdc-head"><div class="bbdc-title">语法 · 英语兔 29 讲</div><div class="gram-count">' + done + '/' + this.TOTAL + '</div></div>' +
      '<div class="gram-progress"><i style="width:' + pct + '%"></i></div>' +
      '<div class="bbdc-updated">B站 · 英语兔《英语语法精讲合集》共 29 集</div>' +
      groups;
    mount.querySelectorAll('[data-glesson]').forEach(row => row.onclick = () => this.toggle(Number(row.dataset.glesson)));
  },
  toggle(n) {
    const d = this.get();
    const cur = d.lessons[n];
    if (cur && cur.done) delete d.lessons[n];
    else d.lessons[n] = { done: 1, date: todayStr() };
    d.updated = todayStr();
    this.set(d);
    this.draw();
  }
};
window.GRAMMAR = GRAMMAR;
