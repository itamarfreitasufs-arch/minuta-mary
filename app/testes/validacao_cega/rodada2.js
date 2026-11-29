// Conjunto de validação fora da bateria (frases novas, não usadas para escrever as regras).
const vm=require('vm'),fs=require('fs'),p=require('path');const app=process.argv[2];
function ctxDe(trilha){const c={console};c.window=c;vm.createContext(c);
 const arqs=["dados/conteudo.js","dados/casos.js"].concat(trilha==="basica"?["dados/basica.js"]:[]).concat(["motor.js"]);
 for(const a of arqs){vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),c);} if(trilha==="basica")vm.runInContext("window.DADOS=window.TRILHAS.basica",c);return c;}
const SUP=ctxDe("sup"), BAS=ctxDe("basica");
const base={esfera:"federal",instituicao:"UFX",fundamento:"o art. 5º do Regimento",iniciativa:"x",revisaoAnos:2,vigenciaDias:30,publicos:[],selecoes:{},modo:"regular"};
const C=[
["sup","curso","Colegiado do Curso","consequencia","Quem entregar trabalho feito por IA perderá a vaga no estágio.","SANCAO_FORA_COMPETENCIA"],
["sup","ppg","Colegiado do PPG","consequencia","A bolsa do discente será cortada se ele não declarar o uso de IA.","SANCAO_FORA_COMPETENCIA"],
["sup","docente","Disciplina História do Brasil","consequencia","O aluno flagrado usando IA na prova será impedido de cursar a disciplina no próximo semestre.","SANCAO_FORA_COMPETENCIA"],
["sup","curso","Colegiado do Curso","consequencia","A atividade sem declaração será refeita, sem prejuízo da apuração prevista no Regimento Geral.",null],
["sup","ppg","Colegiado do PPG","obrigacao","As conversas dos discentes com o assistente de IA ficarão armazenadas por cinco anos.","DADOS_PESSOAIS_LEI"],
["sup","ppg","Colegiado do PPG","obrigacao","É vedado inserir em ferramentas de IA o nome e a matrícula de estudantes.",null],
["sup","conselho","Conselho Universitário","obrigacao","Considera-se autor do texto o discente, ainda que tenha usado IA na revisão.","AUTORIA_LEI"],
["sup","conselho","Conselho Universitário","competencia","Os membros do Comitê receberão jeton por reunião.","RESERVA_LEGAL"],
["sup","reitoria","Reitoria","obrigacao","É proibido a qualquer estudante usar IA nas dependências da Universidade.","INOVACAO_SEM_BASE"],
["sup","reitoria","Reitoria","obrigacao","A Pró-Reitoria de Graduação publicará o calendário de formação até o fim do semestre.",null],
["sup","extensao","Coordenação do Programa de Extensão","competencia","Caberá à Reitoria custear as licenças das ferramentas do programa.","COMPETENCIA_ALHEIA"],
["sup","ppg","Colegiado do PPG","obrigacao","Aplica-se aos coorientadores o disposto nos incisos precedentes.","REMISSAO_VAGA"],
["sup","ppg","Colegiado do PPG","obrigacao","O discente usará o formulário da PRPG para declarar o uso.","SIGLA_SEM_EXPLICACAO"],
["sup","ppg","Colegiado do PPG","obrigacao","O uso de IA não poderá exceder 20% do texto.","NUMERO_ALGARISMO"],
["sup","ppg","Colegiado do PPG","obrigacao","O orientador conferirá a declaração antes do depósito da tese.",null],
["sup","conselho","Conselho Universitário","obrigacao","As unidades acadêmicas publicarão suas regras de uso de IA em até cento e oitenta dias.",null],
["basica","escola","Conselho Escolar da Escola Exemplo","consequencia","O aluno reincidente será afastado das aulas por uma semana.","SANCAO_FORA_COMPETENCIA"],
["basica","secretaria","Secretaria Municipal de Educação","obrigacao","Todos os pais deverão autorizar por escrito o uso de IA pelos filhos.","INOVACAO_SEM_BASE"],
["basica","escola","Conselho Escolar da Escola Exemplo","obrigacao","O professor registrará no diário de classe as atividades com IA.",null],
["basica","csistema","Conselho Municipal de Educação","obrigacao","As escolas privadas de educação infantil do Município seguirão esta Resolução.",null],
];
let tp=0,fn=0,fp=0,tn=0;const NOVOS=["SANCAO_FORA_COMPETENCIA","DADOS_PESSOAIS_LEI","AUTORIA_LEI","RESERVA_LEGAL","INOVACAO_SEM_BASE","COMPETENCIA_ALHEIA","SISTEMA_ALHEIO","REMISSAO_VAGA","SIGLA_SEM_EXPLICACAO","NUMERO_ALGARISMO"];
for(const [tr,inst,org,tipo,txt,esp] of C){const c=tr==="basica"?BAS:SUP;const est=Object.assign({},base,{instancia:inst,orgao:org,livre:{texto:txt,tipo,destinatario:"x",cap:"usos"}});
 const cods=c.Motor.revisar(est).problemas.map(x=>x.codigo).filter(k=>NOVOS.includes(k));
 if(esp){ if(cods.includes(esp))tp++; else {fn++;console.log("NÃO DETECTOU",esp,"|",txt,"|",cods.join(","));} const extra=cods.filter(k=>k!==esp); if(extra.length){fp+=extra.length;console.log("EXTRA",extra.join(","),"|",txt);} }
 else { if(cods.length){fp++;console.log("FALSO POSITIVO",cods.join(","),"|",txt);} else tn++; }
}
console.log({tp,fn,fp,tn,recall:(tp/(tp+fn)).toFixed(2),precisao:(tp/(tp+fp)).toFixed(2)});
