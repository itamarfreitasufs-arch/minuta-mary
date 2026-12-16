# Histórico de alterações

## 1.9 — 15 de dezembro de 2026 — protótipo em branch (não publicado)

- **Conferir uma norma que já existe (triagem).** Pedido de Itamar Freitas: cola-se uma norma sobre IA (resolução, portaria, plano de ensino, guia) e a Mary devolve uma ficha de conformidade artigo por artigo frente à Resolução CNE/CP nº 1/2026 e, na pós-graduação stricto sensu, à Portaria CAPES nº 494/2026: o que confere, o que conflita, o que pede atenção e o que falta, com a fonte. Sem IA: reaproveita o leitor do modo de alteração, os modelos do app e as regras de revisão. Aparece como triagem, não como parecer jurídico. Arquivo novo `app/parecer.js`; resultados em `app/testes/RELATORIO_parecer.md`.
- No plano de ensino, o aviso APURACAO_FORA_DOCENTE passa a valer também quando quem examina é "o Programa" ou "a Pós-graduação" (achado nas minutas da turma).
- Baterias novas congeladas antes do código: `bateria_parecer.js` 18/18; bateria privada da turma 18/19 minutas, 33/33 achados; rodada cega 10/10 (7/10 na primeira passada). Baterias antigas sem mudança (26/27, 25/27, 14/14, 27/27, 8/8, 26/26, 23/23, 22/22, 5/6, 4/4).
- **16/12/2026, teste em normas reais** (pedido de Itamar antes de publicar): UFC, Instrução Normativa 1/2025/PRPPG e Portaria 36/2025/PRPPG; Unifal, Resolução CGD 02/2025; UFRRJ, guia aprovado pela Deliberação CEPE 653/2025. Gabarito escrito e congelado antes de rodar (`app/testes/normas_reais/`, os textos ficam fora do repositório). Primeira passada: 1 de 4 sem falha (e essa só porque a Mary recusou ler o guia). Erros achados: pena inventada em "suspendam-se os seus efeitos", anexo de formulário colado ao último artigo, princípios, declaração e plano de ensino escritos com palavras próprias contados como "não tratado", defesa oral dada como conferida sem regra sobre a arguição, comitê lido como programa de pós, diretrizes em anexo "1)", "a)", "c.1)" não lidas, guia em tópicos não lido. Depois dos ajustes: 3 de 4; a que resta é diferença de vocabulário no gabarito (revisão periódica numa portaria de pró-reitoria aparece como "não tratado", e o gabarito dizia "falta"). Baterias anteriores sem mudança.
- **16/12/2026, segundo lote às cegas** (gabarito congelado antes de rodar, `app/testes/normas_reais/lote2/`): UFU, Res. COLPPGIPA 11/2026; UnB, Res. PGAP 04/2026; UFC, Res. Interna 1/2026/PPGCOM; UFSM, Ato Deliberativo 01/2025 do PPGCTA; UFMA, Res. 374/2025-CONSAD. Primeira passada: 0 de 5 normas sem nenhuma falha; achados esperados 7 de 9; 4 alarmes indevidos; leitura certa 3 de 5; faltas do piso certas 16 de 20. Erros: fundamento escrito como "lhe foram conferidas pelos" ou "com amparo no" não reconhecido; remissão "do Art. 2º" no fim da linha lida como artigo novo; lista "1." dentro de artigo lida como artigos; regra protetiva de dados e remissão à LGPD tomadas como regra própria sobre dados; "titular e substituto" tomado como titularidade de obra; "revisados a cada 02 (dois) anos", "responsável", "transparente" e o docente que define os usos no planejamento não reconhecidos; "revoga as disposições em contrário" e "cassação de diploma" não apontados. Depois dos ajustes: 5 de 5, e o lote 1 continua 3 de 4.

## 1.8.3 — 15 de dezembro de 2026 — experimental (versão publicada 25)

Ajustes a partir de duas análises comparativas da Resolução CNE/CP nº 1/2026 e da Portaria CAPES nº 494/2026 enviadas por Itamar Freitas em 15/12/2026.

