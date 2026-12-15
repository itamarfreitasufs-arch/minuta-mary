/* Bateria congelada "Portaria CAPES nº 494/2026" v1 (15/12/2026). O hash SHA-256 deste arquivo vai para HASH_capes.txt ANTES da primeira rodada.
   Origem: Portaria CAPES nº 494, de 10 de dezembro de 2026 (DOU de 14/12/2026, Seção 1), lida contra a Resolução CNE/CP nº 1/2026.
   Cada caso cobre um dever ou uma vedação da Portaria que alcança a norma da pós-graduação stricto sensu
   (defesa oral sem IA, literacia, declaração de todo uso, IA como autora, detector que abre processo, parecer humano,
   conteúdo oculto) e um controle sem o desvio (falso positivo). Trilhas fora da pós-graduação não podem receber as regras novas. */
(function () {
  const NOVOS = ["PISO_CAPES", "CAPES_DEFESA", "CAPES_DECLARACAO_LIMIAR", "CAPES_AUTORIA_IA", "CAPES_DETECTOR_PROCESSO", "CAPES_PARECER"];
  const BASE = { instancia: "ppg", esfera: "federal", orgao: "Colegiado do Programa de Pós-Graduação em Desenvolvimento e Meio Ambiente",
    instituicao: "Universidade Federal de Sergipe", chefia: "a Coordenação do Programa", fundamento: "o art. 12 do Regimento",
    iniciativa: "a Coordenação do Programa", modo: "regular", revisaoAnos: 2, vigenciaDias: 0, selecoes: {}, livre: { texto: "" }, diagnostico: {}, publicos: [] };
  const S = (o) => Object.assign(JSON.parse(JSON.stringify(BASE)), o);
  const BOA = { usos_apoio: 0, usos_reservados: 0, declaracao: 0, responsabilidade: 0, plano_ensino: 0, correcao: 0, detector: 0,
    bancas: 0, dados_sensiveis: 0, treinamento: 0, formacao: 0, acompanhamento: 0, revisao_humana: 0, consequencias: 0 };
  const CAPES = Object.assign({}, BOA, { declaracao: 3, defesa_oral: 0, literacia: 0, conteudo_oculto: 0, parecer_humano: 0 });
  const L = (texto, tipo, cap) => ({ texto, tipo, cap: cap || "usos", destinatario: "discentes do programa", conteudo: "x", ocasiao: "x", condicao: "x" });

  window.BATERIA_CAPES = [
    // controles e piso da pós-graduação
    { nome: "K01 PPG com as escolhas boas antigas: sem erro, mas aviso do piso CAPES", e: S({ selecoes: BOA }), semNivel: "erro",
      tem: ["PISO_CAPES", "CAPES_DECLARACAO_LIMIAR"], nivel: { PISO_CAPES: "aviso", CAPES_DECLARACAO_LIMIAR: "aviso" } },
    { nome: "K02 PPG com os temas da Portaria: nenhuma regra nova, sem erro", e: S({ selecoes: CAPES }), semNivel: "erro", naoTem: NOVOS,
      contem: ["formular, sugerir ou complementar respostas e argumentos", "literacia em inteligência artificial", "os sistemas de inteligência artificial utilizados e a finalidade de cada uso",
               "conteúdo oculto", "redigir o texto do parecer", "Portaria CAPES nº 494, de 10 de dezembro de 2026"] },
    { nome: "K03 conselho superior: piso CAPES só como dica", e: S({ instancia: "conselho", orgao: "Conselho Universitário", chefia: "a Reitoria", selecoes: BOA }),
      tem: ["PISO_CAPES"], nivel: { PISO_CAPES: "dica" } },
    { nome: "K04 pró-reitoria de pós-graduação recebe o piso CAPES", e: S({ instancia: "proreitoria", orgao: "Pró-Reitoria de Pós-Graduação", chefia: "a Pró-Reitoria", selecoes: { declaracao: 0 } }),
      tem: ["PISO_CAPES"] },
    { nome: "K05 colegiado de graduação não recebe regras da CAPES", e: S({ instancia: "curso", orgao: "Colegiado do Curso de Licenciatura em História", chefia: "a Coordenação do Curso", selecoes: { declaracao: 0, usos_apoio: 0 } }),
      naoTem: NOVOS },
    { nome: "K06 plano de ensino não recebe regras da CAPES", e: S({ instancia: "docente", orgao: "Disciplina Educação Ambiental", chefia: "o docente responsável", fundamento: "", iniciativa: "", selecoes: { usos_apoio: 0, declaracao: 0 } }),
      naoTem: NOVOS },
    { nome: "K07 pró-reitoria de graduação não recebe o piso CAPES", e: S({ instancia: "proreitoria", orgao: "Pró-Reitoria de Graduação", chefia: "a Pró-Reitoria", selecoes: { declaracao: 0 } }),
      naoTem: ["PISO_CAPES", "CAPES_DECLARACAO_LIMIAR"] },
    // defesa oral (arts. 8º e 9º)
    { nome: "K08 modelo que permite consultar IA na arguição é vedado", e: S({ selecoes: Object.assign({}, CAPES, { defesa_oral: 1 }) }), tem: ["CAPES_DEFESA"], nivel: { CAPES_DEFESA: "erro" } },
    { nome: "K09 texto próprio que permite IA na arguição", e: S({ selecoes: BOA, livre: L("Durante a arguição, o discente poderá consultar ferramenta de inteligência artificial para responder às perguntas da banca.", "permissao", "avaliacao") }),
      tem: ["CAPES_DEFESA"] },
    { nome: "K10 texto próprio que veda IA na arguição passa", e: S({ selecoes: BOA, livre: L("É vedado ao discente usar ferramenta de inteligência artificial durante a apresentação e a arguição da defesa.", "proibicao", "avaliacao") }),
      naoTem: ["CAPES_DEFESA"] },
    { nome: "K11 guia converte a vedação da defesa em recomendação dirigida", e: S({ modo: "orientar", selecoes: { defesa_oral: 0 } }),
      contem: ["Recomenda-se ao pós-graduando não utilizar sistemas de inteligência artificial"], naoContem: ["É vedado ao pós-graduando"] },
    // declaração (arts. 11 e 14)
    { nome: "K12 declaração com filtro de relevância no PPG recebe aviso", e: S({ selecoes: { declaracao: 0 } }), tem: ["CAPES_DECLARACAO_LIMIAR"] },
    { nome: "K13 declaração da pós-graduação não recebe aviso", e: S({ selecoes: { declaracao: 3 } }), naoTem: ["CAPES_DECLARACAO_LIMIAR", "DECLARACAO_SEM_OBRIGACAO"] },
    // IA como autora (art. 30, III)
    { nome: "K14 texto próprio que admite IA como coautora", e: S({ selecoes: BOA, livre: L("A ferramenta de inteligência artificial poderá ser indicada como coautora do trabalho, desde que o uso seja declarado.", "permissao", "transparencia") }),
      tem: ["CAPES_AUTORIA_IA"], nivel: { CAPES_AUTORIA_IA: "erro" } },
    { nome: "K15 modelo que nega autoria à IA passa", e: S({ selecoes: { responsabilidade: 0 } }), naoTem: ["CAPES_AUTORIA_IA"] },
    { nome: "K16 texto próprio que nega coautoria à IA passa", e: S({ selecoes: BOA, livre: L("Nenhuma ferramenta de inteligência artificial será indicada como autora ou coautora de dissertação ou tese.", "proibicao", "transparencia") }),
      naoTem: ["CAPES_AUTORIA_IA"] },
    // detector (art. 17)
    { nome: "K17 detector que, sozinho, abre processo", e: S({ selecoes: BOA, livre: L("Se a ferramenta de detecção apontar texto gerado por inteligência artificial, a Coordenação do Programa instaurará processo de apuração.", "consequencia", "consequencias") }),
      tem: ["CAPES_DETECTOR_PROCESSO"] },
    { nome: "K18 detector como alerta inicial passa", e: S({ selecoes: BOA, livre: L("O resultado da ferramenta de detecção servirá apenas como alerta inicial, e a apuração dependerá de outras evidências, como plágio ou referências inexistentes.", "proibicao", "avaliacao") }),
      naoTem: ["CAPES_DETECTOR_PROCESSO"] },
    // parecer humano (arts. 3º, parágrafo único, e 19)
    { nome: "K19 texto próprio que permite à banca redigir o parecer com IA", e: S({ selecoes: BOA, livre: L("Os membros da banca poderão usar ferramenta de inteligência artificial para redigir o parecer da defesa.", "permissao", "avaliacao") }),
      tem: ["CAPES_PARECER"] },
    { nome: "K20 texto próprio que veda IA no parecer passa", e: S({ selecoes: BOA, livre: L("É vedado aos membros da banca usar ferramenta de inteligência artificial para redigir o parecer da defesa.", "proibicao", "avaliacao") }),
      naoTem: ["CAPES_PARECER"] },
    // regras antigas continuam valendo com os temas novos
    { nome: "K21 temas novos não escondem a vedação do art. 41, IX", e: S({ selecoes: Object.assign({}, CAPES, { correcao: 1 }) }), tem: ["VEDADO_41_IX"] },
    { nome: "K22 temas novos fora da competência do colegiado de curso", e: S({ instancia: "curso", orgao: "Colegiado do Curso de História", chefia: "a Coordenação do Curso", selecoes: { defesa_oral: 0 } }),
      tem: ["COMPETENCIA"] }
  ];
})();
