/**
 * Servidor do Nobusão — cursos de idiomas (Google Apps Script)
 *
 * Abas:
 *   KEY            → logins. Linhas 3 a 20: as suas (você define). Contas criadas no site entram da linha 21 para baixo,
 *                    como USER: A = senha (embaralhada, ##código##), B = usuário, C = hierarquia, D = celular, E = cadastrado em, F = e-mail, G = "sim" quando a senha diferencia maiúsculas,
 *                    H = ID do aluno (3 letras do nome + 3 números do meio do telefone + resto do nome + 3 últimos números; ex.: Shi883no711).
 *                    Coluna C com OFF bloqueia o acesso. Senhas com G = "sim" diferenciam maiúsculas de minúsculas;
 *                    senhas antigas (G vazia) continuam sem diferenciar até o aluno trocar a senha.
 *   Alunos         → progresso de cada aluno: idioma, nível, lição, pontos, dias seguidos, último dia de estudo
 *   DADOS SORTEIO  → dados de todos os cadastros, para possíveis sorteios no futuro (o site não fala de sorteio)
 *   LOG            → tudo o que muda: cadastros e logins do site e cada edição feita à mão na planilha (mais recente no topo)
 *   CONTATO        → mensagens do formulário "Contato" do site (a mais nova sempre no topo)
 *   Alterações     → registro de cada mudança feita no sistema (data, versão, descrição)
 *   DUPLAS         → jogo em dupla (criada pelo arquivo Duplas)
 *
 * PAINEL DO ADMIN: contas com ADMIN ou SUPREME na coluna C da KEY veem o botão "Painel do admin" no site.
 *   ADMIN mexe só em contas de alunos (USER ou OFF), em qualquer linha. SUPREME também mexe nas contas ADMIN.
 *   Toda ação do painel fica registrada na aba LOG, com o nome de quem fez.
 *
 * PRIMEIRA VEZ: escolha "configurar" na lista de funções e toque em Executar.
 * (doPost e onEdit também aparecem na lista, mas são chamados sozinhos: não precisa executar.)
 * DEPOIS DE MUDAR O CÓDIGO: Implantar > Gerenciar implantações > ✏️ > Nova versão > Implantar
 */
// VERSÃO DA PLANILHA (4 números). Suba 1 a cada atualização do script. O site mostra SITE-PLANILHA, ex.: 0004-0004
const VERSAO_PLANILHA = '0023';
const ABA_CONTATO = 'CONTATO';
// O aviso do Contato chega em contato@estudaevai.com.br. Se o Resend falhar, vai para este e-mail. Vazio = dono da planilha.
const EMAIL_AVISO = '';
const COLS_CONTATO = ['data e hora', 'nome', 'e-mail', 'telefone', 'mensagem', 'usuário logado', 'respondido?'];
const ABA_KEY = 'KEY', ABA_ALUNOS = 'Alunos', ABA_SORTEIO = 'DADOS SORTEIO', ABA_LOG = 'LOG', ABA_ALT = 'Alterações';
const LINHA_USUARIOS = 21;    // contas criadas no site entram a partir desta linha da KEY
const MAX_TENTATIVAS = 5;     // erros seguidos antes de bloquear
const BLOQUEIO_SEG = 600;     // 10 minutos
const SENHA_MIN = 8;

const COLS = ['nome', 'idioma', 'nível', 'lição atual', 'lições feitas', 'pontos', 'dias seguidos', 'último dia de estudo',
  'criado em', 'atualizado em', 'senha antiga (protegida)', 'sal', 'progresso', 'crianças (Área Kids)'];
const C = {}; COLS.forEach((n, i) => C[n] = i);
const COLS_SORTEIO = ['cadastrado em', 'usuário', 'celular', 'cidade', 'idioma', 'lições feitas', 'dias seguidos', 'último acesso'];
const COLS_LOG = ['data e hora', 'origem', 'aba', 'célula', 'valor anterior', 'valor novo', 'quem'];

// cursos de cada idioma (para o resumo da aba Alunos). Ao lançar um idioma novo, acrescente aqui.
const NIVEIS_ = ['Primeiros passos', 'Dia a dia', 'Trabalho e cidade', 'Conversas', 'Vendas e compras', 'Notícias fáceis', 'Vida prática'];
const NIVEIS_PT_ = ['Primeiras palavras', 'Sílabas novas', 'Casa, comida e saúde', 'Cidade e documentos', 'Trabalho e dinheiro', 'Ler o mundo: notícias', 'Escrever a vida'];
const CURSOS = {
  en: { nome: 'Inglês', total: 140, niveis: NIVEIS_ },
  es: { nome: 'Espanhol', total: 140, niveis: NIVEIS_ },
  ja: { nome: 'Japonês', total: 140, niveis: NIVEIS_ },
  ko: { nome: 'Coreano', total: 140, niveis: NIVEIS_ },
  zh: { nome: 'Chinês (mandarim)', total: 140, niveis: NIVEIS_ },
  pt: { nome: 'Português: ler e escrever', total: 140, niveis: NIVEIS_PT_ },
  pt_en: { nome: 'Português para falantes de inglês', total: 140, niveis: NIVEIS_ },
  pt_es: { nome: 'Português para falantes de espanhol', total: 140, niveis: NIVEIS_ },
  pt_ja: { nome: 'Português para falantes de japonês', total: 140, niveis: NIVEIS_ },
  pt_ko: { nome: 'Português para falantes de coreano', total: 140, niveis: NIVEIS_ },
  pt_zh: { nome: 'Português para falantes de chinês', total: 140, niveis: NIVEIS_ },
  it: { nome: 'Italiano', total: 140, niveis: NIVEIS_ },
  pt_it: { nome: 'Português para falantes de italiano', total: 140, niveis: NIVEIS_ }
};
const ABA_USO = 'USO', COLS_USO = ['dia', 'curso'];
const ABA_TURMAS = 'TURMAS', COLS_TURMAS = ['código', 'nome da turma', 'professor', 'criada em'];
const ABA_TURMA_AL = 'TURMA ALUNOS', COLS_TURMA_AL = ['código', 'aluno', 'entrou em'];
const PASTA_BACKUP = 'Nobusão - cópias de segurança', BACKUPS_GUARDADOS = 8, DIAS_BACKUP = 7;
const POR_NIVEL = 20;

// Registro de alterações (cada descrição com no máximo 10 palavras)
const ALTERACOES = [
  ['25/11/2026', '0001-0001', 'Curso criado com login, senha, níveis e 120 lições'],
  ['25/11/2026', '0001-0001', 'Seis níveis: básico, dia a dia, trabalho, conversas, vendas, notícias'],
  ['25/11/2026', '0001-0001', 'Revisão espaçada, digitação, áudio e microfone nas lições'],
  ['25/11/2026', '0001-0001', 'Notícias de treino com perguntas de leitura no nível 6'],
  ['25/11/2026', '0002-0002', 'Site renomeado para Nobusão, com visual novo e modo noturno'],
  ['25/11/2026', '0002-0002', 'Estrutura pronta para outros idiomas além do inglês'],
  ['25/11/2026', '0003-0003', 'Logins do site gravados na aba KEY como USER'],
  ['25/11/2026', '0003-0003', 'Senha com 8 caracteres, sem diferenciar maiúsculas'],
  ['25/11/2026', '0003-0003', 'Celular recomendado no cadastro e usado para confirmar login'],
  ['25/11/2026', '0003-0003', 'Abas LOG e DADOS SORTEIO criadas'],
  ['25/11/2026', '0003-0003', 'Opção de salvar a senha no aparelho'],
  ['25/11/2026', '0004-0004', 'Número de versão site-planilha exibido no site e no LOG'],
  ['25/11/2026', '0004-0004', 'Caixa de sorteio retirada; todos vão para DADOS SORTEIO'],
  ['25/11/2026', '0005-0004', 'Rodapé: "É de graça, bb" e @cqcfoda'],
  ['25/11/2026', '0006-0005', 'Site mais rápido, funciona offline e tenta de novo sozinho'],
  ['25/11/2026', '0007-0006', 'Formulário de contato no site, mensagens na aba CONTATO'],
  ['25/11/2026', '0008-0006', 'Site compactado e abre na hora, mesmo com sinal fraco'],
  ['25/11/2026', '0008-0007', 'Aviso por e-mail a cada mensagem nova do Contato'],
  ['25/11/2026', '0009-0008', 'Espanhol completo; japonês, coreano e chinês com dois níveis'],
  ['25/11/2026', '0009-0008', 'Telefone obrigatório no cadastro, login e contato: (000)000.000.000'],
  ['25/11/2026', '0009-0008', 'Contato preenche nome e telefone do aluno sozinho'],
  ['07/12/2026', '0024-0009', 'Painel do admin no site, só para ADMIN e SUPREME'],
  ['07/12/2026', '0024-0009', 'Admin troca senha, bloqueia, apaga conta e desfaz dupla'],
  ['07/12/2026', '0024-0009', 'Admin lê mensagens do Contato e marca como respondidas'],
  ['07/12/2026', '0024-0009', 'Admin vê números: alunos, ativos, cursos, cidades e duplas'],
  ['07/12/2026', '0024-0009', 'Aviso para todos no topo do site, definido pelo admin'],
  ['07/12/2026', '0024-0009', 'Cursos atualizados: 140 lições, português e sete níveis'],
  ['07/12/2026', '0025-0010', 'E-mail obrigatório no cadastro, guardado na coluna F da KEY'],
  ['07/12/2026', '0025-0010', 'Contas antigas cadastram o e-mail ao entrar'],
  ['07/12/2026', '0025-0010', 'Aluno troca a própria senha e e-mail em Minha conta'],
  ['07/12/2026', '0025-0010', 'Admin confirma no WhatsApp e envia senha nova por e-mail'],
  ['07/12/2026', '0025-0010', 'Equipe definida pela coluna C, não pela linha'],
  ['07/12/2026', '0033-0011', 'Senha diferencia maiúsculas e minúsculas nas senhas novas'],
  ['07/12/2026', '0033-0011', 'Senhas antigas continuam valendo até o aluno trocar'],
  ['07/12/2026', '0035-0012', 'ID do aluno na coluna H da KEY'],
  ['07/12/2026', '0035-0012', 'Admin busca aluno pelo ID; aluno vê ID em Minha conta'],
  ['07/12/2026', '0036-0013', 'Área Kids: perfis de crianças dentro da conta do adulto'],
  ['07/12/2026', '0036-0013', 'Kids: 140 lições em seis idiomas, figurinhas e jogos'],
  ['07/12/2026', '0036-0013', 'Progresso das crianças na coluna N da aba Alunos'],
  ['08/12/2026', '0037-0013', 'Modo daltônico revisado em todo o site'],
  ['08/12/2026', '0038-0014', 'Histórias interativas com perguntas e modo só ouvir'],
  ['08/12/2026', '0038-0014', 'Exercício novo: completar a frase com a palavra'],
  ['08/12/2026', '0038-0014', 'Botão para treinar só os erros do aluno'],
  ['08/12/2026', '0038-0014', 'Meta do dia, escudo da sequência e 16 conquistas'],
  ['08/12/2026', '0038-0014', 'Treino de escrita para japonês, coreano e chinês'],
  ['08/12/2026', '0038-0014', 'Teste de nivelamento para pular o nível iniciante'],
  ['08/12/2026', '0038-0014', 'Painel de acessibilidade completo, inclusive Libras pelo VLibras'],
  ['10/12/2026', '0039-0015', 'Curso de italiano com 140 lições'],
  ['10/12/2026', '0039-0015', 'Português para italianos e site em italiano'],
  ['10/12/2026', '0039-0015', 'Área Kids e histórias também em italiano'],
  ['10/12/2026', '0039-0015', 'Fandom: 140 atividades de música, futebol, games e séries'],
  ['10/12/2026', '0039-0015', 'Fandom com temas da cultura de cada idioma'],
  ['10/12/2026', '0040-0016', 'Cópia de segurança semanal da planilha no Drive'],
  ['10/12/2026', '0040-0016', 'Turmas: professor cria código e acompanha os alunos'],
  ['10/12/2026', '0040-0016', 'Painel do admin com uso diário e níveis'],
  ['10/12/2026', '0040-0016', 'Site guarda o curso no celular para estudar offline'],
  ['10/12/2026', '0040-0016', 'Páginas de cada curso para aparecer no Google'],
  ['11/12/2026', '0041-0016', 'Frase curso de idiomas grátis junto do nome'],
  ['12/12/2026', '0042-0017', 'Texto do aluno nunca vira fórmula na planilha'],
  ['12/12/2026', '0042-0017', 'Duplas: senha fora do endereço e limite de tentativas'],
  ['13/12/2026', '0044-0018', 'Conta zerada não volta progresso de aparelho antigo'],
  ['14/12/2026', '0045-0018', 'Página completa de cada curso com cor do idioma'],
  ['25/12/2026', '0051-0019', 'Configurar pede a permissão do Drive para o backup'],
  ['25/12/2026', '0053-0020', 'Senhas embaralhadas na KEY e no LOG'],
  ['25/12/2026', '0053-0020', 'Esqueci minha senha manda senha nova por e-mail'],
  ['25/12/2026', '0053-0021', 'E-mails saem de nobusao@estudaevai.com.br, pelo Resend'],
  ['26/12/2026', '0053-0022', 'Avisos do Contato chegam em contato@estudaevai.com.br'],
  ['29/12/2026', '0057-0023', 'Aluno exclui a própria conta em Minha conta']
];

