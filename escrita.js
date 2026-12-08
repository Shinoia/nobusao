/* ===== Treino de escrita: traçar as letras de japonês, coreano e chinês com o dedo ===== */
(function () {
  const L = {
    ja: 'あ:a い:i う:u え:e お:o か:ka き:ki く:ku け:ke こ:ko さ:sa し:shi す:su せ:se そ:so た:ta ち:chi つ:tsu て:te と:to な:na に:ni ぬ:nu ね:ne の:no は:ha ひ:hi ふ:fu へ:he ほ:ho ま:ma み:mi む:mu め:me も:mo や:ya ゆ:yu よ:yo ら:ra り:ri る:ru れ:re ろ:ro わ:wa を:wo ん:n',
    ko: '가:ga 나:na 다:da 라:ra 마:ma 바:ba 사:sa 아:a 자:ja 차:cha 카:ka 타:ta 파:pa 하:ha 야:ya 어:eo 여:yeo 오:o 요:yo 우:u 유:yu 으:eu 이:i 애:ae',
    zh: '一:yī:um 二:èr:dois 三:sān:três 人:rén:pessoa 口:kǒu:boca 大:dà:grande 小:xiǎo:pequeno 山:shān:montanha 水:shuǐ:água 火:huǒ:fogo 木:mù:árvore 日:rì:sol 月:yuè:lua 中:zhōng:meio 上:shàng:em cima 下:xià:embaixo 天:tiān:céu 女:nǚ:mulher 子:zǐ:filho 手:shǒu:mão 目:mù:olho 土:tǔ:terra 田:tián:campo 心:xīn:coração 不:bù:não 好:hǎo:bom 我:wǒ:eu 你:nǐ:você 他:tā:ele 是:shì:ser 有:yǒu:ter 学:xué:estudar 门:mén:porta 马:mǎ:cavalo 车:chē:carro 鱼:yú:peixe 米:mǐ:arroz 花:huā:flor 爱:ài:amor 家:jiā:casa'
  };
  const lista = c => (L[c] || '').split(' ').map(x => { const [ch, r, s] = x.split(':'); return { ch, r, s: s || '' }; });
  let ES = null;
  const cod = () => CONTA && CONTA.idioma;
  window.temEscrita = () => !!L[cod()];
  window.telaEscrita = function () {
    const c = cod(); if (!L[c]) return;
    const todas = lista(c); CONTA.escrita = CONTA.escrita || {}; const feito = +CONTA.escrita[c] || 0;
    const ini = feito >= todas.length ? rnd(Math.max(1, todas.length - 5)) : feito, its = todas.slice(ini, ini + 5);
    ES = { c, its: its.length ? its : todas.slice(0, 5), i: 0, ini, ok: 0, guia: 1, total: todas.length, feito };
    tela('tela-extra'); desenha();
  };
  function desenha() {
    const it = ES.its[ES.i]; if (!it) return fim();
    $('#ex-corpo').innerHTML = `<div class="hs-topo"><button class="kd-x" onclick="jgSairEscrita()" aria-label="Sair">✕</button><div class="kd-prog" aria-hidden="true"><i style="width:${Math.round(ES.i / ES.its.length * 100)}%"></i></div><span class="kd-cont">${ES.i + 1}/${ES.its.length}</span></div>
      <div class="es-cab"><div class="es-mod nt" lang="${LINGUAS[ES.c][2]}">${it.ch}</div><div><b class="es-rom nt">${esc(it.r)}</b>${it.s ? `<div class="ajuda">= <span>${esc(it.s)}</span></div>` : ''}<button class="es-ouv" onclick="esOuve()" aria-label="Ouvir">🔊</button></div></div>
      <p class="ajuda es-dica">Passe o dedo por cima do desenho cinza, devagar.</p>
      <div class="es-quadro"><canvas id="es-cv" width="300" height="300" aria-label="Quadro para escrever"></canvas></div>
      <div id="es-fb" class="es-fb" role="status"></div>
      <div class="kd-bts"><button class="btn claro" onclick="esLimpa()">🧽 Limpar</button><button class="btn" id="es-conf" onclick="esConfere()">✔ Conferir</button></div>
      <button class="btn claro peq" onclick="esGuia()">${ES.guia ? '🙈 Esconder o desenho' : '👀 Mostrar o desenho'}</button><button class="btn claro peq" onclick="esEscolhe()">🔤 Escolher em vez de desenhar</button>`;
    prepara(); setTimeout(esOuve, 200);
  }
  window.esOuve = () => { const it = ES && ES.its[ES.i]; it && fala(it.ch, CUR.voz || LINGUAS[ES.c][2], false, false, 1); };
  window.jgSairEscrita = () => { ES = null; telaJogos(); };
  window.esGuia = () => { ES.guia = !ES.guia; desenha(); };
  function fonte(px) { return `700 ${px}px "Noto Sans CJK JP","Noto Sans JP","Hiragino Sans","Yu Gothic","Apple SD Gothic Neo","Malgun Gothic","PingFang SC","Microsoft YaHei",sans-serif`; }
  function prepara() {
    const cv = $('#es-cv'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 300;
    cv.width = W * dpr; cv.height = W * dpr; const x = cv.getContext('2d'); x.scale(dpr, dpr);
    ES.cv = cv; ES.x = x; ES.dpr = dpr; ES.tinta = [];
    pintaFundo();
    let desenhando = false, ult = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * W / r.height }; };
    cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); desenhando = true; ult = pos(e); ES.tinta.push([ult]); traco(ult, ult); };
    cv.onpointermove = e => { if (!desenhando) return; const p = pos(e); ES.tinta[ES.tinta.length - 1].push(p); traco(ult, p); ult = p; };
    cv.onpointerup = cv.onpointercancel = () => { desenhando = false; };
  }
  function pintaFundo() {
    const x = ES.x, it = ES.its[ES.i];
    x.clearRect(0, 0, 300, 300);
    x.strokeStyle = 'rgba(148,163,184,.45)'; x.lineWidth = 1; x.setLineDash([6, 6]);
    x.beginPath(); x.moveTo(150, 0); x.lineTo(150, 300); x.moveTo(0, 150); x.lineTo(300, 150); x.stroke(); x.setLineDash([]);
    if (ES.guia) { x.fillStyle = 'rgba(148,163,184,.38)'; x.font = fonte(230); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(it.ch, 150, 160); }
    ES.tinta.forEach(s => s.forEach((p, k) => traco(s[Math.max(0, k - 1)], p)));
  }
  function traco(a, b) { const x = ES.x; x.strokeStyle = '#111111'; x.lineWidth = 16; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
  window.esLimpa = () => { ES.tinta = []; pintaFundo(); $('#es-fb').innerHTML = ''; };
  function mascara(desenho) {   // grade 60x60 com os pontos pintados
    const N = 60, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), k = N / 300;
    x.scale(k, k); desenho(x);
    const d = x.getImageData(0, 0, N, N).data, m = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) m[i] = d[i * 4 + 3] > 60 ? 1 : 0;
    return m;
  }
  window.esConfere = function () {
    const it = ES.its[ES.i];
    if (!ES.tinta.length) { $('#es-fb').innerHTML = '<p class="hs-res erro">✖ <span>Desenhe a letra no quadro primeiro.</span></p>'; return; }
    const letra = mascara(x => { x.fillStyle = '#000'; x.font = fonte(230); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(it.ch, 150, 160); });
    const larga = mascara(x => { x.fillStyle = '#000'; x.strokeStyle = '#000'; x.lineWidth = 34; x.lineJoin = 'round'; x.font = fonte(230); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(it.ch, 150, 160); x.strokeText(it.ch, 150, 160); });
    const tinta = mascara(x => { x.strokeStyle = '#000'; x.lineWidth = 22; x.lineCap = 'round'; x.lineJoin = 'round'; ES.tinta.forEach(s => { x.beginPath(); x.moveTo(s[0].x, s[0].y); s.forEach(p => x.lineTo(p.x, p.y)); x.stroke(); }); });
    let nL = 0, cob = 0, nT = 0, fora = 0;
    for (let i = 0; i < letra.length; i++) { if (letra[i]) { nL++; if (tinta[i]) cob++; } if (tinta[i]) { nT++; if (!larga[i]) fora++; } }
    const cobertura = nL ? cob / nL : 0, sobra = nT ? fora / nT : 1, ok = cobertura >= .55 && sobra <= .3;
    ES.ult = { cobertura, sobra };
    if (ok) {
      ES.ok++; $('#es-conf').disabled = true;
      $('#es-fb').innerHTML = `<p class="hs-res ok">✔ <span>Muito bem! Você escreveu</span> <b class="nt">${it.ch}</b> (${esc(it.r)})</p><button class="btn" onclick="esProx()">Próxima ▶</button>`;
      esOuve();
    } else {
      $('#es-fb').innerHTML = `<p class="hs-res erro">✖ ${cobertura < .55 ? '<span>Faltou cobrir partes da letra.</span>' : '<span>Saiu muito do desenho.</span>'} <span>Limpe e tente de novo.</span></p><button class="btn claro peq" onclick="esProx()">Pular esta letra</button>`;
    }
  };
  window.esEscolhe = function () {   // alternativa para quem não consegue desenhar (teclado, leitor de tela, coordenação)
    const it = ES.its[ES.i], todas = lista(ES.c).filter(x => x.ch !== it.ch), ops = shuffle([it, ...shuffle(todas).slice(0, 3)]);
    ES.opc = ops;
    $('#es-fb').innerHTML = `<p class="hs-q"><span>Qual destas é</span> «<b class="nt">${esc(it.r)}</b>»?</p><div class="opcoes es-opc">${ops.map((o, j) => `<button class="nt" lang="${LINGUAS[ES.c][2]}" onclick="esEscolheR(${j})" style="font-size:2rem">${o.ch}</button>`).join('')}</div>`;
    const b = $('#es-fb button'); b && b.focus();
  };
  window.esEscolheR = function (j) {
    const it = ES.its[ES.i], ok = ES.opc[j].ch === it.ch;
    document.querySelectorAll('.es-opc button').forEach((b, k) => { b.disabled = true; ES.opc[k].ch === it.ch && b.classList.add('certo'); k === j && !ok && b.classList.add('errado'); });
    if (ok) { ES.ok++; esOuve(); }
    $('#es-fb').insertAdjacentHTML('beforeend', `<p class="hs-res ${ok ? 'ok' : 'erro'}">${ok ? '✔ <span>Isso mesmo!</span>' : '✖ <span>A certa é</span> <b class="nt">' + it.ch + '</b>'}</p><button class="btn" onclick="esProx()">Próxima ▶</button>`);
  };
  window.esProx = () => { ES.i++; desenha(); };
  function fim() {
    CONTA.escrita = CONTA.escrita || {};
    const novo = Math.min(ES.total, ES.ini + ES.its.length);
    if (ES.ok >= Math.ceil(ES.its.length / 2) && novo > ES.feito) CONTA.escrita[ES.c] = novo;
    const xp = ES.ok * 5; if (P) P.xp += xp;
    try { metaXp(xp); } catch (e) {}
    CONTA.feito = CONTA.feito || {}; CONTA.feito.escrita = 1;
    try { salvar(); } catch (e) {}
    try { checaConquistas(); } catch (e) {}
    const tot = +CONTA.escrita[ES.c] || 0;
    $('#ex-corpo').innerHTML = `<div class="kd-final"><div class="kd-estrelas">✍️</div><h1>${ES.ok === ES.its.length ? 'Perfeito!' : 'Bom treino!'}</h1><p><span>Você escreveu</span> <b>${ES.ok}</b> <span>de</span> <b>${ES.its.length}</b>. <b>+${xp}</b> <span>pontos</span></p><p class="ajuda"><span>Letras aprendidas</span>: ${tot}/${ES.total}</p><button class="btn" onclick="telaEscrita()">Continuar treinando</button><button class="btn claro" onclick="telaJogos()">Voltar</button></div>`;
  }
  window.esEstado = () => ES;
})();
