/* Bateria congelada "turma PRODEMA" v1 (09/12/2026). O hash SHA-256 deste arquivo vai para HASH_turma.txt ANTES da primeira rodada.
   Origem: as 21 minutas que a turma do PRODEMA/UFS escreveu no app em 09/12/2026. Cada caso reproduz, sem nomes,
   um desvio que o app deixou passar (âmbito trocado, apuração fora do docente, guia com pena, remissão a declaração
   inexistente, proibição total contra usos permitidos) e um controle sem o desvio (falso positivo). */
(function () {
  const NOVOS = ["ESCOPO_DISCIPLINA", "APURACAO_FORA_DOCENTE", "GRUPO_SEM_COMPETENCIA", "GUIA_COM_PENA", "DECLARACAO_SEM_OBRIGACAO", "CONFLITO_PROIBICAO_TOTAL"];
  const BASE = { instancia: "ppg", esfera: "federal", orgao: "Colegiado do Programa de Pós-Graduação em Desenvolvimento e Meio Ambiente",
    instituicao: "Universidade Federal de Sergipe", chefia: "a Coordenação do Programa", fundamento: "o art. 12 do Regimento",
    iniciativa: "a Coordenação do Programa", modo: "regular", revisaoAnos: 2, vigenciaDias: 0, selecoes: {}, livre: { texto: "" }, diagnostico: {}, publicos: [] };
  const S = (o) => Object.assign(JSON.parse(JSON.stringify(BASE)), o);
  const DOC = (o) => S(Object.assign({ instancia: "docente", orgao: "Disciplina Educação Ambiental", chefia: "o docente responsável", fundamento: "", iniciativa: "" }, o));
  const BOA = { usos_apoio: 0, usos_reservados: 0, declaracao: 0, responsabilidade: 0, plano_ensino: 0, correcao: 0, detector: 0,
    bancas: 0, dados_sensiveis: 0, treinamento: 0, formacao: 0, acompanhamento: 0, revisao_humana: 0, consequencias: 0 };
  const BOA_DOC = { usos_apoio: 0, usos_reservados: 0, declaracao: 0, responsabilidade: 0, correcao: 0, detector: 0, consequencias: 0, docente_uso: 0, recomenda_sancao: 1 };

  window.BATERIA_TURMA = [
    // controles
    { nome: "T01 PPG com escolhas boas: nenhuma regra nova, sem erro", e: S({ selecoes: BOA }), naoTem: NOVOS, semNivel: "erro" },
    { nome: "T02 plano de ensino bom de uma disciplina: nenhuma regra nova, sem erro", e: DOC({ selecoes: BOA_DOC }), naoTem: NOVOS, semNivel: "erro" },
    { nome: "T03 disciplina sem a palavra 'Disciplina' no nome também passa", e: DOC({ orgao: "Educação Ambiental e Sustentabilidade", selecoes: BOA_DOC }), naoTem: ["ESCOPO_DISCIPLINA"] },
    { nome: "T04 disciplina do programa, nomeada como disciplina, passa", e: DOC({ orgao: "Disciplina Indicadores de Sustentabilidade do Programa de Pós-Graduação em Desenvolvimento e Meio Ambiente", selecoes: BOA_DOC }), naoTem: ["ESCOPO_DISCIPLINA"] },
    // 1. âmbito: plano de ensino feito para o programa inteiro
    { nome: "T05 plano de ensino com o programa como âmbito", e: DOC({ orgao: "Programa de Pós-Graduação em Desenvolvimento e Meio Ambiente", selecoes: BOA_DOC }),
      tem: ["ESCOPO_DISCIPLINA"], nivel: { ESCOPO_DISCIPLINA: "erro" } },
    { nome: "T06 plano de ensino para o doutorado", e: DOC({ orgao: "Doutorado em Desenvolvimento e Meio Ambiente", selecoes: BOA_DOC }), tem: ["ESCOPO_DISCIPLINA"] },
    { nome: "T07 plano de ensino para a sigla do programa", e: DOC({ orgao: "PRODEMA", selecoes: BOA_DOC }), tem: ["ESCOPO_DISCIPLINA"] },
    { nome: "T08 plano de ensino para o PPG em DMA", e: DOC({ orgao: "PPG em DMA", selecoes: BOA_DOC }), tem: ["ESCOPO_DISCIPLINA"] },
    // 2. quem apura no plano de ensino
    { nome: "T09 plano de ensino entrega a apuração à coordenação", e: DOC({ chefia: "a Coordenação do Programa", selecoes: BOA_DOC }),
      tem: ["APURACAO_FORA_DOCENTE"], nivel: { APURACAO_FORA_DOCENTE: "aviso" } },
    { nome: "T10 plano de ensino com a professora apurando", e: DOC({ chefia: "a professora responsável", selecoes: BOA_DOC }), naoTem: ["APURACAO_FORA_DOCENTE"] },
    // 3. grupo de pesquisa como legislador
    { nome: "T11 resolução de grupo de pesquisa", e: S({ orgao: "Grupo de Pesquisa GPFIMA", selecoes: BOA }), tem: ["GRUPO_SEM_COMPETENCIA"], nivel: { GRUPO_SEM_COMPETENCIA: "aviso" } },
    { nome: "T12 guia de grupo de pesquisa não é acusado", e: S({ modo: "orientar", orgao: "Grupo de Pesquisa GPFIMA", selecoes: { usos_apoio: 0, declaracao: 1 } }), naoTem: ["GRUPO_SEM_COMPETENCIA"] },
    // 4. guia não prevê pena nem apuração
    { nome: "T13 guia não leva consequência, apuração nem 'desta norma'", e: S({ modo: "orientar", selecoes: BOA }),
      naoContem: ["encaminhamento à instância disciplinar", "desta norma", "nesta norma", "providências previstas", "Orienta-se que: é vedado", "Orienta-se que: o descumprimento"],
      contem: ["GUIA DE USO", "deste Guia", "Recomenda-se não usar ferramentas de inteligência artificial para produzir a análise"] },
    { nome: "T14 guia: proibição dirigida vira recomendação dirigida", e: S({ modo: "orientar", selecoes: { bancas: 0, recomenda_sancao: 2 } }),
      contem: ["Recomenda-se aos membros de banca e aos pareceristas não inserir", "Recomenda-se ao autor não usar inteligência artificial para redigir"], naoContem: ["capítulo das consequências"] },
    { nome: "T15 guia com dispositivo próprio de pena", e: S({ modo: "orientar", selecoes: { usos_apoio: 0 }, livre: { texto: "O descumprimento destas orientações será encaminhado à Coordenação para apuração disciplinar.", tipo: "consequencia", destinatario: "discente", ocasiao: "a cada caso", cap: "consequencias" } }),
      tem: ["GUIA_COM_PENA"], nivel: { GUIA_COM_PENA: "erro" } },
    // 5. permissão condicionada a uma declaração que a norma não exige
    { nome: "T16 permissão 'declarado nos termos desta norma' sem artigo de declaração", e: DOC({ selecoes: { usos_apoio: 0, consequencias: 0 } }), tem: ["DECLARACAO_SEM_OBRIGACAO"], nivel: { DECLARACAO_SEM_OBRIGACAO: "aviso" } },
    { nome: "T17 permissão com declaração só recomendada", e: S({ selecoes: { usos_apoio: 0, declaracao: 1 } }), tem: ["DECLARACAO_SEM_OBRIGACAO"] },
    { nome: "T18 orientador confere declaração só recomendada", e: S({ selecoes: { orientador: 0, declaracao: 1 } }), tem: ["DECLARACAO_SEM_OBRIGACAO"] },
    { nome: "T19 orientador confere declaração obrigatória", e: S({ selecoes: { usos_apoio: 0, orientador: 0, declaracao: 0 } }), naoTem: ["DECLARACAO_SEM_OBRIGACAO"] },
    // 6. proibição total contra os usos permitidos
    { nome: "T20 proíbe todo uso e permite usos de apoio", e: S({ selecoes: { usos_apoio: 0, usos_reservados: 1, declaracao: 0 } }), tem: ["CONFLITO_PROIBICAO_TOTAL"], nivel: { CONFLITO_PROIBICAO_TOTAL: "erro" } },
    { nome: "T21 proibição delimitada com usos de apoio não conflita", e: S({ selecoes: { usos_apoio: 0, usos_reservados: 0, declaracao: 0 } }), naoTem: ["CONFLITO_PROIBICAO_TOTAL"] },
    // 7. o que a turma entregou e o app já acusava (continua erro, e erro bloqueia o arquivo)
    { nome: "T22 plano de ensino que deixa a IA dar nota", e: DOC({ selecoes: Object.assign({}, BOA_DOC, { correcao: 1 }) }), tem: ["VEDADO_41_IX"], nivel: { VEDADO_41_IX: "erro" } },
    { nome: "T23 plano de ensino com recomendação sob pena", e: DOC({ selecoes: Object.assign({}, BOA_DOC, { recomenda_sancao: 0 }) }), tem: ["RECOMENDACAO_COM_PENA"], nivel: { RECOMENDACAO_COM_PENA: "erro" } }
  ];
})();
