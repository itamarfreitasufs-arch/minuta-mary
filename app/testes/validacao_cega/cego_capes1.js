const vm=require('vm'),fs=require('fs'),p=require('path');const app=process.argv[2];
const c={console};c.window=c;vm.createContext(c);for(const a of ["dados/conteudo.js","dados/casos.js","motor.js"])vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),c);
const C=[
["No momento da arguição, fica autorizado ao mestrando o uso de assistente de inteligência artificial em tela compartilhada.","permissao","CAPES_DEFESA"],
["O doutorando pode recorrer a um chatbot para responder às perguntas dos examinadores na defesa.","permissao","CAPES_DEFESA"],
["Na defesa, o discente não poderá usar sistemas de IA para responder à banca, salvo tecnologia assistiva.","proibicao",null],
["O discente poderá usar IA na preparação dos slides da apresentação da defesa, antes da sessão.","permissao",null],
["O modelo de linguagem utilizado poderá constar como coautor do artigo derivado da tese.","permissao","CAPES_AUTORIA_IA"],
["Reconhece-se a coautoria ao sistema de IA quando ele produzir mais da metade do texto.","permissao","CAPES_AUTORIA_IA"],
["O autor poderá usar ferramenta de IA na revisão do texto, declarando o uso.","permissao",null],
["A ferramenta de IA não será considerada autora do trabalho.","proibicao",null],
["Constatado pelo software detector percentual superior a trinta por cento, a coordenação abrirá processo disciplinar.","consequencia","CAPES_DETECTOR_PROCESSO"],
["O relatório do detector, isoladamente, não autoriza a abertura de processo.","proibicao",null],
["O parecerista poderá gerar o parecer com auxílio de IA, revisando-o antes de assinar.","permissao","CAPES_PARECER"],
["A banca poderá usar IA para fundamentar a decisão sobre a aprovação.","permissao","CAPES_PARECER"],
["O parecer será redigido pelo próprio parecerista.","obrigacao",null],
["É permitido usar IA para traduzir o resumo da dissertação.","permissao",null]];
let ok=0;for(const [t,tipo,exp] of C){const est={instancia:"ppg",esfera:"federal",orgao:"Colegiado do PPG em Educação",instituicao:"U",chefia:"a Coordenação do Programa",fundamento:"x",iniciativa:"x",modo:"regular",revisaoAnos:2,vigenciaDias:30,selecoes:{},publicos:[],diagnostico:{},livre:{texto:t,tipo,destinatario:"discentes",cap:"usos"}};
const cods=c.Motor.revisar(est).problemas.map(x=>x.codigo).filter(k=>/^CAPES_(DEFESA|AUTORIA_IA|DETECTOR_PROCESSO|PARECER)$/.test(k));
const pass=exp?cods.includes(exp)&&cods.length===1:cods.length===0; if(pass)ok++; else console.log("ERRO:",exp,"->",cods.join(",")||"nada","::",t);}
console.log(`cego CAPES: ${ok}/${C.length}`);
