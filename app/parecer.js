/* Minuta, Mary! — parecer de norma existente (protótipo, v26). Regras puras, sem tela; usa o Motor e o Alterar.
   Parecer.analisar(texto, opcoes) lê uma norma já escrita (colada) e devolve uma ficha de conformidade, artigo por
   artigo, frente à Resolução CNE/CP nº 1/2026 e, na pós-graduação stricto sensu, à Portaria CAPES nº 494/2026.
   É TRIAGEM, não parecer jurídico: as regras leem padrões de texto, não o sentido. Acham ausências e frases típicas,
   e podem deixar passar uma redação incomum.
   Como funciona: (1) lê os artigos (Alterar.ler; guia e plano numerados "1." viram artigos); (2) tira do cabeçalho o
   tipo de ato, o órgão, o fundamento, a revisão e a vigência; (3) reconhece cada artigo como um modelo do app (por
   semelhança de palavras) ou como texto próprio, e dá tema ao texto próprio por palavras-chave; (4) roda a revisão do
   Motor sobre a norma reconstruída e, um por um, sobre cada texto próprio; (5) acrescenta as conferências que só fazem
   sentido na norma inteira (proibição total contra permissão, remissão a declaração ou a usos que não existem). */
(function (G) {
  const M = () => G.Motor, A = () => G.Alterar, D = () => G.DADOS;

  const AVISO = "Triagem automática, não é parecer jurídico. A Mary compara padrões de texto com a Resolução CNE/CP nº 1/2026 e a Portaria CAPES nº 494/2026: acha ausências e frases típicas, mas não entende o sentido e pode deixar passar uma redação incomum. Confira cada ponto na fonte indicada antes de usar.";

  /* ---------- leitura ---------- */
  const semAcento = t => (t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const palavras = t => new Set(semAcento(t).replace(/\{[A-Z_]+\}/g, " ").match(/[a-z]{4,}/g) || []);
  /* Guia e plano numerados "1. Texto" viram "Art. 1 Texto"; "1. DOS USOS" (em maiúsculas) é título de capítulo. */
  function preparar(texto) {
    return (texto || "").replace(/\r/g, "").split("\n").map(l => {
      const m = /^\s*(\d{1,3})\.\s+(.+)$/.exec(l);
      if (!m) return l;
      const resto = m[2].trim();
      const letras = resto.replace(/[^A-Za-zÀ-ú]/g, "");
      if (letras && letras === letras.toUpperCase() && resto.length < 90) return "CAPÍTULO " + M().romano(Number(m[1])) + "\n" + resto;
      return "Art. " + m[1] + " " + resto.replace(/^Orienta-se que:\s*/i, s => s);
    }).join("\n");
  }
  const textoArt = a => [a.caput.texto, ...a.incs.flatMap(i => [i.texto, ...i.alis.map(l => l.texto)]), ...a.pars.flatMap(p => [p.texto, ...p.incs.map(i => i.texto)])].join(" ");
  const nomeArt = a => "art. " + (a.num <= 9 ? a.num + "º" : a.num) + (a.suf ? "-" + a.suf : "");

  function cabecalho(L, texto, op) {
    const cab = L.cabecalho.join(" ").replace(/\s+/g, " ");
    const corpo = texto.replace(/\s+/g, " ");
    const guia = /^\s*GUIA\b/i.test(cab) || op.modo === "orientar";
    let instancia = op.instancia;
    const sujeito = (/^(.*?)(,\s*no uso|\s+no uso)/i.exec(cab) || [null, cab])[1].split(/\.\s+(?=[OA]\s+[A-ZÀ-Ú]{3,})/).pop();
    if (!instancia) {
      if (/PLANO DE ENSINO/i.test(cab)) instancia = "docente";
      else if (/CONSELHO (UNIVERSIT|SUPERIOR|DE ENSINO|DIRETOR)|\bCONSU\b|\bCONSEPE\b|\bCONSUNI\b/i.test(sujeito)) instancia = "conselho";
      else if (/\bPORTARIA\b/i.test(sujeito) && !/RESOLU[ÇC][ÃA]O/i.test(sujeito)) instancia = "reitoria";
      else if (/\bINSTRU[ÇC][ÃA]O NORMATIVA\b/i.test(sujeito)) instancia = "proreitoria";
      else if (guia && !/RESOLU|PORTARIA/i.test(cab) && /plano|disciplina/i.test(cab)) instancia = "docente";
      else if (/P[ÓO]S[-\s]?GRADUA|PROGRAMA|\bPPG|STRICTO/i.test(sujeito)) instancia = "ppg";
      else if (/\bCURSO\b/i.test(sujeito)) instancia = "curso";
      else if (/EXTENS[ÃA]O/i.test(sujeito)) instancia = "extensao";
      else instancia = "ppg";
    }
    // órgão: o "âmbito" do art. 1º; senão o sujeito do preâmbulo; senão o fim do título
    const art1 = L.artigos[0] ? textoArt(L.artigos[0]) : "";
    let orgao = op.orgao || "";
    let m;
    if (!orgao && (m = /no [aâ]mbito d[oa]s? (.+?)(?:\.\s*$|\.\s|,|;|$)/i.exec(art1))) orgao = m[1].trim();
    if (!orgao && (m = /\b(?:O|A)\s+(.+?)\s+(?:DA|DO)\s+UNIVERSIDADE\b[^,]*,\s*no uso/i.exec(cab))) orgao = m[1].trim();
    if (!orgao && (m = /—\s*([^—]+)$/.exec(cab))) orgao = m[1].trim();
    // fundamento: "no uso das atribuições que lhe confere X, e tendo em vista" (espaço reservado não conta)
    let fundamento = op.fundamento !== undefined ? op.fundamento : "";
    if (op.fundamento === undefined && (m = /lhe confere[m]?\s+(.+?)(?:,\s*e tendo em vista|,\s*(?:RESOLVE|resolve)|\s+RESOLVE)/i.exec(cab))) fundamento = /\[indicar/i.test(m[1]) ? "" : m[1].trim();
    if (op.fundamento === undefined && !fundamento && (m = /atribui[cç][oõ]es\s+(?:estatut[aá]rias|regimentais)?\s*(?:previstas|conferidas)\s+n[oa]\s+(art\.[^,]+)/i.exec(cab))) fundamento = m[1].trim();
    const num = { um: 1, uma: 1, dois: 2, duas: 2, "três": 3, tres: 3, quatro: 4, cinco: 5 };
    let revisaoAnos = 0;
    if ((m = /revist[oa]s?,? a cada (\d+|um|uma|dois|duas|tr[eê]s|quatro|cinco) anos?/i.exec(corpo))) revisaoAnos = Number(m[1]) || num[semAcento(m[1])] || 0;
    if (!revisaoAnos && /revist[oa]s? anualmente/i.test(corpo)) revisaoAnos = 1;
    let vigenciaDias = 0;
    if ((m = /vigor\s+(?:ap[oó]s decorridos\s+|em\s+)?(\d+|trinta|sessenta|noventa)\s+dias/i.exec(corpo))) vigenciaDias = Number(m[1]) || { trinta: 30, sessenta: 60, noventa: 90 }[semAcento(m[1])] || 0;
    const temVigencia = /entra(r[aá])? em vigor/i.test(corpo);
    let revoga = "";
    if ((m = /Fica(?:m)? revogad[oa]s?\s+(.+?)\./i.exec(corpo))) revoga = m[1];
    return { guia, instancia, orgao, fundamento, revisaoAnos, vigenciaDias, temVigencia, revoga };
  }

  /* ---------- reconhecimento ---------- */
  let ASSINATURAS = null;
  function assinaturas() {
    if (ASSINATURAS && ASSINATURAS.dados === D()) return ASSINATURAS.lista;
    const lista = [];
    for (const d of D().dispositivos) d.variantes.forEach((v, i) => {
      const t = [v.caput, ...(v.incisos || []), ...(v.paragrafos || [])].join(" ");
      lista.push({ disp: d, idx: i, vari: v, pal: palavras(t), cap: palavras(v.caput) });
    });
    ASSINATURAS = { dados: D(), lista };
    return lista;
  }
  /* Semelhança: parte das palavras do modelo que está no artigo, e do artigo que está no modelo (nomes de órgão à parte). */
  function reconhecer(a) {
    const P = palavras(textoArt(a).replace(/^Orienta-se que:\s*/i, ""));
    const Pc = palavras(a.caput.texto.replace(/^Orienta-se que:\s*/i, ""));
    let melhor = null;
    for (const s of assinaturas()) {
      if (!s.cap.size) continue;
      const inter = [...s.cap].filter(w => Pc.has(w)).length;
      const cobreModelo = inter / s.cap.size, cobreArt = inter / (Pc.size || 1);
      const total = [...s.pal].filter(w => P.has(w)).length / (s.pal.size || 1);
      const nota = Math.min(cobreModelo, cobreArt + 0.25) * 0.7 + total * 0.3;
      if (cobreModelo >= 0.82 && cobreArt >= 0.6 && (!melhor || nota > melhor.nota)) melhor = { ...s, nota };
    }
    return melhor;
  }
  const NEGA = /(vedad|proibid|\bn[aã]o\b|nenhum|jamais|nunca)/i;
  const MAQ = /(intelig[eê]ncia artificial|\bIA\b|ferramenta|sistema|chatbot|assistente|detector)/i;
  /* Tema de um texto próprio por palavras-chave: { id, idx } do modelo equivalente (para a cobertura dos pisos). */
  function temaLivre(t) {
    const recom = /recomenda-se|sugere-se|orienta-se/i.test(t);
    if (/literacia/i.test(t) || (/(forma[cç][aã]o|capacita|curso|oficina)/i.test(t) && /p[oó]s-graduand/i.test(t) && MAQ.test(t))) return { id: "literacia", idx: 0 };
    if (/(argui[cç][aã]o|defesa)/i.test(t) && MAQ.test(t) && NEGA.test(t)) return { id: "defesa_oral", idx: 0 };
    if (/declar/i.test(t) && MAQ.test(t) && !/(nos termos d|prevista n)(esta|este)/i.test(t)) {
      if (recom) return { id: "declaracao", idx: 1 };
      if (/sempre que poss[ií]vel/i.test(t)) return { id: "declaracao", idx: 2 };
      if (/(todo uso|qualquer uso|todos os (usos|sistemas)|sistemas (de intelig[eê]ncia artificial )?(usados|utilizados)[^.]*finalidade|n[aã]o s[oó] (da|a) (IA )?generativa)/i.test(t)) return { id: "declaracao", idx: 3 };
      if (/(declarar[aá]o?|dever[aá]o? declarar|deve(m)? declarar|ser[aá] declarad|[ée] obrigat[oó]ri)/i.test(t)) return { id: "declaracao", idx: 0 };
    }
    if (/\b(nota|conceito)\b/i.test(t) && MAQ.test(t) && NEGA.test(t)) return { id: "correcao", idx: 0 };
    if (/detec/i.test(t) && /(ind[ií]cio|apenas|somente|exclusiv|sozinh|isoladamente)/i.test(t)) return { id: "detector", idx: 0 };
    if (/(revis[aã]o|reexame),? (por pessoa|humana)/i.test(t)) return { id: "revisao_humana", idx: 0 };
    if (/dados pessoais/i.test(t) && NEGA.test(t)) return { id: "dados_sensiveis", idx: 0 };
    if (/(reconhecimento de emo|vigil[aâ]ncia cont[ií]nua)/i.test(t) && NEGA.test(t)) return { id: "vigilancia", idx: 0 };
    if (/(forma[cç][aã]o|capacita)/i.test(t) && MAQ.test(t)) return { id: "formacao", idx: recom ? 1 : 0 };
    if (/(autor|autoria)/i.test(t) && /respons/i.test(t)) return { id: "responsabilidade", idx: 0 };
    if (/descumprimento/i.test(t) && /(manifesta|defesa|contradit)/i.test(t)) return { id: "consequencias", idx: 0 };
    if (/(docente|professor)/i.test(t) && /(informar[aá]|comunicar[aá])/i.test(t) && MAQ.test(t)) return { id: "docente_uso", idx: 0 };
    if (/(permitid|poder[aá]|autorizad)/i.test(t) && /(revis[aã]o (gramatical|ortogr|textual|do texto)|tradu[cç])/i.test(t) && !NEGA.test(t)) return { id: "usos_apoio", idx: 0 };
    if (/(vedad|proibid)/i.test(t) && /(an[aá]lise|conclus|interpreta)/i.test(t)) return { id: "usos_reservados", idx: 0 };
    return null;
  }
  function tipoLivre(t, guia) {
    if (/^\s*(recomenda-se|sugere-se)/i.test(t)) return "recomendacao";
    if (/^\s*(compete|cabe|caber[aá]|incumbe)/i.test(t)) return "competencia";
    if (/descumprimento|\bser[aá]o? (suspens|advertid|desligad|punid|reprovad|exclu[ií]d)|nota zero|receber[aá] nota|sob pena/i.test(t) && !/^\s*(é|fica|ficam) (vedad|proibid)/i.test(t)) return "consequencia";
    if (/(vedad|proibid)/i.test(t)) return "proibicao";
    if (/(permitid|poder[aá]o?\b|[ée] facultad|autorizad)/i.test(t)) return "permissao";
    return guia ? "recomendacao" : "obrigacao";
  }
  const ESTRUTURA = [
    { re: /^(Est[ea]|O presente|A presente)\s+(\S+\s+)?(disp[oõ]e|regula|regulamenta|institui|estabelece|trata)/i, nome: "objeto e âmbito", fonte: "LC nº 95/1998, art. 7º" },
    { re: /entra(r[aá])? em vigor/i, nome: "vigência", fonte: "LC nº 95/1998, art. 8º" },
    { re: /^(Est[ea]|O presente|A presente)\s+(\S+\s+)?ser[aá] revist/i, nome: "revisão periódica", fonte: "Res. CNE/CP 1/2026, art. 12, § 2º" },
    { re: /^Fica(m)? revogad/i, nome: "revogação expressa", fonte: "LC nº 95/1998, art. 9º" }
  ];

  /* ---------- análise ---------- */
  const IGNORAR = ["INICIATIVA", "DIAGNOSTICO_VAZIO", "PUBLICO_SEM_REGRA", "ESFERA", "SEM_REVOGACAO", "VAZIA", "GUIA_NAO_OBRIGA", "LICENCIATURA",
    "CONFLITO_PROIBICAO_TOTAL", "DECLARACAO_SEM_OBRIGACAO", "DUPLICIDADE", "SEM_DESTINATARIO", "NUMERO_ALGARISMO", "SIGLA_SEM_EXPLICACAO"];
  function analisar(texto, opcoes) {
    const op = opcoes || {};
    const L = A().ler(preparar(texto));
    const h = cabecalho(L, texto || "", op);
    const est = { instancia: h.instancia, modo: h.guia ? "orientar" : "regular", esfera: op.esfera || "federal", orgao: h.orgao, instituicao: op.instituicao || "",
      chefia: "", fundamento: h.fundamento, iniciativa: "x", revisaoAnos: h.revisaoAnos, vigenciaDias: h.vigenciaDias, revoga: h.revoga || "x",
      selecoes: {}, livre: { texto: "" }, diagnostico: {}, publicos: [] };
    const leitura = { artigos: L.artigos.length, tipo: h.guia ? "guia" : h.instancia, instancia: h.instancia, guia: h.guia, orgao: h.orgao,
      fundamento: h.fundamento, revisaoAnos: h.revisaoAnos, vigenciaDias: h.vigenciaDias, posGraduacao: false, avisosLeitura: L.problemas.map(p => p.msg) };
    const res = { aviso: AVISO, leitura, itens: [], faltas: [], problemas: [] };
    if (!L.artigos.length) {
      res.problemas.push({ codigo: "PARECER_SEM_ARTIGOS", nivel: "erro", msg: "A Mary não achou artigos no texto colado. Cole a norma com os artigos numerados (\"Art. 1º\", \"Art. 2º\"...) ou, num guia, com os itens numerados (\"1.\", \"2.\"...).", fonte: "Leitura do texto" });
      return res;
    }
    // quem apura: "será examinado por X" ou "Compete a X"
    const corpo = L.artigos.map(textoArt).join(" ");
    let m;
    if ((m = /examinad[oa] (por|pel[oa]s?)\s+(.+?)(,|\.|\s+e poder)/i.exec(corpo))) est.chefia = (m[1].toLowerCase() === "por" ? "" : (/pel(a|as)$/i.test(m[1]) ? "a " : "o ")) + m[2].trim();
    else if ((m = /\b(Compete|Cabe)\s+(?:a|à|ao)\s+([^:,;.]{3,70})/i.exec(corpo))) est.chefia = m[2].trim();
    if (!est.chefia) est.chefia = M().instancia(est.instancia).chefia;
    leitura.chefia = est.chefia;
    leitura.posGraduacao = M().ehPosGraduacao(est);

    // reconhecimento artigo por artigo
    const itens = L.artigos.map(a => ({ art: a, rotulo: nomeArt(a), texto: textoArt(a), status: "", reconhecido: null, tema: null, livre: false, achados: [] }));
    const usados = {};
    for (const it of itens) {
      const est1 = ESTRUTURA.find(e => e.re.test(it.art.caput.texto));
      if (est1 && it.texto.length < 400) { it.estrutura = est1; continue; }
      const r = reconhecer(it.art);
      const conseqEmGuia = h.guia && r && r.disp.cap === "consequencias";
      if (r && !usados[r.disp.id] && !conseqEmGuia) {
        usados[r.disp.id] = it; it.reconhecido = r; est.selecoes[r.disp.id] = r.idx;
        continue;
      }
      it.livre = true;
      const tm = temaLivre(it.texto);
      if (tm && !usados[tm.id] && !conseqEmGuia && D().dispositivos.some(d => d.id === tm.id)) { usados[tm.id] = it; it.tema = tm; est.selecoes[tm.id] = tm.idx; }
      it.tipo = conseqEmGuia ? "consequencia" : tipoLivre(it.texto.replace(/^Orienta-se que:\s*/i, ""), h.guia);
    }

    // 1) revisão da norma reconstruída
    const porDisp = {}; itens.forEach(it => { const d = it.reconhecido ? it.reconhecido.disp.id : it.tema ? it.tema.id : null; if (d) porDisp[d] = it; });
    const geral = [];
    const anota = (p, it, doMotor) => {
      if (doMotor && IGNORAR.includes(p.codigo)) return;
      const q = { codigo: p.codigo, nivel: p.codigo === "COMPETENCIA" ? "aviso" : p.nivel, msg: p.msg, fonte: p.fonte, art: it ? it.rotulo : null };
      if (p.codigo === "COMPETENCIA") q.msg = "Esta instância não costuma ter competência para esta regra. Confira no regimento; se não tiver, a regra deve ser proposta a quem tem.";
      if (it) { if (!it.achados.some(x => x.codigo === q.codigo)) it.achados.push(q); }
      else if (!geral.some(x => x.codigo === q.codigo)) geral.push(q);
    };
    const base = M().revisar(est);
    for (const p of base.problemas) {
      const it = p.dispId && porDisp[p.dispId];
      // problema do texto do MODELO num artigo que só ganhou tema por palavra-chave não vale para o texto da pessoa
      if (it && it.tema && !["CAPES_DECLARACAO_LIMIAR", "TERMO_VAGO"].includes(p.codigo)) continue;
      if (p.dispId && !it) continue;
      anota(p, it || null, true);
    }
    // 2) cada texto próprio, sozinho, com o resto da norma em volta
    const codigosBase = new Set(base.problemas.map(p => p.codigo));
    for (const it of itens.filter(x => x.livre)) {
      const selSem = Object.assign({}, est.selecoes); if (it.tema) delete selSem[it.tema.id];
      const r = M().revisar(Object.assign({}, est, { selecoes: selSem, livre: { texto: it.texto.replace(/^Orienta-se que:\s*/i, ""), tipo: it.tipo, destinatario: "x", cap: "usos" } }));
      r.problemas.filter(p => p.dispId === "livre" || (!p.dispId && !codigosBase.has(p.codigo) && ["GUIA_COM_PENA"].includes(p.codigo)))
        .forEach(p => anota(p, it, true));
    }
    // 3) conferências da norma inteira
    const txt = it => it.texto;
    const RE_PROIBE_TUDO = /(vedad|proibid)[oa]\s+o\s+uso\s+d[ea]\s+(ferramentas?\s+de\s+)?(intelig[eê]ncia artificial|IA)\b([^.;]*)/i;
    const proibeTudo = itens.find(it => { const mm = RE_PROIBE_TUDO.exec(txt(it)); return mm && !/(para|na produ|nas seguintes|ressalv|salvo|exceto|com base|sem |durante)/i.test(mm[4]); });
    const permite = itens.find(it => it !== proibeTudo && !it.estrutura && ((it.reconhecido && it.reconhecido.vari.tipo === "permissao" && it.reconhecido.disp.id !== "correcao") || (it.livre && it.tipo === "permissao" && !(it.tema && it.tema.id === "correcao"))));
    if (proibeTudo && permite)
      anota({ codigo: "CONFLITO_PROIBICAO_TOTAL", nivel: "erro", msg: "Contradição: o " + permite.rotulo + " permite usar IA em certas tarefas, e o " + proibeTudo.rotulo + " proíbe todo uso de IA. As duas regras não podem valer juntas. Delimite a proibição (por exemplo, à análise e às conclusões) ou tire a permissão.", fonte: "Coerência entre artigos (Decreto nº 12.002/2024, art. 11, II, a); Res. CNE/CP 1/2026, arts. 25 e 38 (usos de apoio)" }, proibeTudo);
    const declObrig = itens.some(it => { const s = it.reconhecido || (it.tema && it.tema.id === "declaracao" ? { disp: { id: "declaracao" }, vari: D().dispositivos.find(d => d.id === "declaracao").variantes[it.tema.idx] } : null);
      return s && s.disp.id === "declaracao" && s.vari.tipo === "obrigacao"; }) || itens.some(it => it.livre && /(declarar[aá]o?|dever[aá]o? declarar|deve(m)? declarar|ser[aá] declarad)/i.test(it.texto) && !/recomenda/i.test(it.texto) && !/(nos termos d|prevista n)(esta|este)/i.test(it.texto));
    const remeteDecl = itens.find(it => /(declarad[oa] nos termos d|declara[cç][aã]o prevista n)(esta|este) (norma|plano|resolu|portaria|instru|guia)/i.test(it.texto));
    if (remeteDecl && !declObrig && !h.guia)
      anota({ codigo: "DECLARACAO_SEM_OBRIGACAO", nivel: "aviso", msg: "O " + remeteDecl.rotulo + " remete à declaração de uso \"prevista nesta norma\", mas a norma não obriga ninguém a declarar. Quem cumpre não sabe o que declarar, e quem confere não tem o que exigir.", fonte: "Coerência entre artigos; LC nº 95/1998, art. 11, II, a; Res. CNE/CP 1/2026, art. 28" }, remeteDecl);
    const temApoio = itens.some(it => (it.reconhecido && it.reconhecido.disp.id === "usos_apoio") || (it.tema && it.tema.id === "usos_apoio") || (it.livre && it.tipo === "permissao" && /apoio/i.test(it.texto)));
    const remeteApoio = itens.find(it => /usos? de apoio permitidos? n(esta|este)/i.test(it.texto));
    if (remeteApoio && !temApoio)
      anota({ codigo: "REMISSAO_SEM_ALVO", nivel: "aviso", msg: "O " + remeteApoio.rotulo + " ressalva \"os usos de apoio permitidos nesta norma\", mas a norma não permite nenhum uso de apoio. A ressalva fica vazia: diga quais usos são permitidos ou tire a remissão.", fonte: "Decreto nº 12.002/2024, art. 11, III (ordem lógica); LC nº 95/1998, art. 11, II, a" }, remeteApoio);
    // regras extras do parecer para redações que o Motor não pega (rodada cega 1, 15/12/2026)
    const MAQ2 = /(plataforma|software|sistema|ferramenta|intelig[eê]ncia artificial|\bIA\b|algoritmo|modelo de linguagem|chatbot)/i;
    const PERM2 = /(poder[aáã]o?|podem|\bpode\b|permitid|autorizad|facultad|admitid)/i;
    for (const it of itens.filter(x => x.livre)) {
      const t = it.texto;
      if (/\b(nota|conceito)\b/i.test(t) && MAQ2.test(t) && /(atribuir[aá]|atribu[ií]d[oa]|avaliad[oa]s? (pela|pelo|por)|corrigid[oa]s? (pela|pelo|por)|automaticamente)/i.test(t)
          && (/sem (necessidade de )?(revis|confer|corre[cç])/i.test(t) || !/(revis|confer|decid|ler[aá]|corre[cç])[\wà-ú]*\s+(humana|d[oa] (professor|docente|avaliador)|pel[oa] (professor|docente|avaliador))/i.test(t)) && !NEGA.test(t))
        anota({ codigo: "VEDADO_41_IX", nivel: "erro", msg: "Permite que a máquina dê a nota a trabalho escrito sem correção humana. A Resolução proíbe.", fonte: "Res. CNE/CP 1/2026, art. 41, IX" }, it);
      if (/(modelo de linguagem|intelig[eê]ncia artificial|\bIA\b|ferramenta|sistema|chatbot)/i.test(t) && /(entre os|como|na lista d[eo]s?|no rol d[eo]s?) (autores|coautores|autora|coautora|autor|coautor)\b/i.test(t) && PERM2.test(t) && !NEGA.test(t))
        anota({ codigo: "CAPES_AUTORIA_IA", nivel: "erro", msg: "Admite a IA como autora ou coautora. Autor é a pessoa que cria a obra, e a Portaria CAPES veda atribuir autoria ou coautoria a sistemas de IA. Declare o uso da ferramenta; não a ponha entre os autores.", fonte: "Portaria CAPES nº 494/2026, art. 30, III; Lei nº 9.610/1998, art. 11" }, it);
    }
    if (/detec/i.test(corpo) && !/detec[^.]*(ind[ií]cio|apenas|somente|exclusiv|isoladamente|triagem|alerta)|(ind[ií]cio|triagem|alerta)[^.]*detec/i.test(corpo)) {
      const proc = itens.find(it => /(instaur|abert|abrir|abrir[aá])[^.]*(processo|apura[cç])|processo disciplinar|ser[aá] (punid|reprovad|desligad)/i.test(it.texto) && /(detec|[ií]ndice|percentual|constatad|resultado)/i.test(it.texto) && !/revis[aã]o humana|outras (provas|evid)/i.test(it.texto));
      if (proc) anota({ codigo: "CAPES_DETECTOR_PROCESSO", nivel: "aviso", msg: "Abre apuração ou pune a partir do resultado do detector. Detector serve de triagem e alerta inicial: o processo não pode se fundar apenas no relatório automatizado, e a infração depende de revisão humana e de prova concreta.", fonte: "Portaria CAPES nº 494/2026, art. 17, §§ 1º e 2º; Res. CNE/CP 1/2026, art. 41, X" }, proc);
    }
    if (h.instancia !== "docente" && !h.guia && !h.temVigencia)
      anota({ codigo: "SEM_VIGENCIA", nivel: "aviso", msg: "A norma não diz quando entra em vigor.", fonte: "LC nº 95/1998, art. 8º" }, null);

    // status de cada artigo
    for (const it of itens) {
      const pior = it.achados.some(x => x.nivel === "erro") ? "conflita" : it.achados.some(x => x.nivel === "aviso" && ["validade", "conteudo"].includes(M().grupoDe(x.codigo)) || /^(CAPES_|VEDADO|CONFLITO|DECLARACAO_SEM|GUIA_COM|APURACAO|ESCOPO)/.test(x.codigo)) ? "conflita" : it.achados.length ? "atencao" : "";
      if (pior) it.status = pior;
      else if (it.estrutura) { it.status = "confere"; it.base = it.estrutura.nome; it.fonte = it.estrutura.fonte; }
      else if (it.reconhecido && !it.reconhecido.vari.risco) { it.status = "confere"; it.base = "modelo do app: " + (it.reconhecido.disp.titulo || it.reconhecido.disp.id); it.fonte = it.reconhecido.disp.base; }
      else if (it.tema) { const d = D().dispositivos.find(x => x.id === it.tema.id); it.status = "confere"; it.base = "tema reconhecido: " + (d.titulo || d.id) + " (por palavras-chave)"; it.fonte = d.base; }
      else { it.status = "sem_referencia"; it.base = "texto próprio: a Mary não tem modelo para conferir o conteúdo; não achou conflito nos padrões que conhece"; }
      res.itens.push({ art: it.rotulo, status: it.status, base: it.base || null, fonte: it.fonte || null, achados: it.achados, texto: it.texto });
    }
    // o que falta (pisos)
    const sel = est.selecoes, Dd = D();
    const okSel = id => sel[id] !== undefined && Dd.dispositivos.find(d => d.id === id) && !Dd.dispositivos.find(d => d.id === id).variantes[sel[id]].risco;
    const cobre = new Set(); Object.keys(sel).forEach(id => { if (okSel(id)) (Dd.dispositivos.find(d => d.id === id).cobre || []).forEach(c => cobre.add(c)); });
    const okDecl = okSel("declaracao") && Dd.dispositivos.find(d => d.id === "declaracao").variantes[sel.declaracao].tipo === "obrigacao";
    const exige = (Dd.piso.exige || ["conselho"]).includes(h.instancia);
    const conf = { principios: Dd.piso.principios.every(p => cobre.has(p)), declaracao: okDecl, revisao: h.revisaoAnos > 0,
      comunicacao: okSel("docente_uso") || okSel("plano_ensino"), revisaoHumana: okSel("revisao_humana") || /revis[aã]o,? (por pessoa|humana)/i.test(corpo) };
    (Dd.piso.obrigatorio || []).filter(o => o.cobre && conf[o.cobre] !== undefined).forEach(o =>
      res.faltas.push({ id: o.cobre, norma: "Res. CNE/CP 1/2026, " + o.art, texto: o.texto, status: conf[o.cobre] ? "confere" : (exige ? "falta" : "nao_tratado") }));
    if (leitura.posGraduacao && Dd.pisoCapes) {
      const okDeclPG = okSel("declaracao") && sel.declaracao === 3;
      const confC = { literacia: okSel("literacia"), defesa_oral: okSel("defesa_oral"), declaracao: okDeclPG };
      Dd.pisoCapes.obrigatorio.forEach(o => {
        const st = o.disp ? confC[o.disp] : h.revisaoAnos > 0;
        res.faltas.push({ id: "capes_" + (o.disp || "acompanhamento"), norma: Dd.pisoCapes.norma.replace(/, de .*$/, "") + ", " + o.art, texto: o.texto, status: st ? "confere" : "falta" });
      });
    }
    res.problemas = [...geral, ...itens.flatMap(it => it.achados)];
    res.geral = geral;
    return res;
  }

  G.Parecer = { analisar, preparar, AVISO };
})(typeof window !== "undefined" ? window : globalThis);
