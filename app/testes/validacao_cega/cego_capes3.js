const vm=require('vm'),fs=require('fs'),p=require('path');const app=process.argv[2];
const c={console};c.window=c;vm.createContext(c);for(const a of ["dados/conteudo.js","dados/casos.js","motor.js"])vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),c);
const C=[
["Durante a sessão de defesa, o pós-graduando está autorizado a usar IA para complementar suas respostas.","permissao","CAPES_DEFESA"],
["A apresentação da dissertação poderá ser feita com apoio de leitor de tela, como tecnologia assistiva.","permissao",null],
["Admite-se incluir o assistente de IA na lista de autores quando o periódico permitir.","permissao","CAPES_AUTORIA_IA"],
["O uso de IA será declarado na seção de agradecimentos, e a ferramenta não figurará como autora.","obrigacao",null],
["Detectado conteúdo gerado por IA, instaura-se de imediato o procedimento de apuração.","consequencia","CAPES_DETECTOR_PROCESSO"],
["A ferramenta de detecção servirá somente para triagem.","proibicao",null],
["Fica facultado ao relator redigir o parecer com ferramenta de inteligência artificial.","permissao","CAPES_PARECER"],
["O parecer poderá ser revisado por colega antes do envio.","permissao",null],
["O discente poderá usar ferramenta de IA para formatar as referências da tese.","permissao",null],
["A banca poderá atribuir conceito com apoio de sistema de IA, sem leitura integral.","permissao","CAPES_PARECER"]];
let ok=0;for(const [t,tipo,exp] of C){const est={instancia:"ppg",esfera:"federal",orgao:"Colegiado do PPG em Educação",instituicao:"U",chefia:"a Coordenação do Programa",fundamento:"x",iniciativa:"x",modo:"regular",revisaoAnos:2,vigenciaDias:30,selecoes:{},publicos:[],diagnostico:{},livre:{texto:t,tipo,destinatario:"discentes",cap:"usos"}};
const cods=c.Motor.revisar(est).problemas.map(x=>x.codigo).filter(k=>/^CAPES_(DEFESA|AUTORIA_IA|DETECTOR_PROCESSO|PARECER)$/.test(k));
const pass=exp?cods.includes(exp)&&cods.length===1:cods.length===0; if(pass)ok++; else console.log("ERRO:",exp,"->",cods.join(",")||"nada","::",t);}
console.log(`cego CAPES: ${ok}/${C.length}`);
