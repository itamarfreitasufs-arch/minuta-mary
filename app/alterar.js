/* Minuta, Mary! — alteração de norma vigente (LC nº 95/1998, art. 12). Regras puras, sem tela; usa o Motor.
   ler(texto): reconhece artigos, parágrafos, incisos e alíneas de uma norma colada (inclusive de PDF, com linhas quebradas).
   montar(est): gera a norma alteradora (substituição e acréscimo, com "(NR)", sem renumerar; revogação expressa) e o texto compilado.
   revisar(est): problemas do modo de alteração, mais a ficha de validade e a técnica sobre cada texto novo. */
(function (G) {
  const M = () => G.Motor;
  const PONTOS = "......................................................";
  const LETRAS = "abcdefghijklmnopqrstuvwxyz";
  const ordinal = n => (n <= 9 ? n + "º" : String(n));
  function deRomano(s) {
    const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }; let t = 0;
    for (let i = 0; i < s.length; i++) { const a = v[s[i]], b = v[s[i + 1]] || 0; t += a < b ? -a : a; }
    return t;
  }
  const comArtigo = t => { t = (t || "").trim(); return !t ? "" : (/^(a|o|as|os)\s/i.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : "a " + t); };
  const de = t => { const m = /^(a|o|as|os)\s+(.*)$/.exec(comArtigo(t)); return m ? { a: "da", o: "do", as: "das", os: "dos" }[m[1]] + " " + m[2] : "de " + t; };
  const maiusc = t => t.charAt(0).toUpperCase() + t.slice(1);
  const revogadoTxt = t => /^\(?\s*revogad[oa]s?\b[^()]*\)?\s*[.;]?\s*$/i.test((t || "").trim());

  /* ---------- rótulos ---------- */
  function rotArt(a) { return "Art. " + ordinal(a.num) + (a.suf ? "-" + a.suf + "." : (a.num <= 9 ? "" : ".")); }
  function nomeArt(a) { return "art. " + ordinal(a.num) + (a.suf ? "-" + a.suf : ""); }
  function rotPar(p, art) { return p.unico ? "Parágrafo único." : "§ " + ordinal(p.num) + (p.suf ? "-" + p.suf : ""); }
  function rotInc(i) { return M().romano(i.num) + (i.suf ? "-" + i.suf : ""); }
  function rotAli(l) { return LETRAS[l.num - 1] + (l.suf ? "-" + l.suf : "") + ")"; }

  /* ---------- leitura ---------- */
  const RE = {
    art: /^Art\.?\s*(\d+)(?:\.(?=\s*[º°]))?\s*(?:º|°|o(?=[\s.\-–]))?\s*(?:-([A-Z])(?![a-zà-ú]))?\s*[.\-–]?\s*(.*)$/,
    parU: /^Par[áa]grafo\s+[úu]nico\s*[.\-–:]?\s*(.*)$/i,
    par: /^§\s*(\d+)(?:\.(?=\s*[º°]))?\s*(?:º|°|o(?=[\s.\-–]))?\s*(?:-([A-Z])(?![a-zà-ú]))?\s*[.\-–]?\s*(.*)$/,
    inc: /^([IVXLCDM]+)(?:-([A-Z]))?\s*(?:[–—-]|\.(?=\s))\s*(.*)$/,
    ali: /^([a-z])(?:-([A-Z]))?\)\s*(.*)$/,
    tit: /^(CAP[ÍI]TULO|T[ÍI]TULO|LIVRO|SE[ÇC][ÃA]O|Se[çc][ãa]o|Subse[çc][ãa]o|SUBSE[ÇC][ÃA]O|DISPOSI[ÇC][ÕO]ES|DAS?\s|DOS?\s)/
  };
  /* Restos de PDF e de sistemas (número de página, carimbo do SEI) que não fazem parte do texto. */
  const LIXO = /^(?:p[áa]g(?:ina|\.)?\s*\d+(?:\s*(?:de|\/)\s*\d+)?|\d{1,3}|\d+\s*\/\s*\d+|-\s*\d+\s*-)$/i;
  function quebrar(texto) {
    let t = (texto || "").replace(/\r/g, "").replace(/ /g, " ");
    t = t.replace(/[ \t]+(?=Art\.?\s*\d+\.?\s*(?:º|°|o)?\s*(?:-[A-Z])?\s*[.\-–]?\s+[A-ZÀ-Ú(])/g, "\n")
      .replace(/([.;:])[ \t]+(?=§\s*\d)/g, "$1\n")
      .replace(/([.;:])[ \t]+(?=Par[áa]grafo\s+[úu]nico)/gi, "$1\n")
      .replace(/([.;:])[ \t]+(?=[IVXLC]+(?:-[A-Z])?\s*[–—-]\s)/g, "$1\n")
      .replace(/([.;:])[ \t]+(?=[a-z](?:-[A-Z])?\)\s)/g, "$1\n");
    return t.split("\n").map(x => x.trim()).filter(x => x && !LIXO.test(x));
  }
  /* Divisões (Capítulo, Seção) e seus nomes: em maiúsculas, ou "Seção II", ou "Das Disposições Gerais" logo depois de um ponto final. */
  function ehTitulo(L, ultimo) {
    if (/^(CAP[ÍI]TULO|T[ÍI]TULO|LIVRO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O|ANEXO)\b/i.test(L) && /^\S+\s+([IVXLC]+|[ÚU]NICO|[ÚU]NICA)\b/i.test(L)) return true;
    if (L.length < 90 && !/[.;:,]$/.test(L) && /^(DAS?|DOS?|DISPOSI)/.test(L) && L === L.toUpperCase() && /[A-Z]/.test(L)) return true;
    return L.length < 90 && !/[.;:,]$/.test(L) && /^(Das?|Dos?|Disposi[çc][õo]es)\s/.test(L) && (!ultimo || /[.:]["”)]?$/.test(ultimo.texto));
  }
  function ler(texto) {
    const linhas = quebrar(texto);
    const artigos = [], cabecalho = [], problemas = [];
    let art = null, par = null, inc = null, ali = null, ultimo = null;
    let pend = [], titulos = []; // linhas que começam com maiúscula depois de ponto final: continuação ou fecho (assinatura, anexo)
    const descarrega = () => { if (pend.length && ultimo) { ultimo.texto = (ultimo.texto + " " + pend.join(" ")).trim(); ultimo.revogado = revogadoTxt(ultimo.texto); } pend = []; };
    const novoTexto = (o, t) => { o.texto = t; o.revogado = revogadoTxt(t); ultimo = o; };
    for (const L of linhas) {
      let m;
      if (art && (RE.art.test(L) || RE.parU.test(L) || RE.par.test(L) || RE.inc.test(L) || RE.ali.test(L))) descarrega();
      if ((m = RE.art.exec(L)) && (!art || true)) {
        art = { tipo: "art", num: Number(m[1]), suf: m[2] || "", caput: { texto: "" }, incs: [], pars: [], extras: titulos }; titulos = [];
        art.caput.texto = m[3]; art.revogado = revogadoTxt(m[3]); art.caput.revogado = art.revogado; ultimo = art.caput;
        artigos.push(art); par = inc = ali = null; continue;
      }
      if (!art) { if (ehTitulo(L, null)) titulos.push(L); else { cabecalho.push(...titulos, L); titulos = []; } continue; }
      if ((m = RE.parU.exec(L))) { par = { unico: true, num: 1, suf: "", incs: [] }; novoTexto(par, m[1]); art.pars.push(par); inc = ali = null; continue; }
      if ((m = RE.par.exec(L))) { par = { unico: false, num: Number(m[1]), suf: m[2] || "", incs: [] }; novoTexto(par, m[3]); art.pars.push(par); inc = ali = null; continue; }
      if ((m = RE.inc.exec(L)) && deRomano(m[1]) > 0 && deRomano(m[1]) < 200) {
        inc = { num: deRomano(m[1]), suf: m[2] || "", alis: [] }; novoTexto(inc, m[3]); (par ? par.incs : art.incs).push(inc); ali = null; continue;
      }
      if ((m = RE.ali.exec(L)) && inc) { ali = { num: LETRAS.indexOf(m[1]) + 1, suf: m[2] || "" }; novoTexto(ali, m[3]); inc.alis.push(ali); continue; }
      if (ehTitulo(L, ultimo)) { descarrega(); titulos.push(L); continue; }
      if (ultimo && (pend.length || (/[.]["”)]?$/.test(ultimo.texto) && /^[A-ZÀ-Ú]/.test(L)))) { pend.push(L); continue; }
      if (ultimo) { ultimo.texto = (ultimo.texto + " " + L).trim(); ultimo.revogado = revogadoTxt(ultimo.texto); }
    }
    const rodape = titulos.concat(pend); pend = [];
    // ids e mapa de dispositivos
    const dispositivos = {};
    for (const a of artigos) {
      a.id = "art" + a.num + (a.suf ? "-" + a.suf : "");
      if (dispositivos[a.id]) problemas.push({ codigo: "ALT_LEITURA", msg: "O " + nomeArt(a) + " aparece duas vezes na norma colada." });
      dispositivos[a.id] = { rotulo: "o " + nomeArt(a), texto: a.caput.texto, art: a, obj: a };
      a.caput.id = a.id + ".cap"; dispositivos[a.caput.id] = { rotulo: "o caput do " + nomeArt(a), texto: a.caput.texto, art: a, obj: a.caput };
      const regInc = (lista, base, dono) => lista.forEach(i => {
        i.id = base + ".inc" + i.num + (i.suf ? "-" + i.suf : "");
        dispositivos[i.id] = { rotulo: "o inciso " + rotInc(i) + " " + dono, texto: i.texto, art: a, obj: i };
        i.alis.forEach(l => { l.id = i.id + ".ali" + l.num + (l.suf ? "-" + l.suf : ""); dispositivos[l.id] = { rotulo: "a alínea " + rotAli(l).replace(")", "") + " do inciso " + rotInc(i) + " " + dono, texto: l.texto, art: a, obj: l, fem: true }; });
      });
      regInc(a.incs, a.id, "do " + nomeArt(a));
      a.pars.forEach(p => {
        p.id = a.id + (p.unico ? ".parU" : ".par" + p.num + (p.suf ? "-" + p.suf : ""));
        dispositivos[p.id] = { rotulo: (p.unico ? "o parágrafo único" : "o § " + ordinal(p.num) + (p.suf ? "-" + p.suf : "")) + " do " + nomeArt(a), texto: p.texto, art: a, obj: p };
        regInc(p.incs, p.id, "do " + (p.unico ? "parágrafo único" : "§ " + ordinal(p.num)) + " do " + nomeArt(a));
      });
    }
    // conferência da numeração
    const base = artigos.filter(a => !a.suf).map(a => a.num);
    for (let i = 1; i < base.length; i++) if (base[i] !== base[i - 1] + 1)
      problemas.push({ codigo: "ALT_LEITURA", msg: "A numeração salta do art. " + ordinal(base[i - 1]) + " para o art. " + ordinal(base[i]) + ". Confira se a cópia da norma veio inteira." });
    if (base.length && base[0] !== 1) problemas.push({ codigo: "ALT_LEITURA", msg: "A norma colada não começa no art. 1º. Confira se a cópia veio inteira." });
    return { artigos, cabecalho, dispositivos, problemas, rodape };
  }

  /* ---------- aplicação das mudanças ---------- */
  function proxLetra(usadas) { for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") if (!usadas.includes(c)) return c; return "Z"; }
  /* Depois de ref, pula os já acrescidos com o mesmo número (II, II-A, II-B...), para o novo vir em seguida e na ordem. */
  const fimDaSerie = (lista, k) => { while (k >= 0 && k + 1 < lista.length && lista[k + 1].num === lista[k].num && lista[k + 1].suf) k++; return k; };
  function aplicar(est, comVazios) {
    const alt = est.alteracao || {}; const L = ler(alt.texto || ""); const acDe = {};
    const mud = alt.mudancas || {};
    const novos = []; // ids acrescidos, em ordem
    // marca mudanças em dispositivos existentes
    for (const [id, m] of Object.entries(mud)) {
      const d = L.dispositivos[id]; if (!d || !m || !m.acao || m.acao === "manter") continue;
      const alvo = (id === d.art.id) ? (m.acao === "revogar" ? d.art : d.art.caput) : d.obj;
      if (m.acao === "revogar") { if (alvo === d.art) d.art.revogarTudo = true; else alvo.revogar = true; d.art.mexido = d.art.mexido || alvo !== d.art; }
      else if (m.acao === "redacao" && (m.texto || "").trim()) { alvo.novoTexto = m.texto.trim(); d.art.mexido = true; }
    }
    // acréscimos, em sequência (um acréscimo pode vir depois de outro acrescido)
    (alt.acrescimos || []).forEach((ac, kAc) => {
      if (!ac || (!comVazios && !(ac.texto || "").trim())) return;
      const d = L.dispositivos[ac.depoisDe]; if (!d) return;
      const a = d.art, texto = (ac.texto || "").trim();
      if (ac.tipo === "art") {
        const i = fimDaSerie(L.artigos, L.artigos.indexOf(a));
        const usadas = L.artigos.filter(x => x.num === a.num).map(x => x.suf);
        const n = { tipo: "art", num: a.num, suf: proxLetra(usadas), caput: { texto: "", novoTexto: texto }, incs: [], pars: [], extras: [], novo: true };
        n.id = "art" + n.num + "-" + n.suf; n.caput.id = n.id + ".cap";
        L.artigos.splice(i + 1, 0, n); L.dispositivos[n.id] = { rotulo: "o " + nomeArt(n), art: n, obj: n }; L.dispositivos[n.caput.id] = { rotulo: "o caput do " + nomeArt(n), art: n, obj: n.caput };
        novos.push(n.id); acDe[n.id] = kAc; return;
      }
      a.mexido = true;
      if (ac.tipo === "par") {
        const ref = d.obj && a.pars.includes(d.obj) ? d.obj : a.pars[a.pars.length - 1];
        if (!a.pars.length) { const p = { unico: true, num: 1, suf: "", incs: [], texto: "", novoTexto: texto, novo: true, id: a.id + ".parU" }; a.pars.push(p); L.dispositivos[p.id] = { art: a, obj: p }; novos.push(p.id); acDe[p.id] = kAc; return; }
        if (a.pars.length === 1 && a.pars[0].unico) { a.pars[0].unico = false; a.pars[0].renumerado = true; }
        const k = fimDaSerie(a.pars, a.pars.indexOf(ref));
        const ultimo = k === a.pars.length - 1;
        const base = a.pars[k];
        const p = ultimo ? { unico: false, num: base.num + 1, suf: "", incs: [] }
          : { unico: false, num: base.num, suf: proxLetra(a.pars.filter(x => x.num === base.num).map(x => x.suf)), incs: [] };
        Object.assign(p, { texto: "", novoTexto: texto, novo: true }); p.id = a.id + ".par" + p.num + (p.suf ? "-" + p.suf : "");
        a.pars.splice(k + 1, 0, p); L.dispositivos[p.id] = { art: a, obj: p }; novos.push(p.id); acDe[p.id] = kAc; return;
      }
      if (ac.tipo === "inc") {
        let lista, base, ref = null;
        const dono = a.pars.find(p => p.incs.includes(d.obj));
        if (dono) { lista = dono.incs; base = dono.id; ref = d.obj; }
        else if (a.incs.includes(d.obj)) { lista = a.incs; base = a.id; ref = d.obj; }
        else if (d.obj && d.obj.incs && d.obj !== a) { lista = d.obj.incs; base = d.obj.id; }
        else { lista = a.incs; base = a.id; }
        if (!ref) ref = lista[lista.length - 1] || null;
        const k = ref ? fimDaSerie(lista, lista.indexOf(ref)) : -1;
        const ult = k === lista.length - 1, b = lista[k];
        const i = !ref ? { num: 1, suf: "" } : ult ? { num: b.num + 1, suf: "" } : { num: b.num, suf: proxLetra(lista.filter(x => x.num === b.num).map(x => x.suf)) };
        Object.assign(i, { alis: [], texto: "", novoTexto: texto, novo: true }); i.id = base + ".inc" + i.num + (i.suf ? "-" + i.suf : "");
        lista.splice(k + 1, 0, i); L.dispositivos[i.id] = { art: a, obj: i }; novos.push(i.id); acDe[i.id] = kAc; return;
      }
      if (ac.tipo === "ali") {
        const inc = d.obj && d.obj.alis ? d.obj : [...a.incs, ...a.pars.flatMap(p => p.incs)].find(x => x.alis.includes(d.obj));
        if (!inc) return;
        const ref = inc.alis.includes(d.obj) ? d.obj : inc.alis[inc.alis.length - 1] || null;
        const k = ref ? fimDaSerie(inc.alis, inc.alis.indexOf(ref)) : -1; const ult = k === inc.alis.length - 1, b = inc.alis[k];
        const l = !ref ? { num: 1, suf: "" } : ult ? { num: b.num + 1, suf: "" } : { num: b.num, suf: proxLetra(inc.alis.filter(x => x.num === b.num).map(x => x.suf)) };
        Object.assign(l, { texto: "", novoTexto: texto, novo: true }); l.id = inc.id + ".ali" + l.num + (l.suf ? "-" + l.suf : "");
        inc.alis.splice(k + 1, 0, l); L.dispositivos[l.id] = { art: a, obj: l }; novos.push(l.id); acDe[l.id] = kAc;
      }
    });
    return Object.assign(L, { novos, acDe, norma: (alt.norma || "").trim() });
  }

  /* ---------- texto ---------- */
  const atual = o => (o.novoTexto !== undefined ? o.novoTexto : o.texto);
  const pont = (lista, i, rev) => rev ? (i === lista.length - 1 ? "." : ";") : "";
  function linhasArtigo(a) {
    const out = [rotArt(a) + " " + atual(a.caput)];
    const incs = lista => lista.forEach((i, k) => { out.push(rotInc(i) + " – " + atual(i)); i.alis.forEach(l => out.push(rotAli(l) + " " + atual(l))); });
    incs(a.incs); a.pars.forEach(p => { out.push(rotPar(p) + " " + atual(p)); incs(p.incs); });
    return out;
  }
  function compilado(L) {
    const out = L.cabecalho.slice();
    for (const a of L.artigos) {
      a.extras.forEach(x => out.push(x));
      if (a.revogarTudo || a.revogado) { out.push(rotArt(a) + " (Revogado)."); continue; }
      out.push(rotArt(a) + " " + atual(a.caput));
      const incs = lista => lista.forEach((i, k) => {
        out.push(rotInc(i) + " – " + (i.revogar || i.revogado ? "(revogado)" + pont(lista, k, true) : atual(i)));
        i.alis.forEach((l, j) => out.push(rotAli(l) + " " + (l.revogar || l.revogado ? "(revogada)" + pont(i.alis, j, true) : atual(l))));
      });
      incs(a.incs);
      a.pars.forEach(p => { out.push(rotPar(p) + " " + (p.revogar || p.revogado ? "(Revogado)." : atual(p))); incs(p.incs); });
    }
    return out.join("\n");
  }
  function blocoAlterado(a) {
    const L = []; // linhas impressas; null = trecho sem mudança
    const mudou = o => o.novoTexto !== undefined || o.novo || o.renumerado;
    const cap = a.caput.novoTexto !== undefined || a.novo;
    L.push("“" + rotArt(a) + " " + (cap ? atual(a.caput) : PONTOS));
    const unidades = [];
    const incs = (lista, dono) => lista.forEach(i => {
      const algumaAli = i.alis.some(mudou);
      if (mudou(i)) unidades.push(rotInc(i) + " – " + atual(i));
      else if (algumaAli) unidades.push(rotInc(i) + " – " + PONTOS);
      else unidades.push(null);
      i.alis.forEach(l => unidades.push(mudou(l) ? rotAli(l) + " " + atual(l) : null));
    });
    incs(a.incs);
    a.pars.forEach(p => {
      const algumInc = p.incs.some(i => mudou(i) || i.alis.some(mudou));
      if (mudou(p)) unidades.push(rotPar(p) + " " + atual(p));
      else if (algumInc) unidades.push(rotPar(p) + " " + PONTOS);
      else unidades.push(null);
      incs(p.incs);
    });
    for (const u of unidades) {
      if (u === null) { if (L[L.length - 1] !== PONTOS) L.push(PONTOS); }
      else L.push(u);
    }
    L[L.length - 1] += "” (NR)";
    return L;
  }
  function montar(est) {
    const L = aplicar(est), Mo = M();
    const inst = Mo.instancia(est.instancia);
    const nomeNorma = "Esta " + (inst ? inst.atoNome : "Norma");
    const norma = comArtigo(L.norma) || "a norma [indicar número e ano]";
    const out = [Mo.epigrafe(est), "", "Altera " + norma + ".", "", Mo.preambulo(est), ""];
    let n = 0; const art = () => "Art. " + ordinal(++n) + " ";
    const blocos = [];
    for (const a of L.artigos) {
      if (a.revogarTudo || a.revogado) continue;
      if (a.novo) { const b = linhasArtigo(a); b[0] = "“" + b[0]; b[b.length - 1] += "”"; blocos.push(b); }
      else if (a.mexido && (a.caput.novoTexto !== undefined || [a.caput, ...a.incs, ...a.pars, ...a.incs.flatMap(i => i.alis), ...a.pars.flatMap(p => [...p.incs, ...p.incs.flatMap(i => i.alis)])].some(o => o.novoTexto !== undefined || o.novo || o.renumerado)))
        blocos.push(blocoAlterado(a));
    }
    if (blocos.length) { out.push(art() + maiusc(norma) + " passa a vigorar com as seguintes alterações:"); blocos.forEach(b => out.push(...b)); out.push(""); }
    const rev = revogados(L);
    if (rev.length === 1) { out.push(art() + "Fica revogad" + (rev[0].fem ? "a " : "o ") + rev[0].rotulo + " " + de(norma) + "."); out.push(""); }
    else if (rev.length > 1) {
      out.push(art() + "Ficam revogados os seguintes dispositivos " + de(norma) + ":");
      rev.forEach((r, i) => out.push(Mo.romano(i + 1) + " – " + r.rotulo + (i === rev.length - 1 ? "." : ";"))); out.push("");
    }
    const dias = Number(est.vigenciaDias) || 0;
    out.push(art() + nomeNorma + " entra em vigor " + (dias > 0 ? "após decorridos " + dias + " dias de sua publicação." : "na data de sua publicação."));
    out.push("", "", est.signatario || "[Nome e cargo da autoridade signatária]");
    return { alteradora: out.join("\n"), compilado: compilado(L), leitura: L };
  }
  function revogados(L) {
    const r = [];
    for (const a of L.artigos) {
      if (a.revogarTudo) { r.push({ rotulo: "o " + nomeArt(a) }); continue; }
      for (const [id, d] of Object.entries(L.dispositivos)) {
        if (d.art !== a || !d.obj || !d.obj.revogar || d.obj === a || d.obj === a.caput) continue;
        r.push({ rotulo: d.rotulo, fem: !!d.fem, id });
      }
    }
    return r;
  }

  /* ---------- revisão ---------- */
  function revisar(est) {
    const P = []; const add = (codigo, nivel, msg, fonte, art) => P.push({ codigo, nivel, msg, fonte, grupo: grupo(codigo), art: art || null });
    const alt = est.alteracao || {};
    const L = aplicar(est);
    if (!L.norma) add("ALT_SEM_NORMA", "erro", "Diga qual norma está sendo alterada, com número e ano (ex.: \"a Resolução nº 5/2025 deste Colegiado\").", "LC nº 95/1998, art. 12; ementa e art. 1º da norma alteradora");
    if (!L.artigos.length) { add("ALT_SEM_TEXTO", "erro", "Cole o texto da norma vigente: o app precisa dele para saber o que existe e numerar os acréscimos.", "LC nº 95/1998, art. 12, III, b e c"); return { problemas: P }; }
    L.problemas.forEach(p => add(p.codigo, "aviso", p.msg, "Conferência da cópia"));
    const originais = L.artigos.filter(a => !a.novo);
    const mexidos = L.artigos.filter(a => a.novo || a.mexido || a.revogarTudo);
    if (!mexidos.length) add("ALT_VAZIA", "erro", "Nenhuma alteração foi marcada. Escolha, em algum dispositivo, nova redação, revogação ou acréscimo.", "LC nº 95/1998, art. 12");
    if (originais.length && originais.every(a => a.revogarTudo || a.revogado))
      add("ALT_REVOGA_TUDO", "aviso", "Todos os artigos foram revogados. Para extinguir a norma inteira, basta uma cláusula de revogação na nova norma (passo 6 do fluxo normal) ou um ato só de revogação.", "LC nº 95/1998, art. 9º");
    if (originais.length >= 2 && mexidos.length / originais.length > 0.5)
      add("ALT_CONSIDERAVEL", "aviso", "A alteração mexe em mais da metade dos artigos. Nesse caso a lei pede reprodução integral em novo texto: faça uma norma nova pelo fluxo normal e revogue a anterior.", "LC nº 95/1998, art. 12, I");
    // ficha de validade e técnica sobre cada texto novo
    const Mo = M();
    const textos = [];
    for (const [id, m] of Object.entries(alt.mudancas || {})) if (m && m.acao === "redacao" && (m.texto || "").trim() && L.dispositivos[id]) textos.push({ texto: m.texto, rot: (L.dispositivos[id].rotulo || "").replace(/^(o|a) /, "") });
    for (const id of L.novos) { const d = L.dispositivos[id]; textos.push({ texto: atual(d.obj === d.art ? d.art.caput : d.obj), rot: "dispositivo acrescido " + id.replace(/^art/, "art. ") }); }
    const vistos = new Set();
    for (const t of textos) {
      const tipo = /(vedad|proibid)/i.test(t.texto) ? "proibicao" : /^\s*(compete|cabe|caber[aá])/i.test(t.texto) ? "competencia" : /\bser[aá]o? (suspens|advertid|desligad|punid|reprovad)/i.test(t.texto) ? "consequencia" : "obrigacao";
      const r = Mo.revisar(Object.assign({}, est, { selecoes: {}, revoga: "x", livre: { texto: t.texto, tipo, destinatario: "", cap: "usos" } }));
      r.problemas.filter(p => p.dispId === "livre" && (["validade", "tecnica"].includes(p.grupo) || /^VEDADO_/.test(p.codigo)) && !["TERMO_VAGO", "DUPLICIDADE", "REMISSAO_SEM_ALVO", "CONFLITO_REDACAO"].includes(p.codigo))
        .forEach(p => { const k = p.codigo + "|" + t.rot; if (!vistos.has(k)) { vistos.add(k); add(p.codigo, p.nivel, p.msg, p.fonte, "texto novo d" + (/^(alínea)/.test(t.rot) ? "a " : "o ") + t.rot); } });
    }
    // herdados do fluxo normal: fundamento, iniciativa, vigência, esfera
    Mo.revisar(Object.assign({}, est, { selecoes: {}, revoga: "x", livre: { texto: "" } })).problemas
      .filter(p => ["SEM_FUNDAMENTO", "INICIATIVA", "VIGENCIA_IMEDIATA", "ESFERA"].includes(p.codigo)).forEach(p => add(p.codigo, p.nivel, p.msg, p.fonte));
    return { problemas: P };
  }
  function grupo(c) { return /^ALT_/.test(c) ? "tecnica" : M().grupoDe(c); }

  G.Alterar = { ler, montar, revisar, aplicar, rotulos: { rotArt, rotPar, rotInc, rotAli, nomeArt } };
})(typeof window !== "undefined" ? window : globalThis);