- **Declaração na pós-graduação, sem exagero.** O parágrafo único do art. 11 da Portaria trata do acompanhamento institucional, não da declaração. A opção "todo uso" passa a falar do recurso de IA que o autor acionou dentro de busca, tradução, revisão ou análise de dados, e diz que não se exige identificar funcionalidade automática que ele não acionou nem conhecia. A declaração pede também a etapa do trabalho afetada, ao lado da forma de conferência (recomendação metodológica, além do mínimo do art. 14). O aviso CAPES_DECLARACAO_LIMIAR foi reescrito no mesmo sentido.
- **Parecer humano não se estende sozinho às bancas.** O aviso CAPES_PARECER diz que o art. 19 vale para os processos da Capes e que a instituição pode, por escolha própria, adotá-lo nas suas bancas.
- Baterias sem mudança (26/27, 25/27, 14/14, 27/27, 8/8, 26/26, 23/23, 22/22, 5/6, 4/4).

## 1.8.2 — 15 de dezembro de 2026 — experimental (versão publicada 24)

Teste da 1.8.1 em todas as trilhas e instâncias, com as opções recomendadas, no guia, na demonstração, no modo de alterar norma e na geração do .docx. Antes da 1.8, as opções recomendadas não geravam nenhum aviso; a 1.8 criou três conflitos, corrigidos aqui:

- **Falso conflito de redação.** O tema "Pareceres e decisões só humanos" ("redigir o texto do parecer") era lido como proibição de usar IA na redação do trabalho e disparava CONFLITO_REDACAO contra a permissão de revisar o próprio texto (conselho, pró-reitoria e PPG). O parecer agora fica fora dessa conferência.
- **Recomendadas contra o próprio aviso.** Na pós-graduação, "Marcar as opções recomendadas" escolhia a declaração do "uso relevante", que a revisão logo acusava (CAPES_DECLARACAO_LIMIAR). Agora escolhe a declaração de todo uso. No guia, que não obriga, o aviso não aparece.
- **Duas regras de declaração na mesma norma.** O artigo de publicações mandava declarar só o "uso relevante" nos artigos, e o da declaração, todo uso nas dissertações e teses. Nova opção de publicações para a pós-graduação (sistemas e finalidade de cada uso), recomendada no PPG; a antiga recebe o aviso do limiar.
- As fontes que citam a Portaria indicam "(pós-graduação)", para não parecer que ela obriga cursos de graduação. A demonstração usa as opções da pós-graduação e mantém só o erro proposital do detector.
- Baterias congeladas novas `bateria_capes_regressao.js` (6 casos) e `bateria_capes_regressao2.js` (4 casos), hash gravado antes de cada correção: 5/6 e 4/4. A falha R06 é defeito do próprio teste: ele reproduz as recomendadas com a opção de publicações anterior à correção. As demais mantêm os resultados (26/27, 25/27, 14/14, 27/27, 8/8, 26/26, 23/23, 22/22).

## 1.8.1 — 15 de dezembro de 2026 — experimental (versão publicada 23)

- **Portaria CAPES nº 494/2026 na íntegra**, para consulta: `app/normas/portaria_capes_494_2026.html`, com link no quadro da Portaria (passo 4) e na página "Sobre". Cópia extraída do PDF publicado pela Capes (DOU de 14/12/2026), com indicação do original e do código de autenticidade. Fica guardada para uso sem internet.
- Baterias sem mudança (26/27, 25/27, 14/14, 27/27, 8/8, 26/26, 23/23, 22/22).

## 1.8 — 15 de dezembro de 2026 — experimental (versão publicada 22)

A Portaria CAPES nº 494, de 10 de dezembro de 2026 (DOU de 14/12/2026, Seção 1), fixa regras de uso de IA na pós-graduação stricto sensu, na avaliação e no fomento da Capes. Esta versão a incorpora ao lado da Resolução CNE/CP nº 1/2026, só quando a norma alcança a pós-graduação.