function doPost(e) {
  let out;
  try {
    const p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    registraVersao_(p.vs);
    switch (p.acao) {
      case 'versao': out = { ok: true, planilha: VERSAO_PLANILHA, aviso: avisoGeral_() }; break;
      case 'criar':  out = criar_(p); break;
      case 'esqueci': out = esqueci_(p); break;
      case 'contato': out = contato_(p); break;
      case 'entrar': out = comAluno_(p, entrar_); break;
      case 'salvar': out = comAluno_(p, salvar_); break;
      case 'admin':  out = comAluno_(p, admin_); break;
      case 'conta':  out = comAluno_(p, conta_); break;
      case 'turma':  out = comAluno_(p, turma_); break;
      default:       out = String(p.acao || '').indexOf('dupla_') === 0 && typeof dupla_ === 'function' ? dupla_(p) : { ok: false, erro: 'Ação desconhecida.' };
    }
  } catch (err) {
    const ocupado = /lock|timed out|tempo|busy/i.test(String(err.message));
    out = ocupado ? { ok: false, ocupado: true, erro: 'Muita gente entrando agora. Tente de novo em um instante.' }
                  : { ok: false, erro: 'Não foi possível concluir agora. Tente de novo em um instante.' };
    log_('erro', '-', '-', '', String(err && err.stack || err).slice(0, 500), '');
  }
  try { backupSeNecessario_(); } catch (e) {}
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- utilidades ---------- */
function txt_(v) {   // texto escrito pelo aluno nunca vira fórmula na planilha (=, +, -, @ no começo)
  const t = String(v == null ? '' : v);
  return /^[=+\-@\t\r]/.test(t) ? "'" + t : t;
}
function limpaNome_(n) { return String(n || '').trim().replace(/\s+/g, ' ').slice(0, 20); }
function digitos_(t) { let d = String(t || '').replace(/\D/g, ''); if (d.length >= 12 && d.indexOf('55') === 0) d = d.slice(2); return d; }
function mesmoCelular_(a, b) { a = digitos_(a); b = digitos_(b); return a.length >= 8 && b.length >= 8 && a.slice(-8) === b.slice(-8); }
// telefone no formato (000)000.000.000: DDD com o zero na frente + número
function formataCel_(t) {
  let d = digitos_(t); if (d && d[0] !== '0' && (d.length === 10 || d.length === 11)) d = '0' + d; d = d.slice(0, 12);
  if (!d) return '';
  let r = '(' + d.slice(0, 3) + ')'; if (d.length > 3) r += d.slice(3, 6); if (d.length > 6) r += '.' + d.slice(6, 9); if (d.length > 9) r += '.' + d.slice(9, 12);
  return r;
}
// confere a senha: contas novas diferenciam maiúsculas; contas antigas (sem "sim" na coluna G) não
function senhaConfere_(u, digitada) { const d = String(digitada || '').trim(); return fechada_(u.senha) ? senhaCerta_(u.senha, u.exata ? d : d.toLowerCase()) : !!d && (u.exata ? u.senha === d : u.senha.toLowerCase() === d.toLowerCase()); }
function senhaValida_(s) { return s.length >= SENHA_MIN && /^[A-Za-z0-9]+$/.test(s); }
function gravaSenha_(kh, linha, s) { kh.getRange(linha, 1).setNumberFormat('@').setValue(fecha_(s)); kh.getRange(linha, 7).setValue('sim'); }
// ID do aluno: 3 letras do nome + 3 números do meio do telefone + resto do nome + 3 últimos números (ex.: Shino, 988304711 → Shi883no711)
function geraId_(nome, cel, usados) {
  const nm = String(nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '') || 'aluno';
  const d = digitos_(cel), n9 = d.length > 9 ? d.slice(-9) : d;
  if (n9.length < 6) return '';
  const base = nm.slice(0, 3) + n9.slice(1, 4) + nm.slice(3) + n9.slice(-3);
  let id = base, k = 2; while (usados && usados.has(id.toLowerCase())) id = base + '-' + (k++);
  return id;
}
function idsUsados_(kh) { return new Set(lerKey_(kh).map(x => x.id.toLowerCase()).filter(Boolean)); }
function poeId_(kh, u) {   // cria o ID se a conta ainda não tem
  if (u.id || !digitos_(u.cel)) return u.id;
  const id = geraId_(u.nome, u.cel, idsUsados_(kh));
  if (id) { kh.getRange(u.linha, 8).setNumberFormat('@').setValue(id); u.id = id; }
  return id;
}
function preencheIds_() {   // configurar: dá ID a todas as contas que ainda não têm
  const kh = key_(); let n = 0;
  lerKey_(kh).forEach(u => { if (!u.id && poeId_(kh, u)) n++; });
  return n;
}
function limpaEmail_(t) { return String(t || '').trim().toLowerCase().slice(0, 80); }
function emailValido_(t) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(limpaEmail_(t)); }
function escondeEmail_(t) { const e = limpaEmail_(t), i = e.indexOf('@'); return i < 1 ? e : e[0] + '***' + e.slice(i); }
function celValido_(t) { const d = digitos_(t); return d.length >= 10 && d.length <= 12; }
function hash_(sal, senha) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sal + '|' + senha, Utilities.Charset.UTF_8));
}
function tamanho_(sh, linhas, colunas) {
  if (linhas > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), linhas - sh.getMaxRows());
  if (colunas > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), colunas - sh.getMaxColumns());
}
function aba_(nome, cab) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(nome);
  if (!sh) { sh = ss.insertSheet(nome); tamanho_(sh, 2, cab.length); sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function papel_(txt) {   // OFF sempre bloqueia; vazio = USER
  const t = String(txt || '').toUpperCase();
  if (/\bOFF\b/.test(t)) return 'OFF';
  if (t.indexOf('SUPREM') >= 0) return 'SUPREME';
  if (/\bADMIN\b/.test(t)) return 'ADMIN';
  return 'USER';
}

/* ---------- versão SITE-PLANILHA: cada combinação nova entra no LOG como atualização ---------- */
function registraVersao_(vs) {
  try {
    const site = /^\d{4}$/.test(String(vs || '')) ? String(vs) : '', props = PropertiesService.getScriptProperties();
    const cod = (site || props.getProperty('versao_site') || '0000') + '-' + VERSAO_PLANILHA;
    if (site) props.setProperty('versao_site', site);
    else if (!props.getProperty('versao_site')) return;   // o site ainda não falou com a planilha: registra na primeira visita
    if (props.getProperty('versao_log') === cod) return;
    props.setProperty('versao_log', cod);
    log_('atualização', '-', '-', '', cod, '');
  } catch (e) {}
}

/* ---------- LOG (mais recente no topo) ---------- */
function log_(origem, aba, celula, antes, depois, quem) {
  try {
    const sh = aba_(ABA_LOG, COLS_LOG);
    sh.insertRowAfter(1);
    sh.getRange(2, 1, 1, COLS_LOG.length).setValues([[new Date(), origem, aba, celula, txt_(String(antes == null ? '' : antes).slice(0, 500)), txt_(String(depois == null ? '' : depois).slice(0, 500)), txt_(quem || '')]]);
  } catch (e) {}
}
// edição feita à mão em qualquer aba da planilha → vai para o LOG
function onEdit(e) {
  try {
    if (!e || !e.range) return;
    const sh = e.range.getSheet(), nome = sh.getName();
    if (nome === ABA_LOG) return;
    const varias = e.range.getNumRows() > 1 || e.range.getNumColumns() > 1;
    if (nome === ABA_KEY && e.range.getColumn() === 1) {   // senha: embaralha na hora e nunca vai para o LOG
      log_('planilha (à mão)', nome, e.range.getA1Notation(), '(senha)', '(senha)', '');
      fechaKey_(sh);
      return;
    }
    let quem = ''; try { quem = Session.getActiveUser().getEmail(); } catch (x) {}
    log_('planilha (à mão)', nome, e.range.getA1Notation(), varias ? '(várias células)' : e.oldValue, varias ? '(várias células)' : (e.value != null ? e.value : e.range.getDisplayValue()), quem);
  } catch (err) {}
}

/* ---------- KEY ---------- */
function key_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), cache = CacheService.getScriptCache();
  if (cache.get('key_ok') && ss.getSheetByName(ABA_KEY)) return ss.getSheetByName(ABA_KEY);   // já conferida: mais rápido
  const sh = aba_(ABA_KEY, ['SENHA', 'USUÁRIO', 'HIERARQUIA', 'CELULAR', 'CADASTRADO EM', 'E-MAIL', 'SENHA COM MAIÚSCULAS', 'ID DO ALUNO']);
  cache.put('key_ok', '1', 3600);
  tamanho_(sh, LINHA_USUARIOS, 8);
  const h = sh.getRange(1, 1, 1, 8).getValues()[0];
  if (!h[3] || !h[4] || !h[5] || !h[6] || !h[7]) sh.getRange(1, 4, 1, 5).setValues([['CELULAR', 'CADASTRADO EM', 'E-MAIL', 'SENHA COM MAIÚSCULAS', 'ID DO ALUNO']]).setFontWeight('bold');
  return sh;
}
function lerKey_(sh) {
  const n = sh.getLastRow() - 2;
  if (n < 1) return [];
  return sh.getRange(3, 1, n, 8).getValues().map((l, i) => ({ linha: i + 3, senha: String(l[0]).trim(), nome: String(l[1]).trim(), papel: papel_(l[2]), cel: String(l[3] || ''), email: String(l[5] || '').trim(), exata: /^sim/i.test(String(l[6] || '').trim()), id: String(l[7] || '').trim() }))
    .filter(u => u.nome && u.nome.trim());
}
function acharKey_(sh, nome) { const a = nome.toLowerCase(); return lerKey_(sh).find(u => u.nome.toLowerCase() === a) || null; }
function linhaLivreKey_(sh) {
  const ult = Math.max(sh.getLastRow(), LINHA_USUARIOS - 1);
  const v = sh.getRange(LINHA_USUARIOS, 1, ult - LINHA_USUARIOS + 1, 2).getValues();
  for (let i = 0; i < v.length; i++) if (!String(v[i][0]).trim() && !String(v[i][1]).trim()) return LINHA_USUARIOS + i;
  return ult + 1;
}

