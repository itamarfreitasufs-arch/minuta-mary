/* Bateria congelada "regressão CAPES" v1 (15/12/2026). Hash em HASH_capes_regressao.txt ANTES da correção.
   Origem: teste das opções recomendadas depois da v22/v23. O tema "Pareceres e decisões só humanos" ("redigir o texto do parecer")
   disparava CONFLITO_REDACAO contra a permissão de revisar o próprio texto; no guia, o aviso do limiar da declaração não cabe. */
(function () {
  const BASE = { instancia: "ppg", esfera: "federal", orgao: "Colegiado do Programa de Pós-Graduação em Educação",
    instituicao: "Universidade Federal de Sergipe", chefia: "a Coordenação do Programa", fundamento: "o art. 12 do Regimento",
    iniciativa: "a Coordenação do Programa", modo: "regular", revisaoAnos: 2, vigenciaDias: 30, revoga: "a Resolução nº 1/2020", selecoes: {}, livre: { texto: "" }, diagnostico: { problema: "x" }, publicos: [] };
  const S = (o) => Object.assign(JSON.parse(JSON.stringify(BASE)), o);
  window.BATERIA_CAPES_REGRESSAO = [
    { nome: "R01 PPG: permissão de revisar + parecer só humano não é conflito", e: S({ selecoes: { usos_apoio: 0, parecer_humano: 0, declaracao: 3 } }), naoTem: ["CONFLITO_REDACAO"] },
    { nome: "R02 conselho: idem", e: S({ instancia: "conselho", orgao: "Conselho Universitário", chefia: "a Reitoria", selecoes: { usos_apoio: 0, parecer_humano: 0 } }), naoTem: ["CONFLITO_REDACAO"] },
    { nome: "R03 controle: proibição de IA na redação, sem ressalva, ainda conflita", e: S({ selecoes: { usos_apoio: 0, parecer_humano: 0 }, livre: { texto: "É vedado ao discente usar inteligência artificial na redação de trabalhos.", tipo: "proibicao", destinatario: "discentes", cap: "usos" } }), tem: ["CONFLITO_REDACAO"] },
    { nome: "R04 guia do PPG não recebe aviso de limiar da declaração", e: S({ modo: "orientar", selecoes: { declaracao: 0 } }), naoTem: ["CAPES_DECLARACAO_LIMIAR"] },
    { nome: "R05 norma do PPG continua recebendo o aviso", e: S({ selecoes: { declaracao: 0 } }), tem: ["CAPES_DECLARACAO_LIMIAR"] },
    { nome: "R06 recomendadas do PPG (todas as opções boas, declaração da pós) sem aviso nem erro", e: S({ selecoes: { usos_apoio: 0, usos_reservados: 0, declaracao: 3, responsabilidade: 0, plano_ensino: 0, correcao: 0, detector: 0, bancas: 0, dados_sensiveis: 0, treinamento: 0, formacao: 0, acompanhamento: 0, revisao_humana: 0, consequencias: 0, consequencias_docentes: 0, orientador: 0, docente_uso: 0, tecnicos: 0, publicacoes: 0, materiais_terceiros: 0, vigilancia: 0, deepfake: 0, selecao: 0, duvidas: 0, apuracao: 0, transicao: 0, recomenda_sancao: 1, defesa_oral: 0, literacia: 0, conteudo_oculto: 0, parecer_humano: 0 } }), semNivel: "aviso" }
  ];
})();
