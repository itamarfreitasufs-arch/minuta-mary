// Conjunto de validação fora da bateria (frases novas, não usadas para escrever as regras).
const vm=require('vm'),fs=require('fs'),p=require('path');const app=process.argv[2];
function ctxDe(trilha){const c={console};c.window=c;vm.createContext(c);
 const arqs=["dados/conteudo.js","dados/casos.js"].concat(trilha==="basica"?["dados/basica.js"]:[]).concat(["motor.js"]);
 for(const a of arqs){vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),c);} if(trilha==="basica")vm.runInContext("window.DADOS=window.TRILHAS.basica",c);return c;}
const SUP=ctxDe("sup"), BAS=ctxDe("basica");
const base={esfera:"federal",instituicao:"UFX",fundamento:"o art. 5º do Regimento",iniciativa:"x",revisaoAnos:2,vigenciaDias:30,publicos:[],selecoes:{},modo:"regular"};
const C=[
["sup","curso","Colegiado do Curso","consequencia","O estudante que plagiar com IA será suspenso das atividades de monitoria.","SANCAO_FORA_COMPETENCIA"],
["sup","ppg","Colegiado do PPG","consequencia","Comprovada a fraude, o discente será desligado do Programa.","SANCAO_FORA_COMPETENCIA"],
["sup","docente","Disciplina Arqueologia","consequencia","O aluno que usar IA sem declarar será reprovado por frequência.",null],
["sup","ppg","Colegiado do PPG","consequencia","Constatada a falta de declaração, o orientador pedirá ao discente que a apresente antes da defesa.",null],
["sup","curso","Colegiado do Curso","consequencia","O estudante não poderá se inscrever em disciplinas optativas no semestre seguinte.","SANCAO_FORA_COMPETENCIA"],
["sup","conselho","Conselho Universitário","obrigacao","A Universidade coletará a impressão digital dos candidatos para as provas do vestibular.","DADOS_PESSOAIS_LEI"],
["sup","ppg","Colegiado do PPG","proibicao","É vedado enviar a ferramentas de IA dados de saúde dos participantes da pesquisa.",null],
["sup","ppg","Colegiado do PPG","obrigacao","A Coordenação poderá compartilhar com a empresa fornecedora os dados pessoais dos discentes.","DADOS_PESSOAIS_LEI"],
["sup","conselho","Conselho Universitário","obrigacao","Os textos gerados por IA a pedido da Universidade pertencerão à instituição.","AUTORIA_LEI"],
["sup","ppg","Colegiado do PPG","obrigacao","O discente indicará, nos agradecimentos, a ferramenta de IA utilizada.",null],
["sup","conselho","Conselho Universitário","competencia","Fica criado o cargo de Coordenador de Inteligência Artificial.","RESERVA_LEGAL"],
["sup","reitoria","Reitoria","competencia","Fica constituído grupo de trabalho para propor a política de IA em noventa dias.",null],
["sup","proreitoria","Pró-Reitoria de Extensão","obrigacao","Todos os extensionistas deverão fazer curso sobre IA antes de iniciar as ações.","INOVACAO_SEM_BASE"],
["sup","proreitoria","Pró-Reitoria de Extensão","obrigacao","A Pró-Reitoria disponibilizará curso sobre IA para os extensionistas.",null],
["sup","ppg","Colegiado do PPG","competencia","Compete ao Conselho de Ensino e Pesquisa aprovar a lista de ferramentas do Programa.","COMPETENCIA_ALHEIA"],
["sup","ppg","Colegiado do PPG","competencia","Compete ao orientador aprovar o uso de IA no projeto do orientando.",null],
["sup","ppg","Colegiado do PPG","obrigacao","Os casos omissos serão resolvidos conforme o artigo acima.","REMISSAO_VAGA"],
["sup","ppg","Colegiado do PPG","obrigacao","A declaração será registrada no Lattes do discente.",null],
["sup","ppg","Colegiado do PPG","obrigacao","O relatório da CPA incluirá o uso de IA.","SIGLA_SEM_EXPLICACAO"],
["sup","ppg","Colegiado do PPG","obrigacao","A banca terá 7 dias para emitir o parecer.","NUMERO_ALGARISMO"],
["basica","escola","Conselho Escolar da Escola Exemplo","consequencia","O aluno será transferido de turma se usar IA na prova.","SANCAO_FORA_COMPETENCIA"],
["basica","escola","Conselho Escolar da Escola Exemplo","consequencia","O aluno conversará com a coordenação pedagógica e refará a atividade.",null],
["basica","direcao","Direção da Escola Exemplo","obrigacao","Todos os alunos deverão entregar o celular na entrada.","INOVACAO_SEM_BASE"],
["basica","direcao","Direção da Escola Exemplo","proibicao","É vedado aos alunos usar IA nas provas, conforme o regimento escolar.",null],
["basica","csistema","Conselho Estadual de Educação","obrigacao","As escolas estaduais adotarão o modelo de declaração desta Resolução.",null],
["basica","escola","Conselho Escolar da Escola Exemplo","obrigacao","A escola usará câmeras com reconhecimento facial na entrada.","DADOS_PESSOAIS_LEI"],
];
let tp=0,fn=0,fp=0,tn=0;const NOVOS=["SANCAO_FORA_COMPETENCIA","DADOS_PESSOAIS_LEI","AUTORIA_LEI","RESERVA_LEGAL","INOVACAO_SEM_BASE","COMPETENCIA_ALHEIA","SISTEMA_ALHEIO","REMISSAO_VAGA","SIGLA_SEM_EXPLICACAO","NUMERO_ALGARISMO"];
for(const [tr,inst,org,tipo,txt,esp] of C){const c=tr==="basica"?BAS:SUP;const est=Object.assign({},base,{instancia:inst,orgao:org,livre:{texto:txt,tipo,destinatario:"x",cap:"usos"}});
 const cods=c.Motor.revisar(est).problemas.map(x=>x.codigo).filter(k=>NOVOS.includes(k));
 if(esp){ if(cods.includes(esp))tp++; else {fn++;console.log("NÃO DETECTOU",esp,"|",txt,"|",cods.join(","));} const extra=cods.filter(k=>k!==esp); if(extra.length){fp+=extra.length;console.log("EXTRA",extra.join(","),"|",txt);} }
 else { if(cods.length){fp++;console.log("FALSO POSITIVO",cods.join(","),"|",txt);} else tn++; }
}
console.log({tp,fn,fp,tn,recall:(tp/(tp+fn)).toFixed(2),precisao:(tp/(tp+fp)).toFixed(2)});