/* ---------- Alunos (progresso) ---------- */
function alunos_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), cache = CacheService.getScriptCache();
  if (cache.get('alunos_ok3') && ss.getSheetByName(ABA_ALUNOS)) return ss.getSheetByName(ABA_ALUNOS);   // muda o nome quando surgem colunas novas
  const sh = aba_(ABA_ALUNOS, COLS);
  cache.put('alunos_ok3', '1', 3600);
  if (String(sh.getRange(1, 2).getValue()) === 'nível') sh.insertColumnAfter(1);   // planilha da 1ª versão: abre espaço para "idioma"
  tamanho_(sh, 2, COLS.length);
  if (sh.getRange(1, 1, 1, COLS.length).getValues()[0].join('|') !== COLS.join('|')) sh.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold');
  return sh;
}
function acharLinha_(sh, nome, col) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return -1;
  const alvo = nome.toLowerCase(), v = sh.getRange(2, (col || 0) + 1, n, 1).getValues();
  for (let i = 0; i < n; i++) if (String(v[i][0]).trim().toLowerCase() === alvo) return i + 2;
  return -1;
}
function linhaAluno_(sh, nome) {
  let l = acharLinha_(sh, nome);
  if (l > 0) return l;
  const r = new Array(COLS.length).fill(''), agora = new Date();
  r[C['nome']] = nome; r[C['idioma']] = CURSOS.en.nome; r[C['nível']] = 'Nível 1: ' + CURSOS.en.niveis[0]; r[C['lição atual']] = 1;
  r[C['lições feitas']] = 0; r[C['pontos']] = 0; r[C['dias seguidos']] = 0; r[C['criado em']] = agora; r[C['atualizado em']] = agora;
  sh.appendRow(r);
  return sh.getLastRow();
}
function leProg_(r) {
  let g = null;
  try { g = JSON.parse(String(r[C['progresso']] || 'null')); } catch (e) { g = null; }
  try { const f = JSON.parse(String(r[C['crianças (Área Kids)']] || 'null')); if (g && Array.isArray(f)) g.filhos = f; } catch (e) {}
  return g;
}

/* ---------- cadastro ---------- */
function valida_(p, novo) {
  const nome = limpaNome_(p.nome), senha = String(p.senha || '').trim();
  if (nome.length < 2) return { erro: 'Escreva um nome de usuário com pelo menos 2 letras.' };
  if (novo) {
    if (!/^[\p{L}\p{N} ._-]+$/u.test(nome)) return { erro: 'Use só letras, números, espaço, ponto ou traço no nome de usuário.' };
    if (!senhaValida_(senha)) return { erro: 'A senha precisa ter pelo menos ' + SENHA_MIN + ' letras ou números (sem espaço, acento ou símbolo).' };
  }
  if (!senha) return { erro: 'Digite a sua senha.' };
  return { nome, senha };
}
function criar_(p) {
  const v = valida_(p, true); if (v.erro) return { ok: false, erro: v.erro };
  const cel = digitos_(p.celular);
  if (!celValido_(cel)) return { ok: false, erro: 'Escreva o seu telefone com DDD. Exemplo: (011)912.345.678' };
  const email = limpaEmail_(p.email);
  if (!emailValido_(email)) return { ok: false, erro: 'Escreva o seu e-mail. Exemplo: maria@gmail.com' };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, ocupado: true, erro: 'Muita gente entrando agora. Tente de novo em um instante.' };
  try {
    const sh = key_();
    if (acharKey_(sh, v.nome) || acharLinha_(alunos_(), v.nome) > 0) return { ok: false, erro: 'Esse nome de usuário já existe. Escolha outro, ou toque em Entrar.' };
    const linha = linhaLivreKey_(sh), agora = new Date();
    tamanho_(sh, linha, 8);
    const id = geraId_(v.nome, cel, idsUsados_(sh));
    sh.getRange(linha, 1, 1, 8).setNumberFormats([['@', '@', '@', '@', 'dd/MM/yyyy HH:mm', '@', '@', '@']]).setValues([[fecha_(v.senha), v.nome, 'USER', cel ? formataCel_(cel) : '', agora, email, 'sim', id]]);
    linhaAluno_(alunos_(), v.nome);
    const ss = aba_(ABA_SORTEIO, COLS_SORTEIO);
    ss.appendRow([agora, v.nome, formataCel_(cel), txt_(String(p.cidade || '').trim().slice(0, 60)), CURSOS.en.nome, 0, 0, agora]);
    ss.getRange(ss.getLastRow(), 3).setNumberFormat('@').setValue(formataCel_(cel));
    log_('site', ABA_KEY, 'A' + linha + ':E' + linha, '', 'Conta criada: ' + v.nome, v.nome);
    return { ok: true, nome: v.nome, progresso: null, celular: formataCel_(cel), email: email, id: id };
  } finally { lock.releaseLock(); }
}

