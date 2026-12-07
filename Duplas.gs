/**
 * Nobusão — DUPLAS (jogo cooperativo)
 *
 * Arquivo SEPARADO: não mexe no código que já existe.
 * No Apps Script, toque em "+" ao lado de Arquivos → Script, dê o nome Duplas e cole este código.
 *
 * Como funciona:
 *   - Um aluno convida o outro pelo nome de usuário. O outro precisa ACEITAR.
 *   - A dupla tem uma missão por semana: juntos, somar META_DUPLA_ acertos nos jogos.
 *   - Missão cumprida = os dois ganham 1 medalha. Toda segunda-feira começa uma missão nova.
 *
 * Aba DUPLAS (criada sozinha no primeiro uso):
 *   usuário | parceiro | convite para | pontos da semana | semana | medalhas | missão paga | último jogo | atualizado em
 *
 * O site fala com este arquivo pelo doGet (o doPost continua sendo o do código principal).
 * Todas as funções daqui terminam com "_" e não aparecem no botão Executar.
 */

const META_DUPLA_ = 100;          // acertos que a dupla precisa somar por semana
const ABA_DUPLAS_ = 'DUPLAS';
const COLS_DUPLAS_ = ['usuário', 'parceiro', 'convite para', 'pontos da semana', 'semana', 'medalhas', 'missão paga', 'último jogo', 'atualizado em'];
const FUSO_DUPLAS_ = 'America/Sao_Paulo';

