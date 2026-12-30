/* Nobusão: conversas do dia a dia e dicas de pronúncia, só para quem fala português */
(function () {
  const D = {}; let toca = 0, aberta = -1;
  const k = () => CONTA.idioma, voz = () => (LINGUAS[k()] || LINGUAS.en)[2], surdo = () => typeof acessOn === 'function' && acessOn('surdo');
  const cala = () => { toca++; try { speechSynthesis.cancel(); } catch (e) {} };
  const diz = (t, d) => { try { fala(t, voz(), !!d, false, 1); } catch (e) {} };
  const pega = () => D[k()] ? Promise.resolve(D[k()]) : fetch('/conversas/' + k() + '.json?v=' + VERSAO_SITE).then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => D[k()] = j);
  const topo = (f, t) => `<div class="marca-topo"><button class="voltar" onclick="${f}">← Voltar</button></div><h1>${t}</h1>`;
  const mostra = h => { $('#ex-corpo').innerHTML = h; tela('tela-extra'); };
  window.telaConversas = () => { cala(); pega().then(d => mostra(topo('cvSai()', '💬 Conversas') + '<p class="ajuda">40 situações do dia a dia. Ouça a conversa toda e depois repita cada fala em voz alta.</p>' +
    d.c.map((c, i) => `<button class="hs-item" onclick="cvAbre(${i})"><span class="hs-e">${c.e}</span><span class="hs-t"><b>${esc(c.n)}</b></span><span class="hs-ir">▶</span></button>`).join('')), semRede); };
  window.cvSai = () => { cala(); inicio(); };
  window.cvAbre = i => { cala(); aberta = i; const c = D[k()].c[i], n = D[k()].c.length;
    mostra(topo('telaConversas()', c.e + ' ' + esc(c.n)) + (surdo() ? '' : '<button class="btn azul" id="cv-toca" onclick="cvToca()">🔊 Ouvir a conversa</button>') + '<button class="btn claro" id="cv-tr" onclick="cvTrad()" aria-pressed="false">🌐 Mostrar tradução</button>' +
      c.l.map((l, j) => `<div class="hs-bolha" id="cv-${j}"><div class="hs-quem">${esc(l[0])}</div><div class="hs-fala"><span class="hs-txt nt" lang="${voz()}">${esc(l[1])}</span>${l[2] ? `<span class="hs-rom nt">${esc(l[2])}</span>` : ''}</div><div class="hs-bts">${surdo() ? '' : `<button onclick="cvOuve(${j})" aria-label="Ouvir">🔊</button><button onclick="cvOuve(${j},1)" aria-label="Ouvir devagar">🐢</button>`}<button onclick="this.parentNode.nextElementSibling.hidden=!this.parentNode.nextElementSibling.hidden">🌐 Tradução</button></div><div class="hs-trad cv-pt" hidden>${esc(l[3])}</div></div>`).join('') +
      (i + 1 < n ? `<button class="btn" onclick="cvAbre(${i + 1})">Próxima: ${esc(D[k()].c[i + 1].n)} ▶</button>` : '')); window.scrollTo(0, 0); };
  window.cvOuve = (j, d) => { cala(); diz(D[k()].c[aberta].l[j][1], d); };
  window.cvTrad = () => { const b = $('#cv-tr'), v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); b.textContent = v ? '🌐 Esconder tradução' : '🌐 Mostrar tradução'; document.querySelectorAll('.cv-pt').forEach(e => { e.hidden = !v; }); };
  window.cvToca = () => { cala(); const v = toca, L = D[k()].c[aberta].l; let j = 0;
    const vai = () => { if (v !== toca || j >= L.length || !$('#cv-' + j)) return; $('#cv-' + j).scrollIntoView({ behavior: 'smooth', block: 'center' }); diz(L[j++][1]); let q = 0;
      const olha = () => { if (v !== toca) return; q++; (q > 4 && !speechSynthesis.speaking && !speechSynthesis.pending) || q > 60 ? setTimeout(vai, 500) : setTimeout(olha, 250); }; olha(); }; vai(); };
  const limpa = w => (w.replace(/\(.*?\)/g, '').match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+/) || [w])[0];
  window.telaPronuncia = () => { cala(); pega().then(d => { mostra(topo('cvSai()', '👄 Pronúncia') + `<p class="ajuda">${d.p.length} sons que costumam dar trabalho para brasileiro, com o jeito de fazer cada um.</p>` +
    d.p.map((p, i) => `<details class="card" style="max-width:none;text-align:left"><summary style="cursor:pointer;min-height:44px"><b class="nt">${esc(p.s)}</b><br><span class="ajuda nt">${esc(p.e)}</span></summary><p><b>O erro comum:</b> ${esc(p.x)}</p><p><b>Faça assim:</b> ${esc(p.b)}</p><p><b>Treine:</b></p><div class="hs-bts">${p.t.map((w, j) => surdo() || !vale(w) ? `<span class="chip nt" style="display:inline-flex;align-items:center">${esc(w)}</span>` : `<button class="nt" onclick="cvPal(${i},${j})">🔊 ${esc(w)}</button>`).join('')}</div><p><b>Compare:</b> <span class="nt">${esc(p.p)}</span></p>${p.u ? `<p class="ajuda"><a href="${esc(p.u)}" target="_blank" rel="noopener">Ver a fonte</a></p>` : ''}</details>`).join('')); window.scrollTo(0, 0); }, semRede); };
  // romaji e pinyin sem a escrita original não são lidos direito pela voz do aparelho
  const vale = w => !/^(ja|zh)$/.test(k()) || /[\u3040-\u30ff\u3400-\u9fff]/.test(w);
  window.cvPal = (i, j) => { cala(); diz(limpa(D[k()].p[i].t[j]), 1); };
})();
