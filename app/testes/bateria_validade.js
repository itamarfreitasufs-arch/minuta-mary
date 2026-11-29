/* Bateria congelada "validade e técnica" v1 (29/11/2026). O hash SHA-256 deste arquivo vai para HASH_validade.txt ANTES da primeira rodada.
   Origem: observação da advogada Clara: "uma lei tecnicamente bem redigida não é, necessariamente, uma lei constitucionalmente válida".
   Cobre a ficha de validade (competência, iniciativa, reserva legal, matérias da União) e a técnica da LC nº 95/1998 (arts. 7º a 11).
   Cada caso tem um par: o vício acusado e a versão correta não acusada (controle de falso positivo).
   Corre em duas trilhas: BATERIA_VALIDADE (superior) e BATERIA_VALIDADE_BASICA (educação básica / instituição). */
(function () {
  const NOVOS = ["SANCAO_FORA_COMPETENCIA", "DADOS_PESSOAIS_LEI", "AUTORIA_LEI", "RESERVA_LEGAL", "INOVACAO_SEM_BASE", "COMPETENCIA_ALHEIA",
    "SISTEMA_ALHEIO", "REMISSAO_VAGA", "SIGLA_SEM_EXPLICACAO", "NUMERO_ALGARISMO", "VIGENCIA_IMEDIATA"];
  const BASE = { instancia: "ppg", esfera: "federal", orgao: "Colegiado do Programa de Pós-Graduação em História",
    instituicao: "Universidade Federal de Exemplo", chefia: "a Coordenação do Programa", fundamento: "o art. 12 do Regimento",
    iniciativa: "a Coordenação do Programa", modo: "regular", revisaoAnos: 2, vigenciaDias: 0, selecoes: {}, livre: { texto: "" }, diagnostico: {}, publicos: [] };
  const S = (o) => Object.assign(JSON.parse(JSON.stringify(BASE)), o);
  const L = (texto, tipo, destinatario, cap) => ({ texto, tipo, destinatario, ocasiao: "na entrega do trabalho", cap: cap || "consequencias" });
  const BOA = { usos_apoio: 0, usos_reservados: 0, declaracao: 0, responsabilidade: 0, plano_ensino: 0, correcao: 0, detector: 0,
    bancas: 0, dados_sensiveis: 0, treinamento: 0, formacao: 0, acompanhamento: 0, revisao_humana: 0, consequencias: 0 };
  const SUP = window.TRILHAS && window.TRILHAS.superior ? window.TRILHAS.superior : window.DADOS;
  const BOA_TODAS = {}; for (const d of SUP.dispositivos) { const i = d.variantes.findIndex(v => !v.risco); if (i >= 0) BOA_TODAS[d.id] = i; }

  window.BATERIA_VALIDADE = [
    // controles: modelos bons não podem disparar nenhuma regra nova de validade ou de técnica
    { nome: "V01 PPG com escolhas boas: nenhuma regra nova", e: S({ selecoes: BOA }), naoTem: NOVOS.concat(["INICIATIVA"]), semNivel: "erro" },
    { nome: "V02 conselho com todos os temas bons e vacatio de 30 dias: nenhuma regra nova", e: S({ instancia: "conselho", orgao: "Conselho Universitário", selecoes: BOA_TODAS, vigenciaDias: 30 }), naoTem: NOVOS },
    // competência para punir
    { nome: "V03 colegiado de curso cria suspensão", e: S({ instancia: "curso", orgao: "Colegiado do Curso de História", livre: L("O discente que usar inteligência artificial sem declarar será suspenso por trinta dias.", "consequencia", "discente") }),
      tem: ["SANCAO_FORA_COMPETENCIA"], nivel: { SANCAO_FORA_COMPETENCIA: "erro" } },
    { nome: "V04 colegiado de curso remete a pena ao regime disciplinar", e: S({ instancia: "curso", orgao: "Colegiado do Curso de História", livre: L("O descumprimento desta norma será comunicado à Coordenação do Curso, para apuração nos termos do regime disciplinar do Regimento Geral.", "consequencia", "discente") }),
      naoTem: ["SANCAO_FORA_COMPETENCIA"] },
    { nome: "V05 conselho superior prevê desligamento: aviso para conferir o Estatuto", e: S({ instancia: "conselho", orgao: "Conselho Universitário", livre: L("O discente que apresentar trabalho gerado por inteligência artificial como próprio será desligado do curso.", "consequencia", "discente") }),
      tem: ["SANCAO_FORA_COMPETENCIA"], nivel: { SANCAO_FORA_COMPETENCIA: "aviso" } },
    { nome: "V06 docente aplica advertência no plano de ensino", e: S({ instancia: "docente", orgao: "Disciplina Teoria da História I", livre: L("O estudante que usar inteligência artificial na prova receberá advertência.", "consequencia", "estudante") }),
      tem: ["SANCAO_FORA_COMPETENCIA"] },
    // matérias da União (CF, art. 22)
    { nome: "V07 regra própria de coleta de dados biométricos", e: S({ livre: L("A Coordenação do Programa poderá coletar dados biométricos dos discentes para verificar a autoria dos trabalhos.", "permissao", "Coordenação do Programa", "dados") }),
      tem: ["DADOS_PESSOAIS_LEI"] },
    { nome: "V08 dados pessoais com remissão à LGPD", e: S({ livre: L("O tratamento de dados pessoais dos discentes em ferramentas de inteligência artificial observará a Lei nº 13.709, de 14 de agosto de 2018.", "obrigacao", "Coordenação do Programa", "dados") }),
      naoTem: ["DADOS_PESSOAIS_LEI"] },
    { nome: "V09 norma decide a titularidade autoral", e: S({ livre: L("Os textos produzidos com apoio de inteligência artificial pertencem à Universidade.", "obrigacao", "discente", "transparencia") }),
      tem: ["AUTORIA_LEI"] },
    { nome: "V10 autoria com remissão à Lei de Direitos Autorais", e: S({ livre: L("A atribuição de autoria nos trabalhos observará a Lei nº 9.610, de 19 de fevereiro de 1998, e a declaração prevista nesta norma.", "obrigacao", "discente", "transparencia") }),
      naoTem: ["AUTORIA_LEI"] },
    // reserva legal e iniciativa (CF, arts. 37, 48 e 61, por analogia)
    { nome: "V11 norma cria cargo remunerado", e: S({ instancia: "conselho", orgao: "Conselho Universitário", livre: L("Fica criada a Comissão Permanente de Inteligência Artificial, com três cargos remunerados.", "competencia", "Reitoria", "governanca") }),
      tem: ["RESERVA_LEGAL"], nivel: { RESERVA_LEGAL: "erro" } },
    { nome: "V12 comissão designada entre servidores, sem cargo novo", e: S({ instancia: "reitoria", orgao: "Reitoria", livre: L("A Reitoria designará, entre os servidores da Universidade, os membros da Comissão de Acompanhamento do Uso de Inteligência Artificial.", "competencia", "Reitoria", "governanca") }),
      naoTem: ["RESERVA_LEGAL", "COMPETENCIA_ALHEIA", "INOVACAO_SEM_BASE"] },
    { nome: "V13 portaria cria dever geral sem base em resolução", e: S({ instancia: "reitoria", orgao: "Reitoria", livre: L("Todos os discentes e docentes deverão declarar o uso de inteligência artificial em qualquer atividade acadêmica.", "obrigacao", "discentes e docentes", "transparencia") }),
      tem: ["INOVACAO_SEM_BASE"] },
    { nome: "V14 portaria detalha dever previsto em resolução", e: S({ instancia: "reitoria", orgao: "Reitoria", livre: L("Os discentes declararão o uso de inteligência artificial no formulário anexo, conforme a Resolução nº 10/2026 do Conselho Universitário.", "obrigacao", "discentes", "transparencia") }),
      naoTem: ["INOVACAO_SEM_BASE"] },
    { nome: "V15 colegiado de curso atribui tarefa ao Conselho Universitário", e: S({ instancia: "curso", orgao: "Colegiado do Curso de História", livre: L("Compete ao Conselho Universitário aprovar as ferramentas de inteligência artificial usadas no curso.", "competencia", "Conselho Universitário", "governanca") }),
      tem: ["COMPETENCIA_ALHEIA"] },
    { nome: "V16 PPG atribui tarefa à própria Coordenação", e: S({ livre: L("Compete à Coordenação do Programa manter a lista das ferramentas de inteligência artificial recomendadas.", "competencia", "Coordenação do Programa", "governanca") }),
      naoTem: ["COMPETENCIA_ALHEIA"] },
    { nome: "V17 colegiado sem quem propôs: dica de iniciativa", e: S({ iniciativa: "", selecoes: { declaracao: 0 } }), tem: ["INICIATIVA"], nivel: { INICIATIVA: "dica" } },
    { nome: "V18 guia e plano de ensino não pedem iniciativa, vacatio nem revogação", e: S({ modo: "orientar", iniciativa: "", selecoes: { declaracao: 0 } }), naoTem: ["INICIATIVA", "VIGENCIA_IMEDIATA", "SEM_REVOGACAO"] },
    // técnica da LC nº 95/1998
    { nome: "V19 remissão com \"artigo anterior\"", e: S({ livre: L("O discente observará o disposto no artigo anterior ao entregar a dissertação.", "obrigacao", "discente", "transparencia") }), tem: ["REMISSAO_VAGA"] },
    { nome: "V20 sigla sem explicação", e: S({ livre: L("O discente registrará no PPC os usos de inteligência artificial da disciplina.", "obrigacao", "discente", "transparencia") }), tem: ["SIGLA_SEM_EXPLICACAO"] },
    { nome: "V21 sigla explicada na primeira vez", e: S({ livre: L("O discente registrará no Projeto Pedagógico de Curso (PPC) os usos de inteligência artificial da disciplina.", "obrigacao", "discente", "transparencia") }), naoTem: ["SIGLA_SEM_EXPLICACAO"] },
    { nome: "V22 prazo em algarismo", e: S({ livre: L("O discente entregará a declaração em 15 dias.", "obrigacao", "discente", "transparencia") }), tem: ["NUMERO_ALGARISMO"] },
    { nome: "V23 prazo por extenso", e: S({ livre: L("O discente entregará a declaração em quinze dias.", "obrigacao", "discente", "transparencia") }), naoTem: ["NUMERO_ALGARISMO", "REMISSAO_VAGA", "SIGLA_SEM_EXPLICACAO"] },
    { nome: "V24 política institucional com vigência imediata", e: S({ instancia: "conselho", orgao: "Conselho Universitário", selecoes: { declaracao: 0 }, vigenciaDias: 0 }), tem: ["VIGENCIA_IMEDIATA"] },
    { nome: "V25 norma de colegiado de programa pode valer na publicação", e: S({ selecoes: { declaracao: 0 }, vigenciaDias: 0 }), naoTem: ["VIGENCIA_IMEDIATA"] },
    { nome: "V26 revogação expressa da norma anterior", e: S({ selecoes: { declaracao: 0 }, revoga: "a Resolução nº 5/2025 deste Colegiado" }),
      contem: ["Fica revogada a Resolução nº 5/2025 deste Colegiado."], naoContem: ["disposições em contrário"], naoTem: ["SEM_REVOGACAO"] },
    { nome: "V27 sem revogação declarada: dica", e: S({ selecoes: { declaracao: 0 } }), tem: ["SEM_REVOGACAO"], nivel: { SEM_REVOGACAO: "dica" } }
  ];

  const BB = { instancia: "escola", esfera: "estadual", orgao: "Conselho Escolar da Escola Municipal Exemplo", instituicao: "Escola Municipal Exemplo",
    chefia: "a Direção da Escola", fundamento: "o art. 15, inciso II, do Regimento Escolar", iniciativa: "a Direção da Escola", modo: "regular",
    revisaoAnos: 2, vigenciaDias: 0, selecoes: {}, livre: { texto: "" }, diagnostico: {}, publicos: [] };
  const SB = (o) => Object.assign(JSON.parse(JSON.stringify(BB)), o);
  const BAS = window.TRILHAS && window.TRILHAS.basica;
  const BOAS = {}; if (BAS) for (const d of BAS.dispositivos) { const i = d.variantes.findIndex(v => !v.risco); if (i >= 0) BOAS[d.id] = i; }

  window.BATERIA_VALIDADE_BASICA = [
    { nome: "B01 escola com escolhas boas: nenhuma regra nova", e: SB({ selecoes: BOAS }), naoTem: NOVOS.concat(["INICIATIVA"]), semNivel: "erro" },
    { nome: "B02 conselho de educação com escolhas boas e vacatio: nenhuma regra nova", e: SB({ instancia: "csistema", orgao: "Conselho Municipal de Educação de Exemplo", instituicao: "", selecoes: BOAS, vigenciaDias: 60 }), naoTem: NOVOS },
    { nome: "B03 conselho escolar cria suspensão", e: SB({ livre: L("O aluno que usar inteligência artificial na prova será suspenso por três dias.", "consequencia", "aluno") }),
      tem: ["SANCAO_FORA_COMPETENCIA"], nivel: { SANCAO_FORA_COMPETENCIA: "erro" } },
    { nome: "B04 conselho escolar remete ao regimento escolar", e: SB({ livre: L("O descumprimento desta norma pelo aluno será tratado nos termos do regimento escolar.", "consequencia", "aluno") }),
      naoTem: ["SANCAO_FORA_COMPETENCIA"] },
    { nome: "B05 direção cria dever para as famílias", e: SB({ instancia: "direcao", orgao: "Direção da Escola Municipal Exemplo", livre: L("As famílias deverão assinar termo de responsabilidade pelo uso de inteligência artificial em casa.", "obrigacao", "famílias", "usos") }),
      tem: ["INOVACAO_SEM_BASE"] },
    { nome: "B06 conselho municipal normatiza escolas estaduais", e: SB({ instancia: "csistema", orgao: "Conselho Municipal de Educação de Exemplo", instituicao: "", livre: L("As escolas da rede estadual situadas no Município adotarão o modelo de declaração desta Resolução.", "obrigacao", "escolas da rede estadual", "usos") }),
      tem: ["SISTEMA_ALHEIO"] },
    { nome: "B07 conselho municipal normatiza as escolas do seu sistema", e: SB({ instancia: "csistema", orgao: "Conselho Municipal de Educação de Exemplo", instituicao: "", livre: L("As escolas do Sistema Municipal de Ensino adotarão o modelo de declaração desta Resolução.", "obrigacao", "escolas do sistema municipal", "usos") }),
      naoTem: ["SISTEMA_ALHEIO"] },
    { nome: "B08 secretaria com vigência imediata", e: SB({ instancia: "secretaria", orgao: "Secretaria Municipal de Educação de Exemplo", instituicao: "", selecoes: BOAS, vigenciaDias: 0 }), tem: ["VIGENCIA_IMEDIATA"] }
  ];
})();