/* ---------- login (confere KEY, celular e tentativas) ---------- */
function comAluno_(p, fn) {
  const v = valida_(p, false); if (v.erro) return { ok: false, erro: v.erro };
  const cache = CacheService.getScriptCache(), chave = 'tent_' + v.nome.toLowerCase();
  if ((Number(cache.get(chave)) || 0) >= MAX_TENTATIVAS) return { ok: false, erro: 'Muitas tentativas erradas. Espere 10 minutos e tente de novo.' };
  const errou = msg => { const t = (Number(cache.get(chave)) || 0) + 1; cache.put(chave, String(t), BLOQUEIO_SEG); const resta = MAX_TENTATIVAS - t;
    return { ok: false, sair: p.acao === 'salvar', erro: msg + (resta > 0 ? ' Tentativas restantes: ' + resta + '.' : ' Aguarde 10 minutos.') }; };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, ocupado: true, erro: 'Muita gente entrando agora. Tente de novo em um instante.' };
  try {
    const kh = key_(), al = alunos_();
    let u = acharKey_(kh, v.nome);
    if (!u) u = migraAntigo_(kh, al, v, p);   // conta da 1ª versão (senha só na aba Alunos)
    if (!u) return { ok: false, sair: p.acao === 'salvar', erro: 'Não achei esse nome de usuário. Confira ou crie uma conta.' };
    if (!senhaConfere_(u, v.senha)) return errou('Senha errada. Confira e tente de novo.' + (u.exata ? ' Atenção às letras maiúsculas e minúsculas.' : ''));
    if (u.papel === 'OFF') return { ok: false, sair: true, erro: 'Seu acesso está desativado. Fale com o responsável.' };
    if (digitos_(u.cel)) {
      if (!digitos_(p.celular)) return { ok: false, precisaCelular: true, erro: 'Escreva o telefone que você cadastrou.' };
      if (!mesmoCelular_(u.cel, p.celular)) return errou('O telefone não confere com o cadastro.');
    } else {   // conta antiga, sem telefone: o telefone digitado agora fica cadastrado
      if (!celValido_(p.celular)) return { ok: false, precisaCelular: true, erro: 'Escreva o seu telefone com DDD para continuar. Exemplo: (011)912.345.678' };
      kh.getRange(u.linha, 4).setNumberFormat('@').setValue(formataCel_(p.celular));
      u.cel = formataCel_(p.celular);
      log_('site', ABA_KEY, 'D' + u.linha, '', 'Telefone cadastrado: ' + u.nome, u.nome);
    }
    cache.remove(chave);
    try { poeId_(kh, u); } catch (e) {}
    const linha = linhaAluno_(al, u.nome);
    const r = al.getRange(linha, 1, 1, COLS.length).getValues()[0];
    return fn(al, linha, r, p, u);
  } finally { lock.releaseLock(); }
}
function migraAntigo_(kh, al, v, p) {
  const linha = acharLinha_(al, v.nome);
  if (linha < 0) return null;
  const r = al.getRange(linha, 1, 1, COLS.length).getValues()[0];
  const sal = String(r[C['sal']] || ''), h = String(r[C['senha antiga (protegida)']] || '');
  if (!sal || !h) return null;
  // a 1ª versão diferenciava maiúsculas: aceita a senha como foi digitada
  const ok = [v.senha, v.senha.toLowerCase(), String(p.senhaOrig || '').trim()].some(s => s && hash_(sal, s) === h);
  if (!ok) return null;
  const nova = linhaLivreKey_(kh); tamanho_(kh, nova, 5);
  kh.getRange(nova, 1, 1, 7).setNumberFormats([['@', '@', '@', '@', 'dd/MM/yyyy HH:mm', '@', '@']]).setValues([[fecha_(v.senha), r[C['nome']], 'USER', '', new Date(), '', 'sim']]);
  al.getRange(linha, C['senha antiga (protegida)'] + 1, 1, 2).setValues([['', '']]);
  log_('site', ABA_KEY, 'A' + nova + ':E' + nova, '', 'Conta antiga levada para a KEY: ' + r[C['nome']], String(r[C['nome']]));
  return acharKey_(kh, String(r[C['nome']]));
}
function entrar_(al, linha, r, p, u) {
  try { fechaKey_(key_()); } catch (e) {}   // senha digitada à mão na KEY
  atualizaSorteio_(u.nome, leProg_(r));
  log_('site', ABA_KEY, 'linha ' + u.linha, '', 'Login: ' + u.nome, u.nome);
  return { ok: true, nome: u.nome, papel: u.papel, progresso: leProg_(r), celular: formataCel_(u.cel), email: u.email, id: u.id };
}

/* ---------- minha conta: o aluno logado troca o e-mail e/ou a senha (a senha atual já foi conferida) ---------- */
function conta_(al, linha, r, p, u) {
  const kh = key_(), mudou = [];
  if (p.excluir) {   // a senha já foi conferida: apaga tudo o que é da pessoa
    if (u.papel !== 'USER') return { ok: false, erro: 'Conta da equipe não pode ser excluída pelo site.' };
    admApagar_(kh, al, { nome: u.nome, linha: u.linha, email: u.email }, 'a própria pessoa');
    return { ok: true, excluida: true };
  }
  if (p.email != null && limpaEmail_(p.email) !== u.email) {
    const e = limpaEmail_(p.email);
    if (!emailValido_(e)) return { ok: false, erro: 'Confira o e-mail. Exemplo: maria@gmail.com' };
    kh.getRange(u.linha, 6).setNumberFormat('@').setValue(e);
    log_('site', ABA_KEY, 'F' + u.linha, escondeEmail_(u.email), escondeEmail_(e) + ' (' + u.nome + ')', u.nome);
    u.email = e; mudou.push('e-mail');
  }
  if (p.novaSenha) {
    const n = String(p.novaSenha).trim();
    if (!senhaValida_(n)) return { ok: false, erro: 'A senha nova precisa ter pelo menos ' + SENHA_MIN + ' letras ou números, sem espaço, acento ou símbolo.' };
    gravaSenha_(kh, u.linha, n);
    log_('site', ABA_KEY, 'A' + u.linha, '(senha)', 'Senha trocada pelo próprio aluno: ' + u.nome, u.nome);
    mudou.push('senha');
    if (u.email) try { mandaEmail_(u.email, 'Nobusão: sua senha foi trocada', 'Olá, ' + u.nome + '!\n\nA senha da sua conta no Nobusão acabou de ser trocada.\n\nSe foi você, está tudo certo.\nSe não foi você, responda este e-mail ou use o Contato do site: https://nobusao.com.br\n\nEquipe Nobusão'); } catch (e) {}
  }
  return { ok: true, email: u.email, id: u.id, msg: mudou.length ? 'Pronto! Alteramos: ' + mudou.join(' e ') + '.' : 'Nada mudou.' };
}

/* ---------- salvar progresso ---------- */
function totalLic_(g) {   // soma das lições de todos os idiomas (aceita também o formato antigo, só inglês)
  if (!g) return 0;
  if (g.cursos) return Object.keys(g.cursos).reduce((t, k) => t + (Number((g.cursos[k] || {}).lic) || 0), 0);
  return Number(g.lic) || 0;
}
function salvar_(sh, linha, r, p, u) {
  const g = p.progresso;
  if (!g || typeof g !== 'object') return { ok: false, erro: 'Progresso inválido.' };
  const antigo = leProg_(r);
  if (antigo && antigo.zerado && String(g.zerado || '') !== String(antigo.zerado)) return { ok: true, ignorado: true, progresso: antigo };   // conta zerada pelo admin: aparelho antigo não devolve o progresso
  if (antigo && totalLic_(antigo) > totalLic_(g)) {   // nunca volta lições do adulto, mas guarda o progresso das crianças
    const tf = Array.isArray(g.filhos) ? JSON.stringify(g.filhos.slice(0, 10)) : '';
    if (tf && tf.length <= 49000) sh.getRange(linha, C['crianças (Área Kids)'] + 1).setValue(tf);
    if (Array.isArray(g.filhos)) antigo.filhos = g.filhos;
    return { ok: true, ignorado: true, progresso: antigo };
  }
  const cod = g.cursos ? (g.idioma || 'en') : 'en', cur = CURSOS[cod] || CURSOS.en;
  const c = g.cursos ? (g.cursos[cod] || {}) : g;
  const lic = Math.min(cur.total, Number(c.lic) || 0), nv = Math.min(cur.niveis.length - 1, Math.floor(Math.min(lic, cur.total - 1) / POR_NIVEL));
  const ant = r[C['atualizado em']];
  if (!(ant instanceof Date) || dataBr_(ant) !== dataBr_(new Date())) registraUso_(cod);
  const n = r.slice();
  n[C['idioma']] = cur.nome;
  n[C['nível']] = lic >= cur.total ? 'Curso concluído 🏆' : 'Nível ' + (nv + 1) + ': ' + cur.niveis[nv];
  n[C['lição atual']] = lic >= cur.total ? cur.total : lic + 1;
  n[C['lições feitas']] = Object.keys(c.feitas || {}).length;
  n[C['pontos']] = Number(c.xp) || 0;
  n[C['dias seguidos']] = Number(c.seq) || 0;
  n[C['último dia de estudo']] = c.ultimo ? String(c.ultimo).split('-').reverse().join('/') : '';
  n[C['atualizado em']] = new Date();
  const filhos = Array.isArray(g.filhos) ? g.filhos.slice(0, 10) : null, semF = Object.assign({}, g); delete semF.filhos;
  const txt = JSON.stringify(semF);
  if (txt.length > 49000) { log_('erro', ABA_ALUNOS, 'linha ' + linha, '', 'Progresso grande demais (' + txt.length + ' letras): ' + u.nome, u.nome); return { ok: false, erro: 'Não foi possível salvar o progresso agora.' }; }
  n[C['progresso']] = txt;
  if (filhos) {
    let tf = JSON.stringify(filhos);
    if (tf.length > 49000) tf = JSON.stringify(filhos.map(k => Object.assign({}, k, { fig: (k.fig || []).slice(0, 40) })));
    if (tf.length <= 49000) n[C['crianças (Área Kids)']] = tf;
  }
  sh.getRange(linha, 1, 1, COLS.length).setValues([n]);
  atualizaSorteio_(u.nome, g);
  return { ok: true };
}
function atualizaSorteio_(nome, g) {
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_SORTEIO);
    if (!sh) return;
    const l = acharLinha_(sh, nome, 1);
    if (l < 0) return;
    const cod = g && g.cursos ? (g.idioma || 'en') : 'en', c = g ? (g.cursos ? (g.cursos[cod] || {}) : g) : {};
    sh.getRange(l, 5, 1, 4).setValues([[(CURSOS[cod] || CURSOS.en).nome, Object.keys(c.feitas || {}).length, Number(c.seq) || 0, new Date()]]);
  } catch (e) {}
}

