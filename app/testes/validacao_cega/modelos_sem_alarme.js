// Falso positivo: cada variante boa dos modelos do app, colada como "dispositivo seu", não deveria disparar regra nova de validade.
const vm=require('vm'),fs=require('fs'),p=require('path');const app=process.argv[2];
function ctxDe(tr){const c={console};c.window=c;vm.createContext(c);const arqs=["dados/conteudo.js","dados/casos.js"].concat(tr==="sup"?[]:["dados/"+tr+".js"]).concat(["motor.js"]);
 for(const a of arqs)vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),c); if(tr!=="sup")vm.runInContext("window.DADOS=window.TRILHAS."+tr,c);return c;}
const VAL=["SANCAO_FORA_COMPETENCIA","DADOS_PESSOAIS_LEI","AUTORIA_LEI","RESERVA_LEGAL","INOVACAO_SEM_BASE","COMPETENCIA_ALHEIA","SISTEMA_ALHEIO"];
const TEC=["REMISSAO_VAGA","SIGLA_SEM_EXPLICACAO","NUMERO_ALGARISMO"];
let n=0,fpv=0,fpt=0;const ex={};
for(const tr of ["sup","basica","basica_aula"]){const c=ctxDe(tr);const D=c.DADOS;
 for(const d of D.dispositivos){d.variantes.forEach(v=>{ if(v.risco)return;
  const insts=d.instancias==="todas"?D.instancias.map(i=>i.id):d.instancias;
  for(const inst of insts){ const est={instancia:inst,esfera:"federal",orgao:"Órgão Exemplo",instituicao:"Inst. Exemplo",fundamento:"o art. 5º",iniciativa:"x",revisaoAnos:2,vigenciaDias:30,publicos:[],selecoes:{},modo:"regular",etapa:d.etapas?d.etapas[0]:undefined,
     livre:{texto:c.Motor.preencher([v.caput].concat(v.incisos||[]).concat(v.paragrafos||[]).join(" "),Object.assign({chefia:""},{instancia:inst,orgao:"Órgão Exemplo"})),tipo:v.tipo,destinatario:v.ficha.destinatario,cap:d.cap}};
   let cods; try{cods=c.Motor.revisar(est).problemas.map(x=>x.codigo);}catch(e){console.log("ERRO",tr,d.id,e.message);continue;}
   n++; const a=cods.filter(k=>VAL.includes(k)), b=cods.filter(k=>TEC.includes(k));
   if(a.length){fpv++; const k=tr+"/"+d.id+"/"+inst+"/"+a.join(",")+" :: "+est.livre.texto.slice(0,230); ex[k]=(ex[k]||0)+1;} if(b.length){fpt++; const k="tec "+tr+"/"+d.id+"/"+b.join(",")+" :: "+est.livre.texto.slice(0,200); ex[k]=(ex[k]||0)+1;}
  }});}}
console.log({casos:n,alertasValidade:fpv,alertasTecnica:fpt}); Object.entries(ex).forEach(([k,v])=>console.log(v,k));