- **Passo 4 (piso):** no colegiado de PPG, e no conselho, na reitoria ou na pró-reitoria de pós-graduação, aparece o quadro da Portaria, com vedações, obrigações e o prazo de 180 dias (até 12/06/2027, art. 42).
- **Quatro temas novos:** "Defesa oral sem IA na arguição" (arts. 8º a 10, com ressalva da tecnologia assistiva), "Literacia em IA para pós-graduandos" (art. 7º, sete conteúdos), "Conteúdo oculto e instruções para enganar a IA" (art. 15) e "Pareceres e decisões só humanos" (art. 19, por simetria nas bancas).
- **Declaração de todo uso (pós-graduação):** nova opção no tema da declaração, com os sistemas e a finalidade de cada uso, inclusive busca, tradução, revisão textual e análise de dados (arts. 11 e 14). No PPG, a opção do "uso relevante" recebe aviso (CAPES_DECLARACAO_LIMIAR).
- **Revisão:** PISO_CAPES (aviso no PPG, dica no conselho) quando faltam literacia, defesa oral ou obrigação de declarar; no texto próprio, CAPES_DEFESA (IA na arguição), CAPES_AUTORIA_IA (IA como autora; também Lei nº 9.610/1998, art. 11), CAPES_DETECTOR_PROCESSO (apuração aberta só pelo detector, art. 17) e CAPES_PARECER (parecer redigido ou fundamentado por IA).
- O art. 1º da minuta da pós-graduação passa a citar a Portaria. As fontes de declaração, detector, responsabilidade e bancas citam os artigos correspondentes.
- Nova bateria congelada `app/testes/bateria_capes.js` (22 casos, hash gravado antes da primeira linha do código): 22/22. As baterias antigas mantêm os resultados (26/27, 25/27, 14/14, 27/27, 8/8, 26/26, 23/23).
- Validação cega em três rodadas de frases novas (`app/testes/validacao_cega/cego_capes1.js` a `cego_capes3.js`): antes de cada ajuste, 10 de 14, 12 de 14 e 8 de 10 (30 de 38, 79%), sem alarme falso nos 18 controles; depois dos ajustes, 38 de 38. Nos 356 textos-modelo do app colados como texto próprio, nenhuma regra nova dispara.

## 1.7 — 9 de dezembro de 2026 — experimental (versão publicada 21)

Correções a partir das 21 minutas que a turma do PRODEMA/UFS escreveu no app na manhã de 9/12/2026. A leitura mostrou que parte dos desvios vinha de brechas do próprio app, e não só de escolhas dos alunos.

- **Com Problema pendente, não sai arquivo.** "Baixar o arquivo (.docx)" e "Copiar o texto" ficam desligados enquanto a revisão aponta Problema (vermelho); a faixa vermelha lista os problemas e também sai na impressão. Cinco minutas tinham permitido a IA corrigir e dar nota (Res. CNE/CP 1/2026, art. 41, IX), e três traziam recomendação "sob pena de reprovação", mesmo com o app acusando o erro.
- **O defeito aparece no passo 5**, logo abaixo da opção marcada, e não só no passo 7.
- **Trilha sem pré-seleção.** A tela inicial não marca mais "Educação superior / Para a instituição" (que levava ao colegiado de PPG quem clicava direto em Começar): é preciso escolher as duas opções. Link direto para a turma: `?trilha=aula`, que também esconde o botão "Marcar as opções recomendadas", para que cada tema seja decidido à mão. O passo 1 mostra em que trilha a pessoa está, com botão para trocar. Uma norma guardada segue a trilha escolhida.
- **Plano de ensino é de uma disciplina.** O campo passa a se chamar "Nome da disciplina", e a revisão acusa (ESCOPO_DISCIPLINA, Problema) quando o nome é de programa, PPG, doutorado, mestrado, curso, colegiado ou grupo.
- **No plano de ensino, quem apura é o docente.** A dica do campo "Quem acompanha" deixou de sugerir "a Coordenação do Programa" no plano de ensino; se a pessoa puser coordenação ou colegiado, a revisão avisa (APURACAO_FORA_DOCENTE).
- **Guia não pune.** No modo Orientar, os temas de consequências e apuração não são oferecidos nem entram no texto; "desta norma" vira "deste Guia"; parágrafos sobre apuração e vigência saem; proibições viram "Recomenda-se não..." (antes: "Orienta-se que: é vedado"). Texto próprio com pena num guia é Problema (GUIA_COM_PENA). Uma orientação convertida que menciona "punir" deixou de ser acusada como recomendação com pena.
- **Coerência:** permissão "declarado nos termos desta norma", ou orientador que confere "a declaração prevista nesta norma", sem artigo que obrigue a declarar (DECLARACAO_SEM_OBRIGACAO, aviso); proibição de todo uso de IA junto com usos permitidos (CONFLITO_PROIBICAO_TOTAL, Problema).
- **Grupo de pesquisa** que baixa norma recebe aviso: ele pode escrever um guia ou propor a regra ao colegiado (GRUPO_SEM_COMPETENCIA).
- **Nota justificativa vazia** gera dica para responder ao diagnóstico (DIAGNOSTICO_VAZIO).
- Nova bateria congelada `app/testes/bateria_turma.js` (23 casos, hash gravado antes da primeira linha do código): 23/23. As baterias antigas mantêm os resultados (26/27, 25/27, 14/14, 27/27, 8/8, 26/26).