/* ---------- formulário de contato (mensagem nova sempre no topo) ---------- */
function contato_(p) {
  if (String(p.hp || '')) return { ok: true };   // campo escondido preenchido = robô de spam: finge que enviou
  const nome = String(p.nome || '').trim().slice(0, 60), email = String(p.email || '').trim().slice(0, 80);
  const tel = String(p.telefone || '').trim().slice(0, 20), msg = String(p.mensagem || '').trim().slice(0, 1500);
  if (nome.length < 2 || msg.length < 2 || !celValido_(tel)) return { ok: false, erro: 'Preencha o nome, o telefone com DDD e a mensagem.' };
  const cache = CacheService.getScriptCache(), chave = 'ct_' + (email || tel).toLowerCase();
  if (cache.get(chave)) return { ok: false, erro: 'Você acabou de mandar uma mensagem. Espere 1 minuto para mandar outra.' };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, ocupado: true, erro: 'Muita gente agora. Tente de novo em um instante.' };
  try {
    const sh = aba_(ABA_CONTATO, COLS_CONTATO);
    sh.insertRowAfter(1);
    sh.getRange(2, 1, 1, COLS_CONTATO.length).setNumberFormats([['dd/MM/yyyy HH:mm', '@', '@', '@', '@', '@', '@']])
      .setValues([[new Date(), txt_(nome), txt_(email), txt_(tel), txt_(msg), txt_(String(p.usuario || '').slice(0, 20)), '']]);
    cache.put(chave, '1', 60);
    log_('site', ABA_CONTATO, 'linha 2', '', 'Mensagem de contato: ' + nome, String(p.usuario || nome));
    avisaContato_(nome, email, tel, msg, String(p.usuario || ''));
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function avisaContato_(nome, email, tel, msg, usuario) {
  avisaPorEmail_('Nobusão: mensagem de ' + nome, email, 'Nova mensagem no Contato do Nobusão\n\n' +
    'Nome: ' + nome + '\nE-mail: ' + (email || '-') + '\nTelefone: ' + (tel || '-') + (usuario ? '\nUsuário do site: ' + usuario : '') +
    '\n\nMensagem:\n' + msg + '\n\nAbra a aba CONTATO da planilha: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
}

/* ---------- AVISO PARA TODOS (faixa no topo do site, definida pelo admin) ---------- */
function avisoGeral_() { try { return PropertiesService.getScriptProperties().getProperty('aviso_geral') || ''; } catch (e) { return ''; } }

/* ---------- PAINEL DO ADMIN (só ADMIN e SUPREME da KEY; conferido aqui a cada ação) ---------- */
function admin_(al, linha, r, p, u) {
  if (u.papel !== 'ADMIN' && u.papel !== 'SUPREME') {
    log_('site', ABA_KEY, '-', '', 'Tentativa de usar o painel sem ser admin: ' + u.nome, u.nome);
    return { ok: false, erro: 'Acesso só para administradores.' };
  }
  const kh = key_();
  const alvo = () => {   // conta que o admin quer mexer
    const k = acharKey_(kh, limpaNome_(p.alvo));
    if (!k) return { erro: 'Não achei esse nome de usuário.' };
    if (k.papel === 'SUPREME') return { erro: 'A conta SUPREME não pode ser alterada pelo painel.' };
    if (k.papel === 'ADMIN' && u.papel !== 'SUPREME') return { erro: 'Só a conta SUPREME pode mexer em outro admin.' };
    if (k.nome.toLowerCase() === u.nome.toLowerCase()) return { erro: 'Você não pode fazer isso com a sua própria conta.' };
    return k;
  };
  const quem = u.nome;
  switch (p.op) {
    case 'resumo': return admResumo_(kh, al);
    case 'buscar': return admBuscar_(kh, al, String(p.q || ''));
    case 'senha': {
      const k = alvo(); if (k.erro) return { ok: false, erro: k.erro };
      const nova = String(p.nova || '').trim();
      if (!senhaValida_(nova)) return { ok: false, erro: 'A senha nova precisa ter pelo menos ' + SENHA_MIN + ' letras ou números, sem espaço, acento ou símbolo.' };
      gravaSenha_(kh, k.linha, nova);
      CacheService.getScriptCache().remove('tent_' + k.nome.toLowerCase());
      log_('painel admin', ABA_KEY, 'A' + k.linha, '(senha)', 'Senha trocada: ' + k.nome, quem);
      return { ok: true, msg: 'Senha de ' + k.nome + ' trocada. Passe a senha nova para a pessoa.' };
    }
    case 'senha_email': {   // depois de confirmar pelo WhatsApp que é a pessoa
      const k = alvo(); if (k.erro) return { ok: false, erro: k.erro };
      if (!emailValido_(k.email)) return { ok: false, erro: k.nome + ' não tem e-mail cadastrado. Use "Nova senha" e passe pelo WhatsApp.' };
      const nova = senhaSorteada_();
      try {
        mandaEmail_(k.email, 'Nobusão: sua senha nova', 'Olá, ' + k.nome + '!\n\nRecebemos seu pedido e criamos uma senha nova para você.\n\nNome de usuário: ' + k.nome + '\nSenha nova: ' + nova +
          '\n\nEntre em https://nobusao.com.br com essa senha e o seu telefone.\nDepois, se quiser, troque a senha em Ajustes > Minha conta.\n\nSe não foi você que pediu, responda este e-mail.\n\nEquipe Nobusão');
      } catch (e) { return { ok: false, erro: 'O e-mail não pôde ser enviado: ' + e.message }; }
      gravaSenha_(kh, k.linha, nova);
      CacheService.getScriptCache().remove('tent_' + k.nome.toLowerCase());
      log_('painel admin', ABA_KEY, 'A' + k.linha, '(senha)', 'Senha nova enviada por e-mail: ' + k.nome + ' (' + escondeEmail_(k.email) + ')', quem);
      return { ok: true, msg: 'Senha nova enviada para ' + escondeEmail_(k.email) + '. Avise ' + k.nome + ' para olhar o e-mail (e a caixa de spam).' };
    }
    case 'bloquear': case 'desbloquear': {
      const k = alvo(); if (k.erro) return { ok: false, erro: k.erro };
      const antes = kh.getRange(k.linha, 3).getDisplayValue(), novo = p.op === 'bloquear' ? 'OFF' : 'USER';   // para voltar a ser ADMIN, mude à mão na KEY
      kh.getRange(k.linha, 3).setValue(novo);
      log_('painel admin', ABA_KEY, 'C' + k.linha, antes, novo + ' (' + k.nome + ')', quem);
      return { ok: true, msg: k.nome + (p.op === 'bloquear' ? ' foi bloqueado(a).' : ' foi desbloqueado(a).') };
    }
    case 'desfazer_dupla': {
      const k = acharKey_(kh, limpaNome_(p.alvo)); if (!k) return { ok: false, erro: 'Não achei esse nome de usuário.' };
      return admDesfazDupla_(k.nome, quem);
    }
    case 'apagar': {
      const k = alvo(); if (k.erro) return { ok: false, erro: k.erro };
      if (String(p.confirma || '').trim().toLowerCase() !== k.nome.toLowerCase()) return { ok: false, erro: 'Para apagar, escreva o nome de usuário exatamente igual.' };
      return admApagar_(kh, al, k, quem);
    }
    case 'mensagens': return admMensagens_();
    case 'respondida': return admRespondida_(p, quem);
    case 'aviso': {
      const t = String(p.texto || '').replace(/\s+/g, ' ').trim().slice(0, 200), props = PropertiesService.getScriptProperties();
      const antes = props.getProperty('aviso_geral') || '';
      if (t) props.setProperty('aviso_geral', t); else props.deleteProperty('aviso_geral');
      log_('painel admin', '-', 'aviso para todos', antes, t || '(aviso removido)', quem);
      return { ok: true, aviso: t, msg: t ? 'Aviso publicado. Ele aparece para todos ao abrir o site.' : 'Aviso removido.' };
    }
    default: return { ok: false, erro: 'Ação desconhecida.' };
  }
}


/* ---------- uso por dia (para o painel do admin): 1 linha por aluno por dia, sem nome ---------- */
function registraUso_(cod) {
  try { const sh = aba_(ABA_USO, COLS_USO); sh.appendRow([dataBr_(new Date()), nomeCurso_(cod)]); } catch (e) {}
}
function diaTxt_(v) { return v instanceof Date ? dataBr_(v) : String(v || '').trim(); }

/* ---------- cópia de segurança semanal da planilha no Google Drive (roda sozinha, sem botão) ---------- */
function backupSeNecessario_() {
  const pr = PropertiesService.getScriptProperties(), ult = Number(pr.getProperty('ultimo_backup')) || 0;
  if (Date.now() - ult < DIAS_BACKUP * 864e5) return;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(1000)) return;
  try { if (Date.now() - (Number(pr.getProperty('ultimo_backup')) || 0) >= DIAS_BACKUP * 864e5) backup_(); } finally { lock.releaseLock(); }
}
function backup_() {
  const pr = PropertiesService.getScriptProperties();
  pr.setProperty('ultimo_backup', String(Date.now()));
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet(), arq = DriveApp.getFileById(ss.getId());
    const it = DriveApp.getFoldersByName(PASTA_BACKUP), pasta = it.hasNext() ? it.next() : DriveApp.createFolder(PASTA_BACKUP);
    const nome = 'Nobusão backup ' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd HH:mm');
    arq.makeCopy(nome, pasta);
    const fs = []; const f = pasta.getFiles(); while (f.hasNext()) fs.push(f.next());
    fs.sort((a, b) => b.getDateCreated().getTime() - a.getDateCreated().getTime()).slice(BACKUPS_GUARDADOS).forEach(x => x.setTrashed(true));
    limpaUso_();
    log_('backup', 'Drive', PASTA_BACKUP, '', nome, 'sistema');
    return nome;
  } catch (e) { log_('erro', 'Drive', PASTA_BACKUP, '', 'Backup falhou: ' + e.message, 'sistema'); return ''; }
}
function limpaUso_() {   // guarda só os últimos 120 dias de uso
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_USO); if (!sh || sh.getLastRow() < 3) return;
  const lim = Date.now() - 120 * 864e5, v = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  let n = 0; while (n < v.length) { const d = v[n][0] instanceof Date ? v[n][0] : paraData_(v[n][0]); if (!d || d.getTime() >= lim) break; n++; }
  if (n > 0) sh.deleteRows(2, n);
}
function paraData_(t) { const m = String(t || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }

/* ---------- turmas: professor cria, alunos entram com o código, professor acompanha ---------- */
function turmas_() { return aba_(ABA_TURMAS, COLS_TURMAS); }
function turmaAl_() { return aba_(ABA_TURMA_AL, COLS_TURMA_AL); }
function lerTab_(sh, cols) { const n = sh.getLastRow() - 1; return n > 0 ? sh.getRange(2, 1, n, cols).getValues().map((l, i) => ({ l: l, linha: i + 2 })) : []; }
function codTurma_(usados) { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c; do { c = ''; for (let i = 0; i < 6; i++) c += a[Math.floor(Math.random() * a.length)]; } while (usados.has(c)); return c; }
function turma_(al, linha, r, p, u) {
  const op = String(p.op || ''), eu = u.nome.toLowerCase(), cod = String(p.codigo || '').trim().toUpperCase();
  const ts = turmas_(), ta = turmaAl_(), T = lerTab_(ts, 4), A = lerTab_(ta, 3);
  const turma = c => T.find(x => String(x.l[0]).toUpperCase() === c);
  const minha = c => { const t = turma(c); return t && String(t.l[2]).toLowerCase() === eu ? t : null; };
  if (op === 'minhas') {
    const criadas = T.filter(x => String(x.l[2]).toLowerCase() === eu).map(x => ({ codigo: String(x.l[0]), nome: String(x.l[1]), n: A.filter(y => String(y.l[0]).toUpperCase() === String(x.l[0]).toUpperCase()).length }));
    const participo = A.filter(y => String(y.l[1]).toLowerCase() === eu).map(y => { const t = turma(String(y.l[0]).toUpperCase()); return t ? { codigo: String(t.l[0]), nome: String(t.l[1]), professor: String(t.l[2]) } : null; }).filter(Boolean);
    return { ok: true, criadas: criadas, participo: participo };
  }
  if (op === 'criar') {
    const nome = String(p.nomeTurma || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (nome.length < 2) return { ok: false, erro: 'Escreva o nome da turma.' };
    if (T.filter(x => String(x.l[2]).toLowerCase() === eu).length >= 10) return { ok: false, erro: 'Você já tem 10 turmas. Apague uma para criar outra.' };
    const c = codTurma_(new Set(T.map(x => String(x.l[0]).toUpperCase())));
    ts.appendRow([c, txt_(nome), u.nome, new Date()]);
    log_('site', ABA_TURMAS, 'linha ' + ts.getLastRow(), '', 'Turma criada: ' + nome + ' (' + c + ')', u.nome);
    return { ok: true, codigo: c };
  }
  if (op === 'entrar') {
    const t = turma(cod); if (!t) return { ok: false, erro: 'Não achei essa turma. Confira o código com o professor.' };
    if (String(t.l[2]).toLowerCase() === eu) return { ok: false, erro: 'Você é o professor desta turma.' };
    if (A.some(y => String(y.l[0]).toUpperCase() === cod && String(y.l[1]).toLowerCase() === eu)) return { ok: true, ja: true, nome: String(t.l[1]) };
    if (A.filter(y => String(y.l[1]).toLowerCase() === eu).length >= 3) return { ok: false, erro: 'Você já está em 3 turmas. Saia de uma para entrar em outra.' };
    if (A.filter(y => String(y.l[0]).toUpperCase() === cod).length >= 200) return { ok: false, erro: 'Esta turma está cheia.' };
    ta.appendRow([cod, u.nome, new Date()]);
    return { ok: true, nome: String(t.l[1]), professor: String(t.l[2]) };
  }
  if (op === 'sair') {
    const y = A.find(y => String(y.l[0]).toUpperCase() === cod && String(y.l[1]).toLowerCase() === eu);
    if (y) ta.deleteRow(y.linha);
    return { ok: true };
  }
  if (op === 'remover') {
    if (!minha(cod)) return { ok: false, erro: 'Só o professor da turma pode fazer isso.' };
    const alvo = String(p.aluno || '').toLowerCase(), y = A.find(y => String(y.l[0]).toUpperCase() === cod && String(y.l[1]).toLowerCase() === alvo);
    if (y) ta.deleteRow(y.linha);
    return { ok: true };
  }
  if (op === 'apagar') {
    const t = minha(cod); if (!t) return { ok: false, erro: 'Só o professor da turma pode fazer isso.' };
    A.filter(y => String(y.l[0]).toUpperCase() === cod).map(y => y.linha).sort((a, b) => b - a).forEach(l => ta.deleteRow(l));
    ts.deleteRow(t.linha);
    log_('site', ABA_TURMAS, 'linha ' + t.linha, String(t.l[1]) + ' (' + cod + ')', 'Turma apagada', u.nome);
    return { ok: true };
  }
  if (op === 'ver') {
    const t = minha(cod); if (!t) return { ok: false, erro: 'Só o professor da turma pode ver os alunos.' };
    const nomes = A.filter(y => String(y.l[0]).toUpperCase() === cod).map(y => ({ nome: String(y.l[1]), desde: dataBr_(y.l[2]) }));
    const n = Math.max(0, al.getLastRow() - 1), v = n ? al.getRange(2, 1, n, COLS.length).getValues() : [], m = {};
    v.forEach(l => m[String(l[0]).trim().toLowerCase()] = l);
    const agora = Date.now();
    const alunos = nomes.map(x => {
      const l = m[x.nome.toLowerCase()], g = l ? leProg_(l) : null, at = l ? l[C['atualizado em']] : null;
      const cs = g && g.cursos ? Object.keys(g.cursos).map(k => ({ curso: nomeCurso_(k), lic: Number(g.cursos[k].lic) || 0 })).filter(c => c.lic > 0).sort((a, b) => b.lic - a.lic) : [];
      return { nome: x.nome, desde: x.desde, cursos: cs.slice(0, 3), pontos: l ? Number(l[C['pontos']]) || 0 : 0, seq: l ? Number(l[C['dias seguidos']]) || 0 : 0,
        ultimo: l ? String(l[C['último dia de estudo']] || '') : '', semana: at instanceof Date && agora - at.getTime() < 7 * 864e5 };
    }).sort((a, b) => (b.semana - a.semana) || a.nome.localeCompare(b.nome));
    return { ok: true, turma: { codigo: cod, nome: String(t.l[1]) }, alunos: alunos };
  }
  return { ok: false, erro: 'Ação desconhecida.' };
}

function dataBr_(d) { return d instanceof Date && !isNaN(d) ? Utilities.formatDate(d, 'America/Sao_Paulo', 'dd/MM/yyyy') : String(d || ''); }
function cursosDe_(g) {   // cursos em que o aluno já começou (ao menos uma lição ou pontos)
  if (!g || !g.cursos) return [];
  return Object.keys(g.cursos).filter(k => (Number(g.cursos[k].lic) || 0) > 0 || (Number(g.cursos[k].xp) || 0) > 0);
}
function nomeCurso_(k) { return (CURSOS[k] && CURSOS[k].nome) || k; }

function admResumo_(kh, al) {
  const us = lerKey_(kh).filter(x => x.papel === 'USER' || x.papel === 'OFF');
  const cad = kh.getLastRow() >= 3 ? kh.getRange(3, 2, kh.getLastRow() - 2, 4).getValues() : [];
  const agora = Date.now(), semana = 7 * 864e5;
  const novos = cad.filter(l => String(l[0]).trim() && l[3] instanceof Date && agora - l[3].getTime() < semana).length;
  const n = Math.max(0, al.getLastRow() - 1), v = n ? al.getRange(2, 1, n, COLS.length).getValues() : [];
  let ativos = 0, ativos30 = 0, hoje = 0, hist = 0, fandom = 0, kids = 0; const porCurso = {}, niveis = [0, 0, 0, 0, 0, 0, 0, 0, 0], hj = dataBr_(new Date());
  v.forEach(l => {
    const at = l[C['atualizado em']], g = leProg_(l);
    if (at instanceof Date && agora - at.getTime() < semana) ativos++;
    if (at instanceof Date && agora - at.getTime() < 30 * 864e5) ativos30++;
    if (at instanceof Date && dataBr_(at) === hj) hoje++;
    cursosDe_(g).forEach(k => porCurso[k] = (porCurso[k] || 0) + 1);
    const k = g && g.cursos ? (g.idioma || 'en') : '', lic = g && g.cursos && g.cursos[k] ? Number(g.cursos[k].lic) || 0 : 0;
    niveis[lic <= 0 ? 0 : lic >= 140 ? 8 : Math.min(7, Math.floor(lic / POR_NIVEL) + 1)]++;   // 0 = não começou, 1 a 7 = nível, 8 = concluiu
    if (g && g.hist && Object.keys(g.hist).some(c => Object.keys(g.hist[c] || {}).length)) hist++;
    if (g && g.fandom && Object.keys(g.fandom).some(c => Object.keys(g.fandom[c] || {}).length)) fandom++;
    if (g && Array.isArray(g.filhos)) kids += g.filhos.length;
  });
  const novos30 = cad.filter(l => String(l[0]).trim() && l[3] instanceof Date && agora - l[3].getTime() < 30 * 864e5).length;
  const porDia = [], uso = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_USO), cont = {};
  if (uso && uso.getLastRow() > 1) uso.getRange(2, 1, uso.getLastRow() - 1, 1).getValues().forEach(l => { const d = diaTxt_(l[0]); cont[d] = (cont[d] || 0) + 1; });
  for (let i = 13; i >= 0; i--) { const d = dataBr_(new Date(agora - i * 864e5)); porDia.push({ dia: d.slice(0, 5), n: cont[d] || 0 }); }
  const tsh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_TURMAS), turmas = tsh ? Math.max(0, tsh.getLastRow() - 1) : 0;
  const ultBackup = Number(PropertiesService.getScriptProperties().getProperty('ultimo_backup')) || 0;
  const cidades = {};
  const so = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_SORTEIO);
  if (so && so.getLastRow() > 1) so.getRange(2, 4, so.getLastRow() - 1, 1).getDisplayValues().forEach(l => {
    const c = String(l[0]).trim(); if (!c) return; const k = c.toLowerCase(); cidades[k] = cidades[k] || { nome: c, n: 0 }; cidades[k].n++;
  });
  let duplas = 0;
  const du = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('DUPLAS');
  if (du && du.getLastRow() > 1) {
    const d = du.getRange(2, 1, du.getLastRow() - 1, 2).getDisplayValues(), m = {};
    d.forEach(l => m[String(l[0]).trim().toLowerCase()] = String(l[1]).trim().toLowerCase());
    Object.keys(m).forEach(a => { if (m[a] && m[m[a]] === a) duplas++; }); duplas = duplas / 2;
  }
  let semResposta = 0;
  const ct = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_CONTATO);
  if (ct && ct.getLastRow() > 1) semResposta = ct.getRange(2, 7, ct.getLastRow() - 1, 1).getDisplayValues().filter(l => !String(l[0]).trim()).length;
  return { ok: true, resumo: {
    alunos: us.filter(x => x.papel !== 'OFF').length, bloqueados: us.filter(x => x.papel === 'OFF').length, novos: novos, ativos: ativos,
    cursos: Object.keys(porCurso).map(k => ({ nome: nomeCurso_(k), n: porCurso[k] })).sort((a, b) => b.n - a.n),
    cidades: Object.keys(cidades).map(k => cidades[k]).sort((a, b) => b.n - a.n).slice(0, 8),
    duplas: duplas, semResposta: semResposta, aviso: avisoGeral_(),
    hoje: hoje, ativos30: ativos30, novos30: novos30, porDia: porDia, niveis: niveis, hist: hist, fandom: fandom, kids: kids, turmas: turmas,
    backup: ultBackup ? dataBr_(new Date(ultBackup)) : '' } };
}

