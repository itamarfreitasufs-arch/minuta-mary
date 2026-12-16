const vm=require('vm'),fs=require('fs'),p=require('path');
// Normas reais (16/12/2026). Uso: node testes/normas_reais/rodar.js app <pasta com os textos R1..R4 e o gabarito>
const app=process.argv[2], dir=process.argv[3]; const ctx={console}; ctx.window=ctx; vm.createContext(ctx);
for(const a of ["dados/conteudo.js","dados/casos.js","motor.js","alterar.js","parecer.js"]) vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),ctx,{filename:a});
vm.runInContext(fs.readFileSync(p.join(dir,"gabarito_normas_reais.js"),'utf8'),ctx);
const V=process.env.VER;
for(const c of ctx.GABARITO_NORMAS_REAIS.CASOS){ const r=ctx.Parecer.analisar(fs.readFileSync(p.join(dir,c.arq),'utf8'));
  const cods=[...new Set(r.problemas.map(x=>x.codigo))]; const e=[];
  const semArt=cods.includes("PARECER_SEM_ARTIGOS");
  if(!(semArt&&c.aceitaSemArtigos)){
    if(!c.tipo.includes(r.leitura.tipo))e.push("tipo "+r.leitura.tipo);
    if(typeof c.artigos==="number"&&r.leitura.artigos!==c.artigos)e.push("artigos "+r.leitura.artigos+"≠"+c.artigos);
    if(c.artigos&&c.artigos.min&&r.leitura.artigos<c.artigos.min)e.push("artigos "+r.leitura.artigos+"<"+c.artigos.min);
    c.tem.forEach(k=>{if(!cods.includes(k))e.push("perdeu "+k)}); (c.naoTem||[]).forEach(k=>{if(cods.includes(k))e.push("indevido "+k)});
    Object.entries(c.faltas||{}).forEach(([k,v])=>{const f=(r.faltas||[]).find(x=>x.id===k); const s=f?f.status:"(ausente)"; if(s!==v)e.push("falta "+k+": "+s+"≠"+v)});
    if(c.semErro){const er=r.problemas.filter(x=>x.nivel==="erro").map(x=>x.codigo); if(er.length)e.push("erro "+er.join(","));}
  }
  const outros=cods.filter(k=>!c.tem.includes(k)&&!(c.naoTem||[]).includes(k)&&!(c.duvida||[]).includes(k));
  console.log(`${c.id} ${e.length?"FALHA":"ok   "} leu ${r.leitura?r.leitura.artigos:"-"} art. como ${r.leitura?r.leitura.tipo:"-"} | ${e.join("; ")} | outros: ${outros.join(",")}`);
  if(V){ (r.itens||[]).forEach(it=>console.log("   ",it.art,it.status,(it.achados||[]).map(x=>x.codigo).join(","),"|",(it.texto||"").slice(0,90).replace(/\n/g," ")));
    console.log("   faltas:",(r.faltas||[]).map(f=>f.id+"="+f.status).join(" ")); console.log("   problemas:",r.problemas.map(x=>x.codigo+"@"+x.art+"["+x.nivel+"]").join(" ")); console.log("   leitura:",JSON.stringify(r.leitura)); }
}
