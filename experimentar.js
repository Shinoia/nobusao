/* Nobusão — "Experimentar sem conta": 5 questões por idioma (2 básicas, 1 média, 2 avançadas).
   As frases daqui não estão nas lições de quem tem conta. Nada é gravado nem enviado.
   Questão: [enunciado, frase no idioma (vazio = não há), leitura, alternativas (a 1ª é a certa), explicação, o que ouvir] */
(function(){
const N=[0,0,1,2,2];
const PT={
en:["🇺🇸","Inglês","en-US",[
["Como se diz “Fique à vontade!”, para uma visita?","","",["Make yourself at home!","Go home!","Come back!"],"Ao pé da letra: “sinta-se em casa”. “Home” é casa, lar.","Make yourself at home!"],
["O que quer dizer esta frase?","Keep the change.","",["Fique com o troco.","Troque a chave.","Feche a porta."],"“Change” é troco. Você diz ao pagar e deixar o troco.","Keep the change."],
["Complete: Ela trabalha numa padaria.","She ___ in a bakery.","",["works","work","working"],"Com “she”, “he” e “it”, o verbo ganha S: she works.","She works in a bakery."],
["Complete: Se chover, vamos ficar em casa.","If it rains, we ___ at home.","",["will stay","stayed","staying"],"“If” com o presente, e “will” no resultado: will stay.","If it rains, we will stay at home."],
["Leia. O que mudou na loja?","The shop used to open on Sundays, but not anymore.","",["Não abre mais aos domingos.","Agora abre aos domingos.","Mudou de endereço."],"“Used to” é o que acontecia antes. “Not anymore” é não mais.","The shop used to open on Sundays, but not anymore."]]],
es:["🇪🇸","Espanhol","es-MX",[
["Como se diz “Boa sorte!”?","","",["¡Buena suerte!","¡Buen provecho!","¡Buen viaje!"],"“¡Buen provecho!” é bom apetite. “¡Buen viaje!” é boa viagem.","¡Buena suerte!"],
["O que a pessoa achou da sopa?","La sopa está exquisita.","",["Está deliciosa.","Está esquisita.","Está fria."],"Cuidado: parece “esquisita”, mas “exquisita” é deliciosa.","La sopa está exquisita."],
["Complete: Ontem eu fui ao cinema.","Ayer ___ al cine.","",["fui","voy","iré"],"“Fui” é passado, “voy” é presente e “iré” é futuro.","Ayer fui al cine."],
["Complete: Quero que você venha comigo.","Quiero que ___ conmigo.","",["vengas","vienes","venir"],"Depois de “quiero que”, o verbo muda, como no português: que venha.","Quiero que vengas conmigo."],
["Leia. A que horas a loja abre amanhã?","La tienda abre mañana a las nueve menos cuarto.","",["8h45","9h15","9h45"],"“Las nueve menos cuarto” é um quarto de hora antes das nove.","La tienda abre mañana a las nueve menos cuarto."]]],
it:["🇮🇹","Italiano","it-IT",[
["Como se deseja boa sorte em italiano?","","",["In bocca al lupo!","Buon appetito!","Buon viaggio!"],"Ao pé da letra: “na boca do lobo”. A resposta é “Crepi!”.","In bocca al lupo!"],
["O que quer dizer esta palavra?","burro","",["Manteiga","Burro","Barato"],"Cuidado: parece o animal, mas é manteiga. O animal é “asino”.","burro"],
["Complete: Ontem eu fui à praia (mulher falando).","Ieri ___ andata al mare.","",["sono","ho","sto"],"Com “andare”, o passado usa “essere”: sono andata. Homem diz “sono andato”.","Ieri sono andata al mare."],
["Complete: Se eu tivesse tempo, compraria um livro.","Se avessi tempo, ___ un libro.","",["comprerei","compro","comprato"],"“Se avessi” é se eu tivesse. O resultado vai no condicional: comprerei.","Se avessi tempo, comprerei un libro."],
["Leia. O que aconteceu com o trem?","Il treno è in ritardo di venti minuti.","",["Está 20 minutos atrasado.","Sai em 20 minutos.","Chegou 20 minutos antes."],"“In ritardo” é atrasado. “Venti” é vinte.","Il treno è in ritardo di venti minuti."]]],
ja:["🇯🇵","Japonês","ja-JP",[
["Como se diz “Que pena!”?","","",["残念ですね (zannen desu ne)","おいしいですね (oishii desu ne)","いいですね (ii desu ne)"],"“Oishii” é gostoso e “ii” é bom. O “ne” no fim é como “né?”.","残念ですね"],
["Você vê esta placa na estação. O que ela indica?","出口","deguchi",["Saída","Entrada","Banheiro"],"出 é sair. A entrada é 入口 (iriguchi).","出口"],
["Complete: Vou de ônibus.","バス___行きます。","basu ___ ikimasu",["で (de)","を (o)","が (ga)"],"で (de) mostra o meio que você usa: de ônibus, de trem.","バスで行きます。"],
["Complete: Se chover, não vou.","雨が___、行きません。","ame ga ___, ikimasen",["降ったら (futtara)","降って (futte)","降ります (furimasu)"],"A terminação たら (tara) quer dizer se, ou quando.","雨が降ったら、行きません。"],
["Leia. O que a pessoa acha da câmera?","このカメラは高いですが、とても便利です。","kono kamera wa takai desu ga, totemo benri desu",["É cara, mas muito prática.","É barata e prática.","É cara e difícil de usar."],"高い (takai) é caro, が (ga) é mas e 便利 (benri) é prático.","このカメラは高いですが、とても便利です。"]]],
ko:["🇰🇷","Coreano","ko-KR",[
["Como se diz “Força!”, para animar alguém?","","",["화이팅! (hwaiting)","잘 자요 (jal jayo)","맛있어요 (masisseoyo)"],"Você ouve muito em k-dramas. “Jal jayo” é durma bem e “masisseoyo” é está gostoso.","화이팅!"],
["Você vê esta placa no metrô. O que ela indica?","출구","chulgu",["Saída","Entrada","Elevador"],"A entrada é 입구 (ipgu).","출구"],
["Complete: Vou de ônibus.","버스___ 가요.","beoseu___ gayo",["로 (ro)","를 (reul)","가 (ga)"],"로 (ro) mostra o meio que você usa: de ônibus, de metrô.","버스로 가요."],
["Complete: Se chover, não vou.","비가 ___ 안 갈 거예요.","biga ___ an gal geoyeyo",["오면 (omyeon)","와서 (waseo)","오고 (ogo)"],"A terminação 면 (myeon) quer dizer se.","비가 오면 안 갈 거예요."],
["Leia. O que a pessoa acha do restaurante?","이 식당은 비싸지만 정말 맛있어요.","i sikdangeun bissajiman jeongmal masisseoyo",["É caro, mas muito gostoso.","É barato e gostoso.","É caro e ruim."],"비싸다 (bissada) é caro. 지만 (jiman) quer dizer mas.","이 식당은 비싸지만 정말 맛있어요."]]],
zh:["🇨🇳","Chinês","zh-CN",[
["Como se diz “Força!”, para animar alguém?","","",["加油！ (jiāyóu)","晚安！ (wǎn'ān)","干杯！ (gānbēi)"],"Ao pé da letra: “põe óleo!”. “Wǎn'ān” é boa noite e “gānbēi” é saúde, no brinde.","加油！"],
["Você vê esta placa no metrô. O que ela indica?","出口","chūkǒu",["Saída","Entrada","Caixa"],"出 é sair. A entrada é 入口 (rùkǒu).","出口"],
["Complete: Pego ônibus para ir ao trabalho.","我___公交车去上班。","wǒ ___ gōngjiāochē qù shàngbān",["坐 (zuò)","吃 (chī)","看 (kàn)"],"坐 (zuò) é sentar, e também andar de ônibus ou trem.","我坐公交车去上班。"],
["Complete: Se chover, não vou.","___下雨，我就不去。","___ xiàyǔ, wǒ jiù bú qù",["如果 (rúguǒ)","因为 (yīnwèi)","虽然 (suīrán)"],"如果 é se, 因为 é porque e 虽然 é embora.","如果下雨，我就不去。"],
["Leia. O que a pessoa acha da roupa?","这件衣服虽然贵，但是质量很好。","zhè jiàn yīfu suīrán guì, dànshì zhìliàng hěn hǎo",["É cara, mas de boa qualidade.","É barata, mas ruim.","É cara e ruim."],"贵 (guì) é caro. 虽然… 但是 é embora… mas.","这件衣服虽然贵，但是质量很好。"]]],
alfa:["✍️","Ler e escrever","pt-BR",[
["Qual é o nome desta figura?","🐊","",["JACARÉ","JACA","BONÉ"],"JA-CA-RÉ. JACA começa igual e BONÉ termina parecido.","jacaré"],
["Qual letra começa esta palavra?","🥕  ___ENOURA","",["C","B","T"],"CENOURA começa com C: CE-NOU-RA.","cenoura"],
["Junte os pedaços. Que palavra forma?","PI + PO + CA","",["PIPOCA","PIPA","PACOTE"],"PI-PO-CA. PIPA começa igual, mas só tem dois pedaços.","pipoca"],
["Complete a frase.","O cachorro ___ quando ouviu a campainha.","",["LATIU","LATA","LEITE"],"LA-TIU. As três começam com L, mas só LATIU é o que o cachorro faz.","O cachorro latiu quando ouviu a campainha."],
["Leia o aviso do posto. O que é preciso levar?","VACINA NO SÁBADO, DAS 8H ÀS 17H. LEVE DOCUMENTO.","",["Um documento","Dinheiro","Uma foto"],"Está no fim do aviso: leve documento.","Vacina no sábado, das 8 às 17 horas. Leve documento."]]]};
/* Curso de português para estrangeiros: frases iguais, perguntas na língua do site */
const P=["","PUXE","Eu ___ de ônibus.","Se chover, eu ___ em casa.","O hotel é caro, mas o atendimento é ótimo."],PO=[["Fique à vontade!","Fique quieto!","Boa noite!"],null,["vou","vai","vamos"],["fico","ficou","ficar"],null],PV=["Fique à vontade!","puxe","Eu vou de ônibus.","Se chover, eu fico em casa.","O hotel é caro, mas o atendimento é ótimo."];
const EX={
en:[["How do you say “Make yourself at home!”?","“À vontade” means at ease."],["You see this sign on a door. What does it mean?",["Pull","Push","Open"],"It sounds like “push”, but it means pull. Push is “empurre”."],["Complete: I go by bus.","With “eu” (I), the verb “ir” becomes “vou”."],["Complete: If it rains, I stay home.","With “eu”, the verb “ficar” becomes “fico”."],["Read. What does the person say about the hotel?",["Expensive, but the service is great.","Cheap, but the service is bad.","Expensive and the service is bad."],"“Caro” is expensive and “mas” is but."]],
es:[["¿Cómo se dice «¡Siéntete como en casa!»?","«À vontade» significa cómodo, a gusto."],["Ves este cartel en una puerta. ¿Qué significa?",["Tire","Empuje","Abierto"],"«Empurre» es empuje."],["Completa: Voy en autobús.","Con «eu» (yo), el verbo «ir» es «vou»."],["Completa: Si llueve, me quedo en casa.","Con «eu», el verbo «ficar» es «fico»."],["Lee. ¿Qué dice la persona del hotel?",["Es caro, pero la atención es excelente.","Es barato, pero la atención es mala.","Es caro y la atención es mala."],"«Mas» significa pero. No es «más»."]],
it:[["Come si dice «Fai come a casa tua!»?","«À vontade» significa a proprio agio."],["Vedi questo cartello su una porta. Che cosa significa?",["Tirare","Spingere","Aperto"],"Spingere si dice «empurre»."],["Completa: Vado in autobus.","Con «eu» (io), il verbo «ir» diventa «vou»."],["Completa: Se piove, resto a casa.","Con «eu», il verbo «ficar» diventa «fico»."],["Leggi. Che cosa dice la persona dell'hotel?",["È caro, ma il servizio è ottimo.","È economico, ma il servizio è pessimo.","È caro e il servizio è pessimo."],"«Mas» significa ma."]],
ja:[["「どうぞくつろいでください」はポルトガル語で何と言いますか。","「à vontade」は「気楽に」という意味です。"],["ドアにこう書いてあります。どういう意味ですか。",["引く","押す","営業中"],"「押す」は「empurre」です。"],["空欄をうめましょう：私はバスで行きます。","主語が「eu」（私）のとき、動詞「ir」は「vou」になります。"],["空欄をうめましょう：雨が降ったら、家にいます。","主語が「eu」のとき、動詞「ficar」は「fico」になります。"],["読みましょう。ホテルについて何と言っていますか。",["高いけれど、サービスがとてもいい。","安いけれど、サービスが悪い。","高くて、サービスも悪い。"],"「caro」は「高い」、「mas」は「でも」です。"]],
ko:[["“편하게 계세요!”는 포르투갈어로 무엇일까요?","“à vontade”는 편하게라는 뜻이에요."],["문에 이렇게 쓰여 있어요. 무슨 뜻일까요?",["당기세요","미세요","영업 중"],"“미세요”는 “empurre”예요."],["빈칸을 채우세요: 저는 버스로 가요.","주어가 “eu”(나)일 때 동사 “ir”는 “vou”가 돼요."],["빈칸을 채우세요: 비가 오면 집에 있어요.","주어가 “eu”일 때 동사 “ficar”는 “fico”가 돼요."],["읽어 보세요. 호텔에 대해 뭐라고 하나요?",["비싸지만 서비스가 아주 좋아요.","싸지만 서비스가 나빠요.","비싸고 서비스도 나빠요."],"“caro”는 비싸다, “mas”는 하지만이라는 뜻이에요."]],
zh:[["“请随意，别客气！”用葡萄牙语怎么说？","“à vontade”是自在、随意的意思。"],["门上写着这个词。它是什么意思？",["拉","推","营业中"],"“推”是“empurre”。"],["填空：我坐公交车去。","主语是“eu”（我）时，动词“ir”变成“vou”。"],["填空：如果下雨，我就待在家里。","主语是“eu”时，动词“ficar”变成“fico”。"],["读一读。这个人觉得酒店怎么样？",["很贵，但是服务很好。","很便宜，但是服务不好。","很贵，服务也不好。"],"“caro”是贵，“mas”是但是。"]]};
/* textos da janela: título, escolha, níveis, questão, de, certo, errado, ouvir, próxima, ver resultado, acertos, criar conta, outro idioma, repetir, fechar, convite */
const U={
pt:["Experimentar sem conta","São 5 questões. Escolha o idioma:",["Básica","Média","Avançada"],"Questão $1 de 5","Certo!","A resposta certa é: $1","Ouvir","Próxima","Ver resultado","Você acertou $1 de 5","Criar conta grátis","Outro idioma","Tentar de novo","Fechar","Com a conta, você tem 140 lições por curso e o seu progresso fica guardado. É grátis."],
en:["Try without an account","",["Basic","Medium","Advanced"],"Question $1 of 5","Correct!","The right answer is: $1","Listen","Next","See result","You got $1 out of 5","Create a free account","","Try again","Close","With an account you get 140 lessons and your progress is saved. It's free."],
es:["Probar sin cuenta","",["Básica","Media","Avanzada"],"Pregunta $1 de 5","¡Correcto!","La respuesta correcta es: $1","Escuchar","Siguiente","Ver resultado","Acertaste $1 de 5","Crear cuenta gratis","","Intentar de nuevo","Cerrar","Con una cuenta tienes 140 lecciones y tu progreso queda guardado. Es gratis."],
it:["Prova senza account","",["Base","Media","Avanzata"],"Domanda $1 di 5","Giusto!","La risposta giusta è: $1","Ascolta","Avanti","Vedi il risultato","Risposte giuste: $1 su 5","Crea un account gratis","","Riprova","Chiudi","Con un account hai 140 lezioni e i tuoi progressi restano salvati. È gratis."],
ja:["アカウントなしで試す","",["初級","中級","上級"],"5問中$1問目","正解！","正解は：$1","聞く","次へ","結果を見る","5問中$1問正解","無料アカウントを作る","","もう一度","閉じる","アカウントがあれば140のレッスンを学べて、進み具合も保存されます。無料です。"],
ko:["계정 없이 해 보기","",["초급","중급","고급"],"5문제 중 $1번","정답이에요!","정답: $1","듣기","다음","결과 보기","5문제 중 $1개를 맞혔어요","무료 계정 만들기","","다시 하기","닫기","계정이 있으면 140개의 수업을 듣고 진도도 저장돼요. 무료예요."],
zh:["免注册试一试","",["初级","中级","高级"],"第$1题，共5题","答对了！","正确答案是：$1","听一听","下一题","查看结果","5题中答对了$1题","免费注册","","再试一次","关闭","注册后可以学习140节课，学习进度也会保存。完全免费。"]};
const L=U[LINGUA]?LINGUA:"en",T=U[L],h=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"),c=(i,v)=>T[i].replace("$1",v);
function dados(k){if(L==="pt")return PT[k];const e=EX[L];return["🇧🇷",T[0],"pt-BR",e.map((q,i)=>{const o=PO[i]||q[1];return[q[0],i?P[i]:"","",o,q[q.length-1],PV[i]]})]}
let k="",i=0,ac=0;
const caixa=x=>{modal('<div class="nt xp"><style>#modal.on:has(.xp){z-index:9999}.xp{text-align:left}.xp h2{margin:0 0 6px}.xp .xp-n{font-weight:700;margin:0 0 4px}.xp .xp-f{font-size:1.35rem;font-weight:700;line-height:1.35;margin:8px 0;overflow-wrap:anywhere}.xp .xp-g{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}.xp-r{margin:10px 0}.xp-fecha{display:block;margin:12px auto 0;background:none;text-decoration:underline;min-height:44px}</style>'+x+'<button class="xp-fecha" type="button">'+h(T[13])+"</button></div>");const m=document.querySelector("#modal-corpo .xp");m.querySelector(".xp-fecha").onclick=()=>{"speechSynthesis"in window&&speechSynthesis.cancel();fechaModal()};const t=m.querySelector("h2");t.tabIndex=-1;t.focus();return m};
function escolhe(){const m=caixa("<h2>"+h(T[0])+"</h2><p>"+h(T[1])+'</p><div class="xp-g">'+Object.keys(PT).map(x=>'<button class="btn claro" type="button" data-x="'+x+'">'+PT[x][0]+" "+h(PT[x][1])+"</button>").join("")+"</div>");m.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>comeca(b.dataset.x))}
function comeca(x){k=x;i=0;ac=0;questao()}
function questao(){
  const d=dados(k),q=d[3][i],som=(t,a)=>window.speechSynthesis&&fala(t,d[2],a,!1,1);
  const m=caixa("<h2>"+d[0]+" "+h(d[1])+'</h2><p class="xp-n">'+h(c(3,i+1))+" · "+h(T[2][N[i]])+"</p><p>"+h(q[0])+"</p>"+(q[1]?'<p class="xp-f" lang="'+d[2]+'">'+h(q[1])+"</p>":"")+(q[2]?"<p>"+h(q[2])+"</p>":"")+'<div class="opcoes">'+shuffle(q[3].slice()).map(o=>'<button type="button">'+h(o)+"</button>").join("")+'</div><div class="xp-r" role="status"></div>');
  const bs=[...m.querySelectorAll(".opcoes button")],r=m.querySelector(".xp-r");
  if(k==="alfa"&&L==="pt"){const o=document.createElement("button");o.type="button";o.className="btn claro";o.textContent="🔊 "+T[6];o.onclick=()=>som(q[0]+" "+(i===1||i===2||!i||i===3?"":q[5]));m.querySelector(".opcoes").before(o)}
  bs.forEach(b=>b.onclick=()=>{const ok=b.textContent===q[3][0];ok&&ac++;bs.forEach(x=>{x.disabled=!0;x.textContent===q[3][0]&&x.classList.add("certo")});ok||b.classList.add("errado");
    r.innerHTML="<p><b>"+h(ok?T[4]:c(5,q[3][0]))+"</b><br>"+h(q[4])+'</p><button class="btn claro" type="button">🔊 '+h(T[6])+'</button><button class="btn" type="button">'+h(i<4?T[7]:T[8])+"</button>";
    const[a,p]=r.querySelectorAll("button");a.onclick=()=>som(q[5]);p.onclick=()=>{i++;i<5?questao():fim()};som(q[5]);p.focus({preventScroll:!0});p.scrollIntoView({block:"nearest"})})}
function fim(){"speechSynthesis"in window&&speechSynthesis.cancel();const m=caixa("<h2>"+h(c(9,ac))+"</h2><p>"+h(T[14])+'</p><button class="btn" type="button">'+h(T[10])+'</button><button class="btn claro" type="button">'+h(T[11]||T[12])+"</button>"),[a,b]=m.querySelectorAll(".btn");a.onclick=()=>{fechaModal();abreForm("criar")};b.onclick=()=>T[11]?escolhe():comeca(k)}
window.abreExperimentar=x=>{L==="pt"?PT[x]?comeca(x):escolhe():comeca("pt")};window._xp={PT,EX,U,dados,N};
})();