function admBuscar_(kh, al, q) {
  q = q.trim().toLowerCase(); const qd = digitos_(q);
  if (q.length < 2) return { ok: false, erro: 'Escreva pelo menos 2 letras do nome ou 4 números do telefone.' };
  const cad = {}; if (kh.getLastRow() >= 3) kh.getRange(3, 2, kh.getLastRow() - 2, 4).getValues().forEach(l => cad[String(l[0]).trim().toLowerCase()] = l[3]);
  const n = Math.max(0, al.getLastRow() - 1), v = n ? al.getRange(2, 1, n, COLS.length).getValues() : [], prog = {};
  v.forEach(l => prog[String(l[0]).trim().toLowerCase()] = l);
  const duplas = {};
  const du = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('DUPLAS');
  if (du && du.getLastRow() > 1) du.getRange(2, 1, du.getLastRow() - 1, 2).getDisplayValues().forEach(l => duplas[String(l[0]).trim().toLowerCase()] = String(l[1]).trim());
  const achou = lerKey_(kh).filter(x => x.nome.toLowerCase().indexOf(q) >= 0 || x.id.toLowerCase() === q || (q.length >= 5 && x.id.toLowerCase().indexOf(q) >= 0) || (qd.length >= 4 && digitos_(x.cel).indexOf(qd) >= 0)).slice(0, 20);
  return { ok: true, lista: achou.map(x => {
    const l = prog[x.nome.toLowerCase()], g = l ? leProg_(l) : null;
    return { nome: x.nome, id: x.id, papel: x.papel, equipe: x.papel === 'ADMIN' || x.papel === 'SUPREME', cel: formataCel_(x.cel), email: x.email, cadastro: dataBr_(cad[x.nome.toLowerCase()]),
      ultimo: l ? String(l[C['último dia de estudo']] instanceof Date ? dataBr_(l[C['último dia de estudo']]) : l[C['último dia de estudo']] || '') : '',
      cursos: cursosDe_(g).map(k => nomeCurso_(k) + ': ' + (Number(g.cursos[k].lic) || 0) + ' lições'), dupla: duplas[x.nome.toLowerCase()] || '' };
  }) };
}

