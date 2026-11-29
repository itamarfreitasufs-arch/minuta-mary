// Conjunto de validação fora da bateria (frases novas, não usadas para escrever as regras).
const vm=require('vm'),fs=require('fs'),p=require('path');const app=process.argv[2];
function ctxDe(trilha){const c={console};c.window=c;vm.createContext(c);
 const arqs=["dados/conteudo.js","dados/casos.js"].concat(trilha==="basica"?["dados/basica.js"]:[]).concat(["motor.js"]);
 for(const a of arqs){vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),c);} if(trilha==="basica")vm.runInContext("window.DADOS=window.TRILHAS.basica",c);return c;}
const SUP=ctxDe("sup"), BAS=ctxDe("basica");
const base={esfera:"federal",instituicao:"UFX",fundamento:"o art. 5º do Regimento",iniciativa:"x",revisaoAnos:2,vigenciaDias:30,publicos:[],selecoes:{},modo:"regular"};
const C=[
["sup","curso","Colegiado do Curso","consequencia","O discente que fraudar a autoria com IA ficará proibido de defender o TCC (Trabalho de Conclusão de Curso) naquele semestre.","SANCAO_FORA_COMPETENCIA"],
["sup","ppg","Colegiado do PPG","consequencia","O discente terá o diploma retido até a regularização da declaração.","SANCAO_FORA_COMPETENCIA"],
["sup","proreitoria","Pró-Reitoria de Graduação","consequencia","O estudante será excluído do programa de monitoria.","SANCAO_FORA_COMPETENCIA"],
["sup","ppg","Colegiado do PPG","consequencia","A dissertação sem declaração não será recebida pela secretaria até que o discente a complete.",null],
["sup","curso","Colegiado do Curso","consequencia","O professor atribuirá nova data para a entrega da atividade.",null],
["sup","conselho","Conselho Universitário","obrigacao","A Universidade poderá monitorar o histórico de navegação dos estudantes nos laboratórios.","DADOS_PESSOAIS_LEI"],
["sup","ppg","Colegiado do PPG","obrigacao","Os pareceres das bancas serão enviados por e-mail institucional.",null],
["sup","ppg","Colegiado do PPG","obrigacao","O discente cede à Universidade o direito de uso do texto gerado com IA.","AUTORIA_LEI"],
["sup","ppg","Colegiado do PPG","obrigacao","O discente citará a ferramenta de IA usada, com versão e data de acesso.",null],
["sup","conselho","Conselho Universitário","competencia","O coordenador do Comitê fará jus a função gratificada.","RESERVA_LEGAL"],
["sup","proreitoria","Pró-Reitoria de Pesquisa","obrigacao","Todo pesquisador deverá submeter ao Comitê de Ética os projetos que usem IA.","INOVACAO_SEM_BASE"],
["sup","proreitoria","Pró-Reitoria de Pesquisa","obrigacao","O formulário de submissão incluirá campo sobre o uso de IA, conforme o art. 28 da Resolução CNE/CP nº 1/2026.",null],
["sup","docente","Disciplina Metodologia","competencia","Compete ao Colegiado do Curso decidir os recursos contra as notas desta disciplina.","COMPETENCIA_ALHEIA"],
["sup","curso","Colegiado do Curso","competencia","Compete à Coordenação do Curso receber as declarações de uso.",null],
["sup","ppg","Colegiado do PPG","obrigacao","Os prazos do capítulo seguinte valem também para os bolsistas.","REMISSAO_VAGA"],
["sup","ppg","Colegiado do PPG","obrigacao","O relatório será enviado à CAPES pelo sistema Sucupira.","SIGLA_SEM_EXPLICACAO"],
["sup","ppg","Colegiado do PPG","obrigacao","A declaração terá no máximo 2 páginas.","NUMERO_ALGARISMO"],
["sup","ppg","Colegiado do PPG","obrigacao","A declaração terá no máximo duas páginas.",null],
["basica","direcao","Direção da Escola Exemplo","obrigacao","Nenhum aluno poderá entrar na escola com celular que tenha aplicativo de IA.","INOVACAO_SEM_BASE"],
["basica","escola","Conselho Escolar da Escola Exemplo","consequencia","O aluno que usar IA na prova fará nova avaliação, com orientação do professor.",null],
["basica","escola","Conselho Escolar da Escola Exemplo","consequencia","O aluno perderá o direito ao recreio por uma semana.","SANCAO_FORA_COMPETENCIA"],
["basica","csistema","Conselho Municipal de Educação","obrigacao","As escolas da rede municipal oferecerão formação sobre IA aos professores.",null],
["basica","escola","Conselho Escolar da Escola Exemplo","obrigacao","A escola fotografará os alunos para cadastro na plataforma de IA.","DADOS_PESSOAIS_LEI"],
];
let tp=0,fn=0,fp=0,tn=0;const NOVOS=["SANCAO_FORA_COMPETENCIA","DADOS_PESSOAIS_LEI","AUTORIA_LEI","RESERVA_LEGAL","INOVACAO_SEM_BASE","COMPETENCIA_ALHEIA","SISTEMA_ALHEIO","REMISSAO_VAGA","SIGLA_SEM_EXPLICACAO","NUMERO_ALGARISMO"];
for(const [tr,inst,org,tipo,txt,esp] of C){const c=tr==="basica"?BAS:SUP;const est=Object.assign({},base,{instancia:inst,orgao:org,livre:{texto:txt,tipo,destinatario:"x",cap:"usos"}});
 const cods=c.Motor.revisar(est).problemas.map(x=>x.codigo).filter(k=>NOVOS.includes(k));
 if(esp){ if(cods.includes(esp))tp++; else {fn++;console.log("NÃO DETECTOU",esp,"|",txt,"|",cods.join(","));} const extra=cods.filter(k=>k!==esp); if(extra.length){fp+=extra.length;console.log("EXTRA",extra.join(","),"|",txt);} }
 else { if(cods.length){fp++;console.log("FALSO POSITIVO",cods.join(","),"|",txt);} else tn++; }
}
console.log({tp,fn,fp,tn,recall:(tp/(tp+fn)).toFixed(2),precisao:(tp/(tp+fp)).toFixed(2)});
