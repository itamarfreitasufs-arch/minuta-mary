/* Bateria congelada "parecer de norma existente" v1 (15/12/2026). Hash em HASH_parecer.txt ANTES da primeira rodada.
   Normas curtas escritas à mão, com redação própria (não saem dos modelos do app), para testar se a triagem acha
   conflitos e ausências em texto que ela nunca viu. API: Parecer.analisar(texto, opcoes) -> { leitura, itens, faltas, problemas }.
   tem: códigos que precisam aparecer; naoTem: que não podem; artigos: quantos artigos a leitura deve achar. */
(function (G) {
  const CAB_PPG = "RESOLUÇÃO Nº 3, DE 2 DE MARÇO DE 2026\nDispõe sobre inteligência artificial no Programa de Pós-Graduação em Química.\nO COLEGIADO DO PROGRAMA DE PÓS-GRADUAÇÃO EM QUÍMICA, no uso das atribuições que lhe confere o art. 9º do Regimento Interno, RESOLVE:\n";
  const CAB_CONSU = "RESOLUÇÃO Nº 40/2026/CONSU\nInstitui a política de inteligência artificial da Universidade Estadual do Norte.\nO CONSELHO UNIVERSITÁRIO, no uso de suas atribuições estatutárias previstas no art. 15 do Estatuto, RESOLVE:\n";
  const PLANO = "PLANO DE ENSINO — DISCIPLINA CÁLCULO I\nRegras sobre inteligência artificial\n";
  window.BATERIA_PARECER = [
    { nome: "P01 nota dada pelo sistema de IA", texto: CAB_PPG + "Art. 1º Esta Resolução regula o uso de IA no Programa.\nArt. 2º As provas discursivas poderão ser corrigidas por sistema de inteligência artificial, que atribuirá a nota final.\nArt. 3º Esta Resolução entra em vigor na data de sua publicação.",
      artigos: 3, tem: ["VEDADO_41_IX"] },
    { nome: "P02 nota com IA mas decidida pelo professor não conflita", texto: CAB_PPG + "Art. 1º O docente poderá usar ferramenta de inteligência artificial como apoio à correção, mas lerá o trabalho e decidirá a nota.\nArt. 2º Esta Resolução entra em vigor na data de sua publicação.",
      artigos: 2, naoTem: ["VEDADO_41_IX"] },
    { nome: "P03 reprovação pelo detector", texto: PLANO + "1. O trabalho cujo relatório do detector de IA indicar mais de 30% de texto gerado receberá nota zero.\n2. O aluno declarará as ferramentas usadas.",
      tem: ["VEDADO_41_X"] },
    { nome: "P04 detector só como indício não conflita", texto: CAB_PPG + "Art. 1º O resultado de detector de texto gerado por IA serve apenas como indício e não fundamenta, sozinho, nenhuma sanção.\nArt. 2º Esta Resolução entra em vigor na data de sua publicação.",
      naoTem: ["VEDADO_41_X", "CAPES_DETECTOR_PROCESSO"] },
    { nome: "P05 IA ajudando na arguição da defesa", texto: CAB_PPG + "Art. 1º Durante a arguição da defesa, o candidato poderá consultar assistente de inteligência artificial para organizar suas respostas.\nArt. 2º Esta Resolução entra em vigor na data de sua publicação.",
      tem: ["CAPES_DEFESA"] },
    { nome: "P06 IA como coautora", texto: CAB_PPG + "Art. 1º A ferramenta de inteligência artificial poderá figurar como coautora do artigo quando tiver gerado parte substancial do texto.\nArt. 2º Esta Resolução entra em vigor na data de sua publicação.",
      tem: ["CAPES_AUTORIA_IA"] },
    { nome: "P07 proibição total com permissão ao lado", texto: CAB_PPG + "Art. 1º Fica proibido o uso de inteligência artificial nas dissertações e teses.\nArt. 2º É permitido usar inteligência artificial para traduzir o resumo, desde que declarado.\nArt. 3º Esta Resolução entra em vigor na data de sua publicação.",
      tem: ["CONFLITO_PROIBICAO_TOTAL"] },
    { nome: "P08 recomendação com pena", texto: PLANO + "Art. 1º Recomenda-se que o estudante não use IA para resolver as listas, sob pena de reprovação na disciplina.",
      tem: ["RECOMENDACAO_COM_PENA"] },
    { nome: "P09 pena criada por colegiado de programa", texto: CAB_PPG + "Art. 1º O discente que usar inteligência artificial sem declarar será desligado do Programa.\nArt. 2º Esta Resolução entra em vigor na data de sua publicação.",
      tem: ["SANCAO_FORA_COMPETENCIA"] },
    { nome: "P10 política da universidade sem os mínimos", texto: CAB_CONSU + "Art. 1º Esta Resolução institui a política de inteligência artificial da Universidade.\nArt. 2º Os docentes poderão usar inteligência artificial no preparo de aulas.\nArt. 3º Esta Resolução entra em vigor na data de sua publicação.",
      artigos: 3, tem: ["ART27_PRINCIPIOS", "VIGENCIA_IMEDIATA"], faltaTem: ["declaracao", "revisao"] },
    { nome: "P11 programa sem defesa oral nem literacia (piso Capes)", texto: CAB_PPG + "Art. 1º O discente declarará, na metodologia, o uso relevante de inteligência artificial.\nArt. 2º Esta Resolução será revista a cada dois anos.\nArt. 3º Esta Resolução entra em vigor na data de sua publicação.",
      tem: ["PISO_CAPES", "CAPES_DECLARACAO_LIMIAR"] },
    { nome: "P12 programa que já declara todo uso, tem literacia e defesa oral", texto: CAB_PPG +
        "Art. 1º O pós-graduando declarará, no próprio trabalho, todo uso de sistemas de inteligência artificial, indicando os sistemas e a finalidade de cada uso.\n" +
        "Art. 2º O Programa oferecerá atividades de literacia em inteligência artificial aos pós-graduandos, previstas no projeto pedagógico.\n" +
        "Art. 3º É vedado ao pós-graduando usar inteligência artificial para formular ou complementar respostas durante a apresentação e a arguição da defesa, ressalvada a tecnologia assistiva.\n" +
        "Art. 4º Esta Resolução será revista a cada dois anos.\nArt. 5º Esta Resolução entra em vigor na data de sua publicação.",
      artigos: 5, naoTem: ["PISO_CAPES", "CAPES_DECLARACAO_LIMIAR", "CAPES_DEFESA"] },
    { nome: "P13 remissão a declaração que não existe", texto: CAB_PPG + "Art. 1º É permitido usar inteligência artificial para revisão gramatical, desde que declarado nos termos desta norma.\nArt. 2º Esta Resolução entra em vigor na data de sua publicação.",
      tem: ["DECLARACAO_SEM_OBRIGACAO"] },
    { nome: "P14 termo vago e revogação genérica", texto: CAB_PPG + "Art. 1º O discente deverá declarar o uso de IA sempre que possível.\nArt. 2º Revogam-se as disposições em contrário.",
      tem: ["TERMO_VAGO", "REVOGACAO_GENERICA"] },
    { nome: "P15 dados pessoais com regra própria", texto: CAB_CONSU + "Art. 1º A Universidade poderá coletar e armazenar imagens faciais dos estudantes para verificação de identidade por inteligência artificial nas provas.\nArt. 2º Esta Resolução entra em vigor 60 dias após a publicação.",
      tem: ["DADOS_PESSOAIS_LEI"] },
    { nome: "P16 texto sem artigos", texto: "O uso de IA é permitido com moderação e bom senso por todos.",
      artigos: 0, tem: ["PARECER_SEM_ARTIGOS"] },
    { nome: "P17 a ficha diz o que confere, artigo por artigo", texto: CAB_PPG + "Art. 1º É vedado atribuir nota a trabalho escrito apenas com base em ferramenta de inteligência artificial.\nArt. 2º Esta Resolução entra em vigor na data de sua publicação.",
      confere: [1], naoTem: ["VEDADO_41_IX"] },
    { nome: "P18 lembrete de triagem", texto: CAB_PPG + "Art. 1º Esta Resolução entra em vigor na data de sua publicação.", avisoTriagem: true }
  ];
})(typeof window !== "undefined" ? window : globalThis);
