/* Minuta, Mary! — motor (regras puras, sem tela). Usado por app.js e pelos testes. */
(function (G) {
  /* A trilha ativa é sempre window.DADOS; trocar de trilha = trocar window.DADOS. */
  const D = new Proxy({}, { get: (_, k) => (k === "tipos" && !G.DADOS.tipos ? G.TIPOS_BASE : G.DADOS[k]) });
  const TX = (k, padrao) => (G.DADOS.textos && G.DADOS.textos[k] !== undefined ? G.DADOS.textos[k] : padrao);

  /* ---------- numeração (LC 95/1998, art. 10) ---------- */
  function ordinal(n) { return n <= 9 ? n + "º" : n + "."; }
  function romano(n) {
    const t = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
    let s = ""; for (const [v, r] of t) while (n >= v) { s += r; n -= v; } return s;
  }
  function rotuloArt(n) { return "Art. " + ordinal(n); }
  function rotuloPar(i, total) { return total === 1 ? "Parágrafo único." : "§ " + ordinal(i); }

  function instancia(id) { return D.instancias.find(x => x.id === id); }
  function dispositivo(id) { return D.dispositivos.find(x => x.id === id); }

  function chefiaDe(est) { return (est.chefia && est.chefia.trim()) || instancia(est.instancia).chefia; }
  function nomeAto(est) { return est.modo === "orientar" ? "Guia" : instancia(est.instancia).atoNome; }
  function alcance(est) {
    const inst = instancia(est.instancia);
    if (["conselho", "reitoria"].includes(est.instancia) || (inst && inst.amplo))
      return est.instituicao ? "no âmbito da " + est.instituicao.trim() : TX("alcancePadraoAmplo", "no âmbito desta instituição");
    let org = (est.orgao || "").trim().replace(/^(o|a|do|da)\s+/i, "")
      .replace(/^(Colegiado|Coordenação|Conselho(?: Escolar)?|Comissão|Direção)\s+d[oa]s?\s+/i, "");
    if (!org) return TX("alcancePadrao", "no âmbito desta unidade");
    const fem = /^(Pró-Reitoria|Disciplina|Coordenação|Comissão|Unidade|Faculdade|Escola|Turma)/i.test(org);
    return "no âmbito " + (fem ? "da " : "do ") + org;
  }
  function contrai(prep, ch) { // "de" + "a Coordenação" -> "da Coordenação"; "à" etc.
    const m = /^(a|o|as|os)\s+(.*)$/.exec(ch); if (!m) return prep + " " + ch;
    const art = m[1];
    const tab = { de: { a: "da", o: "do", as: "das", os: "dos" }, a: { a: "à", o: "ao", as: "às", os: "aos" },
                  por: { a: "pela", o: "pelo", as: "pelas", os: "pelos" } };
    return tab[prep][art] + " " + m[2];
  }
  function semArtigo(ch) { return ch.replace(/^(a|o|as|os)\s+/, ""); }
  function preencher(txt, est) {
    const ch = chefiaDe(est);
    if (G.DADOS.marcadores) for (const k in G.DADOS.marcadores) txt = txt.split("{" + k + "}").join(G.DADOS.marcadores[k](est, instancia(est.instancia)));
    return txt.replace(/\{ALCANCE\}/g, alcance(est))
      .replace(/(à|À) \{CHEFIA\}/g, (_, p) => contrai("a", ch))
      .replace(/pela \{CHEFIA\}/g, () => contrai("por", ch))
      .replace(/(^|[^\wÀ-ú])(A|a) \{CHEFIA\}/g, (_, pre, A) => pre + (A === "A" ? ch.charAt(0).toUpperCase() + ch.slice(1) : ch))
      .replace(/\{CHEFIA\}/g, ch);
  }
  /* v22: a norma alcança a pós-graduação stricto sensu? (Portaria CAPES nº 494/2026) */
  function ehPosGraduacao(est) {
    if (!D.pisoCapes) return false;
    const id = est.instancia;
    if (id === "ppg") return true;
    return ["conselho", "reitoria", "proreitoria"].includes(id) && /(p[oó]s-gradua|stricto sensu|\bPPGs?\b|\bPRPG\b|\bPROPG\b|\bPOSGRAP\b)/i.test(est.orgao || "");
  }
  function aplicavel(disp, est) {
    return (disp.instancias === "todas" || disp.instancias.includes(est.instancia)) && (!disp.etapas || !est.etapa || disp.etapas.includes(est.etapa));
  }

  /* v21: num guia, "É vedado X" vira "Recomenda-se não X"; "É vedado ao autor usar" vira "Recomenda-se ao autor não usar".
     Devolve null quando a frase não tem esse formato (o guia usa então "Orienta-se que:"). */
  function recomendacaoDeProibicao(c) {
    let m = /^É vedad[oa] o uso de (.+)$/.exec(c);
    if (m) return "Recomenda-se não usar " + m[1];
    m = /^É vedad[oa] ((?:ao|aos|à|às) .+?) ([a-zà-ú]+[aei]r)\b(.*)$/.exec(c);
    if (m) return "Recomenda-se " + m[1] + " não " + m[2] + m[3];
    m = /^É vedad[oa] ([a-zà-ú]+[aeio]r)\b(.*)$/.exec(c);
    if (m) return "Recomenda-se não " + m[1] + m[2];
    return null;
  }

  /* ---------- seleção -> lista de dispositivos escolhidos ---------- */
  function escolhidos(est) {
    const out = [];
    for (const d of D.dispositivos) {
      const v = est.selecoes ? est.selecoes[d.id] : undefined;
      if (v === undefined || v === null || v < 0) continue;
      const vari = d.variantes[v];
      if (!vari) continue;
      out.push({ disp: d, vari, idx: v });
    }
    return out;
  }

  /* ---------- montagem da minuta ---------- */
  function montar(est) {
    const inst = instancia(est.instancia);
    const ato = nomeAto(est);
    const guia = est.modo === "orientar";
    const artigos = []; // {cap, tipo, caput, incisos, paragrafos, origem, ficha, risco}
    const nomeNorma = guia ? "Este Guia" : (inst.id === "docente" ? "Este plano" : "Esta " + ato);

    artigos.push({ cap: "_pre", tipo: "preliminar", origem: "LC nº 95/1998, art. 7º; Decreto nº 12.002/2024, art. 6º (objeto e âmbito nos primeiros dispositivos)",
      caput: nomeNorma + " dispõe sobre o uso de ferramentas de inteligência artificial " + TX("objeto", "nas atividades de ensino, pesquisa e elaboração de trabalhos acadêmicos") + " " + alcance(est) + ".",
      paragrafos: [nomeNorma + " observa as diretrizes da Resolução CNE/CP nº 1, de 11 de novembro de 2026, " + (ehPosGraduacao(est) ? "as da " + D.pisoCapes.norma + ", " : "") + (TX("politica", null) || ("e a política institucional de uso de inteligência artificial" + (est.instituicao ? " da " + est.instituicao : ""))) + "."],
      ficha: { conteudo: "definir objeto e âmbito", destinatario: "toda a unidade", ocasiao: "—", condicao: "—", meio: "—" } });

    for (const cap of D.capitulos) {
      // v21: guia não prevê descumprimento nem apuração (a turma do PRODEMA, 09/12/2026, recebeu "Orienta-se que: o descumprimento...")
      for (const e of (guia && cap.id === "consequencias" ? [] : escolhidos(est).filter(x => x.disp.cap === cap.id))) {
        let tipo = e.vari.tipo;
        let caput = preencher(e.vari.caput, est);
        let paragrafos = (e.vari.paragrafos || []).map(t => preencher(t, est));
        let incisos = (e.vari.incisos || []).map(t => preencher(t, est));
        let convertido = false;
        if (guia && tipo !== "recomendacao" && !e.vari.risco) {
          // em guia, prescrições viram orientação explícita; proibição vira "Recomenda-se não..." (não "Orienta-se que: é vedado")
          const rec = tipo === "proibicao" ? recomendacaoDeProibicao(caput) : null;
          caput = rec || ("Orienta-se que: " + caput.charAt(0).toLowerCase() + caput.slice(1));
          tipo = "recomendacao"; convertido = true;
        }
        if (guia) {
          paragrafos = paragrafos.filter(t => !/(provid[eê]ncias previstas|cap[ií]tulo das consequ[eê]ncias|em caso de apura[cç][aã]o|O descumprimento|in[ií]cio de sua vig[eê]ncia)/i.test(t));
          const g = t => t.replace(/\bdesta norma\b/g, "deste Guia").replace(/\bnesta norma\b/g, "neste Guia").replace(/\bEsta norma\b/g, "Este Guia").replace(/\besta norma\b/g, "este Guia");
          caput = g(caput); paragrafos = paragrafos.map(g); incisos = incisos.map(g);
        }
        artigos.push({ cap: cap.id, tipo, caput,
          incisos,
          paragrafos,
          origem: e.disp.base, casos: e.disp.casos, risco: e.vari.risco || null, dispId: e.disp.id, convertido,
          ficha: Object.fromEntries(Object.entries(e.vari.ficha).map(([k, v]) => [k, preencher(String(v), est)])) });
      }
      // texto livre do usuário entra no fim do seu próprio capítulo
      if (est.livre && est.livre.texto && est.livre.texto.trim() && (est.livre.cap || "usos") === cap.id) {
        artigos.push({ cap: cap.id, tipo: est.livre.tipo || "obrigacao", caput: est.livre.texto.trim(),
          incisos: [], paragrafos: [], origem: "redação própria", risco: null, dispId: "livre",
          ficha: { conteudo: est.livre.conteudo || "", destinatario: est.livre.destinatario || "", ocasiao: est.livre.ocasiao || "",
                   condicao: est.livre.condicao || "", meio: "autoridade" } });
      }
    }

    const anos = Number(est.revisaoAnos) || 0;
    if (anos > 0) artigos.push({ cap: "_fin", tipo: "final", origem: "Res. CNE/CP 1/2026, art. 12, § 2º (revisão periódica)",
      caput: nomeNorma + " será revist" + (guia || ato === "Plano de Ensino" ? "o" : "a") + " a cada " + anos + (anos === 1 ? " ano" : " anos") +
             " ou quando houver alteração " + TX("revisaoMotivo", "da política institucional ou das diretrizes nacionais") + ", por proposta " + contrai("de", chefiaDe(est)) + ".",
      ficha: { conteudo: "rever a norma", destinatario: chefiaDe(est), ocasiao: "a cada " + anos + " anos", condicao: "—", meio: "organização" } });
    const revoga = (est.revoga || "").trim().replace(/[.;]\s*$/, "");
    if (!guia && inst.id !== "docente" && revoga) {
      const itens = revoga.split(/\s*;\s*/).filter(Boolean);
      const comArtigo = t => (/^(a|o|as|os)\s/i.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : "a " + t);
      const um = itens.length === 1 ? comArtigo(itens[0]) : "";
      const g = /^(os|as)\s/.test(um) ? (/^os/.test(um) ? "Ficam revogados " : "Ficam revogadas ") : (/^o\s/.test(um) ? "Fica revogado " : "Fica revogada ");
      artigos.push({ cap: "_fin", tipo: "final", origem: "LC nº 95/1998, art. 9º (cláusula de revogação com lista expressa)",
        caput: itens.length > 1 ? "Ficam revogados:" : g + um + ".",
        incisos: itens.length > 1 ? itens.map((t, i) => comArtigo(t) + (i === itens.length - 1 ? "." : ";")) : [],
        ficha: { conteudo: "revogar norma anterior", destinatario: "—", ocasiao: "—", condicao: "—", meio: "—" } });
    }
    if (!guia && inst.id !== "docente") {
      const dias = Number(est.vigenciaDias) || 0;
      artigos.push({ cap: "_fin", tipo: "final", origem: "LC nº 95/1998, art. 8º; Decreto nº 12.002/2024, arts. 16 a 18 (vigência expressa)",
        caput: nomeNorma + " entra em vigor " + (dias > 0 ? "após decorridos " + dias + " dias de sua publicação." : "na data de sua publicação."),
        ficha: { conteudo: "fixar a vigência", destinatario: "—", ocasiao: "—", condicao: "—", meio: "—" } });
    }

    artigos.forEach((a, i) => { a.incisos = a.incisos || []; a.paragrafos = a.paragrafos || []; a.casos = a.casos || []; a.n = i + 1; a.rotulo = guia ? (i + 1) + "." : rotuloArt(i + 1); });
    return { inst, ato, guia, artigos, epigrafe: epigrafe(est), ementa: ementa(est), preambulo: preambulo(est) };
  }

  function normalizar(t) {
    if (!t || !t.trim()) return "";
    return t.trim().replace(/\s+/g, " ")
      .replace(/\bart\.?\s*(\d+)(?:\s*º)?/gi, (m, n) => "art. " + (Number(n) <= 9 ? n + "º" : n))
      .replace(/(^|[\s(])n(?:o|°|\.º|º)\.?\s*(\d)/gi, "$1nº $2")
      .replace(/\binc(?:\.|iso)?\s+([ivxlc]+)\b/gi, (m, r) => "inciso " + r.toUpperCase())
      .replace(/[.;,]\s*$/, "");
  }
  function epigrafe(est) {
    const inst = instancia(est.instancia);
    if (est.modo === "orientar") return "GUIA DE USO DE INTELIGÊNCIA ARTIFICIAL" + (est.orgao ? " — " + est.orgao.toUpperCase() : "");
    if (inst.id === "docente") return "PLANO DE ENSINO — REGRAS DE USO DE INTELIGÊNCIA ARTIFICIAL" + (est.orgao ? " — " + est.orgao.toUpperCase() : "");
    return inst.ato + " Nº ___, DE ___ DE __________ DE 20__";
  }
  function ementa(est) {
    if (est.modo === "orientar" || est.instancia === "docente") return "";
    return "Dispõe sobre o uso de ferramentas de inteligência artificial " + alcance(est) + ".";
  }
  function preambulo(est) {
    const inst = instancia(est.instancia);
    if (est.modo === "orientar" || inst.id === "docente") return "";
    const org = (est.orgao || "").toUpperCase().replace(/^O\s+|^A\s+/, "");
    const artigo = TX("objeto", null) && /^(DIREÇÃO|SECRETARIA|ESCOLA|COORDENAÇÃO|COMISSÃO)/.test(org) ? "A " : "O ";
    const sujeito = (est.orgao ? artigo + org : inst.sujeito) + (est.instituicao && !inst.amplo && !org.includes(est.instituicao.trim().toUpperCase()) ? " DA " + est.instituicao.toUpperCase() : "");
    const fund = normalizar(est.fundamento) || TX("fundamentoVazio", "[indicar o artigo do Regimento ou Estatuto que dá a competência]");
    const sup = normalizar(est.normaSuperior) ? ", e na " + normalizar(est.normaSuperior).replace(/^(a|na)\s+/i, "") : "";
    return sujeito + ", no uso das atribuições que lhe confere " + fund +
      ", e tendo em vista o disposto " + TX("preambuloRef", "no art. 27 da Resolução CNE/CP nº 1, de 11 de novembro de 2026") + sup + ", " +
      (inst.colegiado ? "RESOLVE:" : "resolve:");
  }

  /* ---------- texto corrido da minuta ---------- */
  function textoArtigo(a) {
    const L = [a.rotulo + " " + a.caput];
    a.incisos.forEach((t, i) => L.push(romano(i + 1) + " – " + t));
    a.paragrafos.forEach((t, i) => L.push(rotuloPar(i + 1, a.paragrafos.length) + " " + t));
    return L.join("\n");
  }
  function capituloDe(id) {
    if (id === "_pre") return "DISPOSIÇÕES PRELIMINARES";
    if (id === "_fin") return "DISPOSIÇÕES FINAIS";
    const c = D.capitulos.find(c => c.id === id); return c ? c.nome : "";
  }
  function blocos(m) { // agrupa por capítulo, na ordem
    const out = []; let atual = null;
    for (const a of m.artigos) {
      if (!atual || atual.cap !== a.cap) { atual = { cap: a.cap, nome: capituloDe(a.cap), artigos: [] }; out.push(atual); }
      atual.artigos.push(a);
    }
    out.forEach((b, i) => b.rotulo = (m.guia ? (i + 1) + ". " : "CAPÍTULO " + romano(i + 1) + "\n") + b.nome);
    return out;
  }
  function textoMinuta(m, est) {
    const L = [m.epigrafe];
    if (m.ementa) L.push("", m.ementa);
    if (m.preambulo) L.push("", m.preambulo);
    for (const b of blocos(m)) { L.push("", b.rotulo); for (const a of b.artigos) L.push("", textoArtigo(a)); }
    L.push("", "", (est && est.signatario) || "[Nome e cargo da autoridade signatária]");
    return L.join("\n");
  }

  /* ---------- quem cada artigo alcança ---------- */
  function publicosDe(a) {
    if (a.cap.startsWith("_")) return [];
    const t = (a.ficha.destinatario || "") + " " + (a.dispId === "livre" ? a.caput : "");
    return D.publicos.filter(p => p.re.test(t)).map(p => p.id);
  }
  function publicosDaMinuta(m) {
    const r = Object.fromEntries(D.publicos.map(p => [p.id, []]));
    m.artigos.forEach(a => publicosDe(a).forEach(id => r[id].push(a)));
    return r;
  }

  /* ---------- revisão do legislador ---------- */
  const VAGAS = [/sempre que poss[ií]vel/i, /\binadequad[oa]\b/i, /\bindevid[oa]\b/i, /\badequad[oa]\b(?! (às|aos|a|ao) )/i, /quando cab[ií]vel/i];
  const GRUPOS = {
    validade: ["SANCAO_FORA_COMPETENCIA", "SANCAO_SEM_COMPETENCIA", "DADOS_PESSOAIS_LEI", "AUTORIA_LEI", "RESERVA_LEGAL", "INOVACAO_SEM_BASE",
      "COMPETENCIA_ALHEIA", "COMPETENCIA", "SISTEMA_ALHEIO", "INICIATIVA", "SEM_FUNDAMENTO", "DOCENTE_PENA", "ESFERA", "GUIA_NAO_OBRIGA",
      "ESCOPO_DISCIPLINA", "APURACAO_FORA_DOCENTE", "GRUPO_SEM_COMPETENCIA", "GUIA_COM_PENA"],
    tecnica: ["REMISSAO_VAGA", "SIGLA_SEM_EXPLICACAO", "NUMERO_ALGARISMO", "VIGENCIA_IMEDIATA", "SEM_REVOGACAO", "REVOGACAO_GENERICA",
      "TERMO_VAGO", "DUPLICIDADE", "REMISSAO_SEM_ALVO", "CONFLITO_REDACAO", "SEM_REVISAO", "DECLARACAO_SEM_OBRIGACAO", "CONFLITO_PROIBICAO_TOTAL"]
  };
  function grupoDe(c) { return GRUPOS.validade.includes(c) ? "validade" : GRUPOS.tecnica.includes(c) ? "tecnica" : "conteudo"; }
  function revisar(est) {
    const m = montar(est);
    /* Texto escrito pela pessoa (ou texto novo de uma alteração) que entrega a nota à máquina sem correção humana (v20). */
    const notaPelaMaquina = t => /(nota|conceito|avalia[çc]|corrig|corre[çc])/i.test(t)
      && (/(atribu[\wà-ú]*|dad[oa]s?|feit[oa]s?|realizad[oa]s?|corrigid[oa]s?|gerad[oa]s?|calculad[oa]s?)\s+(por|pel[oa])\s+(uma |um |a |o )?(ferramenta|sistema|intelig[eê]ncia artificial|IA\b|algoritmo|programa)/i.test(t)
        || /(ferramenta|intelig[eê]ncia artificial|\bIA)\s+(de \S+\s+)?(atribuir[aá]|corrigir[aá]|dar[aá]|avaliar[aá]|dar[aá])/i.test(t))
      && (/\bsem (a |o )?(revis|corre[cç]|supervis|valida|confer)/i.test(t) || !/(revis|corre[cç]|supervis|valida|confer)[\wà-ú]*\s+(humana|d[oa] (professor|docente)|pel[oa] (professor|docente))/i.test(t))
      && !/(vedad|proibid|\bn[aã]o\s|nenhum|jamais|nunca)/i.test(t);
    const P = []; // {codigo, nivel: erro|aviso|dica, msg, fonte, art}
    const add = (codigo, nivel, msg, fonte, art) => P.push({ codigo, nivel, msg, fonte, grupo: grupoDe(codigo), art: art ? art.rotulo : null,
      dispId: art ? art.dispId || null : null, texto: art ? textoArtigo(art) : null });
    const inst = m.inst;

    for (const a of m.artigos) {
      const txt = [a.caput, ...a.incisos, ...a.paragrafos].join(" ");
      if (a.risco && G.DADOS.riscos && G.DADOS.riscos[a.risco]) { const R = G.DADOS.riscos[a.risco]; add(R.codigo, R.nivel, R.msg, R.fonte, a); }
      if (a.risco === "art41ix" || notaPelaMaquina(txt)) add("VEDADO_41_IX", "erro", "Permite dar nota a trabalho escrito por IA. A Resolução proíbe sem correção humana.", "Res. CNE/CP 1/2026, art. 41, IX", a);
      if (a.risco === "art41x" || (/detec/i.test(txt) && /(nota zero|reprova|san[cç][aã]o|pena)/i.test(txt) && !/indício|exclusiva/i.test(txt)))
        add("VEDADO_41_X", "erro", "Pune com base em detector de IA. A Resolução proíbe sanção baseada só nesse resultado.", "Res. CNE/CP 1/2026, art. 41, X", a);
      if (a.tipo === "obrigacao" || a.tipo === "consequencia") {
        if (VAGAS.some(r => r.test(a.caput))) add("TERMO_VAGO", "aviso", "Termo vago (\"sempre que possível\", \"inadequado\", \"indevido\"): quem cumpre não sabe o que fazer, e quem apura não sabe o que provar.", "LC nº 95/1998, art. 11, II, a e c; Decreto nº 12.002/2024, art. 11, II, d", a);
        const dest = (a.ficha.destinatario || "").toLowerCase();
        if (!dest || dest === "—" || /não identificado/.test(dest)) add("SEM_DESTINATARIO", "erro", "Obrigação sem destinatário: diga quem deve cumprir.", "von Wright: destinatário é componente da prescrição", a);
      }
      if (a.tipo === "recomendacao" && !a.convertido && /(sob pena|reprova|nota zero|san[cç][aã]o|puni)/i.test(txt))
        add("RECOMENDACAO_COM_PENA", "erro", "Recomendação com pena é obrigação disfarçada. Escolha: obrigar (e dizer a consequência) ou recomendar (sem pena).", "Quadro teórico: caráter da disposição", a);
      if (a.tipo === "proibicao" && !(a.risco && G.DADOS.riscos && G.DADOS.riscos[a.risco]) && /vedado o uso de (ferramentas de )?(intelig[eê]ncia artificial|ia)\b(?! para)/i.test(a.caput) && !/para|na produção|nas seguintes/i.test(a.caput.split(/intelig[eê]ncia artificial|\bIA\b/i)[1] || ""))
        add("PROIBICAO_GENERICA", "aviso", "Proibição genérica: diga em que tarefa o uso é vedado. A própria Resolução permite usos de apoio (arts. 25 e 38).", "Quadro teórico: conteúdo da proibição", a);
      if (/revogam-se as disposi[cç][oõ]es em contr[aá]rio/i.test(txt))
        add("REVOGACAO_GENERICA", "erro", "A cláusula \"revogam-se as disposições em contrário\" não deve ser usada: liste o que se revoga.", "LC nº 95/1998, art. 9º; Decreto nº 12.002/2024, art. 15, § 1º", a);
      if (a.tipo === "consequencia" && !/(chefia|coordena|inst[aâ]ncia|comiss|colegiado|examinad|apura)/i.test(txt))
        add("SEM_APURACAO", "aviso", "Consequência sem quem apura nem direito de manifestação do interessado.", "Quadro teórico: consequências; Res. CNE/CP 1/2026, art. 29", a);
      if (a.dispId && a.dispId !== "livre") {
        const d = dispositivo(a.dispId);
        if (d && !aplicavel(d, est)) add("COMPETENCIA", "erro", "Esta instância não costuma ter competência para este dispositivo. Proponha-o a quem tem.", "Competência da instância", a);
      }
      if (inst.id === "docente" && a.tipo === "consequencia" && /disciplinar/i.test(txt) === false && /(reprova|nota zero)/i.test(txt))
        add("DOCENTE_PENA", "aviso", TX("docentePena", "No plano de ensino, a consequência deve estar dentro das regras de avaliação do curso."), "Competência do docente", a);
    }

    /* ---------- ficha de validade (v19): competência, iniciativa, reserva legal, matérias da União ----------
       Pedido pela advogada Clara: "uma lei tecnicamente bem redigida não é, necessariamente, uma lei constitucionalmente válida".
       As regras de conteúdo valem para o texto próprio da pessoa ("Um dispositivo seu"); os modelos do app já passam pelo filtro de instância. */
    const livre = m.artigos.find(a => a.dispId === "livre");
    if (livre) {
      const t = [livre.caput, ...livre.incisos, ...livre.paragrafos].join(" ");
      const PESSOA = "(discentes?|docentes?|estudantes?|alunos?|pesquisador(es)?|professor(es|as?)?|servidor(es|as?)?|pessoas?|membros?|fam[ií]lias?|respons[aá]ve(l|is)|pais|orientador(es)?|bolsistas?|candidat[oa]s?)";
      /* "sem consentimento" só protege numa proibição; numa permissão ("poderá compartilhar ... sem consentimento") é o contrário. */
      const PERMITE_SEM = /\b(poder[aá]o?|pode|podem|fica(m)? autorizad[oa]s?|[ée] permitid[oa])(?=[\s,])[^.]*\bsem (o |a )?(consentimento|autoriza[cç][aã]o)/i;
      const protetiva = /(^|[,;:]\s*)((é|fica|ficam) (vedad|proibid)|N[aã]o se |Ningu[eé]m ser[aá])|\b(vedad[oa]s?|proibid[oa]s?) (decidir|aplicar|usar|utilizar|inserir|ceder|adotar|atribuir|coletar|tratar|compartilhar)|\bn[aã]o (inserir[aã]o|inserir|ser[aã]o (inserid|compartilhad|coletad|usad)|se exigir[aá])|\bsem (contrato|consentimento|autoriza[cç][aã]o)/i;
      const remete = /(nos termos d|na forma d|conforme (o |a )?(regime|regimento|estatuto|lei|resolu)|previst[oa]s? n[oa] (regime|regimento|estatuto|lei)|regime disciplinar|regimento (geral|escolar|interno)|estatuto)/i;
      const PENA = /\b(suspen[sd]|advert[eê]ncia|advertid|repreen[sd]|deslig|expuls|jubil|afastad|impedid[oa] de (cursar|se matricular|matricular|participar|frequentar)|cancela\w* (d[ao] |a )?matr[ií]cula|matr[ií]cula cancelada|transfer\w* compuls|transferid[oa] (de|para outra) (turma|escola|turno|unidade)|demiss|demitid|retid[oa]|bloquead[oa]|exclu[ií]d[oa] d[oa]|proibid[oa] de|multa\b|perd(a|er[aá]) (d[ao] |a |o )?(bolsa|vaga|v[ií]nculo|direito)|(bolsa|aux[ií]lio)[^.]{0,40}(cortad|cancelad)|corte d[ao] (bolsa|aux[ií]lio))/i;
      const RESTRINGE = /(n[aã]o poder[aá]|ficar[aá] (impedid|privad|sem )|privad[oa] d|perder[aá]|vedad[oa] a[oa]? (discente|estudante|aluno)|bloque)/i;
      if (PENA.test(t) && !remete.test(t) && !protetiva.test(t)) {
        const naoPune = (inst.naoPode || []).some(x => /san[cç][aã]o|pena/i.test(x)) || inst.id === "docente";
        if (naoPune) add("SANCAO_FORA_COMPETENCIA", "erro", "Esta instância não pode criar pena (suspensão, advertência, desligamento). Pena só existe se estiver prevista em lei, no estatuto ou no regimento, e é aplicada em processo com defesa. Remeta ao regime disciplinar em vez de criar a pena aqui.",
          "CF, art. 5º, II, XXXIX e LV; Lei nº 9.784/1999, art. 2º; " + (inst.naoPode || []).filter(x => /san[cç][aã]o|pena/i.test(x)).join("; ") , livre);
        else add("SANCAO_FORA_COMPETENCIA", "aviso", "A norma cria uma pena. Confira se ela está prevista no Estatuto ou no Regimento Geral; se não estiver, a pena nova depende de alterar esses atos. Remeta ao regime disciplinar e garanta defesa.",
          "CF, art. 5º, II, XXXIX e LV; Lei nº 9.784/1999, art. 2º", livre);
      }
      else if (livre.tipo === "consequencia" && RESTRINGE.test(t) && !remete.test(t) && ((inst.naoPode || []).some(x => /san[cç][aã]o|pena/i.test(x)) || inst.id === "docente"))
        add("SANCAO_FORA_COMPETENCIA", "aviso", "Esta consequência restringe um direito do estudante e não remete ao regime disciplinar. Se ela for além de uma medida acadêmica (refazer, nova entrega, reavaliação, nota), é pena, e esta instância não pode criá-la.",
          "CF, art. 5º, II e LV; Lei nº 9.784/1999, art. 2º", livre);
      if (((/\bdados\b/i.test(t) && /(biom[eé]tric|pessoa(l|is)|sens[ií]ve(l|is)|coletar|coleta|armazen|reten[cç]|compartilh|monitora)/i.test(t)) || /(biom[eé]tri|facia(l|is)|reconhecimento de (voz|rosto)|impress(ão|ões) digita|grava[cç](ão|ões)|imagens? d[oa]s? (alunos|estudantes|discentes|candidatos|crian)|conversas d[oa]s|hist[oó]rico de navega|localiza[cç][aã]o d[oa]s|geolocaliza|(gravar|gravar[aá]|grava) (a |as )?(voz|imagem|imagens|rosto)|monitorar (o|a|os|as) |fotograf|fotos? d[oa]s (alunos|estudantes|discentes|crian)|nome e (a |o )?(matr[ií]cula|CPF|endere)|\\bCPF\\b|hist[oó]rico escolar|armazenad[oa]s?)/i.test(t)) && (!protetiva.test(t) || PERMITE_SEM.test(t)) && !/(13\.709|LGPD|Lei Geral de Prote[cç][aã]o de Dados)/i.test(t))
        add("DADOS_PESSOAIS_LEI", "aviso", "O tratamento de dados pessoais é regulado por lei federal (LGPD), e legislar sobre o tema é competência da União. A norma local não cria regra própria de coleta ou guarda: remete à LGPD, indica a base legal e o encarregado, e só organiza o procedimento.",
          "CF, art. 22, XXX; Lei nº 13.709/2018, arts. 7º, 11 e 14", livre);
      if (/(pertenc|titular|propriedade intelectual|direitos? autora(l|is)|direitos (patrimoniais|morais)|cess[aã]o de direitos|cede\w* [^.]*direito|considera-se autor|ser[aá] (considerad|reconhecid)[oa] autor)/i.test(t) && !/(9\.610|Lei de Direitos Autorais)/i.test(t))
        add("AUTORIA_LEI", "aviso", "Quem é dono de uma obra é matéria de direito civil, regulada pela Lei de Direitos Autorais. A norma pode exigir declaração e atribuir créditos, mas não decide a titularidade.",
          "CF, art. 22, I; Lei nº 9.610/1998", livre);
      if (/\b(cri(a|ar|ad[oa]s?)\b[^.]*\b(cargos?|fun[cç](ão|ões) gratificad|empregos? p[uú]blic)|cargos? remunerad|gratifica[cç]|remunera[cç][aã]o|jeton|pagar[aá]? (adicional|gratifica|jeton|honor)|fun[cç][aã]o gratificada|far[aá] jus a (gratifica|fun[cç]|adicional|remunera)|aumento de (sal[aá]rio|remunera)|receber[aã]o? (pagamento|adicional|di[aá]ria|honor[aá]rio))/i.test(t))
        add("RESERVA_LEGAL", "erro", "Criar cargo, função gratificada ou remuneração depende de lei, cuja iniciativa é do chefe do Poder Executivo. A norma pode designar servidores que já existem, sem cargo novo.",
          "CF, arts. 37, X, 48, X, e 61, § 1º, II, a (por simetria); art. 207 (a autonomia não cria cargos)", livre);
      const singular = !inst.colegiado && inst.id !== "docente";
      const geral = new RegExp("\\b(tod[oa]s? (os |as )?|qualquer |nenhum[a]? )" + PESSOA + "\\b|\\bningu[eé]m\\b", "i").test(t) || /\b(Todos|Todas) (os|as) [a-zà-ú]+s\b[^.]{0,60}\bdever[aã]o\b/i.test(t) || /^(Os|As) (discentes|docentes|estudantes|alunos|orientadores|pesquisadores|fam[ií]lias|respons[aá]veis|pais|servidores|professores)\b[^.]{0,60}\bdever[aã]o\b/i.test(t) ||
        new RegExp("(vedad|proibid)[oa]s? (a|aos|[àa]s) (qualquer )?" + PESSOA + "\\b", "i").test(t);
      if (singular && ["obrigacao", "proibicao"].includes(livre.tipo) && geral && !/(conforme|nos termos|na forma|previst[oa]|Resolu[cç][aã]o n|Regimento|Lei n)/i.test(t))
        add("INOVACAO_SEM_BASE", "aviso", "Ato de autoridade singular (portaria, instrução normativa) executa e detalha; não cria dever novo para toda a comunidade. Indique a resolução do colegiado ou a lei que este artigo regulamenta, ou leve a regra ao colegiado.",
          "CF, art. 5º, II (legalidade); " + (inst.naoPode || []).join("; "), livre);
      if (livre.tipo === "competencia" || /^compete/i.test(livre.caput)) {
        const RANK = (G.DADOS.hierarquiaOrgaos || [
          { re: /\b(MEC|Minist[eé]rio|Conselho Nacional de Educa[cç][aã]o|CNE|Capes|CNPq|ANPD)\b/, n: 0 },
          { re: /Conselho (Universit[aá]rio|Superior|de Ensino|Diretor)|CONSU|CONSEPE|CONSUNI/i, n: 1 },
          { re: /(?<!Pr[oó]-)\bReitor(ia|a)?\b/i, n: 2 },
          { re: /Pr[oó]-Reitor/i, n: 3 },
          { re: /Colegiado d[oa]|Conselho Escolar|Dire[cç][aã]o da Escola/i, n: 4 }]);
        const minha = { conselho: 1, reitoria: 2, proreitoria: 3, ppg: 4, curso: 4, extensao: 4, docente: 5, csistema: 1, secretaria: 2, escola: 3, direcao: 4 }[inst.id] || 4;
        const mC = /^\s*(compete|cabe|caber[aá]|incumbe)\s+(a|ao|à|aos|às)\s+([^:,;.]{0,70})/i.exec(livre.caput);
        const quem = mC ? mC[3] : livre.caput.slice(0, 60);
        const alvo = RANK.find(r => r.re.test(quem));
        if (alvo && alvo.n < minha)
          add("COMPETENCIA_ALHEIA", "aviso", "Este artigo dá tarefa a um órgão superior ou de outra esfera. Uma instância só distribui competências dentro do seu âmbito; ao órgão superior, ela propõe.",
            "Competência da instância (hierarquia do passo 1); Decreto nº 12.002/2024, art. 9º", livre);
      }
      if (inst.id === "csistema" && /municipal/i.test(est.orgao || "") && /(estadua|federa|rede privada de ensino superior)/i.test(t))
        add("SISTEMA_ALHEIO", "aviso", "O conselho municipal normatiza o sistema municipal de ensino: escolas municipais e as privadas de educação infantil. Escolas estaduais respondem ao sistema estadual.",
          "CF, arts. 24, IX, 30, I e II, e 211; Lei nº 9.394/1996 (LDB), arts. 10 e 11", livre);
      // técnica da LC nº 95/1998, art. 11
      if (/\b(artigo|dispositivo|par[aá]grafo|inciso|cap[ií]tulo)s? (anterior|seguinte|precedente)(es|s)?\b|\b(acima|abaixo)\b/i.test(t))
        add("REMISSAO_VAGA", "aviso", "Remissão vaga (\"artigo anterior\", \"abaixo\"): indique o dispositivo pelo número, por exemplo \"no art. 3º\".", "LC nº 95/1998, art. 11, II, g", livre);
      const todoTexto = m.artigos.map(a => [a.caput, ...a.incisos, ...a.paragrafos].join(" ")).join(" ") + " " + (est.normaSuperior || "");
      const siglas = [...new Set((t.match(/\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}\b/g) || []).filter(x => !/^[IVXLCDM]+$/.test(x) && !["CNE", "CP"].includes(x)))];
      const EXTENSO = { IA: /intelig[eê]ncia artificial/i, MEC: /Minist[eé]rio da Educa[cç][aã]o/i, LGPD: /13\.709|Lei Geral de Prote[cç][aã]o de Dados/i, LDB: /9\.394|Diretrizes e Bases/i, ECA: /8\.069|Estatuto da Crian[cç]a/i };
      const semExp = siglas.filter(x => !(EXTENSO[x] && EXTENSO[x].test(todoTexto)) && !new RegExp("\\(" + x + "\\)|" + x + "\\s*\\(\\s*[A-ZÀ-Ú]|" + x + "\\s*[—–-]\\s*[a-zà-ú]").test(todoTexto));
      if (semExp.length)
        add("SIGLA_SEM_EXPLICACAO", "aviso", "Sigla sem explicação (" + semExp.join(", ") + "): na primeira vez, escreva o nome por extenso e a sigla entre parênteses.", "LC nº 95/1998, art. 11, II, e", livre);
      if (/\b\d+\s*%/.test(t) || /(^|[^\wº°/.§-])(?<!n[º°] ?)(?<!art\. ?)(?<!§ ?)\d+(?![\d/º°.-]|\s*de (janeiro|fevereiro|mar[cç]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro))/i.test(t.replace(/\barts?\.\s*\d+º?(\s*(,|a|e)\s*\d+º?)*/gi, "").replace(/\b(Lei|Decreto|Resolu[cç][aã]o|Portaria|Instru[cç][aã]o Normativa|Parecer)( CNE\/CP)? n[º°] ?[\d./-]+/gi, "").replace(/\b(19|20)\d\d\b/g, "")))
        add("NUMERO_ALGARISMO", "dica", "Escreva números e percentuais por extenso (\"quinze dias\", \"dez por cento\"), salvo datas e números de normas.", "LC nº 95/1998, art. 11, II, f", livre);
    }
    // remissões internas sem alvo: o texto manda a um capítulo de consequências que não existe
    const temConseq = escolhidos(est).some(e => e.disp.cap === "consequencias" && !e.vari.risco);
    for (const a of m.artigos) {
      const txt = [a.caput, ...a.incisos, ...a.paragrafos].join(" ");
      if (!temConseq && /(cap[ií]tulo das consequ[eê]ncias|provid[eê]ncias previstas nesta norma)/i.test(txt))
        add("REMISSAO_SEM_ALVO", "aviso", "Este artigo remete às consequências previstas na norma, mas a norma não tem esse capítulo. Inclua o tema \"O que acontece no descumprimento\" (passo 5).", "Decreto nº 12.002/2024, art. 11, III (ordem lógica)", a);
    }
    // ---------- coerência entre artigos ----------
    const arts = m.artigos.filter(a => !a.cap.startsWith("_"));
    const txtA = a => [a.caput, ...a.incisos, ...a.paragrafos].join(" ");
    const permiteRevisao = arts.find(a => a.dispId === "usos_apoio" && a.tipo === "permissao");
    const contraRedacao = arts.find(a => a.dispId !== "parecer_humano" && (a.tipo === "proibicao" || a.tipo === "recomendacao") && /(redação|redigir)/i.test(txtA(a)) && !/(ressalvad|salvo|exceto|apoio permitidos)/i.test(txtA(a)));
    if (permiteRevisao && contraRedacao)
      add("CONFLITO_REDACAO", "aviso", "Conflito: o " + permiteRevisao.rotulo + " permite usar IA na revisão do texto, mas o " + contraRedacao.rotulo + " desaconselha ou proíbe usar IA na redação, sem ressalva. Quem lê não sabe se pode revisar o próprio texto com IA.", "Coerência entre artigos (Decreto nº 12.002/2024, art. 11, II, a)", contraRedacao);
    const regraDetector = arts.find(a => a.dispId === "detector" && a.tipo === "proibicao");
    const penaSemProva = arts.find(a => a.tipo === "consequencia" && /(reprova|nota zero)/i.test(txtA(a)) && !/(examinad|apura|manifesta)/i.test(txtA(a)));
    if (regraDetector && penaSemProva)
      add("CONFLITO_PROVA", "aviso", "Conflito: o " + penaSemProva.rotulo + " prevê pena sem dizer como se prova o descumprimento, e o " + regraDetector.rotulo + " proíbe punir só com base no detector. Na prática, a pena fica sem caminho para ser aplicada.", "Coerência entre artigos; Res. CNE/CP 1/2026, art. 41, X", penaSemProva);
    const palavras = t => new Set(t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").match(/[a-z]{5,}/g) || []);
    for (let i = 0; i < arts.length; i++) for (let j = i + 1; j < arts.length; j++) {
      if (arts[i].dispId !== "livre" && arts[j].dispId !== "livre") continue; // os modelos do app já foram escritos sem repetição
      const A = palavras(txtA(arts[i])), B = palavras(txtA(arts[j]));
      const inter = [...A].filter(w => B.has(w)).length, menor = Math.min(A.size, B.size) || 1;
      const mesmaCoisa = (/declar/i.test(txtA(arts[i])) && /declar/i.test(txtA(arts[j])) && /(metodologia|introdução)/i.test(txtA(arts[i])) && /(metodologia|introdução)/i.test(txtA(arts[j])));
      if (inter / menor >= 0.6 || mesmaCoisa)
      { const [orig, rep] = arts[i].dispId === "livre" ? [arts[j], arts[i]] : [arts[i], arts[j]];
        add("DUPLICIDADE", "aviso", "O " + rep.rotulo + " repete o que já diz o " + orig.rotulo + ", com outra redação. Duas regras para a mesma coisa abrem espaço para leituras diferentes: fique com uma.", "Decreto nº 12.002/2024, art. 11, II, c (mesmas palavras para a mesma ideia)", rep); }
    }
    // ---------- v21: brechas que a turma do PRODEMA (09/12/2026) atravessou ----------
    const selDe = id => (est.selecoes || {})[id];
    const temSel = id => selDe(id) !== undefined && selDe(id) !== null && selDe(id) >= 0;
    // plano de ensino vale para uma disciplina, não para o programa, o curso ou um grupo
    const org = (est.orgao || "").trim();
    if (inst.id === "docente" && !G.DADOS.etapas && org && !/\bdisciplina\b/i.test(org) &&
        /(programa|p[oó]s-gradua|\bPPGs?\b|\bPPG[A-Z]+|\bPRODEMA\b|doutorado|mestrado|colegiado|grupo de pesquisa|\bGP[A-Z]{2,}\b|\bcurso de\b|departamento|n[uú]cleo)/i.test(org))
      add("ESCOPO_DISCIPLINA", "erro", "O plano de ensino vale só para a sua disciplina, e o nome informado (\"" + org + "\") é de um programa, curso ou grupo. Escreva o nome da disciplina. Se a regra é para o programa inteiro, ela é uma resolução do colegiado: volte ao início e escolha \"Para a instituição\".",
        "Competência do docente (plano de ensino); Regimento do programa");
    // no plano de ensino, quem examina o descumprimento é o docente; a coordenação recebe o encaminhamento
    if (inst.id === "docente" && !m.guia && /(coordena|colegiado|comiss|dire[cç][aã]o|secretaria|pr[oó]-reitoria|reitoria|programa|p[oó]s-gradua)/i.test(chefiaDe(est)) &&
        m.artigos.some(a => a.cap === "consequencias" || /\{CHEFIA\}/.test(((dispositivo(a.dispId) || {}).variantes || []).map(v => v.caput + (v.paragrafos || []).join(" ")).join(" "))))
      add("APURACAO_FORA_DOCENTE", "aviso", "No plano de ensino, quem examina o descumprimento é o docente da disciplina. \"" + chefiaDe(est) + "\" não está sob o plano de ensino: o docente pode encaminhar o caso a ela, mas não lhe dar tarefa.",
        "Competência do docente; Decreto nº 12.002/2024, art. 9º");
    // grupo de pesquisa não é instância normativa
    if (!m.guia && /(grupo de pesquisa|\bGP[A-Z]{2,}\b|laborat[oó]rio|n[uú]cleo de (estudos|pesquisa))/i.test(org))
      add("GRUPO_SEM_COMPETENCIA", "aviso", "Grupo de pesquisa ou laboratório não tem competência para baixar norma que obrigue os seus membros. Ele pode escrever um guia (passo 3, \"Orientar\") ou propor a regra ao colegiado do programa.",
        "Competência da instância; Regimento do programa");
    // guia não prevê pena nem apuração
    if (m.guia && livre && (livre.tipo === "consequencia" || /(sob pena|san[cç][aã]o|puni|reprova|nota zero|disciplinar|apura[cç][aã]o|advert[eê]ncia|suspens|deslig)/i.test([livre.caput, ...livre.incisos, ...livre.paragrafos].join(" "))))
      add("GUIA_COM_PENA", "erro", "Guia orienta e não pune: ele não pode prever apuração, pena nem encaminhamento disciplinar. Tire a consequência do seu texto ou volte ao passo 3 e escolha \"Regular\".",
        "Guia não é ato normativo; quadro teórico: recomendação sem sanção", livre);
    // permissão ou dever que remete a uma declaração que a norma não exige
    if (!m.guia && !(temSel("declaracao") && dispositivo("declaracao") && dispositivo("declaracao").variantes[selDe("declaracao")].tipo === "obrigacao" && !dispositivo("declaracao").variantes[selDe("declaracao")].risco)) {
      const remeteDecl = arts.find(a => a.dispId !== "declaracao" && /(declarad[oa] nos termos d|declara[cç][aã]o prevista n)(esta|este) (norma|plano|resolu|portaria|instru)/i.test(txtA(a)));
      if (remeteDecl)
        add("DECLARACAO_SEM_OBRIGACAO", "aviso", "O " + remeteDecl.rotulo + " remete à declaração de uso \"prevista nesta norma\", mas a norma não obriga ninguém a declarar" + (temSel("declaracao") ? " (o artigo da declaração só recomenda)" : "") + ". Quem cumpre não sabe o que declarar, e quem confere não tem o que exigir.",
          "Coerência entre artigos; LC nº 95/1998, art. 11, II, a; Res. CNE/CP 1/2026, art. 28", remeteDecl);
    }
    // proibição total contra usos permitidos
    const proibeTudo = arts.find(a => a.tipo === "proibicao" && /vedado o uso de (ferramentas de )?(intelig[eê]ncia artificial|ia)\b(?! para)/i.test(a.caput) && !/(para|na produção|nas seguintes|ressalvad|salvo|exceto)/i.test(a.caput.split(/intelig[eê]ncia artificial|\bIA\b/i)[1] || ""));
    const permite = arts.find(a => a.tipo === "permissao" && a.dispId !== "correcao");
    if (proibeTudo && permite)
      add("CONFLITO_PROIBICAO_TOTAL", "erro", "Contradição: o " + permite.rotulo + " permite usar IA em certas tarefas, e o " + proibeTudo.rotulo + " proíbe todo uso de IA nos trabalhos. As duas regras não podem valer juntas. Delimite a proibição (por exemplo, à análise e às conclusões) ou tire a permissão.",
        "Coerência entre artigos (Decreto nº 12.002/2024, art. 11, II, a)", proibeTudo);
    // ---------- v22: Portaria CAPES nº 494/2026 (pós-graduação stricto sensu) ----------
    const PG = ehPosGraduacao(est);
    const FONTE_CAPES = "Portaria CAPES nº 494/2026";
    const NEGA = /(vedad|proibid|\bn[aã]o\b|nenhum|jamais|nunca)/i;
    const PERMITE = /(poder[aáã]o?|podem|\bpode\b|permitid|permite-se|autorizad|facultad|faculta-se|admitid|admite-se)/i;
    const MAQ = /(intelig[eê]ncia artificial|\bIA\b|ferramenta|sistema|chatbot)/i;
    const defesaModelo = arts.find(a => a.risco === "capes_defesa");
    if (defesaModelo) add("CAPES_DEFESA", "erro", "Permite usar IA durante a arguição. A Portaria CAPES veda ao pós-graduando usar IA para formular, sugerir ou complementar respostas na apresentação e na arguição, presencial ou híbrida; só a tecnologia assistiva justificada fica ressalvada.", FONTE_CAPES + ", art. 9º, § 2º", defesaModelo);
    if (livre) {
      const t = [livre.caput, ...livre.incisos, ...livre.paragrafos].join(" ");
      if (!defesaModelo && /(argui[cç][aã]o|apresenta[cç][aã]o d[ao] (defesa|trabalho|disserta|tese)|durante a defesa|na defesa|sess[aã]o de defesa|sess[aã]o p[uú]blica de defesa)/i.test(t) && !/(parecer|prepar|antes d[ao] (sess|defesa|apresenta))/i.test(t) && MAQ.test(t) && PERMITE.test(t) && !NEGA.test(t))
        add("CAPES_DEFESA", PG ? "erro" : "aviso", PG ? "Permite usar IA durante a defesa. A Portaria CAPES veda ao pós-graduando usar IA para formular, sugerir ou complementar respostas na apresentação e na arguição; só a tecnologia assistiva justificada fica ressalvada."
          : "Permite usar IA durante a defesa. Na pós-graduação stricto sensu isso é vedado pela Portaria CAPES; fora dela, confira se a defesa ainda mede o domínio do próprio autor sobre o trabalho.", FONTE_CAPES + ", arts. 8º e 9º, § 2º", livre);
      if (((/(intelig[eê]ncia artificial|\bIA\b|ferramenta|sistema|chatbot|modelo)[^.]{0,80}\b(indicad|listad|reconhecid|considerad|apontad|mencionad|inclu[ií]d|figurar|constar|aparecer)[a-zà-ú]*\s+(como\s+)?(autor|coautor|co-autor)/i.test(t))
           || (MAQ.test(t) && /(lista|rol|rela[cç][aã]o) de (autores|coautores)|entre os (autores|coautores)/i.test(t))
           || /(atribu[a-zà-ú-]+|conced[a-zà-ú-]+|reconhec[a-zà-ú-]+)\s+(a\s+)?(autoria|coautoria)\s+(a|à|ao|aos|às)\s+[^.]{0,30}(ferramenta|sistema|intelig|\bIA\b)/i.test(t)) && !NEGA.test(t))
        add("CAPES_AUTORIA_IA", "erro", "Admite a IA como autora ou coautora. Autor é a pessoa que cria a obra, e a Portaria CAPES veda atribuir autoria ou coautoria a sistemas de IA. Declare o uso da ferramenta; não a ponha entre os autores.", FONTE_CAPES + ", art. 30, III; Lei nº 9.610/1998, art. 11", livre);
      if (/detec/i.test(t) && /(instaur|abert|abrir|processo|apura[cç])/i.test(t) && !/(apenas|somente|isoladamente|exclusivamente como|alerta|triagem|ind[ií]cio|outras (provas|evid)|\bn[aã]o\b|vedad|proibid)/i.test(t))
        add("CAPES_DETECTOR_PROCESSO", "aviso", "Abre apuração só porque o detector acusou. Detector serve de triagem e alerta inicial: o processo não pode se fundar apenas no relatório automatizado, e a infração depende de revisão humana e de prova concreta (plágio, dado falsificado, referência inexistente).", FONTE_CAPES + ", art. 17, §§ 1º e 2º; Res. CNE/CP 1/2026, art. 41, X", livre);
      if ((/parecer/i.test(t) || (/(decis[aã]o|\bnota\b|conceito)/i.test(t) && /(banca|parecerista|avaliador|comiss[aã]o)/i.test(t))) && MAQ.test(t) && /(redig|elabor|escrev|fundament|ger[ae]|atribu)/i.test(t) && PERMITE.test(t) && !NEGA.test(t))
        add("CAPES_PARECER", "aviso", "Deixa a IA redigir ou fundamentar o parecer. Nos processos da Capes, parecer, nota e decisão são atribuição exclusiva e indelegável de pessoa, inclusive a redação do parecer. A regra não alcança por si as bancas da instituição, mas a norma pode adotá-la; e a nota a texto autoral continua exigindo correção humana.", FONTE_CAPES + ", arts. 3º, parágrafo único, e 19; Res. CNE/CP 1/2026, art. 29", livre);
    }
    if (PG && !m.guia) { // guia não obriga: o limiar da declaração só pesa na norma
      const v = selDe("declaracao");
      if (temSel("declaracao") && (v === 0 || v === 1))
        add("CAPES_DECLARACAO_LIMIAR", "aviso", "Na pós-graduação stricto sensu, a Portaria CAPES manda declarar no próprio trabalho o uso de sistemas de IA, com os sistemas e a finalidade, e não só da IA generativa: conta também o recurso de IA que o autor acionou dentro de busca, tradução, revisão textual ou análise de dados (não a funcionalidade que ele desconhecia). O filtro de \"uso relevante\"" + (v === 1 ? " e a simples recomendação não bastam" : " não basta") + ": escolha \"Obrigar a declarar todo uso (pós-graduação stricto sensu)\" no tema da declaração.",
          FONTE_CAPES + ", arts. 11 e 14", arts.find(a => a.dispId === "declaracao"));
      const artPub = arts.find(a => a.dispId === "publicacoes" && selDe("publicacoes") === 0);
      if (artPub) add("CAPES_DECLARACAO_LIMIAR", "aviso", "O " + artPub.rotulo + " manda declarar só o \"uso relevante\" nos artigos. Na pós-graduação stricto sensu, a Portaria CAPES pede declarar os sistemas de IA usados e a finalidade de cada uso (art. 14); a regra dos artigos fica desigual à das dissertações e teses. Escolha a opção \"Obrigar a declarar todo uso e a parecer pessoalmente (pós-graduação stricto sensu)\".",
        FONTE_CAPES + ", arts. 11 e 14", artPub);
    }
    if (!m.guia && (PG || inst.id === "conselho")) {
      const ok = id => temSel(id) && dispositivo(id) && dispositivo(id).variantes[selDe(id)] && !dispositivo(id).variantes[selDe(id)].risco;
      const okDecl = ok("declaracao") && dispositivo("declaracao").variantes[selDe("declaracao")].tipo === "obrigacao";
      const faltaCapes = [!ok("literacia") && "literacia em IA para os pós-graduandos (art. 7º)", !ok("defesa_oral") && "defesa oral sem IA na arguição (arts. 9º e 10)", !okDecl && "obrigação de declarar o uso no trabalho (art. 14)"].filter(Boolean);
      if (faltaCapes.length)
        add("PISO_CAPES", PG ? "aviso" : "dica", (PG ? "Pós-graduação stricto sensu: a Portaria CAPES nº 494/2026 manda o programa adequar suas normas em " : "Se a instituição oferece pós-graduação stricto sensu, a Portaria CAPES nº 494/2026 pede adequação em ") + D.pisoCapes.prazo.split(" (art. 42)")[0] + ". Ainda faltam: " + faltaCapes.join("; ") + ".",
          FONTE_CAPES + ", arts. 7º, 9º, 10, 14 e 42");
    }
    // ---------- públicos ----------
    const alcPub = publicosDaMinuta(m);
    (est.publicos || []).forEach(pid => {
      const P = D.publicos.find(x => x.id === pid);
      if (P && !alcPub[pid].length) add("PUBLICO_SEM_REGRA", "aviso", P.nome + ": você marcou este público no passo 1, mas nenhum artigo diz o que ele deve, pode ou não pode fazer.", "Quadro teórico: destinatários");
    });
    if (m.guia && escolhidos(est).some(e => ["obrigacao", "proibicao", "consequencia"].includes(e.vari.tipo)))
      add("GUIA_NAO_OBRIGA", "dica", "Num guia, obrigações e proibições foram transformadas em orientações. Para obrigar, a instância precisa aprovar uma norma.", "Guia não é ato normativo");

    // cobertura do piso nacional (art. 27): só exigida da política institucional
    const cobre = new Set();
    escolhidos(est).forEach(e => { if (!e.vari.risco) (e.disp.cobre || []).forEach(c => cobre.add(c)); });
    const faltam = D.piso.principios.filter(p => !cobre.has(p));
    const PZ = D.piso, cod = PZ.codigo || "ART27_PRINCIPIOS", fontePiso = PZ.fonte || "Res. CNE/CP 1/2026, art. 27";
    if ((PZ.exige || ["conselho"]).includes(inst.id) && faltam.length)
      add(cod, "erro", (PZ.msgErro || "A política institucional precisa contemplar: ") + faltam.map(p => PZ.principioNome[p]).join(", ") + ".", fontePiso);
    else if (faltam.length)
      add(cod, "dica", (PZ.msgDica || "Ainda não tratados: ") + faltam.map(p => PZ.principioNome[p]).join(", ") + (PZ.msgDica ? "." : ". Na sua instância isso pode ficar com a política institucional, mas convém remeter a ela."), fontePiso);

    if (est.licenciatura && ["conselho", "curso"].includes(inst.id) && !(est.selecoes && est.selecoes.licenciatura >= 0))
      add("LICENCIATURA", "erro", "Curso de licenciatura: falta a formação inicial docente para atuar com IA.", "Res. CNE/CP 1/2026, art. 27, § 3º, e art. 26");
    if (!(Number(est.revisaoAnos) > 0))
      add("SEM_REVISAO", "aviso", "A norma não diz quando será revista.", "Res. CNE/CP 1/2026, art. 12, § 2º");
    if (!m.guia && inst.id !== "docente" && !(est.fundamento && est.fundamento.trim()))
      add("SEM_FUNDAMENTO", "aviso", TX("semFundamento", "Indique, no preâmbulo, o artigo do Regimento ou do Estatuto que dá competência à instância."), "Decreto nº 12.002/2024, art. 4º, I, c, 2 (fundamento de validade)");
    if (est.esfera && est.esfera !== "federal")
      add("ESFERA", "dica", TX("esferaMsg", "O Decreto nº 12.002/2024 obriga só a administração federal. Para universidades estaduais ou privadas, siga as regras próprias e use o decreto como boa prática."), "Decreto nº 12.002/2024, art. 2º");
    if (!m.guia && inst.id !== "docente" && !(Number(est.vigenciaDias) > 0) && (["conselho", "csistema", "secretaria"].includes(inst.id)))
      add("VIGENCIA_IMEDIATA", "aviso", "Política que alcança toda a instituição ou toda a rede deve dar prazo para ser conhecida antes de valer. \"Entra em vigor na data de sua publicação\" fica para normas de pequena repercussão. Escolha 30, 60 ou 90 dias no passo 6.",
        "LC nº 95/1998, art. 8º, caput e § 2º");
    if (!m.guia && inst.id !== "docente" && !(est.revoga && est.revoga.trim()))
      add("SEM_REVOGACAO", "dica", "Se a instância já tem norma sobre uso de IA, diga qual se revoga (passo 6) ou remeta a ela. Duas normas sobre o mesmo assunto, sem remissão, confundem quem cumpre.",
        "LC nº 95/1998, arts. 7º, IV, e 9º");
    if (!m.guia && inst.colegiado && !(est.iniciativa && est.iniciativa.trim()))
      add("INICIATIVA", "dica", "Diga quem propõe esta norma ao colegiado (passo 1) e confira no regimento se essa pessoa ou órgão tem iniciativa sobre a matéria, qual o quórum e se há parecer prévio. Proposta de quem não tem iniciativa é vício de forma, mesmo que o colegiado aprove.",
        "Regimento da instância; por analogia, CF, art. 61 (iniciativa) e art. 59 (processo)");
    if (D.diagnostico && !D.diagnostico.some(q => ((est.diagnostico || {})[q.id] || "").trim()))
      add("DIAGNOSTICO_VAZIO", "dica", "O diagnóstico (passo 2) está em branco, e a nota justificativa sai vazia. Quem vai votar a norma precisa saber que problema ela resolve: responda ao menos à primeira pergunta.", "Decreto nº 12.002/2024, Anexo (nota justificativa)");
    if (escolhidos(est).length === 0 && !(est.livre && est.livre.texto))
      add("VAZIA", "erro", "A norma ainda não tem nenhum dispositivo de conteúdo.", "—");
    return { minuta: m, problemas: P };
  }

  G.Motor = { ehPosGraduacao, grupoDe, epigrafe, ementa, preambulo, publicosDe, publicosDaMinuta, normalizar, ordinal, romano, rotuloArt, rotuloPar, montar, revisar, textoMinuta, textoArtigo, blocos, instancia, dispositivo, aplicavel, escolhidos, preencher };
})(typeof window !== "undefined" ? window : globalThis);
