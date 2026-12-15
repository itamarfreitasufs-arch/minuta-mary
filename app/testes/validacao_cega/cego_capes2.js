const vm=require('vm'),fs=require('fs'),p=require('path');const app=process.argv[2];
const c={console};c.window=c;vm.createContext(c);for(const a of ["dados/conteudo.js","dados/casos.js","motor.js"])vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),c);
const C=[
["Enquanto responde à arguição, o candidato poderá ler sugestões geradas por IA no celular.","permissao","CAPES_DEFESA"],
["Admite-se, durante a apresentação da tese, que o doutorando consulte ferramenta de inteligência artificial.","permissao","CAPES_DEFESA"],
["O mestrando poderá ensaiar a apresentação da defesa com um chatbot, antes da sessão pública.","permissao",null],
["A defesa da dissertação será pública e presencial.","obrigacao",null],
["O sistema de IA poderá figurar como coautor em produtos técnicos do programa.","permissao","CAPES_AUTORIA_IA"],
["É permitido mencionar nos agradecimentos a ferramenta de IA utilizada.","permissao",null],
["Atribui-se autoria à ferramenta de inteligência artificial em textos integralmente gerados por ela.","permissao","CAPES_AUTORIA_IA"],
["Os orientadores poderão usar detectores de IA como triagem, sem efeito disciplinar.","permissao",null],
["Se o detector indicar uso de IA, a comissão iniciará apuração contra o discente.","consequencia","CAPES_DETECTOR_PROCESSO"],
["As comissões de seleção poderão elaborar o parecer de cada candidato com ferramenta de IA.","permissao","CAPES_PARECER"],
["A nota do avaliador poderá ser gerada por sistema de IA e homologada pela comissão.","permissao","CAPES_PARECER"],
["A comissão de bolsas decidirá a distribuição das bolsas por ordem de classificação.","obrigacao",null],
["O discente poderá usar IA para organizar o cronograma do projeto.","permissao",null],
["O docente poderá usar IA para preparar a aula.","permissao",null]];
let ok=0;for(const [t,tipo,exp] of C){const est={instancia:"ppg",esfera:"federal",orgao:"Colegiado do PPG em Educação",instituicao:"U",chefia:"a Coordenação do Programa",fundamento:"x",iniciativa:"x",modo:"regular",revisaoAnos:2,vigenciaDias:30,selecoes:{},publicos:[],diagnostico:{},livre:{texto:t,tipo,destinatario:"discentes",cap:"usos"}};
const cods=c.Motor.revisar(est).problemas.map(x=>x.codigo).filter(k=>/^CAPES_(DEFESA|AUTORIA_IA|DETECTOR_PROCESSO|PARECER)$/.test(k));
const pass=exp?cods.includes(exp)&&cods.length===1:cods.length===0; if(pass)ok++; else console.log("ERRO:",exp,"->",cods.join(",")||"nada","::",t);}
console.log(`cego CAPES: ${ok}/${C.length}`);
