/* ===== Nobusão Kids: lições, tarefa do dia, figurinhas e jogos para crianças (carregado só quando a criança entra) ===== */
(function () {
  const K = window.NB_KIDS, LS = ['pt', 'en', 'es', 'ja', 'ko', 'zh', 'it'];
  const FIG = ['🦄', '🐲', '🦖', '🚀', '🌈', '🍩', '🎠', '🦋', '🐳', '🦁', '🐼', '🦊', '🐸', '🐧', '🦉', '🐙', '🦀', '🐢', '🍉', '🍓', '🧁', '🍭', '🎈', '🎁', '⚽', '🏀', '🎸', '🎨', '🪁', '🧸', '🛸', '🌟', '🌻', '🍄', '🐝', '🐞', '🦒', '🐘', '🦓', '🦩', '🦚', '🦜', '🐬', '🦈', '🐯', '🐨', '🐹', '🐰', '🐱', '🐶', '🐮', '🐷', '🐵', '🦔', '🦦', '🦥', '🐿️', '🦘', '🐊', '🦭', '🏰', '🗽', '🗼', '🎡', '🚂', '🚁', '⛵', '🏝️', '🌋', '🪐', '☄️', '🌙', '⭐', '🔮', '🎩', '👑', '💎', '🏆', '🥇', '🎖️', '🧩', '🎲', '🪀', '🛹', '🚲', '🛼', '⛸️', '🎯', '🎳', '🥁', '🎺', '🎻', '🎹', '🎤', '🎧', '📚', '✏️', '🖍️', '🔭', '🔬', '🧪', '🧲', '💡', '🔑', '🗝️', '🎀', '🧶', '🪅', '🪄', '🍀', '🌵', '🌴', '🍁', '🌸', '🌼', '🌺', '🍒', '🍑', '🍍', '🥥', '🥝', '🍌', '🍎', '🥕', '🌽', '🍿', '🍪', '🍰', '🍦', '🧃', '🥛', '🍫', '🥨', '🧀', '🍕', '🍔', '🌮', '🍣', '🍙', '🥟'];
  const AV = ['🦊', '🐼', '🐯', '🐸', '🐰', '🦁', '🐨', '🐵', '🦄', '🐧', '🐶', '🐱'];
  const JOGOS_K = [['mem', '🧠', 'Jogo da memória', 'Ache os pares: figura e palavra.'], ['ouca', '👂', 'Ouça e toque', 'Ouça a palavra e toque na figura certa.'], ['monte', '🧩', 'Monte a palavra', 'Toque nas letras na ordem certa.']];
  let KS = null;   // estado da lição atual

  /* ---------- utilidades ---------- */
  const COR = new Set(['🔴', '🔵', '🟡', '🟢', '🩶', '🟣', '⚫', '⚪', '🟤', '🩷']);
  // modo daltônico: as figuras de cor ganham o nome da cor no idioma da criança
  const fig = o => o.e + (document.documentElement.hasAttribute('data-dalt') && COR.has(o.e) ? `<small class="kd-cor nt">${esc(limpa(o[base()]))}</small>` : '');
  const alvo = () => KID.cur;
  const base = () => LINGUA;
  const limpa = t => String(t || '').replace(/_/g, '');
  const pecas = (it, l) => (l === 'ja' || l === 'zh') ? it[l].split('_') : it[l].replace(/_/g, '').split(' ');
  const rom = it => (it.r && it.r[alvo()]) || '';
  const voz = () => LINGUAS[alvo()][2];
  const ouvir = (it, devagar) => { try { fala(limpa(it[alvo()]), voz(), !!devagar, false, 1); } catch (e) {} };
  const prog = () => { KID.p = KID.p || {}; const p = KID.p[alvo()] = KID.p[alvo()] || {}; p.lic = p.lic || 0; p.est = p.est || {}; p.xp = p.xp || 0; return p; };
  const totalEst = () => Object.values(prog().est).reduce((a, b) => a + (+b || 0), 0);
  const nomeLingua = l => LINGUAS[l][0] + ' ' + LINGUAS[l][1];
  const txtAlvo = (it, grande) => `<span class="kd-alvo${grande ? ' g' : ''}">${esc(limpa(it[alvo()]))}</span>${rom(it) && rom(it) !== limpa(it[alvo()]) ? `<span class="kd-rom">${esc(rom(it))}</span>` : ''}`;
  const tituloLic = (L, i) => L.t ? (L.t[base()] || L.t.pt) : (L.tp === 'rev' ? trS('Revisão') : trS('Desafio do nível'));
  const salvaKid = () => { KID.atual = Date.now(); try { salvar(); } catch (e) {} };
  const itensAte = n => { const s = new Set(); K.licoes.slice(0, Math.max(1, n)).forEach(L => L.tp === 'nova' && L.it.forEach(i => s.add(i))); return [...s].map(i => K.itens[i]); };
  const palavrasAte = n => itensAte(n).filter(x => !x.f);

  /* ---------- tela inicial da criança ---------- */
  window.kidsHome = function () {
    KID = kidAtual(); if (!KID) return inicio();
    if (!LINGUAS[KID.cur] || KID.cur === base()) KID.cur = LS.find(l => l !== base());
    const p = prog(), n = Math.min(p.lic, 139), L = K.licoes[n], nivel = K.licoes[n].n, h = hoje();
    const tarefaLic = p.licHoje === h, tarefaJog = KID.jgHoje === h;
    let trilha = '';
    K.niveis.forEach((nv, ni) => {
      const ini = ni * 20, feitas = Math.max(0, Math.min(20, p.lic - ini)), aberto = ni === nivel;
      trilha += `<details class="kd-nivel"${aberto ? ' open' : ''}><summary><span class="kd-nv-num">${ni + 1}</span><span class="kd-nv-t">${esc(nv.t[base()] || nv.t.pt)}</span><span class="kd-nv-p">${feitas}/20</span></summary><div class="kd-bolhas">`;
      for (let i = ini; i < ini + 20; i++) {
        const Li = K.licoes[i], est = +p.est[i] || 0, livre = i <= p.lic, emo = Li.tp === 'nova' ? K.itens[Li.it[0]].e : Li.tp === 'rev' ? '🔁' : '🏆';
        trilha += `<button class="kd-bolha${i === p.lic ? ' atual' : ''}${livre ? '' : ' fechada'}" ${livre ? `onclick="kidsLicao(${i})"` : 'disabled'} aria-label="${esc(tituloLic(Li))}"><span class="kd-b-e">${livre ? emo : '🔒'}</span><span class="kd-b-n">${i + 1}</span><span class="kd-b-s">${est ? '⭐'.repeat(est) : ''}</span></button>`;
      }
      trilha += '</div></details>';
    });
    $('#kd-corpo').innerHTML = `<div class="kd-topo"><button class="kd-sai" onclick="kidsSair()">↩ Adulto</button><span class="kd-quem">${KID.av} <b class="nt">${esc(KID.nome)}</b></span><span class="kd-est">⭐ ${totalEst()}</span></div>
      <div class="kd-ola"><div class="kd-av">${KID.av}</div><div><h1><span>Oi</span>, <span class="nt">${esc(KID.nome)}</span>!</h1><button class="kd-lingua" onclick="kidsTrocaLingua()">${nomeLingua(alvo())} <small>trocar</small></button></div></div>
      <div class="card kd-tarefa"><h2>📋 Tarefa de hoje</h2><p class="${tarefaLic ? 'ok' : ''}">${tarefaLic ? '✅' : '⬜'} <span>Fazer 1 lição</span></p><p class="${tarefaJog ? 'ok' : ''}">${tarefaJog ? '✅' : '⬜'} <span>Jogar 1 jogo</span></p>${tarefaLic && tarefaJog ? '<p class="kd-parabens">🎉 <span>Tarefa completa! Você é demais!</span></p>' : ''}</div>
      ${p.lic >= 140 ? '<div class="card kd-fim"><h2>🏆 <span>Você terminou todas as lições!</span></h2><p>Continue jogando para não esquecer.</p></div>' : `<button class="btn kd-go" onclick="kidsLicao(${n})">▶ <span>Lição ${n + 1}</span>: ${esc(tituloLic(L))}</button>`}
      <div class="kd-atalhos"><button class="kd-atalho" onclick="kidsJogos()">🎮<span>Jogos</span></button><button class="kd-atalho" onclick="kidsAlbum()">📒<span>Figurinhas</span><small>${(KID.fig || []).length}</small></button></div>
      <h2 class="kd-h2">🗺️ Minha trilha</h2>${trilha}`;
    tela('tela-kids');
  };
  window.kidsSair = function () { try { speechSynthesis.cancel(); } catch (e) {} if (JK && JK.tm) clearInterval(JK.tm); KID = null; KIDID = ''; KS = null; JK = null; inicio(); };
  window.kidsTrocaLingua = function () {
    modal(`<h2>🌎 Qual idioma você quer aprender?</h2><div class="kd-linguas">${LS.filter(l => l !== base()).map(l => `<button class="kd-lg${l === alvo() ? ' on' : ''}" onclick="KID.cur='${l}';salvaKid2();fechaModal();kidsHome()">${nomeLingua(l)}</button>`).join('')}</div><button class="btn claro" onclick="fechaModal()">Fechar</button>`);
  };
  window.salvaKid2 = salvaKid;

  /* ---------- montar as perguntas da lição ---------- */
  function opcoesDe(it, pool, n, chave) {
    const v = chave(it), out = [it], vistos = new Set([v]);
    shuffle(pool.slice()).forEach(x => { if (out.length < n && !vistos.has(chave(x)) && x.f === it.f) { vistos.add(chave(x)); out.push(x); } });
    return shuffle(out);
  }
  function monta(iL) {
    const L = K.licoes[iL], todos = itensAte(iL + 1);
    let its = L.it.map(i => K.itens[i]);
    if (L.tp === 'rev') its = shuffle(its.slice()).slice(0, 7);
    if (L.tp === 'des') its = shuffle(its.slice()).slice(0, 9);
    const pal = its.filter(x => !x.f), fr = its.filter(x => x.f), Q = [];
    const poolP = todos.filter(x => !x.f), poolF = todos.filter(x => x.f);
    if (L.tp === 'nova') its.forEach(it => Q.push({ tp: 'apr', it }));   // apresenta cada item primeiro
    pal.forEach(it => {
      if (typeof acessOn === 'function' && acessOn('surdo')) Q.push({ tp: 'sentido', it, op: opcoesDe(it, poolP, 3, x => limpa(x[base()])) });
      else Q.push({ tp: 'ouvir', it, op: opcoesDe(it, poolP, 4, x => x.e) });
      Q.push({ tp: 'figura', it, op: opcoesDe(it, poolP, 3, x => limpa(x[alvo()])) });
    });
    shuffle(pal.slice()).slice(0, L.tp === 'nova' ? 2 : 3).forEach(it => Q.push({ tp: 'sentido', it, op: opcoesDe(it, poolP, 3, x => limpa(x[base()])) }));
    shuffle(pal.filter(it => { const c = [...limpa(it[alvo()]).replace(/\s/g, '')]; return c.length >= 2 && c.length <= 9; })).slice(0, 2).forEach(it => Q.push({ tp: 'monte', it }));
    if (pal.length >= 4) Q.push({ tp: 'pares', its: shuffle(pal.slice()).slice(0, 4) });
    fr.forEach(it => {
      if (!(typeof acessOn === 'function' && acessOn('surdo'))) Q.push({ tp: 'ouvirF', it, op: opcoesDe(it, poolF, 3, x => limpa(x[alvo()])) });
      Q.push({ tp: 'sentido', it, op: opcoesDe(it, poolF, 3, x => limpa(x[base()])) });
      Q.push({ tp: 'frase', it });
    });
    const apr = Q.filter(q => q.tp === 'apr'), resto = shuffle(Q.filter(q => q.tp !== 'apr'));
    return apr.concat(resto);
  }

  /* ---------- tocar a lição ---------- */
  window.kidsLicao = function (iL) {
    const p = prog(); if (iL > p.lic || iL >= 140) return;
    KS = { iL, Q: monta(iL), i: 0, erros: 0, refeitas: 0, ok: 0 };
    tela('tela-kids'); pergunta();
  };
  function barra() { const t = KS.Q.length; return `<div class="kd-lic-topo"><button class="kd-x" onclick="kidsSaiLicao()" aria-label="Sair">✕</button><div class="kd-prog"><i style="width:${Math.round(KS.i / t * 100)}%"></i></div><span class="kd-cont">${KS.i}/${t}</span></div>`; }
  window.kidsSaiLicao = function () { try { speechSynthesis.cancel(); } catch (e) {} KS = null; kidsHome(); };
  function pergunta() {
    const q = KS.Q[KS.i]; if (!q) return fimLicao();
    const c = $('#kd-corpo'); let h = barra();
    if (q.tp === 'apr') {
      h += `<div class="kd-q"><p class="kd-instr">${q.it.f ? 'Nova frase' : 'Palavra nova'}! <span>Ouça e repita.</span></p><div class="kd-cartao" onclick="kidsOuve()"><div class="kd-emo">${q.it.e}</div>${txtAlvo(q.it, 1)}<div class="kd-sig">${esc(limpa(q.it[base()]))}</div><div class="kd-ouv">🔊</div></div><div class="kd-bts"><button class="btn claro" onclick="kidsOuve(1)">🐢 Devagar</button><button class="btn" onclick="kidsProx()">Próximo ▶</button></div></div>`;
      c.innerHTML = h; setTimeout(() => ouvir(q.it), 250); return;
    }
    if (q.tp === 'ouvir') h += `<div class="kd-q"><p class="kd-instr">Ouça e toque na figura certa.</p><button class="kd-som" onclick="kidsOuve()">🔊</button><div class="kd-ops fig">${q.op.map((o, j) => `<button class="kd-op fig" onclick="kidsResp(${j})"><span>${fig(o)}</span></button>`).join('')}</div></div>`;
    else if (q.tp === 'figura') h += `<div class="kd-q"><p class="kd-instr">Qual é o nome disto?</p><div class="kd-emo g">${fig(q.it)}</div><div class="kd-ops">${q.op.map((o, j) => `<button class="kd-op" onclick="kidsResp(${j})">${txtAlvo(o)}</button>`).join('')}</div></div>`;
    else if (q.tp === 'sentido') h += `<div class="kd-q"><p class="kd-instr">O que quer dizer?</p><div class="kd-cartao p" onclick="kidsOuve()">${txtAlvo(q.it, 1)}<div class="kd-ouv">🔊</div></div><div class="kd-ops">${q.op.map((o, j) => `<button class="kd-op" onclick="kidsResp(${j})"><span class="nt">${esc(limpa(o[base()]))}</span></button>`).join('')}</div></div>`;
    else if (q.tp === 'ouvirF') h += `<div class="kd-q"><p class="kd-instr">Ouça e escolha a frase certa.</p><button class="kd-som" onclick="kidsOuve()">🔊</button><button class="kd-som2" onclick="kidsOuve(1)">🐢</button><div class="kd-ops">${q.op.map((o, j) => `<button class="kd-op" onclick="kidsResp(${j})">${txtAlvo(o)}</button>`).join('')}</div></div>`;
    else if (q.tp === 'monte' || q.tp === 'frase') {
      const certo = q.tp === 'frase' ? pecas(q.it, alvo()) : [...limpa(q.it[alvo()]).replace(/\s/g, '')];
      q.certo = certo; q.esc = [];
      let emb = shuffle(certo.map((t, i) => ({ t, i }))); if (emb.length > 1 && emb.every((x, i) => x.i === i)) emb.reverse();
      q.emb = emb;
      h += `<div class="kd-q"><p class="kd-instr">${q.tp === 'frase' ? 'Monte a frase:' : 'Monte a palavra:'}</p><div class="kd-cartao p" onclick="kidsOuve()"><div class="kd-emo m">${q.it.e}</div><div class="kd-sig">${esc(limpa(q.it[base()]))}</div><div class="kd-ouv">🔊</div></div><div class="kd-montada" id="kd-mont"></div><div class="kd-pecas">${emb.map((x, j) => `<button class="kd-peca nt" id="kd-pc${j}" onclick="kidsPeca(${j})">${esc(x.t)}</button>`).join('')}</div><div class="kd-bts"><button class="btn claro" onclick="kidsApaga()">⌫ Apagar</button><button class="btn" id="kd-conf" onclick="kidsConfere()" disabled>Conferir</button></div></div>`;
    } else if (q.tp === 'pares') {
      q.esq = shuffle(q.its.slice()); q.dir = shuffle(q.its.slice()); q.sel = null; q.feitos = 0;
      h += `<div class="kd-q"><p class="kd-instr">Ligue a figura com a palavra.</p><div class="kd-pares"><div>${q.esq.map((o, j) => `<button class="kd-par fig" id="kd-pe${j}" onclick="kidsPar('e',${j})">${fig(o)}</button>`).join('')}</div><div>${q.dir.map((o, j) => `<button class="kd-par" id="kd-pd${j}" onclick="kidsPar('d',${j})">${txtAlvo(o)}</button>`).join('')}</div></div></div>`;
    }
    c.innerHTML = h;
    if (q.tp === 'ouvir' || q.tp === 'ouvirF') setTimeout(() => ouvir(q.it), 300);
  }
  window.kidsOuve = d => { const q = KS && KS.Q[KS.i]; q && q.it && ouvir(q.it, d); };
  window.kidsProx = () => { KS.i++; pergunta(); };
  function feedback(ok, q, extra) {
    if (!ok) { KS.erros++; if (!q.repetida) { KS.Q.push(Object.assign({}, q, { repetida: 1 })); } }
    else KS.ok++;
    const c = $('#kd-corpo'), fb = document.createElement('div');
    fb.className = 'kd-fb ' + (ok ? 'ok' : 'erro'); fb.setAttribute('role', 'status');
    fb.innerHTML = ok ? `<b>${shuffle(['Muito bem! 🎉', 'Isso aí! ⭐', 'Acertou! 🙌', 'Demais! 🚀'])[0]}</b>` : `<b>Quase! 💪</b><div>${extra || ''}</div>`;
    fb.innerHTML += `<button class="btn" onclick="kidsProx()">Continuar ▶</button>`;
    c.appendChild(fb); fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    q.it && ouvir(q.it);
  }
  window.kidsResp = function (j) {
    const q = KS.Q[KS.i]; if (q.feito) return; q.feito = 1;
    const ok = q.op[j] === q.it;
    document.querySelectorAll('.kd-op').forEach((b, k) => { b.disabled = true; q.op[k] === q.it && b.classList.add('certo'); k === j && !ok && b.classList.add('errado'); });
    feedback(ok, q, `${q.it.e} ${txtAlvo(q.it)}`);
  };
  window.kidsPeca = function (j) {
    const q = KS.Q[KS.i], b = $('#kd-pc' + j); if (!b || b.disabled || q.feito) return;
    b.disabled = true; q.esc.push(j); pintaMont(q);
  };
  window.kidsApaga = function () { const q = KS.Q[KS.i]; if (q.feito || !q.esc.length) return; const j = q.esc.pop(); $('#kd-pc' + j).disabled = false; pintaMont(q); };
  function pintaMont(q) {
    const sep = q.tp === 'frase' && !(alvo() === 'ja' || alvo() === 'zh') ? ' ' : '';
    $('#kd-mont').textContent = q.esc.map(j => q.emb[j].t).join(sep);
    $('#kd-conf').disabled = q.esc.length !== q.emb.length;
  }
  window.kidsConfere = function () {
    const q = KS.Q[KS.i]; if (q.feito) return; q.feito = 1;
    const ok = q.esc.map(j => q.emb[j].t).join('|') === q.certo.join('|');
    document.querySelectorAll('.kd-peca,.kd-bts .btn').forEach(b => b.disabled = true);
    $('#kd-mont').classList.add(ok ? 'certo' : 'errado');
    feedback(ok, q, txtAlvo(q.it));
  };
  window.kidsPar = function (lado, j) {
    const q = KS.Q[KS.i]; if (q.feito) return;
    const b = $(lado === 'e' ? '#kd-pe' + j : '#kd-pd' + j); if (!b || b.classList.contains('ok')) return;
    if (lado === 'd') ouvir(q.dir[j]);
    if (!q.sel || q.sel.lado === lado) { document.querySelectorAll('.kd-par.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); q.sel = { lado, j }; return; }
    const e = lado === 'e' ? j : q.sel.j, d = lado === 'd' ? j : q.sel.j, be = $('#kd-pe' + e), bd = $('#kd-pd' + d);
    document.querySelectorAll('.kd-par.sel').forEach(x => x.classList.remove('sel')); q.sel = null;
    if (q.esq[e] === q.dir[d]) { be.classList.add('ok'); bd.classList.add('ok'); be.disabled = bd.disabled = true; if (++q.feitos === q.esq.length) { q.feito = 1; KS.ok++; feedbackPares(); } }
    else { q.errou = 1; be.classList.add('errado'); bd.classList.add('errado'); setTimeout(() => { be.classList.remove('errado'); bd.classList.remove('errado'); }, 600); }
  };
  function feedbackPares() { const q = KS.Q[KS.i]; if (q.errou) KS.erros++; const fb = document.createElement('div'); fb.className = 'kd-fb ok'; fb.setAttribute('role', 'status'); fb.innerHTML = `<b>Muito bem! 🎉</b><button class="btn" onclick="kidsProx()">Continuar ▶</button>`; $('#kd-corpo').appendChild(fb); fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }

  function fimLicao() {
    KID = kidAtual() || KID; const p = prog(), iL = KS.iL, est = KS.erros === 0 ? 3 : KS.erros <= 2 ? 2 : 1, h = hoje();
    const novo = iL === p.lic;
    p.est[iL] = Math.max(+p.est[iL] || 0, est); p.xp += 10 * est; p.licHoje = h; p.ultimo = h;
    if (novo) p.lic = iL + 1;
    let fig = '';
    if (novo) { KID.fig = KID.fig || []; const livres = FIG.filter(f => !KID.fig.includes(f)); if (livres.length) { fig = livres[rnd(livres.length)]; KID.fig.push(fig); } }
    salvaKid();
    const fimNivel = novo && K.licoes[iL].tp === 'des';
    $('#kd-corpo').innerHTML = `<div class="kd-final"><div class="kd-estrelas">${'⭐'.repeat(est)}${'☆'.repeat(3 - est)}</div><h1>${est === 3 ? 'Perfeito!' : est === 2 ? 'Muito bem!' : 'Você conseguiu!'}</h1>
      ${fimNivel ? `<p class="kd-parabens">🏆 <span>Você completou o nível</span> ${K.licoes[iL].n + 1}!</p>` : ''}
      ${fig ? `<div class="kd-fig-nova"><div class="kd-fig-e">${fig}</div><p>Figurinha nova para o seu álbum!</p></div>` : ''}
      <button class="btn" onclick="${p.lic < 140 && novo ? `kidsLicao(${p.lic})` : 'kidsHome()'}">${p.lic < 140 && novo ? 'Próxima lição ▶' : 'Voltar'}</button><button class="btn claro" onclick="kidsHome()">🏠 Início</button></div>`;
    KS = null;
  }

  /* ---------- figurinhas ---------- */
  window.kidsAlbum = function () {
    const tem = new Set(KID.fig || []);
    $('#kd-corpo').innerHTML = `<div class="kd-topo"><button class="kd-sai" onclick="kidsHome()">← Voltar</button><span class="kd-quem">📒 <b>Figurinhas</b></span><span class="kd-est">${tem.size}/${FIG.length}</span></div><p class="ajuda">Cada lição nova dá uma figurinha.</p><div class="kd-album">${FIG.map(f => `<div class="kd-fig${tem.has(f) ? '' : ' falta'}">${tem.has(f) ? f : '❔'}</div>`).join('')}</div>`;
    tela('tela-kids');
  };

  /* ---------- jogos ---------- */
  window.kidsJogos = function () {
    if (JK && JK.tm) clearInterval(JK.tm); JK = null;
    const n = palavrasAte(prog().lic + 1).length, b = KID.jg || {};
    $('#kd-corpo').innerHTML = `<div class="kd-topo"><button class="kd-sai" onclick="kidsHome()">← Voltar</button><span class="kd-quem">🎮 <b>Jogos</b></span><span></span></div><p class="ajuda">Os jogos usam as palavras que você já aprendeu (${n}).</p>${JOGOS_K.filter(([k]) => !(k === 'ouca' && acessOn('surdo'))).map(([k, ic, t, d]) => `<button class="kd-jogo" onclick="kidsJoga('${k}')"><span class="kd-j-ic">${ic}</span><span><b>${t}</b><small>${d}</small>${b[k] ? `<small class="kd-rec">🏅 <span>Recorde</span>: ${b[k]}</small>` : ''}</span></button>`).join('')}`;
    tela('tela-kids');
  };
  let JK = null;
  function fimJogo(k, pts, txt) {
    KID = kidAtual() || KID; KID.jg = KID.jg || {}; const rec = pts > (+KID.jg[k] || 0); if (rec) KID.jg[k] = pts; KID.jgHoje = hoje(); prog().xp += pts; salvaKid(); JK = null;
    $('#kd-corpo').innerHTML = `<div class="kd-final"><div class="kd-estrelas">🎮</div><h1>${txt}</h1><p class="kd-pts"><b>${pts}</b> <span>pontos</span></p>${rec ? '<p class="kd-parabens">🏅 <span>Novo recorde!</span></p>' : ''}<button class="btn" onclick="kidsJoga('${k}')">Jogar de novo</button><button class="btn claro" onclick="kidsJogos()">Outros jogos</button><button class="btn claro" onclick="kidsHome()">🏠 Início</button></div>`;
  }
  window.kidsJoga = function (k) {
    const pool = palavrasAte(prog().lic + 1);
    if (k === 'mem') {
      const its = shuffle(pool.slice()).slice(0, 6), cs = shuffle(its.flatMap((it, i) => [{ i, t: 'e' }, { i, t: 'w' }]));
      JK = { k, its, cs, ab: [], ok: 0, jog: 0, trava: 0 };
      $('#kd-corpo').innerHTML = `<div class="kd-topo"><button class="kd-sai" onclick="kidsJogos()">✕</button><span class="kd-quem">🧠 <b>Jogo da memória</b></span><span class="kd-est" id="kd-jog">0</span></div><div class="kd-mem">${cs.map((c, j) => `<button class="kd-carta" id="kd-c${j}" onclick="kidsCarta(${j})">?</button>`).join('')}</div>`;
    } else if (k === 'ouca') {
      JK = { k, pool, pts: 0, fim: Date.now() + 60000 * (acessOn('tempo') ? 2 : 1), trava: 0 };
      $('#kd-corpo').innerHTML = `<div class="kd-topo"><button class="kd-sai" onclick="kidsJogos()">✕</button><span class="kd-quem">👂 <b>Ouça e toque</b></span><span class="kd-est">⏱️ <span id="kd-t" class="nt">60</span></span></div><div class="kd-q"><p class="kd-pts"><span>Pontos</span>: <b id="kd-p">0</b></p><button class="kd-som" onclick="ouvir(JK.it)">🔊</button><div class="kd-ops fig" id="kd-ops"></div></div>`;
      window.ouvir = ouvir; rodadaOuca(); JK.tm = setInterval(() => { const r = Math.max(0, Math.ceil((JK.fim - Date.now()) / 1000)); const t = $('#kd-t'); t && (t.textContent = r); if (!r) { clearInterval(JK.tm); fimJogo('ouca', JK.pts, 'Acabou o tempo!'); } }, 250);
    } else {
      const its = shuffle(pool.filter(it => { const c = [...limpa(it[alvo()]).replace(/\s/g, '')]; return c.length >= 2 && c.length <= 9; })).slice(0, 5);
      JK = { k, its, i: 0, pts: 0 }; rodadaMonte();
    }
    tela('tela-kids');
  };
  window.kidsCarta = function (j) {
    const g = JK; if (!g || g.k !== 'mem' || g.trava) return;
    const c = g.cs[j], b = $('#kd-c' + j); if (c.ok || g.ab.includes(j)) return;
    const it = g.its[c.i]; b.innerHTML = c.t === 'e' ? `<span class="kd-ce">${fig(it)}</span>` : txtAlvo(it); b.classList.add('aberta'); c.t === 'w' && ouvir(it);
    g.ab.push(j);
    if (g.ab.length === 2) {
      g.jog++; $('#kd-jog').textContent = g.jog; const [a, z] = g.ab;
      if (g.cs[a].i === g.cs[z].i) { g.cs[a].ok = g.cs[z].ok = 1; $('#kd-c' + a).classList.add('ok'); $('#kd-c' + z).classList.add('ok'); g.ab = []; if (++g.ok === g.its.length) setTimeout(() => fimJogo('mem', Math.max(10, 100 - (g.jog - g.its.length) * 8), 'Você achou todos os pares!'), 700); }
      else { g.trava = 1; setTimeout(() => { [a, z].forEach(x => { const bb = $('#kd-c' + x); bb && (bb.textContent = '?', bb.classList.remove('aberta')); }); g.ab = []; g.trava = 0; }, 1100); }
    }
  };
  function rodadaOuca() {
    const g = JK; g.it = g.pool[rnd(g.pool.length)]; g.op = opcoesDe(g.it, g.pool, 4, x => x.e); g.trava = 0;
    $('#kd-ops').innerHTML = g.op.map((o, j) => `<button class="kd-op fig" onclick="kidsOuca(${j})"><span>${fig(o)}</span></button>`).join('');
    setTimeout(() => ouvir(g.it), 150);
  }
  window.kidsOuca = function (j) {
    const g = JK; if (!g || g.k !== 'ouca' || g.trava) return; g.trava = 1;
    const ok = g.op[j] === g.it, bs = document.querySelectorAll('#kd-ops .kd-op');
    bs.forEach((b, k) => { g.op[k] === g.it && b.classList.add('certo'); k === j && !ok && b.classList.add('errado'); });
    if (ok) { g.pts += 10; $('#kd-p').textContent = g.pts; }
    setTimeout(() => JK && JK.k === 'ouca' && rodadaOuca(), ok ? 500 : 1100);
  };
  function rodadaMonte() {
    const g = JK, it = g.its[g.i]; if (!it) return fimJogo('monte', g.pts, 'Você montou todas!');
    const certo = [...limpa(it[alvo()]).replace(/\s/g, '')]; let emb = shuffle(certo.map((t, i) => ({ t, i }))); if (emb.length > 1 && emb.every((x, i) => x.i === i)) emb.reverse();
    g.certo = certo; g.emb = emb; g.esc = []; g.err = 0;
    $('#kd-corpo').innerHTML = `<div class="kd-topo"><button class="kd-sai" onclick="kidsJogos()">✕</button><span class="kd-quem">🧩 <b>Monte a palavra</b></span><span class="kd-est">${g.i + 1}/${g.its.length}</span></div><div class="kd-cartao p" onclick="ouvir(JK.its[JK.i])"><div class="kd-emo g">${fig(it)}</div><div class="kd-ouv">🔊</div></div><div class="kd-montada" id="kd-mont"></div><div class="kd-pecas">${emb.map((x, j) => `<button class="kd-peca nt" id="kd-pc${j}" onclick="kidsMontePc(${j})">${esc(x.t)}</button>`).join('')}</div>`;
    window.ouvir = ouvir; setTimeout(() => ouvir(it), 200);
  }
  window.kidsMontePc = function (j) {
    const g = JK; if (!g || g.k !== 'monte') return; const b = $('#kd-pc' + j); if (!b || b.disabled) return;
    if (g.emb[j].t === g.certo[g.esc.length]) { b.disabled = true; g.esc.push(j); $('#kd-mont').textContent = g.esc.map(x => g.emb[x].t).join('');
      if (g.esc.length === g.certo.length) { g.pts += Math.max(5, 20 - g.err * 5); $('#kd-mont').classList.add('certo'); ouvir(g.its[g.i]); setTimeout(() => { g.i++; rodadaMonte(); }, 1200); } }
    else { g.err++; b.classList.add('errado'); setTimeout(() => b.classList.remove('errado'), 500); }
  };
  window.ouvir = ouvir;
  window.kidsEstado = () => KS; window.kidsMonta = monta; window.kidsJK = () => JK;
})();
