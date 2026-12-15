/* Bateria congelada "regressão CAPES 2" v1 (15/12/2026). Hash em HASH_capes_regressao2.txt ANTES da correção.
   Origem: leitura da minuta recomendada do PPG. O art. de publicações mandava declarar só o "uso relevante" nos artigos,
   enquanto a declaração da pós-graduação manda declarar todo uso (Portaria CAPES nº 494/2026, art. 14). */
(function () {
  const BASE = { instancia: "ppg", esfera: "federal", orgao: "Colegiado do Programa de Pós-Graduação em Educação",
    instituicao: "Universidade Federal de Sergipe", chefia: "a Coordenação do Programa", fundamento: "o art. 12 do Regimento",
    iniciativa: "a Coordenação do Programa", modo: "regular", revisaoAnos: 2, vigenciaDias: 30, revoga: "a Resolução nº 1/2020", selecoes: {}, livre: { texto: "" }, diagnostico: { problema: "x" }, publicos: [] };
  const S = (o) => Object.assign(JSON.parse(JSON.stringify(BASE)), o);
  window.BATERIA_CAPES_REGRESSAO2 = [
    { nome: "P01 PPG: publicações com 'uso relevante' recebe o aviso do limiar", e: S({ selecoes: { declaracao: 3, publicacoes: 0 } }), tem: ["CAPES_DECLARACAO_LIMIAR"] },
    { nome: "P02 PPG: publicações da pós-graduação não recebe aviso", e: S({ selecoes: { declaracao: 3, publicacoes: 1 } }), naoTem: ["CAPES_DECLARACAO_LIMIAR"],
      contem: ["os sistemas de inteligência artificial utilizados e a finalidade de cada uso nos artigos que submeterem"] },
    { nome: "P03 conselho sem pós no nome: publicações com 'uso relevante' passa", e: S({ instancia: "conselho", orgao: "Conselho Universitário", chefia: "a Reitoria", selecoes: { publicacoes: 0 } }), naoTem: ["CAPES_DECLARACAO_LIMIAR"] },
    { nome: "P04 guia do PPG: sem aviso", e: S({ modo: "orientar", selecoes: { publicacoes: 0 } }), naoTem: ["CAPES_DECLARACAO_LIMIAR"] }
  ];
})();
