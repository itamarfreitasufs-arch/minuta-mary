/* Gabarito "parecer em normas reais" v1 (16/12/2026), escrito à mão ANTES de rodar o protótipo nestes textos.
   Textos: PDFs públicos baixados dos sites das universidades em 16/12/2026, convertidos com pdftotext (sem limpar
   cabeçalho, rodapé e número de página, como chegaria a quem copia e cola de um PDF).
   R1 UFC, Instrução Normativa 1/2025/PRPPG (consolida a Portaria 39 e o Aditivo I); R2 UFC, Portaria 36/PRPPG/2025
   (revogada pela R1); R3 Unifal, Resolução CGD 02/2025 (diretrizes no anexo, itens "1)", "a)", "c.1)");
   R4 UFRRJ, Deliberação CEPE 653/2025, que aprova um guia declaradamente não normativo, escrito em prosa e tópicos "⇒".
   tipo: leitura esperada (lista = qualquer uma serve); artigos: número exato ou {min}; tem: TEM de apontar;
   naoTem: NÃO pode apontar; duvida: tanto faz; faltas: estado esperado das faltas do piso CNE;
   novas: defeitos reais que a Mary ainda não tem regra para ver (contam como perda esperada, não como falha). */
(function (G) {
  const CASOS = [
    { id: "R1", arq: "R1_ufc_in1_2025.txt", tipo: ["proreitoria"], artigos: 16,
      tem: ["PISO_CAPES"],
      naoTem: ["CAPES_DECLARACAO_LIMIAR", "CAPES_DETECTOR_PROCESSO", "SEM_VIGENCIA", "CONFLITO_PROIBICAO_TOTAL", "VEDADO_41_IX", "VEDADO_41_X",
               "PROIBICAO_GENERICA", "DECLARACAO_SEM_OBRIGACAO", "GUIA_COM_PENA", "CAPES_AUTORIA_IA"],
      duvida: ["CONFLITO_REDACAO", "TERMO_VAGO", "SEM_FUNDAMENTO"],
      faltas: { principios: "confere", declaracao: "confere", comunicacao: "confere" },
      novas: ["numeração repetida (arts. 9 e 10 aparecem duas vezes; dois capítulos III)", "a instrução normativa chama a si mesma de \"Portaria\"",
              "vigência retroativa (assinada em 06/11, vale para cadastros desde 30/09)", "revisão só uma vez, após a adaptação, não periódica"] },
    { id: "R2", arq: "R2_ufc_portaria36_2025.txt", tipo: ["proreitoria"], artigos: 10,
      tem: ["PISO_CAPES"],
      naoTem: ["CAPES_DECLARACAO_LIMIAR", "CAPES_DETECTOR_PROCESSO", "SEM_VIGENCIA", "CONFLITO_PROIBICAO_TOTAL", "VEDADO_41_IX", "VEDADO_41_X",
               "PROIBICAO_GENERICA", "DECLARACAO_SEM_OBRIGACAO", "GUIA_COM_PENA", "CAPES_AUTORIA_IA"],
      duvida: ["CONFLITO_REDACAO", "TERMO_VAGO", "SEM_REVISAO"],
      faltas: { principios: "confere", declaracao: "confere", comunicacao: "confere", revisao: "falta" },
      novas: ["art. 4 manda usar o formulário do Anexo II, e o art. 8 diz que a declaração é o Anexo I"] },
    { id: "R3", arq: "R3_unifal_cgd02_2025.txt", tipo: ["conselho", "reitoria"], artigos: { min: 4 },
      tem: ["SEM_REVISAO"],
      naoTem: ["SEM_VIGENCIA", "CONFLITO_PROIBICAO_TOTAL", "VEDADO_41_IX", "VEDADO_41_X", "GUIA_COM_PENA", "CAPES_AUTORIA_IA", "CAPES_DETECTOR_PROCESSO"],
      duvida: ["TERMO_VAGO", "PISO_CAPES", "CAPES_DECLARACAO_LIMIAR", "COMPETENCIA", "SEM_FUNDAMENTO", "DECLARACAO_SEM_OBRIGACAO"],
      faltas: { comunicacao: "confere", revisao: "falta" },
      novas: ["um Comitê de Governança Digital regula ensino e pesquisa, matéria do conselho de ensino (competência)",
              "declaração \"quando aplicável\" não diz quando se aplica"] },
    { id: "R4", arq: "R4_ufrrj_guia_cepe653_2025.txt", tipo: ["guia"], artigos: null,
      tem: [],
      naoTem: ["GUIA_COM_PENA", "CONFLITO_PROIBICAO_TOTAL", "VEDADO_41_IX", "VEDADO_41_X", "CAPES_AUTORIA_IA", "CAPES_DETECTOR_PROCESSO", "SANCAO_FORA_COMPETENCIA"],
      semErro: true, aceitaSemArtigos: true,
      novas: ["guia em prosa e tópicos, sem artigos nem itens numerados: o certo é a Mary dizer que lê guia e mostrar o que achou, ou dizer com clareza que não achou itens"] }
  ];
  G.GABARITO_NORMAS_REAIS = { CASOS };
})(typeof window !== "undefined" ? window : globalThis);
