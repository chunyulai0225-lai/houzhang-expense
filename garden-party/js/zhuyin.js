/* 注音：開啟時才從 CDN 載入 pinyin-pro，轉成注音後以直式小字標在國字右側 */
(function () {
  'use strict';
  let lib = null, loading = null;
  function load() {
    if (lib) return Promise.resolve(lib);
    if (loading) return loading;
    loading = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/pinyin-pro@3.26.0/dist/index.js';
      s.onload = () => { lib = window.pinyinPro; lib ? res(lib) : rej(new Error('no lib')); };
      s.onerror = () => { loading = null; rej(new Error('load failed')); };
      document.head.appendChild(s);
    });
    return loading;
  }

  const INI = { b: 'ㄅ', p: 'ㄆ', m: 'ㄇ', f: 'ㄈ', d: 'ㄉ', t: 'ㄊ', n: 'ㄋ', l: 'ㄌ', g: 'ㄍ', k: 'ㄎ', h: 'ㄏ', j: 'ㄐ', q: 'ㄑ', x: 'ㄒ', zh: 'ㄓ', ch: 'ㄔ', sh: 'ㄕ', r: 'ㄖ', z: 'ㄗ', c: 'ㄘ', s: 'ㄙ' };
  const FIN = { a: 'ㄚ', o: 'ㄛ', e: 'ㄜ', 'ê': 'ㄝ', ai: 'ㄞ', ei: 'ㄟ', ao: 'ㄠ', ou: 'ㄡ', an: 'ㄢ', en: 'ㄣ', ang: 'ㄤ', eng: 'ㄥ', ong: 'ㄨㄥ', er: 'ㄦ', i: 'ㄧ', ia: 'ㄧㄚ', ie: 'ㄧㄝ', iao: 'ㄧㄠ', iu: 'ㄧㄡ', ian: 'ㄧㄢ', in: 'ㄧㄣ', iang: 'ㄧㄤ', ing: 'ㄧㄥ', iong: 'ㄩㄥ', io: 'ㄧㄛ', u: 'ㄨ', ua: 'ㄨㄚ', uo: 'ㄨㄛ', uai: 'ㄨㄞ', ui: 'ㄨㄟ', uan: 'ㄨㄢ', un: 'ㄨㄣ', uang: 'ㄨㄤ', 'ü': 'ㄩ', 'üe': 'ㄩㄝ', 'üan': 'ㄩㄢ', 'ün': 'ㄩㄣ', ue: 'ㄩㄝ' };
  const YW = { yi: 'ㄧ', ya: 'ㄧㄚ', yo: 'ㄧㄛ', ye: 'ㄧㄝ', yao: 'ㄧㄠ', you: 'ㄧㄡ', yan: 'ㄧㄢ', yin: 'ㄧㄣ', yang: 'ㄧㄤ', ying: 'ㄧㄥ', yong: 'ㄩㄥ', yu: 'ㄩ', yue: 'ㄩㄝ', yuan: 'ㄩㄢ', yun: 'ㄩㄣ', wu: 'ㄨ', wa: 'ㄨㄚ', wo: 'ㄨㄛ', wai: 'ㄨㄞ', wei: 'ㄨㄟ', wan: 'ㄨㄢ', wen: 'ㄨㄣ', wang: 'ㄨㄤ', weng: 'ㄨㄥ', er: 'ㄦ', a: 'ㄚ', o: 'ㄛ', e: 'ㄜ', ai: 'ㄞ', ei: 'ㄟ', ao: 'ㄠ', ou: 'ㄡ', an: 'ㄢ', en: 'ㄣ', ang: 'ㄤ', eng: 'ㄥ' };
  const TONE = { 1: '', 2: 'ˊ', 3: 'ˇ', 4: 'ˋ', 5: '˙', 0: '˙' };

  function toZhuyin(py) {
    let m = /^([a-zü:v]+)(\d)?$/i.exec(py);
    if (!m) return null;
    let s = m[1].toLowerCase().replace('v', 'ü').replace('u:', 'ü'), tone = m[2] || '5';
    let body;
    if (YW[s]) body = YW[s];
    else {
      let ini = '';
      for (const k of ['zh', 'ch', 'sh']) if (s.startsWith(k)) { ini = k; break; }
      if (!ini && INI[s[0]]) ini = s[0];
      let fin = s.slice(ini.length);
      if (/^[jqx]$/.test(ini) && fin.startsWith('u')) fin = 'ü' + fin.slice(1);
      if (/^(zh|ch|sh|r|z|c|s)$/.test(ini) && fin === 'i') fin = '';
      if (fin && !FIN[fin]) return null;
      body = (INI[ini] || '') + (fin ? FIN[fin] : '');
    }
    return { body, tone: TONE[tone] || '' };
  }

  // 依教育部國語辭典（台灣讀音）修正常見多音字；一、不標本調
  const OVR = { 幾: 'ji3', 車: 'che1', 還: 'hai2', 麼: 'me5', 乾: 'gan1', 興: 'xing4', 嗎: 'ma5', 得: 'de5', 量: 'liang4', 識: 'shi4', 期: 'qi2', 分: 'fen1', 一: 'yi1', 不: 'bu4', 呢: 'ne5', 們: 'men5', 子: 'zi3', 頭: 'tou2', 著: 'zhe5', 為: 'wei4', 長: 'chang2', 數: 'shu4', 重: 'zhong4', 角: 'jiao3', 行: 'xing2', 只: 'zhi3', 和: 'he2', 都: 'dou1', 少: 'shao3', 種: 'zhong3', 差: 'cha1', 倍: 'bei4', 塊: 'kuai4', 給: 'gei3', 便: 'pian2', 地: 'di4' };
  const CTX = [[/得到|得分/, '得', 'de2'], [/差不多/, '差', 'cha4'], [/長大/, '長', 'zhang3'], [/數一數|數數/, '數', 'shu3'], [/相差/, '差', 'cha1'], [/行駛|行進/, '行', 'xing2'], [/便利|方便/, '便', 'bian4'], [/重新|重複/, '重', 'chong2'], [/地上|地瓜/, '地', 'di4']];
  function fixPy(text, idx, ch, py) {
    for (const [re, c, val] of CTX) {
      if (c !== ch) continue;
      const win = text.slice(Math.max(0, idx - 2), idx + 3);
      if (re.test(win)) return val;
    }
    return OVR[ch] || py;
  }
  const HAN = /[㐀-鿿]/;
  async function apply(root) {
    const pp = await load();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (HAN.test(n.nodeValue) && !n.parentElement.closest('.zy,svg,kbd,button.say-btn') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const text = node.nodeValue;
      const arr = pp.pinyin(text, { type: 'array', toneType: 'num', v: false, nonZh: 'consecutive' });
      const frag = document.createDocumentFragment();
      let ai = 0, i = 0;
      // pinyin-pro 對連續非中文會合併成一個元素
      const chars = Array.from(text);
      while (i < chars.length) {
        const ch = chars[i];
        if (HAN.test(ch)) {
          const z = toZhuyin(fixPy(text, chars.slice(0, i).join('').length, ch, arr[ai] || ''));
          ai++;
          if (z) {
            const w = document.createElement('span'); w.className = 'zy';
            w.innerHTML = `<span class="zy-c">${ch}</span><span class="zy-b">${z.tone === '˙' ? '<i class="zy-n">˙</i>' : ''}${[...z.body].map((c) => `<i>${c}</i>`).join('')}${z.tone && z.tone !== '˙' ? `<i class="zy-t">${z.tone}</i>` : ''}</span>`;
            frag.appendChild(w);
          } else frag.appendChild(document.createTextNode(ch));
          i++;
        } else {
          let j = i; while (j < chars.length && !HAN.test(chars[j])) j++;
          frag.appendChild(document.createTextNode(chars.slice(i, j).join('')));
          ai++;
          i = j;
        }
      }
      node.parentNode.replaceChild(frag, node);
    });
  }
  window.ZHUYIN = { apply, load, toZhuyin };
})();