function admDesfazDupla_(nome, quem) {
  const du = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('DUPLAS');
  if (!du || du.getLastRow() < 2) return { ok: false, erro: nome + ' não está em uma dupla.' };
  const v = du.getRange(2, 1, du.getLastRow() - 1, 3).getDisplayValues(), a = nome.toLowerCase();
  const i = v.findIndex(l => String(l[0]).trim().toLowerCase() === a);
  if (i < 0 || !String(v[i][1]).trim()) return { ok: false, erro: nome + ' não está em uma dupla.' };
  const par = String(v[i][1]).trim();
  du.getRange(i + 2, 2).setValue('');
  const j = v.findIndex(l => String(l[0]).trim().toLowerCase() === par.toLowerCase());
  if (j >= 0 && String(v[j][1]).trim().toLowerCase() === a) du.getRange(j + 2, 2).setValue('');
  log_('painel admin', 'DUPLAS', '-', nome + ' + ' + par, 'Dupla desfeita', quem);
  return { ok: true, msg: 'A dupla de ' + nome + ' e ' + par + ' foi desfeita.' };
}

/* apaga a conta e os dados pessoais do aluno (LGPD). O LOG guarda só que a conta foi apagada. */
function admApagar_(kh, al, k, quem) {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), a = k.nome.toLowerCase();
  const apagaLinhas = (sh, col, teste) => {
    if (!sh || sh.getLastRow() < 2) return 0;
    const v = sh.getRange(2, col, sh.getLastRow() - 1, 1).getDisplayValues(); let n = 0;
    for (let i = v.length - 1; i >= 0; i--) if (teste(String(v[i][0]).trim().toLowerCase())) { sh.deleteRow(i + 2); n++; }
    return n;
  };
  kh.getRange(k.linha, 1, 1, 8).clearContent();
  if (k.linha < LINHA_USUARIOS) kh.getRange(k.linha, 3).setValue('OFF');
  apagaLinhas(al, 1, x => x === a);
  apagaLinhas(ss.getSheetByName(ABA_SORTEIO), 2, x => x === a);
  let msgs = apagaLinhas(ss.getSheetByName(ABA_CONTATO), 6, x => x === a);
  const em = limpaEmail_(k.email); if (em) msgs += apagaLinhas(ss.getSheetByName(ABA_CONTATO), 3, x => x === em);
  const tu = ss.getSheetByName(ABA_TURMAS), ta = ss.getSheetByName(ABA_TURMA_AL);   // sai das turmas e apaga as que criou
  const minhas = new Set(tu ? lerTab_(tu, 4).filter(x => String(x.l[2]).trim().toLowerCase() === a).map(x => String(x.l[0]).trim().toLowerCase()) : []);
  if (minhas.size) apagaLinhas(ta, 1, x => minhas.has(x));
  apagaLinhas(ta, 2, x => x === a); apagaLinhas(tu, 3, x => x === a);
  const lg = ss.getSheetByName(ABA_LOG);   // o LOG fica sem o nome da pessoa
  if (lg && lg.getLastRow() > 1) {
    const re = new RegExp('(^|: |\\+ |\\()' + k.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|\\)| \\+| \\()', 'gi');
    lg.getRange(2, 5, lg.getLastRow() - 1, 3).getDisplayValues().forEach((l, i) => l.forEach((t, j) => { const n = t.replace(re, '$1(conta excluída)'); if (n !== t) lg.getRange(i + 2, 5 + j).setValue(n); }));
  }
  const du = ss.getSheetByName('DUPLAS');
  if (du && du.getLastRow() > 1) {
    const v = du.getRange(2, 2, du.getLastRow() - 1, 2).getDisplayValues();
    v.forEach((l, i) => { if (String(l[0]).trim().toLowerCase() === a) du.getRange(i + 2, 2).setValue(''); if (String(l[1]).trim().toLowerCase() === a) du.getRange(i + 2, 3).setValue(''); });
    apagaLinhas(du, 1, x => x === a);
  }
  CacheService.getScriptCache().remove('key_ok');
  log_('painel admin', ABA_KEY, 'linha ' + k.linha, '', 'Conta apagada a pedido (LGPD)', quem);
  return { ok: true, msg: 'Conta de ' + k.nome + ' apagada: login, progresso, dados de cadastro, dupla e ' + msgs + ' mensagem(ns) do Contato.' };
}

function admMensagens_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_CONTATO);
  if (!sh || sh.getLastRow() < 2) return { ok: true, mensagens: [] };
  const n = Math.min(40, sh.getLastRow() - 1), v = sh.getRange(2, 1, n, COLS_CONTATO.length).getDisplayValues();
  return { ok: true, mensagens: v.map((l, i) => ({ linha: i + 2, data: l[0], nome: l[1], email: l[2], tel: l[3], msg: l[4], usuario: l[5], respondido: !!String(l[6]).trim() })) };
}
function admRespondida_(p, quem) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_CONTATO), l = Number(p.linha);
  if (!sh || !(l >= 2) || l > sh.getLastRow()) return { ok: false, erro: 'Mensagem não encontrada. Atualize a lista.' };
  const v = sh.getRange(l, 1, 1, 2).getDisplayValues()[0];   // confere se é a mesma mensagem (novas entram no topo)
  if (v[0] !== String(p.data) || v[1] !== String(p.mnome)) return { ok: false, erro: 'A lista mudou. Toque em Atualizar e tente de novo.' };
  const val = p.valor ? 'sim (' + quem + ')' : '';
  sh.getRange(l, 7).setValue(val);
  log_('painel admin', ABA_CONTATO, 'G' + l, '', (val || 'sem resposta') + ': ' + v[1], quem);
  return { ok: true };
}

/* ---------- registro de alterações ---------- */
function alteracoes_() {
  const sh = aba_(ABA_ALT, ['data', 'versão (site-planilha)', 'descrição (até 10 palavras)']);
  const ja = new Set(sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 3).getDisplayValues().map(l => l.join('|')) : []);
  let novas = 0;
  ALTERACOES.forEach(a => { if (!ja.has(a.join('|'))) { sh.appendRow(a); sh.getRange(sh.getLastRow(), 1, 1, 2).setNumberFormat('@').setValues([[a[0], a[1]]]); novas++; } });
  return novas;
}

/**
 * CONFIGURAR: no editor, escolha "configurar" e toque em Executar.
 * Prepara as abas KEY, Alunos, DADOS SORTEIO, LOG e Alterações. Na primeira vez o Google pede autorização:
 * "Revisar permissões" > sua conta > "Avançado" > "Acessar (não seguro)" > "Permitir".
 */
function configurar() {
  // se faltar alguma permissão (Drive, e-mail), para aqui e abre o pedido
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Este script não está ligado a uma planilha. Abra a planilha e use Extensões > Apps Script por lá.');
  const kh = key_(); alunos_(); aba_(ABA_SORTEIO, COLS_SORTEIO); aba_(ABA_LOG, COLS_LOG); aba_(ABA_CONTATO, COLS_CONTATO);
  const trava = LockService.getScriptLock(); trava.waitLock(20000);
  try { Logger.log('Senhas embaralhadas agora: ' + fechaKey_(kh) + '. Senhas apagadas do LOG: ' + limpaLogSenhas_() + '.'); } finally { trava.releaseLock(); }
  const novas = alteracoes_();
  const ids = preencheIds_();
  registraVersao_('');
  const us = lerKey_(kh);
  Logger.log('KEY: ' + us.length + ' login(s). Contas do site entram a partir da linha ' + LINHA_USUARIOS + '.');
  Logger.log('Aba Alterações: ' + novas + ' registro(s) novo(s).');
  Logger.log('IDs de aluno criados agora (coluna H da KEY): ' + ids + '.');
  Logger.log('Avisos do Contato vão para: contato@estudaevai.com.br');
  aba_(ABA_USO, COLS_USO); turmas_(); turmaAl_();
  const bk = backup_();
  Logger.log(bk ? 'Cópia de segurança criada no Drive, pasta "' + PASTA_BACKUP + '": ' + bk : 'Não foi possível criar a cópia de segurança (veja a aba LOG).');
  Logger.log(testaEmail_());
  Logger.log('Versão da planilha: ' + VERSAO_PLANILHA + ' (o site mostra SITE-' + VERSAO_PLANILHA + ').');
  Logger.log('Tudo certo! Agora: Implantar > Gerenciar implantações > ✏️ > Nova versão > Implantar.');
}

