/* Minuta, Mary! — telas. */
(function () {
  /* ---------- trilhas: nível (básica/superior) x alcance (instituição/sala de aula) ---------- */
  const TRILHAS = window.TRILHAS || { superior: window.DADOS };
  if (!TRILHAS.superior) TRILHAS.superior = window.DADOS;
  const D = new Proxy({}, { get: (_, k) => window.DADOS[k] });
  const M = window.Motor, CASOS = window.CASOS || [];
  /* v21: a trilha não vem pré-marcada (a turma do PRODEMA caiu em "instituição/colegiado de PPG" por clicar direto em Começar).
     Chave nova para que a escolha antiga, salva por padrão, não volte marcada. Link direto: ?trilha=aula (ou superior-aula, basica-inst...). */
  const CHAVE_PREF = "minuta-mary-trilha-v2";
  let PREF; try { PREF = Object.assign({ nivel: null, alcance: null }, JSON.parse(localStorage.getItem(CHAVE_PREF) || "{}")); } catch (e) { PREF = { nivel: null, alcance: null }; }
  const URL_TRILHA = (/[?&]trilha=([a-z-]+)/i.exec(location.search) || [])[1] || "";
  let MODO_AULA = false; try { MODO_AULA = sessionStorage.getItem("mm-aula") === "1"; } catch (e) {}
  if (URL_TRILHA) {
    const tN = /basica/i.test(URL_TRILHA) ? "basica" : "superior", tA = /aula/i.test(URL_TRILHA) ? "aula" : /inst/i.test(URL_TRILHA) ? "inst" : null;
    PREF.nivel = tN; if (tA) PREF.alcance = tA;
    if (tA === "aula") { MODO_AULA = true; try { sessionStorage.setItem("mm-aula", "1"); } catch (e) {} }
  }
  const trilhaEscolhida = () => !!(PREF.nivel && PREF.alcance);
  const dadosDe = pr => (pr.nivel !== "basica" ? "superior" : pr.alcance === "aula" ? (TRILHAS.basica_aula ? "basica_aula" : "basica") : (TRILHAS.basica ? "basica" : "superior"));
  const emBreve = pr => pr.nivel === "basica" && pr.alcance === "aula" && !TRILHAS.basica_aula;
  let TRILHA = dadosDe(PREF);
  window.DADOS = TRILHAS[TRILHA];
  const chave = () => "minuta-mary-v1" + (TRILHA === "superior" ? "" : "-" + TRILHA);
  const TX = (k, padrao) => (D.textos && D.textos[k] !== undefined ? D.textos[k] : padrao);
  const PASSOS = [
    ["quem", "1 Quem legisla"], ["diag", "2 Diagnóstico"], ["modo", "3 Regular ou orientar"], ["piso", "4 Piso nacional"],
    ["disp", "5 Dispositivos"], ["final", "6 Revisão e vigência"], ["rev", "7 Revisão do legislador"], ["minuta", "8 A minuta"]
  ];
  const novo = () => ({ tela: "inicio", instancia: TRILHA === "basica" ? "escola" : (PREF.alcance === "aula" ? "docente" : "ppg"), esfera: TRILHA === "superior" ? "federal" : "estadual", orgao: "", instituicao: "", chefia: "",
    fundamento: "", normaSuperior: "", iniciativa: "", revoga: "", signatario: "", licenciatura: false, diagnostico: {}, modo: "regular",
    selecoes: {}, publicos: (D.publicosPadrao || ["discente", "docente", "orientador", "banca", "gestao"]).slice(), revisaoAnos: 2, vigenciaDias: 0, livre: { texto: "" }, verTipos: true });
  let E;
  const carregar = () => { try { E = Object.assign(novo(), JSON.parse(localStorage.getItem(chave()) || "{}")); } catch (e) { E = novo(); } };
  carregar();
  /* v21: a norma guardada segue a trilha escolhida (quem chega por ?trilha=aula com uma resolução antiga passa ao plano de ensino). */
  function alinharInstancia() {
    if (TRILHA !== "superior" || !PREF.alcance) return;
    if (PREF.alcance === "aula") E.instancia = "docente"; else if (E.instancia === "docente") E.instancia = "ppg";
    D.dispositivos.forEach(d => { if (E.selecoes && E.selecoes[d.id] >= 0 && !M.aplicavel(d, E)) delete E.selecoes[d.id]; });
  }
  alinharInstancia();
  const salvar = () => { try { localStorage.setItem(chave(), JSON.stringify(E)); localStorage.setItem(CHAVE_PREF, JSON.stringify(PREF)); } catch (e) {} };
  function escolherTrilha(campo, valor) {
    const tela = E.tela; salvar();
    PREF[campo] = valor;
    const nova = dadosDe(PREF);
    if (nova !== TRILHA) { TRILHA = nova; window.DADOS = TRILHAS[TRILHA]; carregar(); }
    if (TRILHA === "superior") {
      if (PREF.alcance === "aula") E.instancia = "docente";
      else if (E.instancia === "docente") E.instancia = "ppg";
      D.dispositivos.forEach(d => { if (E.selecoes[d.id] >= 0 && !M.aplicavel(d, E)) delete E.selecoes[d.id]; });
    }
    E.tela = tela; salvar(); render();
  }
  /* Na trilha superior, a sala de aula é o plano de ensino do docente; a instituição são as demais instâncias. */
  const instanciasVisiveis = () => TRILHA !== "superior" ? D.instancias
    : D.instancias.filter(i => PREF.alcance === "aula" ? i.id === "docente" : i.id !== "docente");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const $ = sel => document.querySelector(sel);
  const tipoBadge = t => { const T = D.tipos[t] || { nome: t, cor: "cinza" }; return `<span class="tipo t-${T.cor}">${esc(T.nome)}</span>`; };

  /* Contador (conta.php): manda só o tipo de evento; nada do que a pessoa escreve. Uma vez por sessão do navegador. */
  function conta(e) {
    try {
      if (location.protocol === "file:" || sessionStorage.getItem("mm-conta-" + e)) return;
      sessionStorage.setItem("mm-conta-" + e, "1");
      const d = new FormData(); d.append("e", e);
      navigator.sendBeacon && navigator.sendBeacon("conta.php", d);
    } catch (x) {}
  }
  /* ---------- instalar no celular (sem loja) ---------- */
  const UA = /[?&]simular=iphone(&|$)/.test(location.search) ? "iPhone" : (navigator.userAgent || ""); /* ?simular=iphone: só para testar a caixa */
  const ehIOS = /iPhone|iPad|iPod/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const ehAndroid = /Android/i.test(UA);
  const ehCelular = ehIOS || ehAndroid;
  const instalado = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  const ADIA = "minuta-mary-instalar-adiado", TRINTA_DIAS = 30 * 24 * 3600 * 1000;
  const adiado = () => { try { return Date.now() - Number(localStorage.getItem(ADIA) || 0) < TRINTA_DIAS; } catch (e) { return false; } };
  let pedidoInstalar = null, forcarInstalar = false;
  window.addEventListener("beforeinstallprompt", ev => { ev.preventDefault(); pedidoInstalar = ev; if (E && E.tela === "inicio") render(); });
  window.addEventListener("appinstalled", () => { pedidoInstalar = null; forcarInstalar = false; if (ehAndroid) conta("inst_android"); render(); });
  /* Primeira abertura como app (pelo ícone), uma vez por aparelho: é o único sinal de instalação no iPhone. */
  function contaPrimeiraAbertura() {
    try {
      if (!instalado() || !ehCelular || localStorage.getItem("minuta-mary-abriu-app")) return;
      localStorage.setItem("minuta-mary-abriu-app", "1"); conta(ehIOS ? "app_iphone" : "app_android");
    } catch (e) {}
  }
  function caixaInstalar() {
    if (instalado() || !(forcarInstalar || (ehCelular && !adiado()))) return "";
    const passos = ehIOS || !ehAndroid && !pedidoInstalar
      ? `<ol><li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li></ol>${ehCelular ? "" : `<p>No Android, abra este endereço no Chrome e toque em <b>Instalar</b>.</p>`}`
      : pedidoInstalar ? `<p>Fica na tela inicial como um app e abre mesmo sem internet.</p>`
      : `<p>No menu do navegador (⋮), toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</p>`;
    return `<div class="instalar" id="caixa-instalar" role="region" aria-label="Baixe o Mary no celular">
      <img src="icones/icone-192.png" alt="">
      <div><span class="tit">Baixe o Mary no celular</span>
        ${ehCelular || pedidoInstalar ? "" : `<p>No celular, abra <b>iaeduca.online/mary</b> e:</p>`}${passos}
        <p>Sem loja e sem cadastro. O que você escreve continua só no aparelho.</p>
        <div class="acoes">${pedidoInstalar ? `<button class="prim" id="instalarAgora">Instalar</button>` : ""}<button class="sec" id="instalarDepois">Agora não</button></div></div></div>`;
  }
  if ("serviceWorker" in navigator && location.protocol !== "file:") window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });

  function ir(t) { E.tela = t; salvar(); render(); window.scrollTo(0, 0); if (t === "quem") conta("comeco"); if (t === "minuta") conta("minuta"); }
  window.__ir = ir;

  /* Ícones de traço (SVG embutido, sem rede). */
  const ico = d => `<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICO = {
    casa: ico('<path d="M4 11 12 4l8 7"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>'),
    seta: ico('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'),
    olho: ico('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'),
    lapis: ico('<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>'),
    livro: ico('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>')
  };
  const ILUSTRA = `<svg class="ilustra" viewBox="0 0 280 320" aria-hidden="true" focusable="false">
    <rect x="46" y="22" width="200" height="268" rx="6" fill="#ebe4d4"/>
    <rect x="34" y="12" width="200" height="268" rx="6" fill="#fffdf8" stroke="#d9d1bf"/>
    <rect x="84" y="40" width="100" height="7" rx="3.5" fill="#2d3468"/>
    <rect x="124" y="62" width="88" height="5" rx="2.5" fill="#c9c2b2"/><rect x="124" y="74" width="72" height="5" rx="2.5" fill="#c9c2b2"/>
    <text x="56" y="128" font-family="Palatino Linotype, Palatino, Georgia, serif" font-size="46" fill="#a63a24">§</text>
    <rect x="88" y="104" width="122" height="5" rx="2.5" fill="#8f97a8"/><rect x="88" y="116" width="110" height="5" rx="2.5" fill="#c9c2b2"/>
    <rect x="56" y="146" width="154" height="5" rx="2.5" fill="#c9c2b2"/><rect x="56" y="158" width="140" height="5" rx="2.5" fill="#c9c2b2"/>
    <rect x="70" y="176" width="126" height="5" rx="2.5" fill="#c9c2b2"/><rect x="70" y="188" width="110" height="5" rx="2.5" fill="#c9c2b2"/>
    <rect x="56" y="206" width="150" height="5" rx="2.5" fill="#c9c2b2"/>
    <path d="M70 252c14-10 22 8 34-2s14-6 22 0" fill="none" stroke="#2d3468" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="200" cy="246" r="22" fill="#a63a24"/><circle cx="200" cy="246" r="15" fill="none" stroke="#f3d9cf" stroke-width="1.5"/>
    <path d="M193 246l5 5 9-10" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(226 158) rotate(28)"><path d="M0-58c9 10 13 22 11 34L0-6-11-24C-13-36-9-48 0-58Z" fill="#2d3468"/><path d="M0-6V-28" stroke="#fffdf8" stroke-width="1.6"/><circle cx="0" cy="-31" r="2.6" fill="#fffdf8"/><path d="M-2-58h4v-44h-4Z" fill="#2d3468" opacity=".55"/></g>
  </svg>`;

  const SELO = document.querySelector('header .selo') ? document.querySelector('header .selo').outerHTML : '';

  /* Barra de passos: trilha com progresso nas telas 1 a 8; abas simples nas demais. */
  function nav() {
    const el = $("#passos");
    const i = PASSOS.findIndex(x => x[0] === E.tela);
    if (i < 0) {
      el.className = "passos abas"; el.setAttribute("aria-label", "Seções");
      el.innerHTML = (E.tela !== "inicio" ? `<button data-ir="inicio">${ICO.casa}<span>Início</span></button>` : "") +
        `<button data-ir="casos" class="${["casos", "caso"].includes(E.tela) ? "atual" : ""}">Casos do acervo</button><button data-ir="metodo" class="${E.tela === "metodo" ? "atual" : ""}">Nota de método</button>`;
    } else {
      el.className = "passos trilha"; el.setAttribute("aria-label", `Passos: você está no ${i + 1} de ${PASSOS.length}`);
      el.innerHTML = `<div class="trilha-in"><button data-ir="inicio" class="casa" aria-label="Início" title="Início">${ICO.casa}</button>
        <span class="trilha-conta" aria-hidden="true">Passo <b>${i + 1}</b> de ${PASSOS.length}</span><ol>` +
        PASSOS.map(([id, n], k) => { const nome = n.replace(/^\d+\s*/, "");
          return `<li><button data-ir="${id}" class="${k < i ? "feito" : k === i ? "atual" : ""}"${k === i ? ' aria-current="step"' : ""} title="${esc(nome)}"><span class="pn">${k + 1}</span><span class="pnome">${esc(nome)}</span></button></li>`; }).join("") +
        `</ol></div>`;
    }
  }
  function botoes(ant, prox, rotProx) {
    return `<div class="botoes">${ant ? `<button class="sec" data-ir="${ant}">Voltar</button>` : "<span></span>"}${prox ? `<button class="prim" data-ir="${prox}">${esc(rotProx || "Continuar")}</button>` : ""}</div>`;
  }

  const temDados = () => !!(E.orgao || E.instituicao || Object.keys(E.selecoes || {}).length || (E.livre && E.livre.texto));
  /* ---------- telas ---------- */
  const T = {};

  T.inicio = () => `${caixaInstalar()}
    <section class="abertura">
      <div class="abertura-txt">
        <h2 class="chamada"><span class="selo-grande">${SELO}</span>Minuta, <em>Mary!</em></h2>
        <p class="subtitulo">Construa a norma da sua instituição sobre o uso&nbsp;de&nbsp;IA.</p>
        <div class="trilhas" role="group" aria-label="Escolha a sua trilha">
          <div class="pergunta-trilha"><span class="pt-rot">Qual o nível?</span>
            <div class="seg">${[["basica", "Educação básica"], ["superior", "Educação superior"]].map(([v, n]) => `<button data-nivel="${v}" class="${PREF.nivel === v ? "sel" : ""}" aria-pressed="${PREF.nivel === v}">${n}</button>`).join("")}</div></div>
          <div class="pergunta-trilha"><span class="pt-rot">A norma vale para quê?</span>
            <div class="seg">${[["inst", "Para a instituição"], ["aula", "Para a sala de aula"]].map(([v, n]) => `<button data-alcance="${v}" class="${PREF.alcance === v ? "sel" : ""}" aria-pressed="${PREF.alcance === v}">${n}</button>`).join("")}</div></div>
          <p class="ex pt-ajuda">${!trilhaEscolhida() ? "<b>Escolha as duas opções acima para começar.</b> Regras de uma disciplina? Escolha \"Para a sala de aula\". Regras do programa, do curso ou da universidade? \"Para a instituição\"." : emBreve(PREF) ? "<b>Em breve.</b> As regras do professor para a sua turma na educação básica ainda estão em teste. Por enquanto, escolha \"Para a instituição\": escola, rede ou secretaria." :
            ({ "basica-inst": "Escola, rede de ensino, secretaria ou conselho de educação.", "superior-inst": "Universidade, pró-reitoria, programa de pós-graduação, curso ou extensão.", "superior-aula": "O professor e as regras da sua disciplina, no plano de ensino.", "basica-aula": "O professor e as regras da sua turma, no plano de ensino." })[PREF.nivel + "-" + PREF.alcance]}</p>
        </div>
        <button class="prim cta" data-ir="quem" ${emBreve(PREF) || !trilhaEscolhida() ? "disabled" : ""}>${temDados() ? (E.demoAviso ? "Continuar o exemplo" : "Continuar a minha norma") : "Começar"} ${ICO.seta}</button>
        ${temDados() && !emBreve(PREF) ? `<div class="recomecar"><button class="sec" id="comecarZero">${E.demoAviso ? "Começar a minha do zero" : "Começar uma nova (apaga a atual)"}</button></div>` : ""}
        <div class="atalhos">
          ${emBreve(PREF) || !trilhaEscolhida() ? "" : `<button class="atalho" id="demo">${ICO.olho}<span>Ver uma demonstração</span></button>`}
          ${PREF.alcance === "inst" && !emBreve(PREF) ? `<button class="atalho" data-ir="alterar">${ICO.lapis}<span>Alterar uma norma que já existe</span></button>` : ""}
          ${TRILHA === "superior" && trilhaEscolhida() ? `<button class="atalho" data-ir="parecer">${ICO.olho}<span>Conferir uma norma que já existe (triagem, experimental)</span></button>` : ""}
          <button class="atalho" data-ir="casos">${ICO.livro}<span>Aprender com ${CASOS.length} casos reais${TRILHA === "superior" ? "" : " do ensino superior"}</span></button>
        </div>
      </div>
      ${ILUSTRA}
    </section>
    <div class="rodape-inicio"><p class="aviso-fixo">Minuta de apoio, sem valor jurídico. A decisão e a redação final cabem à instância competente.</p>
    ${E.orgao || E.instituicao || Object.keys(E.selecoes || {}).length || (E.livre && E.livre.texto) ? `<p class="aviso-fixo"><a href="#" id="zerar">Apagar o que eu já preenchi</a></p>` : ""}</div>`;

  T.quem = () => {
    const inst = M.instancia(E.instancia);
    const docente = inst.id === "docente";
    return `<h2>1. Quem legisla</h2>
    <div class="cartao" style="border-color:var(--acento)"><b>Você está em: ${PREF.nivel === "basica" ? "Educação básica" : "Educação superior"} · ${PREF.alcance === "aula" ? "Para a sala de aula" : "Para a instituição"}.</b>
      ${PREF.alcance === "aula" ? "A norma vale só para a sua disciplina ou turma, no plano de ensino." : "A norma vale para um órgão: universidade, pró-reitoria, programa, curso ou extensão (ou escola e rede, na básica)."}
      <button class="sec" data-ir="inicio">Trocar</button></div>
    <div class="licao">${TX("quemLicao", "<b>Competência.</b> Cada instância só pode mandar no que é seu, e cada ato obedece aos de cima: Constituição (art. 207, autonomia), leis (LDB, LGPD), Resolução CNE/CP nº 1/2026, Estatuto e Regimento, resoluções dos conselhos, portarias e instruções normativas, normas dos colegiados e, por fim, o plano de ensino.")}</div>
    <p><b>Marque quem vai aprovar a norma.</b> <span class="ex">O resto do app se ajusta a essa escolha.</span></p>
    <div class="cartao">${instanciasVisiveis().map(i => `
      <label class="opcao ${i.id === E.instancia ? "sel" : ""}"><input type="radio" name="inst" value="${i.id}" ${i.id === E.instancia ? "checked" : ""}>
      <span><b>${esc(i.nome)}</b> <span class="ex">— edita ${esc(i.atoNome)}</span></span></label>`).join("")}</div>
    ${D.etapas ? `<label class="campo">${esc(TX("perguntaEtapa", "Etapa"))}</label><select data-c="etapa"><option value="">Escolha</option>${D.etapas.map(x => `<option value="${x.id}" ${E.etapa === x.id ? "selected" : ""}>${esc(x.nome)}</option>`).join("")}</select><div class="ex">O passo 5 mostra só os temas que valem para esta etapa.</div>` : ""}
    <div class="cartao"><b>${esc(inst.nome)}</b>
      <div class="regra"><b>Pode:</b> ${inst.pode.map(esc).join("; ")}.</div>
      <div class="regra"><b>Não pode:</b> ${inst.naoPode.map(esc).join("; ")}.</div>
      ${inst.nota ? `<div class="regra">${esc(inst.nota)}</div>` : ""}
    </div>
    <div class="linha">
      <div><label class="campo">${docente && TRILHA === "superior" ? "Nome da disciplina" : docente ? "Turma e componente" : "Nome do órgão"}</label><input type="text" data-c="orgao" value="${esc(E.orgao)}" placeholder="Ex.: ${esc(inst.nomeOrgaoEx)}">${docente && TRILHA === "superior" ? `<div class="ex">Só a disciplina (ex.: "Disciplina Educação Ambiental"). O plano de ensino não vale para o programa nem para o curso.</div>` : ""}</div>
      <div><label class="campo">${esc(TX("rotInstituicao", "Instituição"))}</label><input type="text" data-c="instituicao" value="${esc(E.instituicao)}" placeholder="Ex.: ${esc(TX("exInstituicao", "Universidade Federal de Exemplo"))}"></div>
    </div>
    <div class="linha">
      <div><label class="campo">A instituição é</label><select data-c="esfera">
        ${[["federal", "pública federal"], ["estadual", "pública estadual ou municipal"], ["privada", "privada"]].map(([v, n]) => `<option value="${v}" ${E.esfera === v ? "selected" : ""}>${n}</option>`).join("")}</select></div>
      <div><label class="campo">Quem acompanha a norma</label><input type="text" data-c="chefia" value="${esc(E.chefia)}" placeholder="Ex.: ${esc(inst.chefia)}"><div class="ex">Quem vai divulgar e acompanhar a norma. Escreva com o artigo: "${esc(TX("exChefia", inst.chefia))}".${docente ? " No plano de ensino, é você, o docente: a coordenação não está sob o plano." : ""}</div></div>
    </div>
    ${inst.id !== "docente" ? `<label class="campo">Fundamento da competência</label><input type="text" data-c="fundamento" value="${esc(E.fundamento)}" placeholder="Ex.: ${esc(TX("exFundamento", "o art. 12, inciso II, do Regimento Interno do Programa"))}"><div class="ex">Qual artigo da lei ou do regimento dá à sua instância o poder de fazer esta norma. Se não souber, deixe em branco: a minuta marca o lugar.</div>
    ${inst.colegiado ? `<label class="campo">Quem propõe esta norma ao colegiado (iniciativa)</label><input type="text" data-c="iniciativa" value="${esc(E.iniciativa || "")}" placeholder="Ex.: ${esc(TX("exIniciativa", "a Coordenação do Programa, nos termos do art. 8º do Regimento Interno"))}"><div class="ex">Uma norma bem escrita pode ser inválida se foi proposta por quem não tem iniciativa sobre o assunto. Confira no regimento quem pode propor, o quórum de aprovação e se há parecer prévio.</div>` : ""}
    <label class="campo">Norma superior a observar (opcional)</label><input type="text" data-c="normaSuperior" value="${esc(E.normaSuperior)}" placeholder="Ex.: ${esc(TX("exNormaSuperior", "Resolução CONSEPE nº 00/2026, que estabelece as normas gerais da pós-graduação"))}">` : ""}
    <label class="campo">A quem a norma se dirige</label><div class="ex">Estas marcas servem para conferir: na revisão, o app avisa se algum público ficou sem regra. Elas não tiram artigos; para isso, ajuste os temas no passo 5.</div>
    <div class="linha">${D.publicos.map(p => `<label class="opcao" style="flex:0 1 auto"><input type="checkbox" data-pub="${p.id}" ${(E.publicos || []).includes(p.id) ? "checked" : ""}> ${esc(p.nome)}</label>`).join("")}</div>
    ${["curso", "conselho"].includes(inst.id) ? `<label class="opcao"><input type="checkbox" data-c="licenciatura" ${E.licenciatura ? "checked" : ""}> <span>${inst.id === "curso" ? "É curso de licenciatura" : "A instituição oferece licenciaturas"}</span></label>` : ""}
    ${botoes("inicio", "diag")}`;
  };

  T.diag = () => `<h2>2. Diagnóstico</h2>
    <div class="licao"><b>Antes de escrever, entenda o problema.</b> O governo federal exige estas perguntas antes de qualquer ato normativo (Anexo do Decreto nº 12.002/2024). As respostas não entram nos artigos: viram a nota justificativa que acompanha a minuta.</div>
    <p><b>Responda em poucas linhas.</b> <span class="ex">Pode deixar em branco e voltar depois.</span></p>
    ${D.diagnostico.map(q => `<label class="campo">${esc(q.p)}</label><textarea data-d="${q.id}" placeholder="Ex.: ${esc(q.ex)}">${esc(E.diagnostico[q.id] || "")}</textarea>`).join("")}
    ${botoes("quem", "modo")}`;

  T.modo = () => `<h2>3. Regular ou orientar?</h2>
    <div class="licao"><b>Prescrição não é conselho.</b> Uma norma (resolução, portaria, instrução normativa) obriga, proíbe e permite, e pode ter consequências. Um guia orienta e recomenda, sem pena. Muitos documentos do acervo misturam os dois, e quem lê não sabe o que é dever.</div>
    <p><b>Escolha uma opção.</b> <span class="ex">Na dúvida, escolha "Regular".</span></p>
    <div class="cartao">
      <label class="opcao ${E.modo === "regular" ? "sel" : ""}"><input type="radio" name="modo" value="regular" ${E.modo === "regular" ? "checked" : ""}><span><b>Regular</b> — escrever uma ${esc(M.instancia(E.instancia).atoNome.toLowerCase())}, com artigos que obrigam, proíbem e permitem.</span></label>
      <label class="opcao ${E.modo === "orientar" ? "sel" : ""}"><input type="radio" name="modo" value="orientar" ${E.modo === "orientar" ? "checked" : ""}><span><b>Orientar</b> — escrever um guia, com recomendações numeradas. Para obrigar, depois será preciso uma norma.</span></label>
    </div>${botoes("diag", "piso")}`;

  T.piso = () => `<h2>4. O piso nacional</h2>
    <div class="licao">${TX("pisoLicao", "<b>Obedecer não é copiar.</b> A Resolução CNE/CP nº 1/2026 manda cada instituição ter política própria (art. 27) e respeita a autonomia pedagógica (art. 4º, VI). Ela fixa o que é vedado e o que é obrigatório; o resto é decisão local. Prazo de adequação: 12 meses a partir de 12/11/2026 (art. 46).")}</div>
    <div class="cartao"><b>Vedado — a sua norma não pode permitir</b>
      ${D.piso.vedado.map(v => `<div class="regra"><b>${esc(v.art)}:</b> ${esc(v.texto)}</div>`).join("")}</div>
    <div class="cartao"><b>Obrigatório — a sua norma deve respeitar ou cumprir</b>
      ${D.piso.obrigatorio.map(v => `<div class="regra"><b>${esc(v.art)}:</b> ${esc(v.texto)}</div>`).join("")}</div>
    ${D.pisoCapes && (M.ehPosGraduacao(E) || E.instancia === "conselho") ? `<div class="cartao"><b>Pós-graduação stricto sensu: ${esc(D.pisoCapes.norma)}</b>
      <p class="ex">${M.ehPosGraduacao(E) ? "" : "Vale se a instituição oferece mestrado ou doutorado. "}Prazo de adequação: ${esc(D.pisoCapes.prazo)}. <a href="normas/portaria_capes_494_2026.html" target="_blank" rel="noopener">Ler a Portaria na íntegra</a>.</p>
      <div class="regra"><b>Vedado:</b></div>
      ${D.pisoCapes.vedado.map(v => `<div class="regra"><b>${esc(v.art)}:</b> ${esc(v.texto)}</div>`).join("")}
      <div class="regra"><b>Obrigatório:</b></div>
      ${D.pisoCapes.obrigatorio.map(v => `<div class="regra"><b>${esc(v.art)}:</b> ${esc(v.texto)}</div>`).join("")}</div>` : ""}
    <p><b>Nada a preencher aqui: leia e clique em Continuar.</b></p>
    <p class="ex">${esc(TX("pisoNota", "O art. 1º da minuta já remete à Resolução. Na revisão (passo 7), o app confere se você tratou os princípios do art. 27 e se nada choca com as vedações."))}</p>
    ${botoes("modo", "disp")}`;

  function meioSimples(m) {
    if (!m || m === "—") return "—";
    return m.replace(/nodalidade/g, "informa e orienta").replace(/autoridade/g, "manda, proíbe ou permite")
            .replace(/organização/g, "organiza pessoas e serviços").replace(/tesouro/g, "oferece recursos");
  }
  function fichaHtml(f, tipo) {
    const R = D.tipos[tipo] || {};
    return `<table class="ficha">
      <tr><td>Tipo <span class="ex">(caráter)</span></td><td>${tipoBadge(tipo)}</td></tr>
      <tr><td>O que fazer <span class="ex">(conteúdo)</span></td><td>${esc(f.conteudo || "—")}</td></tr>
      <tr><td>Em que condição</td><td>${esc(f.condicao || "—")}</td></tr>
      <tr><td>Quem cumpre <span class="ex">(destinatário)</span></td><td>${esc(f.destinatario || "—")}</td></tr>
      <tr><td>Quando <span class="ex">(ocasião)</span></td><td>${esc(f.ocasiao || "—")}</td></tr>
      <tr><td>Como age <span class="ex">(meio)</span></td><td>${esc(meioSimples(f.meio))}</td></tr>
      ${f.consequencia ? `<tr><td>Se não cumprir</td><td>${esc(f.consequencia)}</td></tr>` : ""}
    </table>
    <div class="regra"><b>${esc(R.nome || "")} — deve ter:</b> ${esc(R.deve || "")}. <b>Não deve ter:</b> ${esc(R.naoDeve || "")}.</div>`;
  }
  const JUIZO = { acerto: "Exemplo real que acertou", atencao: "Exemplo real com ponto de atenção",
                  falha: "Exemplo real que falhou", guia: "Exemplo real de guia (orienta, não obriga)" };
  const JCURTO = { acerto: "acerto", atencao: "ponto de atenção", falha: "falha", guia: "orientação" };
  function casosMini(ids) {
    const cs = CASOS.filter(c => ids.includes(c.id)); if (!cs.length) return "";
    return `<div class="exemplos"><div class="regra"><b>O que normas reais ensinam sobre este tema</b> (fonte só pelo código):</div>` +
      cs.map(c => `<div class="exemplo ex-${c.juizo}">
        <div><span class="juizo j-${c.juizo}">${esc(JUIZO[c.juizo])}</span> <span class="ex">· fonte ${esc(c.fonte)}</span></div>
        <div>${esc(c.licao)}</div>
        <div><b>Para a sua escolha:</b> ${esc(c.uso)}</div>
        <a href="#" data-caso="${c.id}">Ver o trecho original e a análise</a></div>`).join("") + `</div>`;
  }

  T.disp = () => {
    const guia = E.modo === "orientar";
    const ap = D.dispositivos.filter(d => M.aplicavel(d, E) && !(guia && d.cap === "consequencias"));
    const probs = M.revisar(E).problemas.filter(p => p.dispId && p.nivel !== "dica");
    return `<h2>5. Dispositivos</h2>
    <div class="licao"><b>Toda regra tem seis partes:</b> o tipo (obriga, proíbe, permite, recomenda), o que se deve fazer, em que condição, quem manda, quem cumpre e quando. Sem as três primeiras, não há regra. Cada opção abaixo mostra essas partes numa ficha.</div>
    <p><b>Em cada tema, marque uma opção.</b> <span class="ex">${MODO_AULA ? "Decida tema por tema: a sua escolha é a sua posição na plenária." : "Não sabe por onde começar? Use o botão abaixo e depois ajuste."} As opções marcadas "com defeito" existem para você aprender: escolha uma e veja o problema logo abaixo dela. Com problema pendente, o arquivo não é gerado.</span></p>
    ${guia ? `<div class="cartao" style="border-color:var(--acento)">Você escolheu <b>Orientar</b> (passo 3). Guia não prevê descumprimento, apuração nem pena, por isso os temas de consequências não aparecem aqui. Para prever consequências, volte ao passo 3 e escolha "Regular".</div>` : ""}
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:6px">${MODO_AULA ? "" : `<button class="sec" id="recomendadas" title="Só nos temas ainda não decididos; o que você já escolheu fica como está">Marcar as opções recomendadas nos temas que faltam</button>`}<button class="sec" data-ir="final">Pular para o passo 6</button>
    <span class="ex">${ap.filter(d => E.selecoes[d.id] !== undefined).length} de ${ap.length} temas decididos.</span></div>
    ${D.capitulos.map(cap => {
      const ds = ap.filter(d => d.cap === cap.id); if (!ds.length) return "";
      return `<h3>${esc(cap.nome.charAt(0) + cap.nome.slice(1).toLowerCase())}</h3>` + ds.map(d => {
        const s = E.selecoes[d.id]; const v = (s === undefined || s === null) ? -1 : s; const vari = d.variantes[v];
        return `<div class="cartao" id="d-${d.id}"><b>${esc(d.titulo)}</b> <span class="ex">· base: ${esc(d.base)}</span>
          <div>${d.variantes.map((x, i) => `<label class="opcao ${v === i ? "sel" : ""}"><input type="radio" name="d_${d.id}" data-disp="${d.id}" value="${i}" ${v === i ? "checked" : ""}> <span>${esc(x.rotulo)} ${tipoBadge(x.tipo)}${x.risco ? ' <span class="ex" style="color:var(--laranja)">· com defeito, para aprender</span>' : ""}</span></label>`).join("")}
          <label class="opcao ${v === -1 ? "sel" : ""}"><input type="radio" name="d_${d.id}" data-disp="${d.id}" value="-1" ${v === -1 ? "checked" : ""}> <span class="ex">Não incluir</span></label></div>
          ${vari ? `<div class="texto-modelo">${esc(M.preencher(vari.caput, E))}${(vari.incisos || []).map((t, i) => "\n" + M.romano(i + 1) + " – " + esc(M.preencher(t, E))).join("")}${(vari.paragrafos || []).map((t, i, a) => "\n" + M.rotuloPar(i + 1, a.length) + " " + esc(M.preencher(t, E))).join("")}</div>
            ${probs.filter(p => p.dispId === d.id).map(p => `<div class="problema p-${p.nivel}"><b>${p.nivel === "erro" ? "Problema" : "Aviso"}:</b> ${esc(p.msg)}<small>${esc(p.fonte)}</small></div>`).join("")}
            <details class="mais"><summary>Ver a ficha desta regra${(d.casos || []).length ? " e exemplos reais" : ""}</summary>
            ${fichaHtml(Object.fromEntries(Object.entries(vari.ficha).map(([k, x]) => [k, M.preencher(String(x), E)])), vari.tipo)}
            ${casosMini(d.casos || [])}</details>` : ((d.casos || []).length ? `<details class="mais"><summary>Ver exemplos reais deste tema</summary>${casosMini(d.casos || [])}</details>` : "")}</div>`;
      }).join("");
    }).join("")}
    <h3>Um dispositivo seu</h3>
    <div class="cartao" id="d-livre"><div class="regra">Pode deixar em branco. Use este campo se a sua norma precisa de uma regra que não está nas opções acima. Escreva o <b>caput</b>, que é a frase principal do artigo (sem o "Art."), e diga quem deve cumprir e quando. A revisão do passo 7 confere o que você escrever.</div>
      <div style="margin:8px 0;display:flex;gap:8px;flex-wrap:wrap"><button class="sec" id="exLivre">Usar um exemplo bem feito</button><button class="sec" id="exLivreRuim">Usar um exemplo com erro</button>${E.livre.texto ? `<button class="sec" id="limpaLivre">Apagar</button>` : ""}</div>
      <label class="campo">Texto do caput</label><textarea data-l="texto" style="min-height:96px" placeholder="${esc(TX("livrePlaceholder", "Exemplo (só para ver, não entra na minuta): O discente que utilizar ferramenta de inteligência artificial generativa na elaboração da dissertação ou tese deverá declarar o uso na seção de metodologia, indicando a ferramenta e a finalidade."))}">${esc(E.livre.texto || "")}</textarea>
      <div class="linha"><div><label class="campo">Caráter</label><select data-l="tipo">${["obrigacao", "proibicao", "permissao", "recomendacao", "competencia", "direito", "consequencia"].map(t => `<option value="${t}" ${E.livre.tipo === t ? "selected" : ""}>${esc(D.tipos[t].nome)}</option>`).join("")}</select></div>
      <div><label class="campo">Capítulo</label><select data-l="cap">${D.capitulos.map(c => `<option value="${c.id}" ${E.livre.cap === c.id ? "selected" : ""}>${esc(c.nome.toLowerCase())}</option>`).join("")}</select></div></div>
      <div class="linha"><div><label class="campo">Destinatário</label><input type="text" data-l="destinatario" value="${esc(E.livre.destinatario || "")}" placeholder="Ex.: ${esc(TX("livreDestEx", "discente autor da dissertação ou tese"))}"></div>
      <div><label class="campo">Ocasião</label><input type="text" data-l="ocasiao" value="${esc(E.livre.ocasiao || "")}" placeholder="Ex.: ${esc(TX("livreOcasiaoEx", "na entrega da dissertação ou tese"))}"></div></div>
    </div>
    ${botoes("piso", "final")}`;
  };

  T.final = () => `<h2>6. Revisão e vigência</h2>
    <div class="licao"><b>Toda norma diz quando nasce e quando será revista.</b> A vigência tem de ser expressa (LC nº 95/1998, art. 8º; Decreto nº 12.002/2024, arts. 16 a 18), com prazo para a norma ser conhecida quando ela alcança toda a instituição ou toda a rede, e a Resolução exige revisão periódica das políticas de IA (art. 12, § 2º). Não use "revogam-se as disposições em contrário" (art. 15): se houver norma anterior, diga qual se revoga.</div>
    <div class="linha">
      <div><label class="campo">Rever a cada</label><select data-c="revisaoAnos">${[0, 1, 2, 3, 4].map(n => `<option value="${n}" ${Number(E.revisaoAnos) === n ? "selected" : ""}>${n === 0 ? "não prever revisão" : n + (n === 1 ? " ano" : " anos")}</option>`).join("")}</select></div>
      ${E.modo === "orientar" || E.instancia === "docente" ? "" : `<div><label class="campo">Entra em vigor</label><select data-c="vigenciaDias">${[[0, "na data da publicação"], [30, "30 dias após a publicação"], [60, "60 dias após a publicação"], [90, "90 dias após a publicação"]].map(([n, r]) => `<option value="${n}" ${Number(E.vigenciaDias) === n ? "selected" : ""}>${r}</option>`).join("")}</select></div>`}
    </div>
    ${E.modo === "orientar" || E.instancia === "docente" ? "" : `<label class="campo">Norma anterior que esta revoga (opcional)</label><input type="text" data-c="revoga" value="${esc(E.revoga || "")}" placeholder="Ex.: a Resolução nº 5/2025 deste Colegiado"><div class="ex">Se a instância já tem norma sobre uso de IA, escreva qual. A minuta gera a cláusula de revogação com a lista expressa (LC nº 95/1998, art. 9º). Mais de uma? Separe por ponto e vírgula.</div>`}
    <label class="campo">Quem assina</label><input type="text" data-c="signatario" value="${esc(E.signatario)}" placeholder="Ex.: Maria da Silva — ${esc(Object.assign({}, TX("signatarios", {}), {conselho:"Presidente do Conselho Universitário",reitoria:"Reitora",proreitoria:"Pró-Reitora de Pós-Graduação",ppg:"Presidente do Colegiado do Programa",curso:"Coordenadora do Curso",extensao:"Coordenadora do Programa de Extensão",docente:"Professora responsável pela disciplina"}, TX("signatarios", {}))[E.instancia]||"cargo")}">
    ${botoes("disp", "rev", "Revisar a minuta")}`;

  /* ---------- consertos sugeridos na revisão ---------- */
  const EX_LIVRE = "O discente que utilizar ferramenta de inteligência artificial generativa na elaboração da dissertação ou tese declarará o uso na seção de metodologia, indicando a ferramenta e a finalidade.";
  function textoVariante(d, i) {
    const v = d && d.variantes[i]; if (!v) return "";
    return M.preencher(v.caput, E) + (v.incisos || []).map((t, k) => "\n" + M.romano(k + 1) + " – " + M.preencher(t, E)).join("") +
      (v.paragrafos || []).map((t, k, a) => "\n" + M.rotuloPar(k + 1, a.length) + " " + M.preencher(t, E)).join("");
  }
  function conserto(p) {
    if (p.codigo === "GUIA_COM_PENA") return { opcoes: [{ rotulo: "Consertar: tirar o meu texto", depois: "(O seu dispositivo sai do guia.)", acao: () => { E.livre = { texto: "" }; } },
      { rotulo: "Consertar: transformar em norma (Regular)", depois: "(O texto passa a obrigar e proibir, e pode prever consequências.)", acao: () => { E.modo = "regular"; } }], passo: "disp", alvo: "livre" };
    // devolve { opcoes: [{rotulo, depois, acao}], nota, passo, alvo }
    const d = p.dispId && p.dispId !== "livre" ? M.dispositivo(p.dispId) : null;
    const atual = d ? d.variantes[E.selecoes[d.id]] : null;
    if (p.codigo === "CONFLITO_REDACAO" && p.dispId === "livre") return { opcoes: [{
        rotulo: "Consertar: acrescentar a ressalva ao meu texto",
        depois: (E.livre.texto || "").replace(/\.?\s*$/, "") + ", salvo nos usos de apoio permitidos nesta norma.",
        acao: () => { E.livre.texto = (E.livre.texto || "").replace(/\.?\s*$/, "") + ", salvo nos usos de apoio permitidos nesta norma."; } }],
      nota: "O seu texto proíbe ou desaconselha a redação com IA, mas outro artigo permite a revisão do texto. A ressalva deixa claro que a revisão continua permitida.", passo: "disp", alvo: "livre" };
    if (p.codigo === "DUPLICIDADE") return p.dispId === "livre"
      ? { opcoes: [{ rotulo: "Consertar: apagar o meu texto repetido", depois: "(Fica só o artigo que o app já montou.)", acao: () => { E.livre = { texto: "" }; } }], passo: "disp", alvo: "livre" }
      : { opcoes: d ? [{ rotulo: "Consertar: tirar este artigo repetido", depois: "(Fica só o artigo anterior.)", acao: () => { E.selecoes[d.id] = -1; } }] : [], passo: "disp", alvo: p.dispId };
    if (d && atual && atual.risco) {
      const opcoes = d.variantes.map((v, i) => ({ v, i })).filter(x => !x.v.risco).map(x => ({
        rotulo: "Consertar: " + x.v.rotulo.toLowerCase(), depois: textoVariante(d, x.i), acao: () => { E.selecoes[d.id] = x.i; } }));
      return { opcoes, passo: "disp", alvo: d.id,
        nota: opcoes.length > 1 ? "Há " + opcoes.length + " jeitos certos. Escolha um clicando no botão abaixo do texto que preferir." : "" };
    }
    if (p.codigo === "COMPETENCIA" && d) return { opcoes: [{ rotulo: "Consertar: tirar este artigo da norma", depois: "(O artigo sai. Proponha o tema à instância que tem competência para ele.)", acao: () => { E.selecoes[d.id] = -1; } }], passo: "quem" };
    if (p.dispId === "livre") {
      if (p.codigo === "REVOGACAO_GENERICA") return { opcoes: [], nota: "Escreva, no campo \"Um dispositivo seu\", a norma exata que se revoga, por exemplo: \"Fica revogada a Resolução nº 00/2025 deste Colegiado.\" Se não houver norma anterior, apague o texto.", passo: "disp", alvo: "livre" };
      const ML = TX("modeloLivre", { texto: EX_LIVRE, destinatario: "discente autor da dissertação ou tese", ocasiao: "na entrega da dissertação ou tese", rotulo: "sobre declaração de uso" });
      const opc = [{ rotulo: "Trocar o meu texto por este modelo", depois: ML.texto + "\n(Destinatário: " + ML.destinatario + ". Ocasião: " + ML.ocasiao + ".)",
        acao: () => { E.livre = Object.assign({}, E.livre, { texto: ML.texto, tipo: "obrigacao", destinatario: ML.destinatario, ocasiao: ML.ocasiao }); } }];
      if (p.codigo === "RECOMENDACAO_COM_PENA") opc.unshift({ rotulo: "Consertar: deixar só a recomendação", depois: "(O caráter fica \"Recomendação\". Apague do texto a pena, como \"sob pena de...\".)", acao: () => { E.livre.tipo = "recomendacao"; E.livre.texto = (E.livre.texto || "").replace(/,?\s*sob pena de[^.;]*/i, ""); } });
      return { opcoes: opc, passo: "disp", alvo: "livre", nota: "O modelo abaixo é " + ML.rotulo + " e substitui o seu texto inteiro. Se o seu artigo é sobre outro assunto, prefira corrigir você mesmo: diga quem cumpre, o que fazer e quando, sem palavras vagas." };
    }
    const G = {
      SEM_REVISAO: { opcoes: [{ rotulo: "Consertar: rever a cada 2 anos", depois: "Esta norma será revista a cada 2 anos ou quando houver alteração da política institucional ou das diretrizes nacionais.", acao: () => { E.revisaoAnos = 2; } }], passo: "final" },
      LICENCIATURA: { opcoes: [{ rotulo: "Consertar: incluir a formação docente", depois: textoVariante(M.dispositivo("licenciatura"), 0), acao: () => { E.selecoes.licenciatura = 0; } }], passo: "disp", alvo: "licenciatura" },
      SEM_FUNDAMENTO: { opcoes: [], nota: "Escreva no passo 1, campo \"Fundamento da competência\", o artigo do regimento que dá poder à sua instância. Ex.: \"o art. 12, inciso II, do Regimento Interno do Programa\". Se não souber, pergunte à secretaria.", passo: "quem" },
      PISO_BASICA: { opcoes: [], nota: TX("pisoConserto", ""), passo: "disp" },
      ART27_PRINCIPIOS: { opcoes: [], nota: "No passo 5, inclua os temas que cobrem o que falta: \"Declaração de uso\" (transparência e integridade), \"Responsabilidade intelectual e autoria\" (autoria e responsabilidade), \"Dados pessoais e sensíveis\" (proteção de direitos).", passo: "disp" },
      CONFLITO_REDACAO: { opcoes: [
          { rotulo: "Consertar: recomendar, ressalvando os usos de apoio", depois: textoVariante(M.dispositivo("recomenda_sancao"), 1), acao: () => { E.selecoes.recomenda_sancao = 1; } },
          { rotulo: "Consertar: proibir, ressalvando os usos de apoio", depois: textoVariante(M.dispositivo("recomenda_sancao"), 2), acao: () => { E.selecoes.recomenda_sancao = 2; } }],
        nota: "Os dois artigos precisam dizer a mesma coisa: a revisão do texto com IA é permitida; a redação do texto, não.", passo: "disp", alvo: "recomenda_sancao" },
      CONFLITO_PROVA: { opcoes: [{ rotulo: "Consertar: dizer quem apura e como", depois: textoVariante(M.dispositivo("consequencias"), 0), acao: () => { E.selecoes.consequencias = 0; } }], passo: "disp", alvo: "consequencias" },
      DUPLICIDADE: { opcoes: [{ rotulo: "Consertar: apagar o meu texto repetido", depois: "(Fica só o artigo que o app já montou.)", acao: () => { E.livre = { texto: "" }; } }], passo: "disp", alvo: "livre" },
      PUBLICO_SEM_REGRA: { opcoes: [], nota: TX("publicoConserto", null) || "No passo 5, os temas \"O papel do orientador\", \"Quando o professor usa IA\", \"Sigilo nas bancas\" e \"Uso de IA nas rotinas administrativas\" dirigem-se a públicos diferentes do discente. Ou desmarque o público no passo 1, se a norma não for para ele.", passo: "disp" },
      REMISSAO_SEM_ALVO: { opcoes: [{ rotulo: "Consertar: incluir o capítulo de consequências", depois: textoVariante(M.dispositivo("consequencias"), 0), acao: () => { E.selecoes.consequencias = 0; } }], passo: "disp", alvo: "consequencias" },
      VAZIA: { opcoes: [], nota: "No passo 5, marque ao menos uma opção em algum tema.", passo: "disp" },
      GUIA_NAO_OBRIGA: { opcoes: [], nota: "Nada a fazer, se você quer só orientar. Para obrigar, volte ao passo 3 e escolha \"Regular\".", passo: "modo" },
      VIGENCIA_IMEDIATA: { opcoes: [{ rotulo: "Consertar: entrar em vigor 30 dias após a publicação", depois: "Esta norma entra em vigor após decorridos 30 dias de sua publicação.", acao: () => { E.vigenciaDias = 30; } }], passo: "final" },
      SEM_REVOGACAO: { opcoes: [], nota: "Se existe norma anterior sobre o mesmo assunto, escreva qual no passo 6, campo \"Norma anterior que esta revoga\". Se não existe, ignore esta dica.", passo: "final" },
      INICIATIVA: { opcoes: [], nota: "No passo 1, campo \"Quem propõe esta norma\", diga quem apresentou a proposta e confira no regimento se ele pode propor sobre o assunto.", passo: "quem" },
      ESCOPO_DISCIPLINA: { opcoes: [], nota: "Escreva no passo 1 o nome da disciplina (ex.: \"Disciplina Educação Ambiental\"). Se a regra é para o programa inteiro, volte ao início e escolha \"Para a instituição\" e o colegiado do programa.", passo: "quem" },
      APURACAO_FORA_DOCENTE: { opcoes: [{ rotulo: "Consertar: o docente examina", depois: "Quem acompanha a norma: o docente responsável", acao: () => { E.chefia = "o docente responsável"; } }], nota: "O docente pode encaminhar o caso à coordenação, mas quem examina no plano de ensino é ele.", passo: "quem" },
      GRUPO_SEM_COMPETENCIA: { opcoes: [{ rotulo: "Consertar: transformar em guia", depois: "(O texto passa a orientar e recomendar, sem obrigar nem punir.)", acao: () => { E.modo = "orientar"; } }], nota: "Ou proponha a norma ao colegiado do programa: no passo 1, troque o nome do órgão pelo colegiado.", passo: "modo" },
      GUIA_COM_PENA: { opcoes: [{ rotulo: "Consertar: tirar o meu texto", depois: "(O seu dispositivo sai do guia.)", acao: () => { E.livre = { texto: "" }; } }, { rotulo: "Consertar: transformar em norma (Regular)", depois: "(O texto passa a obrigar e proibir, e pode prever consequências.)", acao: () => { E.modo = "regular"; } }], passo: "disp", alvo: "livre" },
      DECLARACAO_SEM_OBRIGACAO: { opcoes: [{ rotulo: "Consertar: obrigar a declarar", depois: textoVariante(M.dispositivo("declaracao"), 0), acao: () => { E.selecoes.declaracao = 0; } }], passo: "disp", alvo: "declaracao" },
      CONFLITO_PROIBICAO_TOTAL: { opcoes: [{ rotulo: "Consertar: proibir só na análise e nas conclusões", depois: textoVariante(M.dispositivo("usos_reservados"), 0), acao: () => { E.selecoes.usos_reservados = 0; } }], passo: "disp", alvo: "usos_reservados" },
      DIAGNOSTICO_VAZIO: { opcoes: [], nota: "No passo 2, escreva em poucas linhas o problema que a norma resolve.", passo: "diag" },
      ESFERA: { opcoes: [], nota: TX("esferaConserto", "Nada a consertar. Só confira as regras de redação do seu estado ou do estatuto da instituição."), passo: null }
    };
    const LIVRE_V = { SANCAO_FORA_COMPETENCIA: "Troque a pena por remissão: \"O descumprimento será comunicado à coordenação, para apuração nos termos do regime disciplinar do Regimento Geral.\"",
      DADOS_PESSOAIS_LEI: "Remeta à lei: \"O tratamento de dados pessoais observará a Lei nº 13.709, de 14 de agosto de 2018 (LGPD)\", e diga só o procedimento local.",
      AUTORIA_LEI: "Não decida quem é o dono da obra. Exija a declaração do uso e remeta à Lei nº 9.610, de 19 de fevereiro de 1998.",
      RESERVA_LEGAL: "Em vez de criar cargo ou pagamento, designe servidores que já existem: \"A Reitoria designará, entre os servidores...\"",
      INOVACAO_SEM_BASE: "Indique a norma que este artigo regulamenta (\"conforme a Resolução nº ... do Conselho\") ou leve a regra ao colegiado competente.",
      COMPETENCIA_ALHEIA: "Troque \"Compete ao órgão superior\" por uma proposta: \"A Coordenação proporá ao Conselho...\".",
      SISTEMA_ALHEIO: "Limite o alcance às escolas do sistema municipal de ensino.",
      REMISSAO_VAGA: "Troque \"anterior\", \"seguinte\", \"acima\" pelo número do dispositivo, por exemplo \"no art. 3º\".",
      SIGLA_SEM_EXPLICACAO: "Na primeira vez, escreva por extenso e ponha a sigla entre parênteses: \"Projeto Pedagógico de Curso (PPC)\".",
      NUMERO_ALGARISMO: "Escreva o número por extenso: \"quinze dias\", \"dez por cento\"." };
    if (LIVRE_V[p.codigo]) return { opcoes: [], nota: LIVRE_V[p.codigo], passo: "disp", alvo: "livre" };
    return G[p.codigo] || { opcoes: [], passo: "disp" };
  }
  function cartaoProblema(p, i) {
    const c = conserto(p);
    const nome = p.nivel === "erro" ? "Problema" : p.nivel === "aviso" ? "Aviso" : "Dica";
    const nPasso = c.passo ? PASSOS.findIndex(x => x[0] === c.passo) + 1 : 0;
    return `<div class="problema p-${p.nivel}"><b>${nome}${p.art ? " no " + esc(p.art.replace(/\.$/, "")) : ""}:</b> ${esc(p.msg)}${p.fonte && p.fonte !== "—" ? `<small>${esc(p.fonte)}</small>` : ""}
      ${p.texto ? `<div class="regra"><b>Como está:</b></div><div class="texto-modelo">${esc(p.texto)}</div>` : ""}
      ${c.nota ? `<div class="regra"><b>O que fazer:</b> ${esc(c.nota)}</div>` : ""}
      ${c.opcoes.map((o, k) => `<div class="regra"><b>${c.opcoes.length > 1 ? "Jeito " + (k + 1) + ":" : "Como poderia ficar:"}</b></div>
        <div class="texto-modelo" style="border-color:var(--verde)">${esc(o.depois)}</div>
        <button class="prim" data-conserto="${i}" data-opcao="${k}">${esc(o.rotulo)}</button>`).join("")}
      ${c.passo ? `<div style="margin-top:8px"><button class="sec" data-ir="${c.passo}" data-alvo="${esc(c.alvo || "")}">Corrigir eu mesmo no passo ${nPasso}</button></div>` : ""}
    </div>`;
  }

  T.rev = () => {
    const { problemas } = M.revisar(E);
    const ord = { erro: 0, aviso: 1, dica: 2 }; problemas.sort((a, b) => ord[a.nivel] - ord[b.nivel]);
    const n = k => problemas.filter(p => p.nivel === k).length;
    return `<h2>7. Revisão do legislador</h2>
    <div class="licao"><b>Como revisar.</b> Leia cada cartão de cima para baixo. Ele mostra o artigo <b>como está</b>, explica o defeito e mostra <b>como poderia ficar</b>. Clique no botão azul <b>Consertar</b> para o app trocar pela redação correta. Se preferir escrever, clique em <b>Corrigir eu mesmo</b>: o app abre o passo certo e mostra um botão para voltar aqui. A lista se atualiza sozinha. <i>A revisão procura defeitos conhecidos; ela não garante que um texto escrito por você esteja certo. Leia a minuta inteira antes de levar.</i><br>
    <span style="color:var(--vermelho)">■</span> <b>Problema:</b> resolva antes de levar ao colegiado (contraria a Resolução, a técnica ou falta parte essencial). <span style="color:var(--laranja)">■</span> <b>Aviso:</b> vale corrigir, mas não impede. <span style="color:var(--acento)">■</span> <b>Dica:</b> sugestão.</div>
    <p><b>${n("erro")}</b> problema(s), <b>${n("aviso")}</b> aviso(s), <b>${n("dica")}</b> dica(s).</p>
    ${problemas.length ? [["validade", "Ficha de validade: competência, iniciativa e hierarquia", "Uma norma bem redigida não é, por isso, válida. Aqui o app confere se a instância pode fazer o que o texto faz, se a matéria não é reservada à lei e quem propõe."],
        ["tecnica", "Técnica legislativa (LC nº 95/1998)", "Como a norma se escreve: articulação, clareza, precisão, vigência e revogação."],
        ["conteudo", "Conteúdo: Resolução CNE/CP nº 1/2026 e quadro teórico", "O que a norma diz: piso nacional, vedações e tipos de prescrição."]]
      .map((g, k) => [g, k, Math.min(3, ...problemas.filter(p => (p.grupo || "conteudo") === g[0]).map(p => ord[p.nivel]))])
      .sort((x, y) => x[2] - y[2] || x[1] - y[1]).map(x => x[0])
      .map(([g, tit, sub]) => { const l = problemas.map((p, i) => [p, i]).filter(([p]) => (p.grupo || "conteudo") === g); return l.length ? `<h3 style="margin-top:18px">${esc(tit)}</h3><div class="ex">${esc(sub)}</div>` + l.map(([p, i]) => cartaoProblema(p, i)).join("") : ""; }).join("") : `<div class="cartao">Nenhum dos defeitos que o app sabe procurar foi encontrado. Siga para o passo 8 e leia a minuta inteira.</div>`}
    ${botoes("final", "minuta", "Ver a minuta")}`;
  };

  T.minuta = () => {
    const { minuta: m, problemas } = M.revisar(E);
    const marcados = new Set(problemas.filter(p => p.nivel === "erro" && p.art).map(p => p.art));
    const nErros = problemas.filter(p => p.nivel === "erro").length;
    const bl = M.blocos(m);
    const corpo = `<div class="minuta" id="doc">
      <p class="epi">${esc(m.epigrafe)}</p>
      ${m.ementa ? `<p class="ementa">${esc(m.ementa)}</p>` : ""}
      ${m.preambulo ? `<p>${esc(m.preambulo)}</p>` : ""}
      ${bl.map(b => `<p class="cap">${esc(b.rotulo)}</p>` + b.artigos.map(a => `<div class="art ${marcados.has(a.rotulo) ? "marca" : ""}" id="art-${a.n}">
          <div><b>${esc(a.rotulo)}</b> ${esc(a.caput)}</div>
          ${a.incisos.map((t, i) => `<div class="sub">${M.romano(i + 1)} – ${esc(t)}</div>`).join("")}
          ${a.paragrafos.map((t, i) => `<div class="sub">${esc(M.rotuloPar(i + 1, a.paragrafos.length))} ${esc(t)}</div>`).join("")}
          ${E.verTipos ? `<div class="meta nao-doc">${tipoBadge(a.tipo)} de onde veio: ${esc(a.origem)}${(a.casos || []).length ? " · exemplos reais: " + [...new Map(a.casos.map(id => CASOS.find(x => x.id === id)).filter(Boolean).map(c => [c.fonte + c.juizo, c])).values()].map(c => `<a href="#" data-caso="${c.id}">${esc(c.fonte)} (${esc(JCURTO[c.juizo])})</a>`).join(", ") : ""}${marcados.has(a.rotulo) ? ' · <b style="color:var(--vermelho)">ver revisão</b>' : ""}</div>` : ""}
        </div>`).join("")).join("")}
      <p style="margin-top:28px">${esc(E.signatario || "[Nome e cargo da autoridade signatária]")}</p>
    </div>`;
    return `<h2>8. A minuta</h2>
    <div class="nao-imprime" style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0">
      <button class="prim" id="baixar" title="${nErros ? "Conserte os problemas no passo 7 para gerar o arquivo" : "Arquivo .docx: abre no Word e no Google Docs"}" ${nErros ? "disabled" : ""}>Baixar o arquivo (.docx)</button>
      <button class="sec" id="copiar" ${nErros ? "disabled" : ""}>Copiar o texto</button>
      <button class="sec" onclick="window.print()">Imprimir ou salvar em PDF</button>
      <label class="opcao"><input type="checkbox" id="verTipos" ${E.verTipos ? "checked" : ""}> mostrar tipo e origem de cada artigo</label>
    </div>
    <p class="ex nao-imprime dica-pdf">No celular: Compartilhar ou Imprimir → Salvar como PDF.</p>
    ${!problemas.filter(p => p.nivel === "erro").length && problemas.filter(p => p.nivel === "aviso").length ? `<div class="problema p-aviso nao-imprime">${problemas.filter(p => p.nivel === "aviso").length} aviso(s) pendente(s): ${esc(problemas.filter(p => p.nivel === "aviso").map(p => (p.msg.length > 80 ? p.msg.slice(0, 80) + "…" : p.msg)).join(" · "))}. <button class="sec" data-ir="rev">Ver no passo 7</button></div>` : ""}
    ${problemas.filter(p => p.nivel === "erro").length ? `<div class="problema p-erro"><b>Minuta com ${nErros} problema(s) pendente(s): o arquivo e a cópia só são liberados depois do conserto.</b> ${esc(problemas.filter(p => p.nivel === "erro").map(p => (p.art ? p.art.replace(/\.$/, "") + ": " : "") + (p.msg.length > 90 ? p.msg.slice(0, 90) + "…" : p.msg)).join(" · "))}${marcados.size ? " (" + marcados.size + " artigo(s) marcado(s) em vermelho abaixo)" : ""}. <button class="sec nao-imprime" data-ir="rev">Ver e consertar no passo 7</button></div>` : ""}
    ${quadroPublicos(m)}
    ${corpo}
    <div class="licao nao-imprime"><b>E agora?</b> 0) Clique em "Baixar o arquivo (.docx)": ele abre no Word e no Google Docs e leva tudo ("Copiar" leva só o texto da minuta). 1) No arquivo, preencha o número e a data na primeira linha e troque qualquer dado de exemplo. 2) Leve o arquivo à reunião da sua instância: ele traz a minuta, a ficha de tipificação, a conformidade com a Resolução e a nota justificativa. 3) Para mudar algo, volte a qualquer passo pela barra lá em cima; o que você preencheu fica guardado neste computador.</div>
    <p class="aviso-fixo">Minuta de apoio, sem valor jurídico. O arquivo .docx (Word ou Google Docs) traz também a ficha de tipificação, a ficha de conformidade com a Resolução e a nota justificativa.</p>
    ${botoes("rev", null)}`;
  };

  function quadroPublicos(m) {
    const r = M.publicosDaMinuta(m);
    return `<div class="cartao nao-imprime"><b>O que esta norma pede de cada um</b> <span class="ex">(classificação aproximada, pelo destinatário de cada artigo; clique num artigo para conferir)</span>
      <table class="ficha">${D.publicos.map(p => `<tr><td>${esc(p.nome)}</td><td>${r[p.id].length ? r[p.id].map(a => `<span style="white-space:nowrap;display:inline-block;margin:1px 6px 1px 0"><a href="#art-${a.n}">${esc(a.rotulo)}</a> ${tipoBadge(a.tipo)}</span>`).join("") : `<span style="color:var(--laranja)">nenhum artigo${(E.publicos || []).includes(p.id) ? " — e você marcou este público" : ""}</span>`}</td></tr>`).join("")}</table></div>`;
  }
  T.casos = () => `<h2>Casos do acervo</h2>
    <div class="licao">Dispositivos de normas reais de instituições brasileiras, a maioria anterior à Resolução CNE/CP nº 1/2026. Cada um aparece só pelo código da fonte. Para ver o original, abra o caso.</div>
    ${["acerto", "atencao", "falha", "guia"].map(j => {
      const cs = CASOS.filter(c => c.juizo === j); if (!cs.length) return "";
      return `<h3 class="juizo j-${j}">${{ acerto: "Acertos", atencao: "Pontos de atenção", falha: "Falhas", guia: "Orientação, não norma" }[j]}</h3>` +
        cs.map(c => `<div class="cartao caso" data-caso="${c.id}"><b>Fonte ${esc(c.fonte)}</b> ${tipoBadge(c.tipo)}<div class="regra">${esc(c.licao)}</div><div class="regra"><b>Para a sua escolha:</b> ${esc(c.uso || "")}</div></div>`).join("");
    }).join("")}
    <p class="ex"><a href="#" data-ir="metodo">Por que só o código?</a></p>
    ${botoes("inicio", null)}`;

  T.caso = () => {
    const c = CASOS.find(x => x.id === E.casoAtual); if (!c) return T.casos();
    return `<h2>Caso ${esc(c.id)}</h2>
    <p><span class="juizo j-${c.juizo}">${esc({ acerto: "acerto", atencao: "ponto de atenção", falha: "falha", guia: "orientação" }[c.juizo])}</span> ${tipoBadge(c.tipo)}</p>
    <div class="texto-modelo">${esc(c.texto)}</div>
    <div class="licao"><b>O que ensina.</b> ${esc(c.licao)}<br><b>Para a sua escolha:</b> ${esc(c.uso || "")}</div>
    <div class="cartao"><b>Ficha do caso</b> <span class="ex">(classificação da base de pesquisa)</span>
      <table class="ficha">
        <tr><td>Caráter na base</td><td>${esc(c.carater_base)}</td></tr>
        <tr><td>Conteúdo</td><td>${esc(c.acao)}</td></tr>
        <tr><td>Condição</td><td>${esc(c.condicao || "—")}</td></tr>
        <tr><td>Destinatário</td><td>${esc(c.destinatario || "—")}</td></tr>
        <tr><td>Ocasião</td><td>${esc(c.ocasiao || "—")}</td></tr>
        ${c.consequencia ? `<tr><td>Consequência</td><td>${esc(c.consequencia)}</td></tr>` : ""}
        <tr><td>Localização</td><td>${esc((c.localizacao || []).join("; "))}</td></tr>
      </table></div>
    <p class="ex">Consultar o original: <a href="${esc(c.original)}" target="_blank">${esc(c.fonte)}</a> (abre a transcrição completa da fonte).</p>
    <div class="botoes"><button class="sec" data-ir="casos">Todos os casos</button>${E.voltarPara ? `<button class="prim" data-ir="${E.voltarPara}">Voltar ao passo</button>` : ""}</div>`;
  };

  T.metodo = () => `<h2>Nota de método</h2>
    <div class="cartao">
    <p><b>Onde e quando.</b> O Minuta, Mary! foi construído em São Cristóvão, Sergipe, na Universidade Federal de Sergipe (UFS), em novembro de 2026, para o curso de regulação da inteligência artificial no ensino superior oferecido aos alunos do Programa de Pós-Graduação em Desenvolvimento e Meio Ambiente (PRODEMA/UFS). Concepção de Itamar Freitas. Realização: IAEduca.</p>
    <p><b>Por que este app, e por que agora.</b> A Resolução CNE/CP nº 1/2026 manda cada instituição de ensino superior ter política própria de uso de IA (art. 27) e dá doze meses para a adequação (art. 46). Universidades, programas e cursos vão escrever regras agora. As que já existiam, quase todas anteriores à Resolução, repetem os mesmos defeitos: em 61 de 66 documentos analisados há obrigação sem consequência indicada, e são comuns os gatilhos vagos e a mistura de conselho com regra. A margem que a norma nacional deixa às instituições é legítima, mas tem um custo quando o estudante só descobre o critério no momento da avaliação: o que é um uso "relevante", que peso tem um detector, quem revisa uma classificação automática e em que prazo. O app existe para que essas regras sejam escritas com clareza, conhecidas antes da entrega e discutidas por quem vai cumpri-las.</p>
    <p><b>Como foi feito, em seis passos.</b></p>
    <ol>
      <li><b>Procurar antes de construir.</b> Varremos os grandes repositórios abertos (GitHub, GitLab, Codeberg) atrás de apps que redigem leis e normas. Nenhum monta uma minuta sem IA a partir de um acervo, e nenhum ensina a reconhecer o tipo de cada prescrição. Por isso o app foi escrito do zero, aproveitando ideias, não código.</li>
      <li><b>Ler as normas que já existem.</b> Reunimos 78 documentos de instituições brasileiras sobre IA, quase todos anteriores à Resolução de 2026, e analisamos uma a uma as suas 1.527 disposições sobre o tema. O estudo está no artigo de Itamar Freitas "Regulação e orientação do uso da inteligência artificial no trabalho historiográfico: agentes, práticas e instrumentos". Dali saíram os acertos e os erros mais comuns que o app ensina a evitar: obrigação sem quem cumpra, pena com gatilho vago, recomendação com punição, proibição que não diz em quê.</li>
      <li><b>Construir o quadro teórico.</b> Do confronto entre Baldwin, Cave e Lodge (o que é regular), Hood e Margetts (com que meios: informar, mandar, financiar, organizar) e G. H. von Wright (as partes de uma prescrição: caráter, conteúdo, condição, autoridade, destinatário, ocasião) nasceram as sete perguntas do estudo e a ficha que acompanha cada artigo no passo 5.</li>
      <li><b>Pôr a Resolução no centro.</b> A Resolução CNE/CP nº 1/2026 foi lida artigo por artigo e separada em vedado, obrigatório, facultado e deixado à instituição. As dúvidas que ela abre na pós-graduação estão em dois ensaios de Itamar Freitas escritos para o curso: "A regulação do uso de inteligência artificial na pós-graduação" (o uso "relevante", o glossário que prescreve, o detector na apuração) e "Lacunas, ambiguidades e contradições nas regras de uso da IA na pós-graduação" (o que falta, o que admite duas leituras e o que se contradiz no texto).</li>
      <li><b>Escrever como se escreve uma norma.</b> A numeração e a estrutura seguem a Lei Complementar nº 95/1998 e o Decreto nº 12.002/2024. O decreto obriga a administração federal; para instituições estaduais e privadas, vale como boa prática.</li>
      <li><b>Testar com quem vai usar.</b> Uma bateria de testes congelada antes de rodar; 300 dúvidas reais de estudantes, professores e gestores, vindas do app irmão "Pode isso, Jane?"; testes como usuário leigo, no computador e no celular; e avaliadores independentes de uso e de aparência.</li>
    </ol>
    <p><b>Textos que fundamentam o app.</b></p>
    <ul>
      <li>FREITAS, Itamar. Regulação e orientação do uso da inteligência artificial no trabalho historiográfico: agentes, práticas e instrumentos. Texto apresentado na palestra “Inteligência Artificial e Integridade Acadêmica: como utilizar ferramentas de IA de forma crítica, ética e metodologicamente adequada nas diferentes etapas da elaboração de dissertações”, Mestrado Profissional em Rede Nacional em Gestão e Regulação de Recursos Hídricos (ProfÁgua), Universidade Federal de Roraima. Boa Vista, 21 out. 2026. Disponível em: <a href="https://iaeduca.online/textos/regulacao-ia-trabalho-historiografico/" target="_blank" rel="noopener">https://iaeduca.online/textos/regulacao-ia-trabalho-historiografico/</a>. Acesso em: 26 nov. 2026.</li>
      <li>FREITAS, Itamar. A regulação do uso de inteligência artificial na pós-graduação. Ensaio apresentado no Curso IA e Regulamentação no Ensino Superior, Programa de Pós-Graduação em Desenvolvimento e Meio Ambiente, Universidade Federal de Sergipe. São Cristóvão, 25 nov. 2026. Disponível em: <a href="https://iaeduca.online/textos/regulacao-ia-pos-graduacao/" target="_blank" rel="noopener">https://iaeduca.online/textos/regulacao-ia-pos-graduacao/</a>. Acesso em: 26 nov. 2026.</li>
      <li>FREITAS, Itamar. Lacunas, ambiguidades e contradições nas regras de uso da IA na pós-graduação. Ensaio apresentado no Curso IA e Regulamentação no Ensino Superior, Programa de Pós-Graduação em Desenvolvimento e Meio Ambiente, Universidade Federal de Sergipe. São Cristóvão, 25 nov. 2026. Disponível em: <a href="https://iaeduca.online/textos/lacunas-ambiguidades-contradicoes-ia/" target="_blank" rel="noopener">https://iaeduca.online/textos/lacunas-ambiguidades-contradicoes-ia/</a>. Acesso em: 26 nov. 2026.</li>
    </ul>
    <p><b>Quatro trilhas.</b> Na primeira tela, duas perguntas levam a quatro caminhos: educação básica ou superior; norma para a instituição ou para a sala de aula. Cada trilha tem os seus temas, os seus modelos de artigo e a sua bateria de testes; a revisão e a técnica legislativa são as mesmas. Na educação básica, os temas seguem o que a Resolução reserva a crianças e adolescentes (arts. 17 a 24): uma regra para cada etapa, as famílias informadas, os dados de menores protegidos e nenhuma decisão ou nota entregue à máquina. As dúvidas de estudantes, professores, gestores e famílias da educação básica reunidas no "Pode isso, Jane?" serviram de teste.</p>
    <p><b>Alterar uma norma que já existe.</b> Desde a versão 1.6, a pedido da advogada Clara, o app também faz a norma que altera outra, como manda a Lei Complementar nº 95/1998 (art. 12): cola-se a norma vigente, marca-se o que muda e o app numera os acréscimos sem renumerar o resto (art. 4º-A), põe "(NR)" e revoga com lista expressa. O texto compilado sai junto, para conferir.</p>
    <p><b>Pós-graduação stricto sensu.</b> Desde a versão 1.8, o app lê também a Portaria CAPES nº 494, de 10 de dezembro de 2026: defesa oral sem IA na arguição, literacia em IA para os pós-graduandos, declaração de todo uso de sistemas de IA no trabalho, vedação de conteúdo oculto e de IA como autora, detector só como triagem e parecer humano. Programas têm 180 dias, até 12/06/2027, para se adequar (art. 42), prazo mais curto que o da Resolução CNE/CP nº 1/2026. <a href="normas/portaria_capes_494_2026.html" target="_blank" rel="noopener">Texto integral da Portaria</a>.</p>
    <p><b>Os casos.</b> As normas do acervo aparecem como exemplos reais, não como modelos. Para não constranger quem as escreveu, cada exemplo é identificado só pelo código da fonte (F02, F29 etc.), com o critério que o torna acerto ou falha. Quem quiser pode consultar o original a partir do código. Os defeitos apontados são de estrutura, não de intenção.</p>
    <p><b>Limites.</b> A minuta é de apoio e não tem valor jurídico; a redação final cabe à instância competente. A revisão automática procura defeitos conhecidos e não garante que um texto escrito por você esteja certo. As trilhas da educação básica são novas e estão em teste: avise se algo não servir à sua escola.</p>
    <p><b>Declaração de uso de IA.</b> O app não usa inteligência artificial, e o que você escreve fica só no seu aparelho. Ele conta apenas quantas visitas recebe e quantas minutas são montadas, sem cookies e sem nada do que você escreve. Na construção, usamos o Claude (Anthropic) para desenhar, programar e redigir, e o Codex (OpenAI) em tarefas mecânicas e como testador independente. A concepção, o acervo, o quadro teórico e as decisões são de Itamar Freitas.</p>
    </div>${botoes("inicio", null)}`;


  /* ---------- alterar uma norma vigente (LC nº 95/1998, art. 12) ---------- */
  const AL = window.Alterar;
  const EX_NORMA = ["RESOLUÇÃO Nº 5, DE 10 DE MARÇO DE 2025", "Dispõe sobre o uso de inteligência artificial no Programa.",
    "O COLEGIADO DO PROGRAMA, no uso de suas atribuições, RESOLVE:",
    "Art. 1º Esta Resolução dispõe sobre o uso de ferramentas de inteligência artificial no âmbito do Programa.",
    "Art. 2º É permitido o uso de inteligência artificial como apoio às seguintes", "tarefas, desde que declarado:",
    "I – revisão gramatical do texto;", "II – tradução de resumos;", "III – organização de referências.",
    "Parágrafo único. O uso não declarado será apurado pela Coordenação.",
    "Art. 3º O discente declarará o uso de inteligência artificial:", "I – na seção de metodologia;", "II – no formulário de depósito, indicando:",
    "a) a ferramenta;", "b) a finalidade;", "III – na apresentação oral, quando houver;", "IV – no relatório anual.",
    "Art. 4º A banca verificará a declaração.", "§ 1º A banca poderá pedir esclarecimentos.", "§ 2º O parecer registrará o resultado da verificação.",
    "Art. 5º Compete à Coordenação divulgar esta Resolução.", "Art. 6º Esta Resolução será revista a cada dois anos.",
    "Art. 7º Os casos omissos serão resolvidos pelo Colegiado.", "Art. 8º Esta Resolução entra em vigor na data de sua publicação."].join("\n");
  const ALT = () => { if (!E.alteracao) E.alteracao = { norma: "", texto: "", mudancas: {}, acrescimos: [] }; E.alteracao.mudancas = E.alteracao.mudancas || {}; E.alteracao.acrescimos = E.alteracao.acrescimos || []; return E.alteracao; };
  const OPC_ACR = {
    art: [["art", "um artigo depois deste"], ["par", "um parágrafo neste artigo"], ["inc", "um inciso no caput"]],
    inc: [["inc", "um inciso depois deste"], ["ali", "uma alínea neste inciso"]],
    ali: [["ali", "uma alínea depois desta"]],
    par: [["par", "um parágrafo depois deste"], ["inc", "um inciso neste parágrafo"]]
  };
  const NOME_ACR = { art: "artigo", par: "parágrafo", inc: "inciso", ali: "alínea" };
  function linhaDisp(L, o, tipo, rot, id, nivelRec) {
    const alt = ALT(), R = AL.rotulos;
    const acrescer = `<select class="acr" data-acresc="${esc(id)}" aria-label="Acrescentar depois de ${esc(rot)}"><option value="">＋ acrescentar</option>${OPC_ACR[tipo].map(([v, n]) => `<option value="${v}">${n}</option>`).join("")}</select>`;
    const rec = `style="margin-left:${nivelRec * 18}px"`;
    if (o.novo) {
      const k = L.acDe[o.id];
      return `<div class="disp-alt novo" ${rec}><div><b>${esc(rot)}</b> <span class="selo-novo">acrescido</span> <button class="sec mini" data-acrem="${k}">tirar</button></div>
        <textarea data-ac="${k}" rows="2" placeholder="Texto do novo ${NOME_ACR[tipo] || "dispositivo"}">${esc(o.novoTexto || "")}</textarea>${acrescer}</div>`;
    }
    if (o.revogado) return `<div class="disp-alt" ${rec}><b>${esc(rot)}</b> <span class="ex">(revogado antes)</span></div>`;
    const m = alt.mudancas[id] || (tipo === "art" ? alt.mudancas[id + ".cap"] : null) || {};
    const acao = m.acao || "manter";
    const txt = tipo === "art" ? o.caput.texto : o.texto;
    return `<div class="disp-alt ${acao !== "manter" ? "mexe" : ""}" ${rec}>
      <div class="disp-linha"><span class="disp-txt ${acao === "revogar" ? "riscado" : ""}"><b>${esc(rot)}</b> ${esc(txt)}</span>
      <span class="disp-ctl"><select class="acao" data-mudacao="${esc(id)}" data-tipo="${tipo}" aria-label="O que fazer com ${esc(rot)}">${[["manter", "manter"], ["redacao", tipo === "art" ? "nova redação do caput" : "nova redação"], ["revogar", tipo === "art" ? "revogar o artigo" : "revogar"]].map(([v, n]) => `<option value="${v}" ${acao === v ? "selected" : ""}>${n}</option>`).join("")}</select>${acrescer}</span></div>
      ${acao === "redacao" ? `<textarea data-mud="${esc(tipo === "art" ? id + ".cap" : id)}" rows="2" placeholder="Nova redação">${esc(m.texto || "")}</textarea>` : ""}</div>`;
  }
  T.alterar = () => {
    const alt = ALT(), inst = M.instancia(E.instancia), R = AL.rotulos;
    const L = AL.aplicar(E, true);
    const nInc = Object.keys(L.dispositivos).filter(k => /\.inc[^.]*$/.test(k)).length, nPar = Object.keys(L.dispositivos).filter(k => /\.par[^.]*$/.test(k)).length;
    let lista = "";
    for (const a of L.artigos) {
      lista += a.extras.map(x => `<div class="ex" style="margin-top:10px">${esc(x)}</div>`).join("");
      lista += `<div class="art-alt">` + linhaDisp(L, a.novo ? { novo: true, id: a.id, novoTexto: a.caput.novoTexto } : a, "art", R.rotArt(a), a.id, 0);
      if (!a.revogado && !(alt.mudancas[a.id] && alt.mudancas[a.id].acao === "revogar")) {
        const incs = (lst, nv) => lst.forEach(i => { lista += linhaDisp(L, i, "inc", R.rotInc(i) + " –", i.id, nv); i.alis.forEach(l => { lista += linhaDisp(L, l, "ali", R.rotAli(l), l.id, nv + 1); }); });
        incs(a.incs, 1);
        a.pars.forEach(p => { lista += linhaDisp(L, p, "par", R.rotPar(p), p.id, 1); incs(p.incs, 2); });
      }
      lista += `</div>`;
    }
    return `<h2>Alterar uma norma vigente</h2>
    <div class="licao"><b>Alterar não é reescrever.</b> Quando a norma já existe e só alguns pontos precisam mudar, a Lei Complementar nº 95/1998 (art. 12) manda fazer uma <b>norma alteradora</b>: ela dá nova redação ao que muda, acrescenta o que falta e revoga expressamente o que sai. Não se renumeram artigos: o artigo novo entre o 4º e o 5º vira <b>art. 4º-A</b>; o número revogado não é reaproveitado; cada artigo alterado termina com <b>(NR)</b>. Se a mudança for grande, mais da metade dos artigos, o melhor é uma norma nova que revogue a antiga (art. 12, I).</div>
    <h3>1. Quem altera</h3>
    <div class="ex">Quem altera é a mesma instância que aprovou a norma, ou outra com competência sobre o assunto.</div>
    <label class="campo">Instância</label><select data-c="instancia">${instanciasVisiveis().map(i => `<option value="${i.id}" ${i.id === E.instancia ? "selected" : ""}>${esc(i.nome)}</option>`).join("")}</select>
    <div class="linha">
      <div><label class="campo">Nome do órgão</label><input type="text" data-c="orgao" value="${esc(E.orgao)}" placeholder="Ex.: ${esc(inst.nomeOrgaoEx)}"></div>
      <div><label class="campo">${esc(TX("rotInstituicao", "Instituição"))}</label><input type="text" data-c="instituicao" value="${esc(E.instituicao)}" placeholder="Ex.: ${esc(TX("exInstituicao", "Universidade Federal de Exemplo"))}"></div>
    </div>
    <label class="campo">Fundamento da competência</label><input type="text" data-c="fundamento" value="${esc(E.fundamento)}" placeholder="Ex.: o art. 12, inciso II, do Regimento Interno">
    ${inst.colegiado ? `<label class="campo">Quem propõe a alteração ao colegiado (iniciativa)</label><input type="text" data-c="iniciativa" value="${esc(E.iniciativa)}" placeholder="Ex.: a Coordenação do Programa">` : ""}
    <div class="linha">
      <div><label class="campo">Assina</label><input type="text" data-c="signatario" value="${esc(E.signatario)}" placeholder="Nome e cargo"></div>
      <div><label class="campo">Entra em vigor</label><select data-c="vigenciaDias">${[[0, "na data da publicação"], [30, "30 dias após a publicação"], [60, "60 dias após a publicação"], [90, "90 dias após a publicação"]].map(([n, r]) => `<option value="${n}" ${Number(E.vigenciaDias) === n ? "selected" : ""}>${r}</option>`).join("")}</select></div>
    </div>
    <h3>2. A norma que vai mudar</h3>
    <label class="campo">Qual é a norma (tipo, número, ano e órgão)</label><input type="text" data-alt="norma" value="${esc(alt.norma)}" placeholder="Ex.: a Resolução nº 5/2025 deste Colegiado">
    <label class="campo">Cole aqui o texto inteiro da norma vigente</label>
    <textarea data-alt="texto" rows="8" placeholder="Copie do site, do SIPAC ou do PDF e cole aqui. Linhas quebradas do PDF são juntadas.">${esc(alt.texto)}</textarea>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin:8px 0"><button class="prim" id="altLer">Ler a norma</button><button class="sec" id="altExemplo">Ver com um exemplo</button>${alt.texto ? `<button class="sec" id="altLimpar">Desfazer as alterações marcadas</button>` : ""}</div>
    ${L.artigos.length ? `<p class="ex">Li <b>${L.artigos.filter(a => !a.novo).length}</b> artigo(s), ${nInc} inciso(s) e ${nPar} parágrafo(s). Confira abaixo se a leitura bate com a norma.</p>` : ""}
    ${L.artigos.length ? `<h3>3. O que muda</h3><div class="ex">Em cada dispositivo, escolha manter, dar nova redação ou revogar. Para incluir algo novo, use "＋ acrescentar…" no ponto em que ele deve entrar: o app numera sem renumerar os demais.</div><div class="lista-alt">${lista}</div>
    <h3>4. Revisão e resultado</h3><div id="alt-saida"></div>` : ""}
    ${botoes("inicio", null)}`;
  };
  function saidaAlteracao() {
    const el = document.getElementById("alt-saida"); if (!el) return;
    const { alteradora, compilado } = AL.montar(E), { problemas } = AL.revisar(E);
    const ord = { erro: 0, aviso: 1, dica: 2 }; problemas.sort((a, b) => ord[a.nivel] - ord[b.nivel]);
    const nome = n => n === "erro" ? "Problema" : n === "aviso" ? "Aviso" : "Dica";
    el.innerHTML = `${problemas.length ? problemas.map(p => `<div class="problema p-${p.nivel}"><b>${nome(p.nivel)}${p.art ? " no " + esc(p.art) : ""}:</b> ${esc(p.msg)}${p.fonte ? `<small>${esc(p.fonte)}</small>` : ""}</div>`).join("")
      : `<div class="cartao">Nenhum dos defeitos que o app sabe procurar foi encontrado. Leia a norma alteradora inteira antes de levar.</div>`}
      <div class="nao-imprime" style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0">
        <button class="prim" id="altBaixar">Baixar o arquivo (.docx)</button><button class="sec" id="altCopiar">Copiar a norma alteradora</button></div>
      <h3>A norma alteradora</h3><div class="minuta"><pre class="pre-alt">${esc(alteradora)}</pre></div>
      <h3>Como a norma fica (texto compilado, para conferir)</h3><div class="minuta"><pre class="pre-alt">${esc(compilado)}</pre></div>
      <p class="aviso-fixo">Minuta de apoio, sem valor jurídico. A decisão e a redação final cabem à instância competente.</p>`;
  }
  function exportarAlt() {
    conta("word");
    const { alteradora, compilado } = AL.montar(E), { problemas } = AL.revisar(E);
    const B = [], p = (t, o) => B.push(Object.assign({ p: t }, o || {}));
    alteradora.split("\n").forEach((t, i) => { if (i === 0) p(t, { centro: true, negrito: true }); else if (/^Altera /.test(t) && i < 4) p(t, { recuoCm: 8 }); else if (t.trim()) p(t); else if (i > 0) p(""); });
    p("Texto compilado, para conferência", { negrito: true, tam: 14, quebraAntes: true, titulo: true });
    compilado.split("\n").forEach(t => p(t));
    p("Revisão", { negrito: true, tam: 14, titulo: true });
    if (problemas.length) problemas.forEach(x => p("• " + x.nivel + (x.art ? " (" + x.art + ")" : "") + ": " + x.msg + " — " + x.fonte));
    else p("Nenhum problema encontrado pela revisão automática.");
    p("Gerado pelo Minuta, Mary! (IAEduca). Minuta de apoio, sem valor jurídico.", { tam: 9, cinza: true });
    const blob = new Blob([window.Docx.gerar(B)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "norma-alteradora-mary.docx";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  /* ---------- exportação para Word ---------- */
  function exportar() {
    if (M.revisar(E).problemas.some(p => p.nivel === "erro")) { render(); return; }
    conta("word");
    const bytes = window.Docx.gerar(blocosDoc());
    const blob = new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "minuta-mary.docx";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  window.__blocosDoc = () => blocosDoc();
  /* Conteúdo do arquivo Word: a minuta, a ficha de tipificação, o quadro dos públicos, a conformidade e a nota justificativa. */
  function blocosDoc() {
    const { minuta: m, problemas } = M.revisar(E);
    const B = [], p = (t, o) => B.push(Object.assign({ p: t }, o || {}));
    const nomeTipo = t => (D.tipos[t] || {}).nome || t;
    p(m.epigrafe, { centro: true, negrito: true });
    if (m.ementa) p(m.ementa, { recuoCm: 8 });
    if (m.preambulo) p(m.preambulo);
    for (const b of M.blocos(m)) {
      p(b.rotulo, { centro: true, negrito: true, titulo: true });
      for (const a of b.artigos) {
        p(a.rotulo + " " + a.caput);
        a.incisos.forEach((t, i) => p(M.romano(i + 1) + " – " + t));
        a.paragrafos.forEach((t, i) => p(M.rotuloPar(i + 1, a.paragrafos.length) + " " + t));
      }
    }
    p("");
    p(E.signatario || "[Nome e cargo da autoridade signatária]", { centro: true });
    p("Ficha de tipificação", { negrito: true, tam: 14, quebraAntes: true, titulo: true });
    B.push({ cabecalho: true, tam: 8, tabela: [["Artigo", "Tipo", "Conteúdo", "Condição", "Destinatário", "Ocasião", "Meio", "De onde veio"]].concat(
      m.artigos.map(a => [a.rotulo, nomeTipo(a.tipo), a.ficha.conteudo, a.ficha.condicao, a.ficha.destinatario, a.ficha.ocasiao, a.ficha.meio,
        a.origem + ((a.casos || []).length ? "; casos " + a.casos.join(", ") : "")])) });
    const rp = M.publicosDaMinuta(m);
    p("O que esta norma pede de cada um", { negrito: true, tam: 14, titulo: true });
    B.push({ tam: 10, tabela: D.publicos.map(pb => [pb.nome, rp[pb.id].length ? rp[pb.id].map(a => a.rotulo + " (" + nomeTipo(a.tipo) + ")").join("; ") : "nenhum artigo"]) });
    p("Ficha de conformidade com a Resolução CNE/CP nº 1/2026", { negrito: true, tam: 14, titulo: true });
    if (problemas.length) problemas.forEach(x => p("• " + x.nivel + (x.art ? " (" + x.art + ")" : "") + ": " + x.msg + " — " + x.fonte));
    else p("Nenhum problema encontrado pela revisão automática.");
    p("Nota justificativa", { negrito: true, tam: 14, titulo: true });
    const dg = D.diagnostico.filter(q => (E.diagnostico[q.id] || "").trim());
    if (dg.length) dg.forEach(q => { p(q.p, { negrito: true }); p(E.diagnostico[q.id]); });
    else p("[Diagnóstico não preenchido.]");
    p("Gerado pelo Minuta, Mary! (IAEduca). Minuta de apoio, sem valor jurídico.", { tam: 9, cinza: true });
    return B;
  }

  /* ---------- demonstração ---------- */
  function demo() {
    if (TX("demo", null)) {
      E = Object.assign(novo(), { modo: "regular", revisaoAnos: 2, vigenciaDias: 0 }, JSON.parse(JSON.stringify(TX("demo"))), { demoAviso: true, tela: "quem",
        diagnostico: Object.fromEntries(D.diagnostico.map(q => [q.id, q.ex])) });
      salvar(); render(); window.scrollTo(0, 0); return;
    }
    E = Object.assign(novo(), { demoAviso: true,
      tela: "quem", instancia: "ppg", esfera: "federal",
      orgao: "Colegiado do Programa de Pós-Graduação em História", instituicao: "Universidade Federal de Exemplo",
      chefia: "a Coordenação do Programa", fundamento: "o art. 12, inciso II, do Regimento Interno do Programa",
      normaSuperior: "Resolução CONSEPE nº 00/2026, que estabelece as normas gerais da pós-graduação",
      signatario: "Fulana de Tal — Presidente do Colegiado",
      diagnostico: Object.fromEntries(D.diagnostico.map(q => [q.id, q.ex])),
      modo: "regular", revisaoAnos: 2, vigenciaDias: 0,
      selecoes: { usos_apoio: 0, usos_reservados: 0, declaracao: 3, responsabilidade: 0, plano_ensino: 0, correcao: 0,
                  detector: 1, bancas: 0, dados_sensiveis: 0, treinamento: 0, formacao: 0, acompanhamento: 0, revisao_humana: 0, consequencias: 0,
                  orientador: 0, docente_uso: 0, tecnicos: 0, apuracao: 0, duvidas: 0, publicacoes: 1, selecao: 0,
                  defesa_oral: 0, literacia: 0, parecer_humano: 0 }
    });
    if (PREF.alcance === "aula") {
      Object.assign(E, { instancia: "docente", orgao: "Disciplina Teoria da História I", chefia: "o docente responsável",
        signatario: "Fulana de Tal — Professora responsável pela disciplina" });
      D.dispositivos.forEach(d => { if (E.selecoes[d.id] >= 0 && !M.aplicavel(d, E)) delete E.selecoes[d.id]; });
    }
    salvar(); render(); window.scrollTo(0, 0);
  }

  /* ---------- eventos ---------- */

  /* ---------- parecer (triagem) de norma existente — protótipo v26 ---------- */
  const PR = window.Parecer;
  const EX_PARECER = ["RESOLUÇÃO Nº 7, DE 4 DE AGOSTO DE 2026", "Dispõe sobre o uso de inteligência artificial no Programa de Pós-Graduação em História.",
    "O COLEGIADO DO PROGRAMA DE PÓS-GRADUAÇÃO EM HISTÓRIA, no uso das atribuições que lhe confere o art. 12 do Regimento Interno, RESOLVE:",
    "Art. 1º Esta Resolução dispõe sobre o uso de ferramentas de inteligência artificial no âmbito do Programa.",
    "Art. 2º É permitido o uso de inteligência artificial para revisão gramatical e tradução de resumos, desde que declarado nos termos desta norma.",
    "Art. 3º É vedado o uso de inteligência artificial nas dissertações e teses.",
    "Art. 4º Os trabalhos das disciplinas poderão ser corrigidos por ferramenta de inteligência artificial, que atribuirá a nota.",
    "Art. 5º O resultado de detector de texto gerado por inteligência artificial será usado apenas como indício.",
    "Art. 6º O discente que usar inteligência artificial sem declarar será desligado do Programa.",
    "Art. 7º Esta Resolução entra em vigor na data de sua publicação."].join("\n");
  const PAR = () => { if (!E.parecer) E.parecer = { texto: "", tipo: "" }; return E.parecer; };
  const NOME_TIPO = { docente: "plano de ensino (regras de uma disciplina)", guia: "guia (orienta, não obriga)", ppg: "resolução de colegiado de programa de pós-graduação", curso: "resolução de colegiado de curso",
    conselho: "resolução do conselho superior (política institucional)", reitoria: "portaria da reitoria", proreitoria: "instrução normativa de pró-reitoria", extensao: "norma de extensão" };
  const ST = { confere: ["Confere", "t-verde"], conflita: ["Conflita", "t-vermelho"], atencao: ["Atenção", "t-laranja"], sem_referencia: ["Sem referência", "t-cinza"], falta: ["Falta", "t-vermelho"], nao_tratado: ["Não tratado", "t-cinza"] };
  const selo = s => `<span class="tipo ${ST[s][1]}">${ST[s][0]}</span>`;
  function rodaParecer() {
    const P = PAR(); if (!(P.texto || "").trim()) return null;
    const op = {}; if (P.tipo === "guia") op.modo = "orientar"; else if (P.tipo) op.instancia = P.tipo;
    return PR.analisar(P.texto, op);
  }
  T.parecer = () => {
    const P = PAR();
    return `<h2>Conferir uma norma que já existe <small>(experimental)</small></h2>
    <div class="licao"><b>Isto é triagem, não parecer jurídico.</b> Cole uma norma sobre uso de inteligência artificial (resolução, portaria, plano de ensino, guia). A Mary devolve uma ficha, artigo por artigo, com o que confere, o que falta e o que conflita com a Resolução CNE/CP nº 1/2026 e, na pós-graduação stricto sensu, com a Portaria CAPES nº 494/2026, sempre com a fonte. As regras leem padrões de texto, não o sentido: acham ausências e frases típicas e podem deixar passar uma redação incomum. Confira cada ponto na fonte antes de usar.</div>
    <label class="campo">Cole aqui o texto inteiro da norma</label>
    <textarea data-par="texto" rows="10" placeholder="Copie do site, do SEI, do SIPAC ou do PDF e cole aqui. Linhas quebradas do PDF são juntadas.">${esc(P.texto)}</textarea>
    <label class="campo">Que norma é esta?</label>
    <select data-par="tipo"><option value="">Deixar a Mary descobrir pelo cabeçalho</option>${Object.entries(NOME_TIPO).map(([v, n]) => `<option value="${v}" ${P.tipo === v ? "selected" : ""}>${esc(n.charAt(0).toUpperCase() + n.slice(1))}</option>`).join("")}</select>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin:8px 0"><button class="prim" id="parLer">Conferir</button><button class="sec" id="parExemplo">Ver com um exemplo</button></div>
    <div id="par-saida"></div>
    ${botoes("inicio", null)}`;
  };
  function saidaParecer() {
    const el = document.getElementById("par-saida"); if (!el) return;
    const r = rodaParecer(); if (!r) { el.innerHTML = ""; return; }
    if (!r.leitura.artigos) { el.innerHTML = r.problemas.map(p => `<div class="problema p-erro"><b>Não consegui ler:</b> ${esc(p.msg)}</div>`).join(""); return; }
    const Lr = r.leitura, cont = s => r.itens.filter(i => i.status === s).length;
    const nomeN = n => n === "erro" ? "Conflito" : n === "aviso" ? "Aviso" : "Dica";
    const ord = { erro: 0, aviso: 1, dica: 2 };
    const gerais = r.geral.slice().sort((a, b) => ord[a.nivel] - ord[b.nivel]);
    const faltas = r.faltas.filter(f => f.status === "falta");
    el.innerHTML = `<h3>Como a Mary leu</h3>
      <div class="cartao">Li <b>${Lr.artigos}</b> artigo(s) como <b>${esc(NOME_TIPO[Lr.tipo] || Lr.tipo)}</b>${Lr.orgao ? `, no âmbito de <b>${esc(Lr.orgao)}</b>` : ""}${Lr.posGraduacao ? ", com a Portaria CAPES nº 494/2026 (pós-graduação stricto sensu)" : ""}. Se o tipo estiver errado, escolha-o acima: a conferência muda com a instância.
      ${Lr.avisosLeitura.length ? `<br><small>${esc(Lr.avisosLeitura.join(" "))}</small>` : ""}</div>
      <p>${selo("confere")} ${cont("confere")} &nbsp; ${selo("conflita")} ${cont("conflita")} &nbsp; ${selo("atencao")} ${cont("atencao")} &nbsp; ${selo("sem_referencia")} ${cont("sem_referencia")} &nbsp; ${faltas.length ? selo("falta") + " " + faltas.length + " ponto(s) do piso" : ""}</p>
      ${gerais.length ? `<h3>Sobre a norma inteira</h3>` + gerais.map(p => `<div class="problema p-${p.nivel}"><b>${nomeN(p.nivel)}:</b> ${esc(p.msg)}${p.fonte ? `<small>${esc(p.fonte)}</small>` : ""}</div>`).join("") : ""}
      <h3>Artigo por artigo</h3>
      ${r.itens.map(i => `<div class="cartao par-item"><div><b>${esc(i.art.charAt(0).toUpperCase() + i.art.slice(1))}</b> ${selo(i.status)}</div>
        <div class="ex par-txt">${esc(i.texto.length > 260 ? i.texto.slice(0, 260) + "…" : i.texto)}</div>
        ${i.achados.length ? i.achados.map(p => `<div class="problema p-${p.nivel}"><b>${nomeN(p.nivel)}:</b> ${esc(p.msg)}${p.fonte ? `<small>${esc(p.fonte)}</small>` : ""}</div>`).join("")
          : `<small>${esc(i.base || "")}${i.fonte ? " · " + esc(i.fonte) : ""}</small>`}</div>`).join("")}
      <h3>O que falta, frente aos pisos</h3>
      ${r.faltas.map(f => `<div class="cartao">${selo(f.status)} <b>${esc(f.norma)}:</b> ${esc(f.texto)}${f.status === "nao_tratado" ? `<br><small>Nesta instância, pode ficar com a política institucional; convém remeter a ela.</small>` : ""}</div>`).join("")}
      <div class="nao-imprime" style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0"><button class="prim" id="parBaixar">Baixar a ficha (.docx)</button></div>
      <p class="aviso-fixo">${esc(r.aviso)}</p>`;
  }
  function exportarParecer() {
    conta("word");
    const r = rodaParecer(); if (!r) return;
    const B = [], p = (t, o) => B.push(Object.assign({ p: t }, o || {}));
    p("FICHA DE CONFORMIDADE (TRIAGEM)", { centro: true, negrito: true });
    p(r.aviso, { tam: 10, cinza: true });
    p("Leitura: " + r.leitura.artigos + " artigo(s), lido(s) como " + (NOME_TIPO[r.leitura.tipo] || r.leitura.tipo) + (r.leitura.posGraduacao ? ", com a Portaria CAPES nº 494/2026." : "."));
    if (r.geral.length) { p("Sobre a norma inteira", { negrito: true, tam: 14, titulo: true }); r.geral.forEach(x => p("• " + x.nivel + ": " + x.msg + " — " + x.fonte)); }
    p("Artigo por artigo", { negrito: true, tam: 14, titulo: true });
    r.itens.forEach(i => { p(i.art + " — " + ST[i.status][0], { negrito: true }); p(i.texto, { tam: 10 });
      if (i.achados.length) i.achados.forEach(x => p("• " + x.nivel + ": " + x.msg + " — " + x.fonte)); else if (i.base) p("• " + i.base + (i.fonte ? " — " + i.fonte : "")); });
    p("O que falta, frente aos pisos", { negrito: true, tam: 14, titulo: true });
    r.faltas.forEach(f => p("• " + ST[f.status][0] + " — " + f.norma + ": " + f.texto));
    p("Gerado pelo Minuta, Mary! (IAEduca). Triagem automática, sem valor jurídico.", { tam: 9, cinza: true });
    const blob = new Blob([window.Docx.gerar(B)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ficha-conformidade-mary.docx";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  function render() {
    nav();
    const f = T[E.tela] || T.inicio;
    const barra = E.veioDaRev && ["quem", "diag", "modo", "piso", "disp", "final"].includes(E.tela)
      ? `<div class="cartao" style="position:sticky;top:var(--trilha-h,0px);z-index:5;border-color:var(--acento);display:flex;justify-content:space-between;align-items:center;gap:10px">
           <span>Você veio da revisão. Corrija o ponto marcado em laranja e depois volte.</span><button class="prim" data-ir="rev">Voltar à revisão</button></div>` : "";
    const avisoDemo = E.demoAviso && ["quem", "diag", "modo", "piso", "disp", "final"].includes(E.tela) && !E.veioDaRev
      ? `<div class="cartao aviso-exemplo" style="border-color:var(--laranja)"><b>Você está no exemplo.</b> Ele tem um erro de propósito: no passo 5, o tema "${esc(TX("demoTema", "Detectores de texto gerado por IA"))}" está com a opção "Nota zero se o detector acusar". Avance até o passo 7 e veja a revisão apontar e consertar.
          <div class="botoes-exemplo"><button class="sec" id="comecarZero">Começar a minha do zero</button></div></div>` : "";
    const tela = $("#tela");
    tela.innerHTML = barra + avisoDemo + f();
    if (E.tela === "alterar") saidaAlteracao();
    if (E.tela === "parecer") saidaParecer();
    /* Transição curta só quando a tela muda (não a cada clique numa opção). */
    if (render.ultima !== E.tela) { tela.classList.remove("entra"); void tela.offsetWidth; tela.classList.add("entra"); render.ultima = E.tela; }
    /* Centraliza o passo atual na trilha só na horizontal (sem mexer na rolagem da página). */
    const atual = document.querySelector("nav.trilha .atual"), lista = atual && atual.closest("ol");
    if (lista && lista.scrollWidth > lista.clientWidth) lista.scrollLeft = atual.offsetLeft - (lista.clientWidth - atual.offsetWidth) / 2;
  }
  document.addEventListener("click", ev => {
    const t = ev.target.closest("[data-ir],[data-caso],[data-conserto],[data-nivel],[data-alcance],#instalar,#instalarAgora,#instalarDepois,#comecarZero,#recomendadas,#demo,#zerar,#baixar,#copiar,#exLivre,#exLivreRuim,#limpaLivre,#altLer,#altExemplo,#altLimpar,#altBaixar,#altCopiar,#parLer,#parExemplo,#parBaixar,[data-acrem]");
    if (!t) return;
    if (t.id === "instalarAgora" && pedidoInstalar) { const p = pedidoInstalar; pedidoInstalar = null; p.prompt(); p.userChoice.finally(() => render()); return; }
    if (t.id === "comecarZero") {
      if (E.demoAviso || confirm("Apagar a norma que está preenchida e começar uma nova?")) { E = novo(); E.tela = "quem"; salvar(); render(); window.scrollTo(0, 0); conta("comeco"); }
      return; }
    if (t.id === "instalarDepois") { try { localStorage.setItem(ADIA, String(Date.now())); } catch (e) {} forcarInstalar = false; render(); return; }
    if (t.id === "instalar") { ev.preventDefault(); try { localStorage.removeItem(ADIA); } catch (e) {} forcarInstalar = true; ir("inicio");
      const cx = document.getElementById("caixa-instalar"); if (cx) cx.scrollIntoView({ block: "center" });
      else { const m = document.createElement("div"); m.className = "cartao"; m.textContent = "O Mary já está instalado neste aparelho."; document.querySelector("main").prepend(m); }
      return; }
    if (t.id === "altLer") { salvar(); render(); const l = document.querySelector(".lista-alt"); if (l) l.scrollIntoView({ block: "start" }); return; }
    if (t.id === "altExemplo") { const a = ALT();
      if ((a.texto || "").trim() && !confirm("O exemplo substitui a norma colada. Continuar?")) return;
      Object.assign(a, { norma: "a Resolução nº 5/2025 deste Colegiado", texto: EX_NORMA, mudancas: { "art3.inc3": { acao: "redacao", texto: "na arguição, se o discente quiser;" }, "art7": { acao: "revogar" } },
        acrescimos: [{ depoisDe: "art4", tipo: "art", texto: "O orientador acompanhará o uso de inteligência artificial pelo orientando." }] });
      if (!E.orgao) Object.assign(E, { instancia: "ppg", orgao: "Colegiado do Programa de Pós-Graduação em História", instituicao: "Universidade Federal de Exemplo", fundamento: "o art. 12, inciso II, do Regimento Interno do Programa", iniciativa: "a Coordenação do Programa" });
      salvar(); render(); return; }
    if (t.id === "parLer") { salvar(); saidaParecer(); const s2 = document.getElementById("par-saida"); if (s2) s2.scrollIntoView({ block: "start" }); return; }
    if (t.id === "parExemplo") { const P = PAR(); if ((P.texto || "").trim() && !confirm("O exemplo substitui a norma colada. Continuar?")) return;
      P.texto = EX_PARECER; P.tipo = ""; salvar(); render(); return; }
    if (t.id === "parBaixar") { exportarParecer(); t.textContent = "Baixado: ficha-conformidade-mary.docx"; return; }
    if (t.id === "altLimpar") { const a = ALT(); a.mudancas = {}; a.acrescimos = []; salvar(); render(); return; }
    if (t.dataset.acrem !== undefined) { const a = ALT(), k = Number(t.dataset.acrem), L = AL.aplicar(E, true);
      const id = Object.keys(L.acDe).find(x => L.acDe[x] === k);
      a.acrescimos = a.acrescimos.filter((x, j) => j !== k && !(id && (x.depoisDe === id || x.depoisDe.indexOf(id + ".") === 0)));
      salvar(); render(); return; }
    if (t.id === "altBaixar") { exportarAlt(); t.textContent = "Baixado: norma-alteradora-mary.docx"; return; }
    if (t.id === "altCopiar") { const txt = AL.montar(E).alteradora; const falhou = () => { t.textContent = "Não consegui copiar: selecione o texto e use Ctrl+C"; };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => { t.textContent = "Copiado"; }, falhou); else falhou(); return; }
    if (t.dataset.nivel) { escolherTrilha("nivel", t.dataset.nivel); return; }
    if (t.dataset.alcance) { escolherTrilha("alcance", t.dataset.alcance); return; }
    if (t.dataset.conserto !== undefined) {
      const ord = { erro: 0, aviso: 1, dica: 2 };
      const ps = M.revisar(E).problemas.sort((a, b) => ord[a.nivel] - ord[b.nivel]);
      const c = conserto(ps[Number(t.dataset.conserto)]); const o = c && c.opcoes[Number(t.dataset.opcao || 0)];
      const alvo = ps[Number(t.dataset.conserto)];
      if (o && o.acao) { o.acao(); salvar(); render();
        const ainda = M.revisar(E).problemas.some(x => x.codigo === alvo.codigo && x.art === alvo.art);
        const msg = document.createElement("div"); msg.className = "cartao"; msg.style.borderColor = ainda ? "var(--laranja)" : "var(--verde)";
        msg.textContent = ainda ? "A troca foi feita, mas o alerta continua. Use \"Corrigir eu mesmo\" neste cartão." : "Consertado. A lista abaixo foi atualizada.";
        const h = document.querySelector("main h2"); h && h.after(msg); }
      return;
    }
    if (t.id === "exLivre" && TX("exLivre", null)) { E.livre = Object.assign({}, TX("exLivre")); salvar(); render(); return; }
    if (t.id === "exLivreRuim" && TX("exLivreRuim", null)) { E.livre = Object.assign({}, TX("exLivreRuim")); salvar(); render(); return; }
    if (t.id === "exLivre") { E.livre = { texto: "O orientador registrará, no relatório anual de acompanhamento do orientando, os usos de inteligência artificial declarados nos trabalhos entregues no período.",
      tipo: "obrigacao", cap: "transparencia", destinatario: "orientador", ocasiao: "no relatório anual de acompanhamento" }; salvar(); render(); return; }
    if (t.id === "exLivreRuim") { E.livre = { texto: "Deverá ser evitado o uso inadequado de inteligência artificial, sempre que possível.",
      tipo: "obrigacao", cap: "usos", destinatario: "", ocasiao: "" }; salvar(); render(); return; }
    if (t.id === "limpaLivre") { E.livre = { texto: "" }; salvar(); render(); return; }
    if (t.dataset.caso) { ev.preventDefault(); if (!["casos", "caso"].includes(E.tela)) E.voltarPara = E.tela; E.casoAtual = t.dataset.caso; ir("caso"); return; }
    if (t.dataset.ir) { ev.preventDefault(); if (t.dataset.ir === "casos" && E.tela === "inicio") E.voltarPara = null;
      const destino = t.dataset.ir;
      if (["rev", "minuta", "inicio"].includes(destino)) E.veioDaRev = false;
      else if (E.tela === "rev") E.veioDaRev = true;
      const alvo = t.dataset.alvo; ir(t.dataset.ir);
      if (alvo) { const el = document.getElementById("d-" + alvo); if (el) { el.scrollIntoView({ block: "center" }); el.style.outline = "3px solid var(--laranja)"; } }
      return; }
    if (t.id === "demo") { const temDados = E.orgao || E.instituicao || Object.keys(E.selecoes || {}).length;
      if (!temDados || confirm("O exemplo substitui o que você já preencheu. Continuar?")) demo(); }
    if (t.id === "recomendadas") { D.dispositivos.filter(d => M.aplicavel(d, E) && !(E.modo === "orientar" && d.cap === "consequencias")).forEach(d => { if (E.selecoes[d.id] === undefined) { const i = (d.recomendadaPos !== undefined && M.ehPosGraduacao(E) && E.modo !== "orientar") ? d.recomendadaPos : d.variantes.findIndex(v => !v.risco); if (i >= 0) E.selecoes[d.id] = i; } }); salvar(); render(); return; }
    if (t.id === "zerar") { ev.preventDefault(); if (confirm("Apagar tudo o que foi preenchido?")) { E = novo(); salvar(); render(); } }
    if (t.id === "baixar") { exportar(); t.textContent = "Baixado: minuta-mary.docx (veja os downloads do navegador)"; }
    if (t.id === "copiar") { const { minuta, problemas } = M.revisar(E); if (problemas.some(p => p.nivel === "erro")) return; const txt = M.textoMinuta(minuta, E);
      const falhou = () => { t.textContent = "Não consegui copiar: selecione o texto da minuta e use Ctrl+C"; };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => { t.textContent = "Copiado (só o texto da minuta)"; }, falhou); else falhou(); }
  });
  document.addEventListener("change", ev => {
    const t = ev.target;
    if (t.name === "inst") { E.instancia = t.value; const tirados = [];
      D.dispositivos.forEach(d => { if (E.selecoes[d.id] >= 0 && !M.aplicavel(d, E)) { tirados.push(d.titulo); delete E.selecoes[d.id]; } });
      salvar(); render();
      if (tirados.length) { const m = document.createElement("div"); m.className = "cartao"; m.style.borderColor = "var(--laranja)";
        m.textContent = "Ao trocar de instância, tirei da norma o que ela não pode tratar: " + tirados.join("; ") + "."; document.querySelector("main h2").after(m); }
      return; }
    if (t.name === "modo") { E.modo = t.value; salvar(); render(); return; }
    if (t.dataset.par === "tipo") { PAR().tipo = t.value; salvar(); saidaParecer(); return; }
    if (t.dataset.mudacao) { const a = ALT(), id = t.dataset.mudacao, art = t.dataset.tipo === "art";
      const velho = a.mudancas[id] || (art && a.mudancas[id + ".cap"]) || {};
      delete a.mudancas[id]; if (art) delete a.mudancas[id + ".cap"];
      if (t.value === "revogar") a.mudancas[id] = { acao: "revogar" };
      if (t.value === "redacao") a.mudancas[art ? id + ".cap" : id] = { acao: "redacao", texto: velho.texto || "" };
      salvar(); render();
      if (t.value === "redacao") { const x = document.querySelector(`[data-mud="${art ? id + ".cap" : id}"]`); if (x) x.focus(); }
      return; }
    if (t.dataset.acresc !== undefined) { if (!t.value) return; const a = ALT(); a.acrescimos.push({ depoisDe: t.dataset.acresc, tipo: t.value, texto: "" });
      salvar(); render(); const x = document.querySelector(`[data-ac="${a.acrescimos.length - 1}"]`); if (x) { x.focus(); x.scrollIntoView({ block: "center" }); } return; }
    if (t.dataset.alt === "texto") { ALT().texto = t.value; salvar(); render(); return; }
    if (t.dataset.pub) { E.publicos = (E.publicos || []).filter(x => x !== t.dataset.pub); if (t.checked) E.publicos.push(t.dataset.pub); salvar(); return; }
    if (t.dataset.disp) { const v = Number(t.value); E.selecoes[t.dataset.disp] = v; salvar(); render(); return; }
    if (t.id === "verTipos") { E.verTipos = t.checked; salvar(); render(); return; }
    if (t.dataset.c === "etapa") { E.etapa = t.value; D.dispositivos.forEach(d => { if (E.selecoes[d.id] !== undefined && !M.aplicavel(d, E)) delete E.selecoes[d.id]; }); salvar(); render(); return; }
    if (t.dataset.c) { E[t.dataset.c] = t.type === "checkbox" ? t.checked : t.value; salvar(); if (t.tagName === "SELECT" || t.type === "checkbox") render(); return; }
    if (t.dataset.l) { E.livre[t.dataset.l] = t.value; salvar(); return; }
  });
  document.addEventListener("input", ev => {
    const t = ev.target;
    if (t.dataset.c && t.type === "text") { E[t.dataset.c] = t.value; salvar(); }
    if (t.dataset.d) { E.diagnostico[t.dataset.d] = t.value; salvar(); }
    if (t.dataset.l) { E.livre[t.dataset.l] = t.value; salvar(); }
    if (t.dataset.par === "texto") { PAR().texto = t.value; salvar(); }
    if (t.dataset.alt) { ALT()[t.dataset.alt] = t.value; salvar(); if (t.dataset.alt === "norma") saidaAlteracao(); }
    if (t.dataset.mud) { const a = ALT(); a.mudancas[t.dataset.mud] = { acao: "redacao", texto: t.value }; salvar(); saidaAlteracao(); }
    if (t.dataset.ac !== undefined) { const a = ALT(), k = Number(t.dataset.ac); if (a.acrescimos[k]) a.acrescimos[k].texto = t.value; salvar(); saidaAlteracao(); }
    if (E.tela === "alterar" && t.dataset.c) saidaAlteracao();
  });
  render();
  conta("visita");
  contaPrimeiraAbertura();
  if (location.protocol !== "file:") fetch("conta.php", { cache: "no-store" }).then(r => r.ok ? r.text() : "").then(t => {
    const n = parseInt(t, 10), alvo = document.getElementById("visitas");
    if (!alvo || !(n > 0)) return;
    alvo.textContent = " · " + n.toLocaleString("pt-BR") + (n === 1 ? " visita" : " visitas"); alvo.hidden = false;
  }).catch(() => {});
})();