function doGet(e) {
  let out;
  try {
    const d = e && e.parameter && e.parameter.d;
    if (!d) return ContentService.createTextOutput('Nobusão ok');
    const p = JSON.parse(d);
    if (!String(p.acao || '').startsWith('dupla_')) out = { ok: false, erro: 'Ação desconhecida.' };
    else out = dupla_(p);
  } catch (err) {
    const ocupado = /lock|timed out|tempo|busy/i.test(String(err && err.message));
    out = ocupado ? { ok: false, ocupado: true, erro: 'Muita gente agora. Tente de novo em um instante.' }
                  : { ok: false, erro: 'Não foi possível agora. Tente de novo em um instante.' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- ações ---------- */
function dupla_(p) {
  const eu = autenticaDupla_(p);
  if (!eu) return { ok: false, erro: 'Entre na sua conta de novo para usar a dupla.' };
  registraAlteracoesDupla_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, ocupado: true, erro: 'Muita gente agora. Tente de novo em um instante.' };
  try {
    const t = tabelaDuplas_(), sem = semanaDupla_();
    const me = linhaDupla_(t, eu, true);
    const k = s => String(s || '').trim().toLowerCase();
    switch (p.acao) {
      case 'dupla_estado': break;
      case 'dupla_convidar': {
        const alvo = nomeKeyDupla_(p.alvo);
        if (!alvo) return { ok: false, erro: 'Não encontrei esse nome de usuário. Confira com seu amigo.' };
        if (k(alvo) === k(eu)) return { ok: false, erro: 'Esse é o seu próprio nome. Escreva o nome do seu amigo.' };
        if (me.parceiro) return { ok: false, erro: 'Você já tem uma dupla.' };
        const ele = linhaDupla_(t, alvo, false);
        if (ele && ele.parceiro) return { ok: false, erro: alvo + ' já tem uma dupla.' };
        me.convite = alvo; salvaDupla_(t, me);
        if (ele && k(ele.convite) === k(eu)) return aceita_(t, me, ele, sem);   // os dois se convidaram: já formam a dupla
        break;
      }
      case 'dupla_cancelar': me.convite = ''; salvaDupla_(t, me); break;
      case 'dupla_aceitar': case 'dupla_recusar': {
        const ele = linhaDupla_(t, p.de, false);
        if (!ele || k(ele.convite) !== k(eu)) return { ok: false, erro: 'Esse convite não existe mais.' };
        if (p.acao === 'dupla_recusar') { ele.convite = ''; salvaDupla_(t, ele); break; }
        if (me.parceiro) return { ok: false, erro: 'Você já tem uma dupla.' };
        if (ele.parceiro) return { ok: false, erro: ele.nome + ' já formou dupla com outra pessoa.' };
        return aceita_(t, me, ele, sem);
      }
      case 'dupla_sair': {
        const ele = me.parceiro ? linhaDupla_(t, me.parceiro, false) : null;
        if (ele && k(ele.parceiro) === k(eu)) { ele.parceiro = ''; salvaDupla_(t, ele); }
        me.parceiro = ''; salvaDupla_(t, me);
        break;
      }
      case 'dupla_pontos': {
        const n = Math.max(0, Math.min(40, Math.floor(+p.n || 0)));   // no máximo 40 por partida
        if (me.semana !== sem) { me.semana = sem; me.pts = 0; }
        me.pts += n; me.ultimo = agoraDupla_(); salvaDupla_(t, me);
        pagaMissao_(t, me, sem);
        break;
      }
      default: return { ok: false, erro: 'Ação desconhecida.' };
    }
    return estadoDupla_(t, linhaDupla_(t, eu, true), sem);
  } finally { lock.releaseLock(); }
}

function aceita_(t, me, ele, sem) {
  me.parceiro = ele.nome; ele.parceiro = me.nome; me.convite = ''; ele.convite = '';
  // convites de outras pessoas para um dos dois deixam de valer
  t.linhas.forEach(r => { if (r !== me && r !== ele && [me.nome, ele.nome].map(x => x.toLowerCase()).includes(String(r.convite).toLowerCase())) { r.convite = ''; salvaDupla_(t, r); } });
  salvaDupla_(t, me); salvaDupla_(t, ele);
  pagaMissao_(t, me, sem);
  return estadoDupla_(t, me, sem);
}

/* missão cumprida: os dois ganham 1 medalha (uma vez por semana) */
function pagaMissao_(t, me, sem) {
  if (!me.parceiro) return;
  const ele = linhaDupla_(t, me.parceiro, false);
  if (!ele || String(ele.parceiro).toLowerCase() !== me.nome.toLowerCase()) return;
  const soma = (me.semana === sem ? me.pts : 0) + (ele.semana === sem ? ele.pts : 0);
  if (soma < META_DUPLA_) return;
  [me, ele].forEach(r => { if (r.paga !== sem) { r.paga = sem; r.medalhas += 1; salvaDupla_(t, r); } });
}

function estadoDupla_(t, me, sem) {
  const pub = r => r ? { nome: r.nome, pts: r.semana === sem ? r.pts : 0, ultimo: r.ultimo, medalhas: r.medalhas } : null;
  let ele = me.parceiro ? linhaDupla_(t, me.parceiro, false) : null;
  if (ele && String(ele.parceiro).toLowerCase() !== me.nome.toLowerCase()) ele = null;
  const convites = t.linhas.filter(r => String(r.convite).toLowerCase() === me.nome.toLowerCase() && !r.parceiro).map(r => r.nome);
  return { ok: true, meta: META_DUPLA_, semana: sem, eu: pub(me), dupla: pub(ele), enviado: me.parceiro ? '' : me.convite,
           convites: convites, pagou: !!ele && me.paga === sem };
}

/* ---------- login: o mesmo da aba KEY (usuário, senha e telefone) ---------- */
function autenticaDupla_(p) {
  const nome = String(p.nome || '').trim(), senha = String(p.senha || '').trim().toLowerCase();
  if (!nome || !senha) return '';
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('KEY');
  if (!sh) return '';
  const v = sh.getRange(1, 1, sh.getLastRow(), 4).getDisplayValues();
  const dig = s => String(s || '').replace(/\D/g, '');
  for (const r of v) {
    if (String(r[1]).trim().toLowerCase() !== nome.toLowerCase()) continue;
    if (/^\s*OFF\s*$/i.test(r[2])) return '';
    const tel = dig(r[3]);
    if (tel && dig(p.celular).slice(-8) !== tel.slice(-8)) return '';
    if (String(r[0]).trim().toLowerCase() === senha) return String(r[1]).trim();
    break;
  }
  // a senha pode estar guardada de outro jeito: confere pelo login do código principal
  try {
    if (typeof entrar_ === 'function') { const o = entrar_(p); if (o && o.ok) return String(o.nome || nome); }
  } catch (e) {}
  return '';
}

function nomeKeyDupla_(nome) {
  const n = String(nome || '').trim().replace(/^@/, '').toLowerCase();
  if (!n) return '';
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('KEY');
  const v = sh.getRange(1, 2, sh.getLastRow(), 2).getDisplayValues();
  for (const r of v) if (String(r[0]).trim().toLowerCase() === n && !/^\s*OFF\s*$/i.test(r[1])) return String(r[0]).trim();
  return '';
}

/* ---------- aba DUPLAS ---------- */
function tabelaDuplas_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ABA_DUPLAS_);
  if (!sh) {
    sh = ss.insertSheet(ABA_DUPLAS_);
    sh.getRange(1, 1, 1, COLS_DUPLAS_.length).setValues([COLS_DUPLAS_]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  const n = Math.max(0, sh.getLastRow() - 1);
  const v = n ? sh.getRange(2, 1, n, COLS_DUPLAS_.length).getDisplayValues() : [];
  return { sh: sh, linhas: v.map((r, i) => ({ linha: i + 2, nome: String(r[0]).trim(), parceiro: String(r[1]).trim(), convite: String(r[2]).trim(),
    pts: +r[3] || 0, semana: String(r[4]).trim(), medalhas: +r[5] || 0, paga: String(r[6]).trim(), ultimo: String(r[7]).trim() })).filter(r => r.nome) };
}
function linhaDupla_(t, nome, cria) {
  const n = String(nome || '').trim().toLowerCase();
  let r = t.linhas.find(x => x.nome.toLowerCase() === n);
  if (!r && cria) { r = { linha: 0, nome: String(nome).trim(), parceiro: '', convite: '', pts: 0, semana: '', medalhas: 0, paga: '', ultimo: '' }; t.linhas.push(r); }
  return r || null;
}
function salvaDupla_(t, r) {
  if (!r.linha) r.linha = Math.max(t.sh.getLastRow(), 1) + 1;
  t.sh.getRange(r.linha, 1, 1, COLS_DUPLAS_.length).setNumberFormat('@')
    .setValues([[r.nome, r.parceiro, r.convite, String(r.pts), r.semana, String(r.medalhas), r.paga, r.ultimo, agoraDupla_()]]);
}
function semanaDupla_() { return Utilities.formatDate(new Date(), FUSO_DUPLAS_, "YYYY-'S'ww"); }
function agoraDupla_() { return Utilities.formatDate(new Date(), FUSO_DUPLAS_, 'dd/MM/yyyy HH:mm'); }

/* ---------- registro na aba Alterações (uma vez só) ---------- */
function registraAlteracoesDupla_() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('dupla_alteracoes') === '1') return;
  props.setProperty('dupla_alteracoes', '1');
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Alterações');
  if (!sh) return;
  const hoje = Utilities.formatDate(new Date(), FUSO_DUPLAS_, 'dd/MM/yyyy');
  [['0018-0008', 'Jogos em dupla: convite pelo nome, com aceite'],
   ['0018-0008', 'Missão semanal da dupla: 100 acertos juntos'],
   ['0018-0008', 'Aba DUPLAS criada pelo arquivo Duplas do Apps Script']]
    .forEach(r => sh.appendRow([hoje, r[0], r[1]]));
}
