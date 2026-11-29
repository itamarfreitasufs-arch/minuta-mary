/* Bateria congelada "alteração de norma vigente" v1 (29/11/2026). Hash em HASH_alteracao.txt ANTES da primeira rodada.
   LC nº 95/1998, art. 12: alteração por substituição ou acréscimo, sem renumerar artigos (letra maiúscula: art. 5º-A),
   sem reaproveitar número revogado (fica "(revogado)"), "(NR)" uma vez ao fim do artigo alterado; alteração considerável
   pede reprodução integral (inciso I).
   API testada: Alterar.ler(texto) -> { artigos, problemas }; Alterar.montar(est) -> { alteradora, compilado };
   Alterar.revisar(est) -> { problemas }. Ids: "art5", "art5-A", "art5.cap", "art5.parU", "art5.par2", "art5.inc2", "art5.inc2.ali2", "art5.par1.inc1". */
(function () {
  const NORMA = [
    "RESOLUÇÃO Nº 5, DE 10 DE MARÇO DE 2025",
    "Dispõe sobre o uso de inteligência artificial no Programa.",
    "O COLEGIADO DO PROGRAMA, no uso de suas atribuições, RESOLVE:",
    "Art. 1º Esta Resolução dispõe sobre o uso de ferramentas de inteligência artificial no âmbito do Programa.",
    "Art. 2º É permitido o uso de inteligência artificial como apoio às seguintes",
    "tarefas, desde que declarado:",
    "I – revisão gramatical do texto;",
    "II – tradução de resumos;",
    "III – organização de referências.",
    "Parágrafo único. O uso não declarado será apurado pela Coordenação.",
    "Art. 3º O discente declarará o uso de inteligência artificial:",
    "I – na seção de metodologia;",
    "II – no formulário de depósito, indicando:",
    "a) a ferramenta;",
    "b) a finalidade;",
    "III – na apresentação oral, quando houver;",
    "IV – no relatório anual.",
    "Art. 4º A banca verificará a declaração.",
    "§ 1º A banca poderá pedir esclarecimentos.",
    "§ 2º O parecer registrará o resultado da verificação.",
    "Art. 5º Compete à Coordenação divulgar esta Resolução.",
    "Art. 6º Esta Resolução será revista a cada dois anos.",
    "Art. 7º Os casos omissos serão resolvidos pelo Colegiado.",
    "Art. 8º Esta Resolução entra em vigor na data de sua publicação."
  ].join("\n");

  const BASE = { instancia: "ppg", esfera: "federal", orgao: "Colegiado do Programa de Pós-Graduação em História",
    instituicao: "Universidade Federal de Exemplo", chefia: "a Coordenação do Programa", fundamento: "o art. 12 do Regimento",
    iniciativa: "a Coordenação do Programa", modo: "regular", revisaoAnos: 2, vigenciaDias: 0, selecoes: {}, livre: { texto: "" }, publicos: [] };
  const A = (alt) => Object.assign(JSON.parse(JSON.stringify(BASE)), {
    alteracao: Object.assign({ norma: "a Resolução nº 5/2025 deste Colegiado", texto: NORMA, mudancas: {}, acrescimos: [] }, alt) });

  // Testes de leitura: { nome, ler: texto, artigos: n, ids: [...], semProblema: true|false, temProblema: [...] }
  // Testes de montagem/revisão: { nome, e, alteradora: [contém], naoAlteradora: [], compilado: [contém], naoCompilado: [], tem: [códigos], naoTem: [] }
  window.BATERIA_ALTERACAO = [
    { nome: "L01 lê a norma: 8 artigos, incisos, alíneas, parágrafos", ler: NORMA, artigos: 8,
      ids: ["art2.inc3", "art2.parU", "art3.inc2.ali2", "art4.par2", "art8"], semProblema: true },
    { nome: "L02 junta a linha quebrada do PDF ao caput", ler: NORMA, caput: { art2: "É permitido o uso de inteligência artificial como apoio às seguintes tarefas, desde que declarado:" } },
    { nome: "L03 lê a norma colada numa linha só", ler: NORMA.replace(/\n/g, " "), artigos: 8, ids: ["art2.inc3", "art3.inc2.ali2", "art4.par1"] },
    { nome: "L04 aceita \"Art. 1o\", \"Art 2°\" e \"Art. 10.\"", ler: "Art. 1o Primeiro.\nArt 2° Segundo.\nArt. 3º Terceiro.\nArt. 4º Quarto.\nArt. 5º Quinto.\nArt. 6º Sexto.\nArt. 7º Sétimo.\nArt. 8º Oitavo.\nArt. 9º Nono.\nArt. 10. Décimo.", artigos: 10, ids: ["art1", "art2", "art10"] },
    { nome: "L05 lacuna na numeração vira aviso de conferência", ler: "Art. 1º Um.\nArt. 2º Dois.\nArt. 4º Quatro.", temProblema: ["ALT_LEITURA"] },
    { nome: "L06 lê artigo acrescido e revogado de versão anterior", ler: "Art. 1º Um.\nArt. 1º-A Um-A.\nArt. 2º (Revogado).\nArt. 3º Três.", artigos: 4, ids: ["art1-A", "art2"] },

    { nome: "M01 nova redação de inciso: linhas pontilhadas e (NR)", e: A({ mudancas: { "art3.inc3": { acao: "redacao", texto: "na arguição, se o discente quiser;" } } }),
      alteradora: ["passa a vigorar com as seguintes alterações:", "“Art. 3º ....", "III – na arguição, se o discente quiser;", "” (NR)"],
      naoAlteradora: ["I – na seção de metodologia;"], compilado: ["III – na arguição, se o discente quiser;", "IV – no relatório anual."] },
    { nome: "M02 nova redação do caput", e: A({ mudancas: { "art4.cap": { acao: "redacao", texto: "A banca verificará a declaração e a coerência do uso com as tarefas permitidas." } } }),
      alteradora: ["“Art. 4º A banca verificará a declaração e a coerência do uso com as tarefas permitidas.", "” (NR)"], compilado: ["Art. 4º A banca verificará a declaração e a coerência"] },
    { nome: "M03 acréscimo de artigo depois do art. 4º: 4º-A, sem (NR)", e: A({ acrescimos: [{ depoisDe: "art4", tipo: "art", texto: "O orientador acompanhará o uso de inteligência artificial pelo orientando." }] }),
      alteradora: ["“Art. 4º-A. O orientador acompanhará", "orientando.”"], naoAlteradora: ["Art. 5º Compete", "4º-A. O orientador acompanhará o uso de inteligência artificial pelo orientando.” (NR)"],
      compilado: ["Art. 4º-A. O orientador acompanhará", "Art. 5º Compete à Coordenação"] },
    { nome: "M04 dois artigos acrescidos em sequência: 4º-A e 4º-B", e: A({ acrescimos: [{ depoisDe: "art4", tipo: "art", texto: "Primeiro novo." }, { depoisDe: "art4-A", tipo: "art", texto: "Segundo novo." }] }),
      alteradora: ["Art. 4º-A. Primeiro novo.", "Art. 4º-B. Segundo novo."], compilado: ["Art. 4º-B. Segundo novo."] },
    { nome: "M05 inciso acrescido no meio: II-A", e: A({ acrescimos: [{ depoisDe: "art2.inc2", tipo: "inc", texto: "resumo de textos lidos;" }] }),
      alteradora: ["II-A – resumo de textos lidos;", "” (NR)"], compilado: ["II – tradução de resumos;\nII-A – resumo de textos lidos;\nIII – organização de referências."] },
    { nome: "M06 inciso acrescido no fim: V", e: A({ acrescimos: [{ depoisDe: "art3.inc4", tipo: "inc", texto: "no currículo Lattes." }] }),
      alteradora: ["V – no currículo Lattes.", "” (NR)"], compilado: ["V – no currículo Lattes."] },
    { nome: "M07 parágrafo acrescido onde havia parágrafo único: § 1º e § 2º", e: A({ acrescimos: [{ depoisDe: "art2.parU", tipo: "par", texto: "A declaração indicará a ferramenta usada." }] }),
      alteradora: ["§ 1º O uso não declarado será apurado pela Coordenação.", "§ 2º A declaração indicará a ferramenta usada.", "” (NR)"],
      compilado: ["§ 1º O uso não declarado", "§ 2º A declaração indicará"], naoCompilado: ["Parágrafo único. O uso não declarado"] },
    { nome: "M08 revogar inciso: lista expressa e número mantido", e: A({ mudancas: { "art2.inc2": { acao: "revogar" } } }),
      alteradora: ["Fica revogado o inciso II do art. 2º da Resolução nº 5/2025 deste Colegiado."], compilado: ["II – (revogado);"], naoAlteradora: ["disposições em contrário"] },
    { nome: "M09 revogar artigo inteiro e um parágrafo: \"Ficam revogados\"", e: A({ mudancas: { "art7": { acao: "revogar" }, "art4.par1": { acao: "revogar" } } }),
      alteradora: ["Ficam revogados os seguintes dispositivos da Resolução nº 5/2025 deste Colegiado:", "o § 1º do art. 4º;", "o art. 7º."], compilado: ["Art. 7º (Revogado).", "§ 1º (Revogado)."] },
    { nome: "M10 nova redação de alínea", e: A({ mudancas: { "art3.inc2.ali2": { acao: "redacao", texto: "a finalidade e a etapa da pesquisa;" } } }),
      alteradora: ["b) a finalidade e a etapa da pesquisa;", "” (NR)"], compilado: ["b) a finalidade e a etapa da pesquisa;"] },
    { nome: "M11 artigo acrescido depois do último de conteúdo: 7º-A antes da vigência", e: A({ acrescimos: [{ depoisDe: "art7", tipo: "art", texto: "A Coordenação manterá registro das declarações." }] }),
      alteradora: ["Art. 7º-A. A Coordenação manterá"], compilado: ["Art. 7º-A. A Coordenação manterá registro das declarações.\nArt. 8º Esta Resolução entra"] },
    { nome: "M12 norma alteradora: epígrafe, ementa, preâmbulo, vigência", e: A({ mudancas: { "art5": { acao: "redacao", texto: "Compete à Coordenação divulgar esta Resolução e o modelo de declaração." } } }),
      alteradora: ["RESOLUÇÃO Nº ___", "Altera a Resolução nº 5/2025 deste Colegiado.", "no uso das atribuições que lhe confere o art. 12 do Regimento", "RESOLVE:", "Art. 1º A Resolução nº 5/2025 deste Colegiado passa a vigorar", "Art. 2º Esta Resolução entra em vigor na data de sua publicação."] },

    { nome: "R01 sem nenhuma alteração: erro", e: A({}), tem: ["ALT_VAZIA"] },
    { nome: "R02 sem identificar a norma alterada: erro", e: A({ norma: "", mudancas: { "art5": { acao: "revogar" } } }), tem: ["ALT_SEM_NORMA"] },
    { nome: "R03 alteração considerável pede reprodução integral", e: A({ mudancas: { "art1": { acao: "redacao", texto: "Novo um." }, "art2": { acao: "redacao", texto: "Novo dois." }, "art3": { acao: "revogar" }, "art4": { acao: "revogar" }, "art5": { acao: "redacao", texto: "Novo cinco." } } }),
      tem: ["ALT_CONSIDERAVEL"] },
    { nome: "R04 alteração pontual não pede reprodução integral", e: A({ mudancas: { "art5": { acao: "redacao", texto: "Compete à Coordenação divulgar esta Resolução e o modelo de declaração." } } }),
      naoTem: ["ALT_CONSIDERAVEL", "ALT_VAZIA", "ALT_SEM_NORMA"], semNivel: "erro" },
    { nome: "R05 texto novo com pena criada por colegiado de curso: ficha de validade", e: Object.assign(A({ acrescimos: [{ depoisDe: "art2.parU", tipo: "par", texto: "O discente que não declarar o uso será suspenso por trinta dias." }] }), { instancia: "curso", orgao: "Colegiado do Curso de História" }),
      tem: ["SANCAO_FORA_COMPETENCIA"] },
    { nome: "R06 texto novo com \"artigo anterior\": técnica", e: A({ mudancas: { "art6": { acao: "redacao", texto: "Esta Resolução será revista conforme o artigo anterior." } } }), tem: ["REMISSAO_VAGA"] },
    { nome: "R07 revogar todos os artigos: use revogação total", e: A({ mudancas: { art1: { acao: "revogar" }, art2: { acao: "revogar" }, art3: { acao: "revogar" }, art4: { acao: "revogar" }, art5: { acao: "revogar" }, art6: { acao: "revogar" }, art7: { acao: "revogar" }, art8: { acao: "revogar" } } }),
      tem: ["ALT_REVOGA_TUDO"] },
    { nome: "R08 sem fundamento de competência: aviso herdado", e: Object.assign(A({ mudancas: { "art5": { acao: "revogar" } } }), { fundamento: "" }), tem: ["SEM_FUNDAMENTO"] }
  ];
})();