## 1.6 — 29 de novembro de 2026 — experimental (versão publicada 20)

Continuação do pedido da advogada **Clara**: o modo de alterar uma norma vigente, que a versão 1.5 deixou para depois.

- **Alterar uma norma que já existe** (botão na tela inicial, trilhas "para a instituição"). A pessoa cola o texto da norma vigente, o app reconhece artigos, parágrafos, incisos e alíneas (inclusive de PDF com linhas quebradas, número de página, capítulos, assinatura e carimbo do SEI, ou tudo numa linha só) e, em cada dispositivo, oferece manter, dar nova redação, revogar ou acrescentar.
- O app monta a **norma alteradora** como manda a LC nº 95/1998, art. 12: nova redação e acréscimo sem renumerar (art. 4º-A, inciso II-A, § 1º-A, alínea b-A), parágrafo único que vira § 1º quando entra outro, linhas pontilhadas para o que não muda, "(NR)" ao fim de cada artigo alterado, artigo acrescido inteiro e sem "(NR)", número revogado mantido no texto, revogação com lista expressa (art. 9º), ementa "Altera a ...", preâmbulo com fundamento e vigência. Mostra também o **texto compilado** para conferência e baixa tudo em .docx.
- Revisão própria: nada alterado (ALT_VAZIA), norma sem identificação (ALT_SEM_NORMA), cópia com numeração saltada (ALT_LEITURA), alteração de mais da metade dos artigos, que pede texto novo (ALT_CONSIDERAVEL, art. 12, I), revogação de todos os artigos (ALT_REVOGA_TUDO). Cada texto novo passa pela ficha de validade e pela técnica da versão 1.5, e pelas vedações da Resolução.
- Duas regras novas valem também no fluxo normal: nota atribuída por ferramenta de IA sem correção humana, em texto escrito pela pessoa (VEDADO_41_IX), e "poderá compartilhar dados ... sem consentimento" deixa de passar como regra protetiva (DADOS_PESSOAIS_LEI).
- Nova bateria congelada `app/testes/bateria_alteracao.js` (26 casos, hash gravado antes da primeira linha do código): 26/26. As baterias antigas mantêm os resultados (26/27, 25/27, 14/14, 27/27, 8/8). Validação cega em três rodadas de textos novos: ver `app/testes/RELATORIO_alteracao.md`.

## 1.5 — 29 de novembro de 2026 — experimental (versão publicada 19)

Crédito: a advogada **Clara** observou que "uma lei tecnicamente bem redigida não é, necessariamente, uma lei constitucionalmente válida" e indicou a LC nº 95/1998 (arts. 7º a 11) e a Constituição (arts. 22, 24, 30, 59 e 61). Esta versão responde a essa observação.

- **Ficha de validade** na revisão (passo 7): os problemas aparecem em três grupos, validade (competência, iniciativa, hierarquia), técnica legislativa (LC nº 95/1998) e conteúdo (Resolução CNE/CP nº 1/2026 e quadro teórico).
- Novas regras de validade para o "dispositivo seu": pena criada por quem não pode criá-la (SANCAO_FORA_COMPETENCIA; CF, art. 5º, II, XXXIX e LV); regra própria sobre dados pessoais (DADOS_PESSOAIS_LEI; CF, art. 22, XXX, e LGPD); titularidade autoral (AUTORIA_LEI; CF, art. 22, I, e Lei nº 9.610/1998); criação de cargo, função ou remuneração (RESERVA_LEGAL; CF, arts. 37, 48 e 61, por simetria); dever geral criado por ato de autoridade singular sem base (INOVACAO_SEM_BASE); tarefa atribuída a órgão superior (COMPETENCIA_ALHEIA); conselho municipal normatizando escolas estaduais (SISTEMA_ALHEIO; CF, arts. 24, 30 e 211, e LDB, arts. 10 e 11). Regras que protegem direitos (vedações) não disparam alarme.
- Iniciativa: novo campo "Quem propõe esta norma" no passo 1, para colegiados, e dica INICIATIVA quando fica vazio (regimento; por analogia, CF, arts. 59 e 61).
- Técnica da LC nº 95/1998: remissão vaga como "artigo anterior" (art. 11, II, g); sigla sem explicação (art. 11, II, e); número em algarismo (art. 11, II, f); vigência imediata em política de toda a instituição ou rede (art. 8º); cláusula de revogação com lista expressa gerada a partir do novo campo "Norma anterior que esta revoga" no passo 6 (art. 9º), e dica quando não há (arts. 7º, IV, e 9º).
- As fontes da revisão e da minuta passam a citar a LC nº 95/1998 ao lado do Decreto nº 12.002/2024.
- Nova bateria congelada `app/testes/bateria_validade.js` (35 casos, hash gravado antes da primeira rodada). A v18 passava 16 de 35, só os controles e um vício; a v19 passa 35 de 35. As três baterias antigas mantêm os resultados de antes (26/27, 25/27, 14/14).
- Validação cega em cinco rodadas, com frases novas a cada rodada, e conferência de alarmes falsos sobre os 333 textos-modelo do app: ver `app/testes/RELATORIO_validade.md`.
- Ainda não há modo de alterar norma vigente (LC nº 95/1998, art. 12): veio na versão 1.6.

