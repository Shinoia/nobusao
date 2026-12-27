/* ===== Idiomas nas provas: questões reais de inglês e espanhol do ENEM, da UNICAMP e da FUVEST (carregado só quando o aluno abre) ===== */
(function () {
  const TOT = { en: 186, es: 74 }, NOME = { en: 'Inglês', es: 'Espanhol' }, B = {};
  let k = '', q = null, tent = 0, ses = null;
  const dados = () => { CONTA.provas = CONTA.provas || {}; return CONTA.provas[k] = CONTA.provas[k] || {}; };
  /* chave curta da questão: não muda quando entram provas novas */
  const ch = i => i.replace(/-(ingles|espanhol)$/, '').replace('ENEM-20', 'E').replace('UNICAMP-20', 'U').replace('FUVEST-20', 'F').replace('reaplicacao', 'r').replace('belem', 'b').replace('biologicas', 'i').replace('exatas', 'x');
  const conta = v => Object.values(dados()).filter(x => +x === v).length;
  const banca = o => o.f.split(' ')[0];
  function busca(f) {
    if (B[k]) { f(); return; }
    $('#ex-corpo').innerHTML = '<p class="ajuda" role="status">Carregando…</p>'; tela('tela-extra');
    const c = k; fetch('/provas/' + c + '.json?v=' + VERSAO_SITE).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => { B[c] = d; f(); }, () => { telaProvas(); semRede(); });
  }
  const barra = (a, t) => `<span class="fd-barra" aria-hidden="true"><i style="width:${Math.round(a / t * 100)}%"></i></span>`;
  window.telaProvas = function (c) {
    k = c || (TOT[CONTA.idioma] ? CONTA.idioma : k || 'en');
    const ok = conta(2), er = conta(1), f = ok + er;
    $('#ex-corpo').innerHTML = `<div class="marca-topo"><button class="voltar" onclick="inicio()">← Voltar</button></div><h1>🎓 <span>${NOME[k]} nas provas</span></h1><p class="ajuda">Questões que caíram de verdade no ENEM, na UNICAMP e na FUVEST. O texto vem em ${NOME[k].toLowerCase()} e a pergunta, em português. É difícil mesmo: vá com calma.</p>` +
      `<div class="card"><b>${f} de ${TOT[k]} feitas</b>${barra(f, TOT[k])}${f ? `<p class="ajuda" style="margin-bottom:0">Você acertou ${ok}, ou ${Math.round(ok / f * 100)}%.</p>` : ''}</div>` +
      `<button class="btn" onclick="pvComeca('')">▶ <span>${f ? 'Continuar' : 'Começar'}</span></button>` +
      ['ENEM', 'UNICAMP', 'FUVEST'].filter(b => k === 'en' || b === 'ENEM').map(b => k === 'en' ? `<button class="btn claro nt" onclick="pvComeca('${b}')">Só ${b}</button>` : '').join('') +
      (er ? `<button class="btn claro" onclick="pvComeca('erros')">🎯 <span>Refazer as que errei</span> (${er})</button>` : '') +
      '<p class="ajuda">Fonte: provas e gabaritos oficiais do Inep, da Comvest e da Fuvest. Este site não tem ligação com eles.</p>';
    tela('tela-extra');
  };
  window.pvComeca = b => busca(() => { ses = { b, n: 0, ok: 0, vis: {} }; prox(); });
  function prox() {
    const d = dados(), L = B[k].filter(o => !ses.vis[o.i] && (ses.b === 'erros' ? +d[ch(o.i)] === 1 : !ses.b || banca(o) === ses.b));
    const nova = ses.b === 'erros' ? L[0] : L.find(o => !d[ch(o.i)]);
    if (!nova) { fim(); return; }
    q = nova; tent = 0; ses.vis[q.i] = 1; pinta();
  }
  const par = t => t.split(/\n\n+/).map(p => { const m = /^\[\[([\w.]+)\]\]$/.exec(p.trim()); return m ? `<button type="button" class="pv-img" onclick="pvGrande('${m[1]}')" aria-label="Ampliar a imagem"><img src="/provas/img/${m[1]}" alt="Imagem da questão" loading="lazy"></button>` : `<p>${esc(p).replace(/\n/g, '<br>')}</p>`; }).join('');
  const est = '<style>.pv p{line-height:1.6;overflow-wrap:anywhere}.pv-img{display:block;width:100%;padding:6px;margin:10px 0;background:#fff;border:2px solid var(--linha);border-radius:14px}.pv-img img{display:block;max-width:100%;max-height:70vh;margin:auto}.pv-f{font-size:.85rem;color:var(--suave)}.pv-g{max-width:100%;overflow:auto;background:#fff}.pv-g img{display:block;min-width:100%}</style>';
  function pinta() {
    $('#ex-corpo').innerHTML = est + `<div class="hs-topo"><button class="kd-x" onclick="pvSair()" aria-label="Sair">✕</button><b class="nt" style="flex:1">${esc(q.f)} · ${esc(q.n)}</b></div><div class="card pv nt" lang="pt-BR">${par(q.p)}</div>` +
      (txt(q.p).length > 160 && window.speechSynthesis && !(typeof acessOn === 'function' && acessOn('surdo')) ? '<button class="btn claro" type="button" onclick="pvOuve()">🔊 <span>Ouvir o texto</span></button>' : '') +
      `<div class="opcoes nt">${q.a.map((a, i) => `<button type="button" onclick="pvMarca(${i})"><b>${'ABCDE'[i]})</b> ${esc(a)}${q.g && q.g[i] ? `<img src="/provas/img/${q.g[i]}" alt="Imagem da alternativa ${'ABCDE'[i]}" style="display:block;max-width:100%;background:#fff;border-radius:8px;margin-top:6px">` : ''}</button>`).join('')}</div><div id="pv-r" role="status"></div><button class="btn claro" id="pv-pula" onclick="pvProx()">Pular</button>`;
    tela('tela-extra');
  }
  const txt = p => p.replace(/\[\[[\w.]+\]\]/g, '').split(/Dispon[ií]vel em|TEXTO PARA/)[0].trim();
  const cala = () => { try { speechSynthesis.cancel(); } catch (e) {} };
  window.pvOuve = () => { cala(); const t = txt(q.p).slice(0, 1500); try { fala(t, (LINGUAS[k] || LINGUAS.en)[2], false, false, 1); } catch (e) {} };
  window.pvGrande = f => modal(`<div class="pv-g"><img src="/provas/img/${f}" alt="Imagem ampliada"></div><button class="btn" onclick="fechaModal()">Fechar</button>`);
  window.pvMarca = function (i) {
    const ok = i === q.c, bs = document.querySelectorAll('#ex-corpo .opcoes button'), d = dados(), c = ch(q.i), antes = +d[c] || 0;
    bs.forEach((b, j) => { b.disabled = true; j === q.c && b.classList.add('certo'); }); ok || bs[i].classList.add('errado');
    d[c] = ok ? 2 : Math.max(1, antes); if (!ok && antes === 2) d[c] = 2;
    ses.n++; ok && ses.ok++;
    if (ok && antes !== 2) { if (P) P.xp += 5; try { metaXp(5); } catch (e) {} }
    try { salvar(); } catch (e) {}
    $('#pv-pula').hidden = true;
    $('#pv-r').innerHTML = `<p class="hs-res ${ok ? 'ok' : 'erro'}">${ok ? '✔ <span>Isso mesmo!</span>' : `✖ <span>A certa é a letra</span> <b class="nt">${'ABCDE'[q.c]}</b>. <span>Volte ao texto e veja por quê.</span>`}</p><button class="btn" onclick="pvProx()">Continuar ▶</button>`;
    $('#pv-r .btn').focus({ preventScroll: true }); $('#pv-r').scrollIntoView({ block: 'nearest' });
  };
  window.pvProx = () => { cala(); prox(); };
  window.pvSair = () => { cala(); telaProvas(k); };
  function fim() {
    $('#ex-corpo').innerHTML = `<div class="kd-final"><h1>${ses.n ? 'Muito bem!' : 'Você já fez todas daqui 🏆'}</h1>${ses.n ? `<p><b>${ses.ok}</b> <span>certas de</span> <b>${ses.n}</b></p>` : ''}<button class="btn" onclick="telaProvas()">Voltar</button></div>`; tela('tela-extra');
  }
})();