// ================= SENHAS EMBARALHADAS =================
/* Na planilha a senha fica assim: ##sal.código##. Ninguém consegue ler, nem quem abre a planilha.
   Digitou uma senha nova na KEY? Ela é embaralhada no próximo login de qualquer pessoa ou ao rodar o menu Executar.
   A propriedade SEGREDO_SENHA (Configurações do projeto) faz parte do código: se for apagada, todas as senhas param de valer. */
function segredoSenha_() {
  const p = PropertiesService.getScriptProperties();
  let s = p.getProperty('SEGREDO_SENHA');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('SEGREDO_SENHA', s); }
  return s;
}
function fechada_(v) { return /^##[0-9a-f]{12}\.[\w-]{43}(\.[\w-]{43})?##$/.test(String(v)); }
function base64_(b) { return Utilities.base64EncodeWebSafe(b).replace(/=+$/, ''); }
function codigoSenha_(sal, senha) { return base64_(Utilities.computeHmacSha256Signature(sal + '|' + senha, segredoSenha_(), Utilities.Charset.UTF_8)); }
function fecha_(senha) {
  const sal = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  return '##' + sal + '.' + codigoSenha_(sal, String(senha)) + '##';
}
/** Compara a senha digitada com a da planilha (embaralhada ou recém-digitada na KEY). */
function senhaCerta_(guardada, digitada) {
  guardada = String(guardada || ''); digitada = String(digitada || '');
  if (!guardada || !digitada) return false;
  if (!fechada_(guardada)) return guardada === digitada;
  const p = guardada.slice(2, -2).split('.');
  return codigoSenha_(p[0], digitada) === p[1];
}
/** Embaralha as senhas legíveis da KEY. Conta sem "sim" na coluna G não diferencia maiúsculas: guarda em minúsculas. */
function fechaKey_(kh) {
  const n = kh.getLastRow() - 2;
  if (n < 1) return 0;
  const v = kh.getRange(3, 1, n, 7).getValues(); let k = 0;
  const col = v.map(l => {
    const s = String(l[0]).trim();
    if (!s || !String(l[1]).trim() || fechada_(s)) return [l[0]];
    k++; return [fecha_(/^sim/i.test(String(l[6] || '').trim()) ? s : s.toLowerCase())];
  });
  if (k) kh.getRange(3, 1, n, 1).setNumberFormat('@').setValues(col);
  return k;
}
/** O LOG antigo guardava a senha digitada à mão na coluna A da KEY. Troca por "(senha)". */
function limpaLogSenhas_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_LOG), n = sh ? sh.getLastRow() - 1 : 0;
  if (n < 1) return 0;
  let k = 0;
  sh.getRange(2, 2, n, 5).getValues().forEach((l, i) => {
    if (l[1] !== ABA_KEY || !/^planilha/.test(String(l[0])) || !/^A\d+$/.test(String(l[2])) || (l[3] === '(senha)' && l[4] === '(senha)')) return;
    sh.getRange(i + 2, 5, 1, 2).setValues([['(senha)', '(senha)']]); k++;
  });
  return k;
}
/** Senha nova sorteada, sem letras que confundem (l, i, o, 0, 1). */
function senhaSorteada_() {
  const c = 'abcdefghjkmnpqrstuvwxyz23456789', b = Utilities.computeHmacSha256Signature(Utilities.getUuid(), segredoSenha_(), Utilities.Charset.UTF_8);
  let s = '';
  for (let i = 0; i < 8; i++) s += c[(b[i] & 255) % c.length];
  return s;
}
/** Limite do "Esqueci a senha": 3 pedidos por conta a cada 6 horas e 30 por hora no site todo. Devolve o erro ou ''. */
function limiteEsqueci_(nome) {
  const c = CacheService.getScriptCache(), k = 'esq_' + String(nome).toLowerCase().slice(0, 40), g = 'esqg_' + Math.floor(Date.now() / 3600000);
  const n = Number(c.get(k) || 0), m = Number(c.get(g) || 0);
  if (n >= 3) return 'Muitos pedidos para esta conta. Tente de novo em 6 horas.';
  if (m >= 30 || (!chaveEmail_() && MailApp.getRemainingDailyQuota() < 5)) return 'Muitos pedidos agora. Tente mais tarde.';
  c.put(k, String(n + 1), 21600); c.put(g, String(m + 1), 3700);
  return '';
}
/** "Esqueci minha senha": confere usuário e e-mail e manda uma senha nova. A resposta é sempre a mesma, para ninguém descobrir quais contas existem. */
function esqueci_(p) {
  const nome = limpaNome_(p.nome), email = limpaEmail_(p.email);
  if (nome.length < 2 || !emailValido_(email)) return { ok: false, erro: 'Escreva o nome de usuário e o e-mail do seu cadastro.' };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, ocupado: true, erro: 'Muita gente entrando agora. Tente de novo em um instante.' };
  try {
    const lim = limiteEsqueci_(nome); if (lim) return { ok: false, erro: lim };
    const kh = key_(), u = acharKey_(kh, nome);
    if (u && u.papel === 'USER' && limpaEmail_(u.email) === email) {
      const nova = senhaSorteada_();
      mandaEmail_(email, 'Nobusão: sua senha nova', 'Olá, ' + u.nome + '!\n\nVocê pediu uma senha nova.\n\nNome de usuário: ' + u.nome + '\nSenha nova: ' + nova +
        '\n\nEntre em https://nobusao.com.br com essa senha e o seu telefone.\nDepois, se quiser, troque a senha em Ajustes > Minha conta.\n\nNão foi você que pediu? Sua conta continua segura: a senha nova só chegou neste e-mail.\n\nEquipe Nobusão');
      gravaSenha_(kh, u.linha, nova);
      CacheService.getScriptCache().remove('tent_' + u.nome.toLowerCase());
      log_('site', ABA_KEY, 'A' + u.linha, '(senha)', 'Senha nova enviada por e-mail: ' + u.nome + ' (' + escondeEmail_(email) + ')', u.nome);
    }
    return { ok: true, enviado: true };
  } finally { lock.releaseLock(); }
}

// ================= ENVIO DE E-MAIL =================
/* Os e-mails para visitantes saem de nobusao@estudaevai.com.br, pelo Resend.
   A chave fica em Configurações do projeto > Propriedades do script, com o nome RESEND_KEY. Nunca escreva a chave aqui no código.
   Sem a chave, o envio continua saindo pela conta Google dona da planilha. */
function chaveEmail_() { return String(PropertiesService.getScriptProperties().getProperty('RESEND_KEY') || '').trim(); }
function mandaEmail_(para, assunto, corpo, responder) {
  const chave = chaveEmail_();
  if (!chave) {
    if (MailApp.getRemainingDailyQuota() < 1) throw new Error('Limite diário de e-mails atingido. Tente amanhã.');
    MailApp.sendEmail(para, assunto, corpo, { name: 'Nobusão' });
    return;
  }
  const r = UrlFetchApp.fetch('https://api.resend.com/emails', { method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + chave }, muteHttpExceptions: true,
    payload: JSON.stringify({ from: 'Nobusão <nobusao@estudaevai.com.br>', to: [String(para)], reply_to: responder || 'contato@estudaevai.com.br', subject: assunto, text: corpo }) });
  const c = r.getResponseCode();
  if (c >= 200 && c < 300) return;
  console.error('Resend ' + c + ': ' + r.getContentText().slice(0, 300)); // aparece em Execuções
  throw new Error(c === 429 ? 'Limite de e-mails atingido. Tente mais tarde.' : 'Não foi possível enviar o e-mail agora. Tente mais tarde.');
}
/** Aviso de mensagem do site: sai do endereço do site e chega em contato@. "Responder" vai direto para a pessoa.
    Até 15 por dia pelo Resend, para sobrar limite para as senhas; depois disso, ou sem a chave, vai pela conta Google. A mensagem já está na planilha. */
function avisaPorEmail_(assunto, email, corpo) {
  assunto = String(assunto).replace(/\s+/g, ' ').slice(0, 150);
  const resp = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '')) ? String(email) : '';
  if (!resp) corpo += '\n\nA pessoa não deixou e-mail. Não use Responder: chame pelo telefone.';
  const p = PropertiesService.getScriptProperties(), hoje = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd');
  const v = String(p.getProperty('AVISOS_DIA') || '').split('|'), n = v[0] === hoje ? Number(v[1]) : 0;
  if (chaveEmail_() && n < 15) {
    try { mandaEmail_('contato@estudaevai.com.br', assunto, corpo, resp); p.setProperty('AVISOS_DIA', hoje + '|' + (n + 1)); return; } catch (e) { console.warn('aviso: ' + e.message); }
  }
  try {
    const m = { to: EMAIL_AVISO || Session.getEffectiveUser().getEmail(), subject: assunto, body: corpo, name: 'Nobusão' };
    if (resp) m.replyTo = resp;
    MailApp.sendEmail(m);
  } catch (e) { console.warn('aviso: ' + e.message); }
}
/** No Executar: manda um e-mail de teste para o dono da planilha, só uma vez para cada chave. */
function testaEmail_() {
  const p = PropertiesService.getScriptProperties(), chave = chaveEmail_();
  if (!chave) return 'E-mail: falta a propriedade RESEND_KEY.';
  if (p.getProperty('RESEND_TESTE') === chave.slice(-4)) return 'E-mail: OK.';
  try {
    const eu = Session.getEffectiveUser().getEmail();
    mandaEmail_(eu, 'Nobusão: teste de e-mail', 'Funcionou! Os e-mails do Nobusão agora saem de nobusao@estudaevai.com.br.');
    p.setProperty('RESEND_TESTE', chave.slice(-4));
    return 'E-mail: teste enviado para ' + eu + '.';
  } catch (e) { return 'E-mail: ERRO. ' + e.message + ' Confira a RESEND_KEY.'; }
}