## 1.4 — 27 de novembro de 2026 — experimental

- Tema "Se o professor ou o gestor descumprir" (universidade e escola): o ato feito contra a norma não vale e é refeito por pessoa; registro; remessa ao regime disciplinar. A opção "Punir o professor diretamente" é o erro comum: a revisão a aponta (SANCAO_SEM_COMPETENCIA), porque a pena de servidor ou empregado vem da lei ou do contrato.
- Tema "Se o estudante do Ensino Médio descumprir" (escola): medidas graduais (nova entrega; reavaliação em sala; nos casos graves, nota zero na atividade, regimento e aviso à família), sem punição só por detector nem por uso não vedado antes. Pedidos da turma do curso.

## 1.3 — 27 de novembro de 2026 — experimental

- "Baixar o arquivo (.docx)": arquivo Word de verdade (`app/docx.js`, sem bibliotecas), que abre no Word e no Google Docs. Substitui o antigo .doc (HTML), que alguns navegadores acusavam de corrompido.
- Sair do exemplo: o aviso do exemplo tem o botão "Começar a minha do zero"; a tela inicial mostra "Continuar" e "Começar uma nova (apaga a atual)"; a demonstração abre no topo; o ícone de início aparece no celular.

## 1.2 — 26 de novembro de 2026 — experimental

- Instalável no celular, sem loja: manifesto, ícone da pena, abertura como app e funcionamento sem internet (com internet, sempre a versão mais nova).
- Caixa "Baixe o Mary no celular" (Instalar no Android; dois passos no iPhone; "Agora não" por 30 dias) e link "Instalar no celular" no rodapé.

## 1.1 — 26 de novembro de 2026 — experimental

- Quatro trilhas na primeira tela: nível (educação básica ou superior) e alcance (instituição ou sala de aula).
- Nova trilha da educação básica para a instituição: conselho de educação, secretaria, conselho escolar e direção, com 27 temas.
- Nova trilha da educação básica para a sala de aula: o plano do professor, filtrado pela etapa da turma.
- O plano de ensino do ensino superior passa a ser a trilha "superior / sala de aula".
- Novas baterias congeladas (testes/bateria_basica.js e testes/bateria_basica_aula.js) e teste de cobertura com 534 dúvidas da educação básica.
- Referências dos três textos do autor com link para a IAEduca.

## 1.0 — 26 de novembro de 2026 — experimental

- Varredura e auditoria de apps.
- acervo multilateral.
- proposta de desenho.
- escola de legisladores e técnica legislativa.
- v1 construída e testada.
- exemplos explicados, amostras nos campos, revisão com conserto.
- teste de leigo e testador independente.
- cobertura contra 300 dúvidas, públicos e conflitos.
- publicação.
- identidade visual (marca, paleta, trilha de passos).
- impressão e PDF.
- ajustes a partir de fotos do celular do autor.
- teste final e correção do preâmbulo.
- contador anônimo de visitas (opcional, PHP).
- nota de método com lugar, tempo, "Por que este app, e por que agora" e os três textos do autor.
- ajustes a partir dos ensaios: uso "relevante" na declaração; revisão de seleção com destinatário e prazo; exceções do art. 41, § 2º, na vigilância; decisão de apuração motivada com regra, evidências e resposta.
