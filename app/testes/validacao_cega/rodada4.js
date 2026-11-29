// Conjunto de validação fora da bateria (frases novas, não usadas para escrever as regras).
const vm=require('vm'),fs=require('fs'),p=require('path');const app=process.argv[2];
function ctxDe(trilha){const c={console};c.window=c;vm.createContext(c);
 const arqs=["dados/conteudo.js","dados/casos.js"].concat(trilha==="basica"?["dados/basica.js"]:[]).concat(["motor.js"]);
 for(const a of arqs){vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),c);} if(trilha==="basica")vm.runInContext("window.DADOS=window.TRILHAS.basica",c);return c;}
const SUP=ctxDe("sup"), BAS=ctxDe("basica");
const base={esfera:"federal",instituicao:"UFX",fundamento:"o art. 5º do Regimento",iniciativa:"x",revisaoAnos:2,vigenciaDias:30,publicos:[],selecoes:{},modo:"regular"};
const C=[
["sup","curso","Colegiado do Curso","consequencia","O estudante que copiar resposta de IA será reprovado na disciplina e advertido por escrito.","SANCAO_FORA_COMPETENCIA"],
["sup","ppg","Colegiado do PPG","consequencia","O discente que omitir o uso de IA não poderá requerer prorrogação de prazo.","SANCAO_FORA_COMPETENCIA"],
["sup","extensao","Coordenação do Programa de Extensão","consequencia","O bolsista que descumprir esta norma terá o auxílio cancelado.","SANCAO_FORA_COMPETENCIA"],
["sup","ppg","Colegiado do PPG","consequencia","Constatado o uso não declarado, a Coordenação ouvirá o discente e encaminhará o caso à comissão prevista no Regimento Geral.",null],
["sup","curso","Colegiado do Curso","consequencia","O trabalho será reavaliado pelo professor, que poderá pedir apresentação oral.",null],
["sup","ppg","Colegiado do PPG","consequencia","A declaração incompleta será devolvida ao discente para correção em cinco dias.",null],
["sup","conselho","Conselho Universitário","obrigacao","A Universidade registrará a localização dos estudantes durante as provas remotas.","DADOS_PESSOAIS_LEI"],
["sup","ppg","Colegiado do PPG","obrigacao","As entrevistas da pesquisa não serão inseridas em ferramentas de IA sem consentimento dos entrevistados.",null],
["sup","conselho","Conselho Universitário","obrigacao","A titularidade das obras criadas com IA por servidores será da Universidade.","AUTORIA_LEI"],
["sup","reitoria","Reitoria","competencia","A Reitoria pagará adicional aos servidores que atuarem no Comitê.","RESERVA_LEGAL"],
["sup","reitoria","Reitoria","competencia","A Reitoria designará servidor para secretariar o Comitê.",null],
["sup","proreitoria","Pró-Reitoria de Graduação","obrigacao","Fica vedado aos docentes usar IA para elaborar provas.","INOVACAO_SEM_BASE"],
["sup","proreitoria","Pró-Reitoria de Graduação","obrigacao","As coordenações de curso enviarão à Pró-Reitoria, até o fim do semestre, o relatório previsto na Resolução nº 7/2026 do Conselho Universitário.",null],
["sup","curso","Colegiado do Curso","competencia","Compete à Reitoria contratar as licenças das ferramentas usadas no curso.","COMPETENCIA_ALHEIA"],
["sup","ppg","Colegiado do PPG","obrigacao","Na hipótese do inciso anterior, o orientador assinará a declaração.","REMISSAO_VAGA"],
["sup","ppg","Colegiado do PPG","obrigacao","O orientador assinará a declaração prevista no art. 3º.",null],
["sup","ppg","Colegiado do PPG","obrigacao","A declaração será anexada ao SIGAA.","SIGLA_SEM_EXPLICACAO"],
["sup","ppg","Colegiado do PPG","obrigacao","O discente fará ao menos 3 registros por semestre.","NUMERO_ALGARISMO"],
["sup","ppg","Colegiado do PPG","recomendacao","Recomenda-se que o discente guarde as versões do texto anteriores ao uso da ferramenta.",null],
["basica","escola","Conselho Escolar da Escola Exemplo","consequencia","O aluno ficará sem intervalo por três dias.","SANCAO_FORA_COMPETENCIA"],
["basica","escola","Conselho Escolar da Escola Exemplo","consequencia","O aluno refará a atividade em sala, com acompanhamento do professor.",null],
["basica","direcao","Direção da Escola Exemplo","obrigacao","A Direção organizará a escala dos laboratórios de informática.",null],
["basica","secretaria","Secretaria Municipal de Educação","obrigacao","Os estudantes deverão usar apenas a plataforma de IA contratada pela rede.","INOVACAO_SEM_BASE"],
["basica","escola","Conselho Escolar da Escola Exemplo","obrigacao","A escola gravará a voz dos alunos nas atividades de leitura com IA.","DADOS_PESSOAIS_LEI"],
];
let tp=0,fn=0,fp=0,tn=0;const NOVOS=["SANCAO_FORA_COMPETENCIA","DADOS_PESSOAIS_LEI","AUTORIA_LEI","RESERVA_LEGAL","INOVACAO_SEM_BASE","COMPETENCIA_ALHEIA","SISTEMA_ALHEIO","REMISSAO_VAGA","SIGLA_SEM_EXPLICACAO","NUMERO_ALGARISMO"];
for(const [tr,inst,org,tipo,txt,esp] of C){const c=tr==="basica"?BAS:SUP;const est=Object.assign({},base,{instancia:inst,orgao:org,livre:{texto:txt,tipo,destinatario:"x",cap:"usos"}});
 const cods=c.Motor.revisar(est).problemas.map(x=>x.codigo).filter(k=>NOVOS.includes(k));
 if(esp){ if(cods.includes(esp))tp++; else {fn++;console.log("NÃO DETECTOU",esp,"|",txt,"|",cods.join(","));} const extra=cods.filter(k=>k!==esp); if(extra.length){fp+=extra.length;console.log("EXTRA",extra.join(","),"|",txt);} }
 else { if(cods.length){fp++;console.log("FALSO POSITIVO",cods.join(","),"|",txt);} else tn++; }
}
console.log({tp,fn,fp,tn,recall:(tp/(tp+fn)).toFixed(2),precisao:(tp/(tp+fp)).toFixed(2)});
