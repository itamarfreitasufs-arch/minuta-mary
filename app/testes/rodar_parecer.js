// Runner das baterias do parecer. Uso: node testes/rodar_parecer.js <pasta app> [bateria_turma.js pasta_minutas]
const vm=require('vm'),fs=require('fs'),p=require('path');
const app=process.argv[2]; const ctx={console}; ctx.window=ctx; vm.createContext(ctx);
for(const a of ["dados/conteudo.js","dados/casos.js","motor.js","alterar.js","parecer.js","testes/bateria_parecer.js"]) vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),ctx,{filename:a});
const P=ctx.Parecer; const ver=process.env.VER;
let ok=0; const falhas=[];
for(const c of ctx.BATERIA_PARECER){ const e=[]; let r;
  try{ r=P.analisar(c.texto,c.opcoes); const cods=r.problemas.map(x=>x.codigo);
    if(c.artigos!==undefined&&r.leitura.artigos!==c.artigos)e.push("artigos "+r.leitura.artigos+" ≠ "+c.artigos);
    (c.tem||[]).forEach(k=>{if(!cods.includes(k))e.push("faltou "+k)}); (c.naoTem||[]).forEach(k=>{if(cods.includes(k))e.push("indevido "+k)});
    (c.faltaTem||[]).forEach(k=>{const f=r.faltas.find(x=>x.id===k); if(!f||f.status==="confere")e.push("falta não apontada: "+k)});
    (c.confere||[]).forEach(n=>{const it=r.itens[n-1]; if(!it||it.status!=="confere")e.push("art. "+n+" deveria conferir: "+(it&&it.status))});
    if(c.avisoTriagem&&!(/triagem/i.test(r.aviso)&&/não é parecer jurídico/.test(r.aviso)))e.push("sem aviso de triagem");
  }catch(x){e.push("exceção "+x.stack)}
  if(!e.length)ok++; else falhas.push(c.nome+" -> "+e.join("; ")+" | acusou: "+(r?r.problemas.map(x=>x.codigo).join(","):""));
  if(ver&&r) console.log("--",c.nome,JSON.stringify(r.leitura),r.problemas.map(x=>x.codigo+"@"+x.art).join(" "));
}
console.log(`parecer: ${ok}/${ctx.BATERIA_PARECER.length}`); falhas.forEach(f=>console.log("   FALHA "+f));
if(process.argv[3]){
  vm.runInContext(fs.readFileSync(process.argv[3],'utf8'),ctx); const B=ctx.BATERIA_PARECER_TURMA; const dir=process.argv[4];
  let okc=0, acertos=0, esperados=0, falsos=0, artOk=0; const linhas=[];
  for(const c of B.CASOS){ const t=fs.readFileSync(p.join(dir,c.id+".txt"),'utf8'); const r=P.analisar(t); const cods=[...new Set(r.problemas.map(x=>x.codigo))];
    const fal=(c.tem||[]).filter(k=>!cods.includes(k)); const ind=B.CRITICOS.filter(k=>cods.includes(k)&&!(c.tem||[]).includes(k)&&!(c.duvida||[]).includes(k));
    let erroInd=[]; if(c.semNivel){ erroInd=r.problemas.filter(x=>x.nivel==="erro"&&!(c.semNivel==="erro_exceto_tem"&&(c.tem||[]).includes(x.codigo))).map(x=>x.codigo); }
    const tipoOk=r.leitura.tipo===c.tipo, artsOk=r.leitura.artigos===c.artigos; if(artsOk&&tipoOk)artOk++;
    esperados+=(c.tem||[]).length; acertos+=(c.tem||[]).length-fal.length; falsos+=ind.length;
    const bom=!fal.length&&!ind.length&&!erroInd.length&&artsOk&&tipoOk; if(bom)okc++;
    linhas.push(`${c.id} ${bom?"ok   ":"FALHA"} leu ${r.leitura.artigos}/${c.artigos} art. como ${r.leitura.tipo}${tipoOk?"":"≠"+c.tipo}`+(fal.length?" | perdeu "+fal.join(","):"")+(ind.length?" | indevido "+ind.join(","):"")+(erroInd.length?" | erro indevido "+erroInd.join(","):"")+(ver?" | todos: "+cods.join(","):""));
  }
  console.log(`turma: ${okc}/${B.CASOS.length} minutas sem falha; achados esperados ${acertos}/${esperados}; alarmes indevidos ${falsos}; leitura certa ${artOk}/${B.CASOS.length}`); linhas.forEach(l=>console.log("   "+l));
}
