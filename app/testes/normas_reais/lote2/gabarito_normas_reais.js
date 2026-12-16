/* Gabarito "parecer em normas reais", lote 2 (16/12/2026), escrito à mão e congelado ANTES de rodar o protótipo nestes
   textos, sem nenhum ajuste depois de ver o resultado (rodada cega). Textos: PDFs públicos convertidos com pdftotext.
   S1 UFU, Res. COLPPGIPA 11/2026; S2 UnB, Res. PGAP 04/2026; S3 UFC, Res. Interna 1/2026/PPGCOM; S4 UFSM, Ato
   Deliberativo 01/2025 do PPGCTA; S5 UFMA, Res. 374/2025-CONSAD (política de IA da universidade, no Anexo I).
   Mesmo formato do lote 1. capes: estado esperado das faltas da Portaria CAPES. */
(function (G) {
  const CRIT = ["VEDADO_41_IX", "VEDADO_41_X", "CONFLITO_PROIBICAO_TOTAL", "GUIA_COM_PENA", "CAPES_AUTORIA_IA", "CAPES_DETECTOR_PROCESSO", "SEM_VIGENCIA", "DECLARACAO_SEM_OBRIGACAO", "RECOMENDACAO_COM_PENA"];
  const CASOS = [
    { id: "S1", arq: "S1_ufu_ppgipa11.txt", tipo: ["ppg"], artigos: 9,
      tem: ["PISO_CAPES", "TERMO_VAGO", "SEM_REVISAO"],
      naoTem: CRIT.concat(["SANCAO_FORA_COMPETENCIA", "SEM_FUNDAMENTO"]),
      duvida: ["CAPES_DECLARACAO_LIMIAR", "DADOS_PESSOAIS_LEI", "VIGENCIA_IMEDIATA", "CAPES_PARECER"],
      faltas: { principios: "confere", declaracao: "confere", capes_literacia: "falta", capes_defesa_oral: "falta" },
      novas: ["a declaração cobre só a IA generativa; a Portaria CAPES pede todos os sistemas de IA"] },
    { id: "S2", arq: "S2_unb_pgap04.txt", tipo: ["ppg"], artigos: 5,
      tem: ["PISO_CAPES", "SEM_REVISAO", "REVOGACAO_GENERICA"],
      naoTem: CRIT.concat(["SANCAO_FORA_COMPETENCIA", "SEM_FUNDAMENTO", "CAPES_DECLARACAO_LIMIAR", "DADOS_PESSOAIS_LEI"]),
      duvida: ["VIGENCIA_IMEDIATA", "TERMO_VAGO"],
      faltas: { principios: "confere", declaracao: "confere", capes_declaracao: "confere", capes_defesa_oral: "falta", capes_literacia: "falta" },
      novas: [] },
    { id: "S3", arq: "S3_ufc_ppgcom.txt", tipo: ["ppg"], artigos: 18,
      tem: ["PISO_CAPES", "SANCAO_FORA_COMPETENCIA"],
      naoTem: CRIT.concat(["CAPES_DECLARACAO_LIMIAR"]),
      duvida: ["SEM_FUNDAMENTO", "SEM_REVISAO", "TERMO_VAGO", "CAPES_PARECER", "VIGENCIA_IMEDIATA", "DADOS_PESSOAIS_LEI", "AUTORIA_LEI", "REMISSAO_VAGA", "APURACAO_FORA_DOCENTE"],
      faltas: { principios: "confere", declaracao: "confere", comunicacao: "confere", capes_declaracao: "confere", capes_defesa_oral: "falta" },
      novas: ["art. 6º, VII: \"é vedado ... evitar que avaliadores insiram os projetos em IA para elaborar pareceres\" diz o contrário do que quer",
              "art. 15, IV: um colegiado de programa prevê cassação de diploma"] },
    { id: "S4", arq: "S4_ufsm_ato01.txt", tipo: ["ppg"], artigos: 8,
      tem: ["PISO_CAPES"],
      naoTem: CRIT.concat(["SANCAO_FORA_COMPETENCIA", "AUTORIA_LEI", "CAPES_DECLARACAO_LIMIAR"]),
      duvida: ["SEM_FUNDAMENTO", "SEM_REVISAO", "VIGENCIA_IMEDIATA", "DADOS_PESSOAIS_LEI", "TERMO_VAGO"],
      faltas: { principios: "confere", declaracao: "confere", capes_defesa_oral: "falta", capes_literacia: "falta" },
      novas: ["o Ato chama a si mesmo de \"Resolução\" no art. 4º", "revisão anual só facultativa (\"poderá ser revisado\")"] },
    { id: "S5", arq: "S5_ufma_consad374.txt", tipo: ["conselho"], artigos: { min: 28 },
      tem: [],
      naoTem: CRIT.concat(["SEM_REVISAO", "SANCAO_FORA_COMPETENCIA"]),
      duvida: ["PISO_CAPES", "SEM_FUNDAMENTO", "VIGENCIA_IMEDIATA", "DADOS_PESSOAIS_LEI", "TERMO_VAGO", "COMPETENCIA", "REMISSAO_VAGA", "ART27_PRINCIPIOS"],
      faltas: { revisao: "confere", comunicacao: "confere" },
      novas: ["conselho de administração regula ensino e pesquisa (arts. 10 a 13), matéria do conselho de ensino",
              "art. 26, II: delega a uma comissão definir sanções"] }
  ];
  G.GABARITO_NORMAS_REAIS = { CASOS };
})(typeof window !== "undefined" ? window : globalThis);
