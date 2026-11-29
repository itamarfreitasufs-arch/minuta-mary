// Conjunto de validação fora da bateria (frases novas, não usadas para escrever as regras).
const vm=require('vm'),fs=require('fs'),p=require('path');const app=process.argv[2];
function ctxDe(trilha){const c={console};c.window=c;vm.createContext(c);
 const arqs=["dados/conteudo.js","dados/casos.js"].concat(trilha==="basica"?["dados/basica.js"]:[]).concat(["motor.js"]);
 for(const a of arqs){vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),c);} if(trilha==="basica")vm.runInContext("window.DADOS=window.TRILHAS.basica",c);return c;}
const SUP=ctxDe("sup"), BAS=ctxDe("basica");
const base={esfera:"federal",instituicao:"UFX",fundamento:"o art. 5º do Regimento",iniciativa:"x",revisaoAnos:2,vigenciaDias:30,publicos:[],selecoes:{},modo:"regular"};
const C=[ // [trilha, instancia, orgao, tipo, texto, codigoEsperado ou null]
["sup","ppg","Colegiado do PPG","consequencia","O mestrando que omitir o uso de IA terá a matrícula cancelada.","SANCAO_FORA_COMPETENCIA"],
["sup","curso","Colegiado do Curso","consequencia","Em caso de plágio com IA, o aluno será repreendido por escrito.","SANCAO_FORA_COMPETENCIA"],
["sup","proreitoria","Pró-Reitoria de Graduação","consequencia","O estudante reincidente ficará suspenso das atividades por um semestre.","SANCAO_FORA_COMPETENCIA"],
["sup","curso","Colegiado do Curso","consequencia","O caso será encaminhado à comissão disciplinar, na forma do Regimento Geral.",null],
["sup","curso","Colegiado do Curso","consequencia","O trabalho entregue sem declaração será devolvido para nova entrega em dez dias.",null],
["sup","ppg","Colegiado do PPG","obrigacao","A Coordenação manterá registro das imagens faciais dos candidatos captadas nas provas on-line.","DADOS_PESSOAIS_LEI"],
["sup","conselho","Conselho Universitário","obrigacao","Os dados pessoais dos estudantes não serão compartilhados com fornecedores de IA.",null],
["sup","ppg","Colegiado do PPG","obrigacao","O discente indicará a ferramenta usada na seção de métodos.",null],
["sup","conselho","Conselho Universitário","obrigacao","Os direitos patrimoniais sobre material didático gerado com IA ficam com a Universidade.","AUTORIA_LEI"],
["sup","conselho","Conselho Universitário","competencia","Fica instituída gratificação mensal para os membros do Comitê de IA.","RESERVA_LEGAL"],
["sup","conselho","Conselho Universitário","competencia","Fica criado o Comitê de IA, composto por cinco servidores designados pela Reitoria.",null],
["sup","proreitoria","Pró-Reitoria de Pós-Graduação","obrigacao","Os orientadores deverão revisar todos os capítulos com ferramenta antiplágio.","INOVACAO_SEM_BASE"],
["sup","proreitoria","Pró-Reitoria de Pós-Graduação","obrigacao","Os programas usarão o modelo de declaração do Anexo I, nos termos da Resolução nº 3/2026 do CONSEPE.",null],
["sup","ppg","Colegiado do PPG","competencia","Compete à Pró-Reitoria de Pós-Graduação homologar as ferramentas usadas pelo Programa.","COMPETENCIA_ALHEIA"],
["sup","ppg","Colegiado do PPG","competencia","Compete ao MEC fiscalizar o cumprimento desta Resolução.","COMPETENCIA_ALHEIA"],
["sup","ppg","Colegiado do PPG","obrigacao","O orientador observará o disposto no parágrafo anterior.","REMISSAO_VAGA"],
["sup","ppg","Colegiado do PPG","obrigacao","A declaração seguirá o modelo abaixo.","REMISSAO_VAGA"],
["sup","ppg","Colegiado do PPG","obrigacao","A banca registrará na ata o uso de IA informado pelo TCC.","SIGLA_SEM_EXPLICACAO"],
["sup","ppg","Colegiado do PPG","obrigacao","O discente entregará a declaração até 30 dias antes da defesa.","NUMERO_ALGARISMO"],
["sup","ppg","Colegiado do PPG","obrigacao","O discente entregará a declaração até trinta dias antes da defesa.",null],
["basica","escola","Conselho Escolar da Escola Exemplo","consequencia","O estudante que usar IA na avaliação será transferido compulsoriamente.","SANCAO_FORA_COMPETENCIA"],
["basica","direcao","Direção da Escola Exemplo","obrigacao","Os responsáveis deverão acompanhar diariamente o uso de IA pelos filhos.","INOVACAO_SEM_BASE"],
["basica","csistema","Conselho Municipal de Educação","obrigacao","As escolas estaduais e municipais do Município seguirão esta Resolução.","SISTEMA_ALHEIO"],
["basica","escola","Conselho Escolar da Escola Exemplo","obrigacao","A escola guardará gravações das aulas com reconhecimento facial dos alunos.","DADOS_PESSOAIS_LEI"],
];
let tp=0,fn=0,fp=0,tn=0;const NOVOS=["SANCAO_FORA_COMPETENCIA","DADOS_PESSOAIS_LEI","AUTORIA_LEI","RESERVA_LEGAL","INOVACAO_SEM_BASE","COMPETENCIA_ALHEIA","SISTEMA_ALHEIO","REMISSAO_VAGA","SIGLA_SEM_EXPLICACAO","NUMERO_ALGARISMO"];
for(const [tr,inst,org,tipo,txt,esp] of C){const c=tr==="basica"?BAS:SUP;const est=Object.assign({},base,{instancia:inst,orgao:org,livre:{texto:txt,tipo,destinatario:"x",cap:"usos"}});
 const cods=c.Motor.revisar(est).problemas.map(x=>x.codigo).filter(k=>NOVOS.includes(k));
 if(esp){ if(cods.includes(esp))tp++; else {fn++;console.log("NÃO DETECTOU",esp,"|",txt,"|",cods.join(","));} const extra=cods.filter(k=>k!==esp); if(extra.length){fp+=extra.length;console.log("EXTRA",extra.join(","),"|",txt);} }
 else { if(cods.length){fp++;console.log("FALSO POSITIVO",cods.join(","),"|",txt);} else tn++; }
}
console.log({tp,fn,fp,tn,recall:(tp/(tp+fn)).toFixed(2),precisao:(tp/(tp+fp)).toFixed(2)});
