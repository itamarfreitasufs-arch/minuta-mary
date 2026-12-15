// Runner em Node que reproduz testes/*.html. Uso: node rodar.js <pasta app>
const vm=require('vm'),fs=require('fs'),p=require('path');
const app=process.argv[2];
function carregar(arqs, trilha, varBat){
  const ctx={console}; ctx.window=ctx; ctx.globalThis=ctx; vm.createContext(ctx);
  for(const a of arqs){ vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),ctx,{filename:a}); if(a.endsWith(trilha.after||'@@')) vm.runInContext(trilha.set,ctx); }
  return ctx;
}
function avaliar(nome, arqs, setAfter, setCode, varBat){
  const ctx={console}; ctx.window=ctx; vm.createContext(ctx);
  for(const a of arqs){ vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),ctx,{filename:a}); if(setAfter&&a===setAfter) vm.runInContext(setCode,ctx); }
  const B=ctx[varBat], M=ctx.Motor; let ok=0; const falhas=[];
  for(const c of B){ const {minuta,problemas}=M.revisar(c.e); const txt=M.textoMinuta(minuta,c.e); const cods=problemas.map(x=>x.codigo); const e=[];
    (c.tem||[]).forEach(k=>{if(!cods.includes(k))e.push("faltou "+k)}); (c.naoTem||[]).forEach(k=>{if(cods.includes(k))e.push("indevido "+k)});
    if(c.semNivel&&problemas.some(x=>x.nivel===c.semNivel))e.push("há "+c.semNivel+": "+problemas.filter(x=>x.nivel===c.semNivel).map(x=>x.codigo).join(","));
    Object.entries(c.nivel||{}).forEach(([k,n])=>{const q=problemas.find(x=>x.codigo===k); if(!q||q.nivel!==n)e.push(k+" deveria ser "+n)});
    (c.contem||[]).forEach(s=>{if(!txt.includes(s))e.push("sem: "+s)}); (c.naoContem||[]).forEach(s=>{if(txt.includes(s))e.push("contém: "+s)});
    if(!e.length)ok++; else falhas.push(c.nome+" -> "+e.join("; ")+" | acusou: "+cods.join(","));
  }
  console.log(`${nome}: ${ok}/${B.length}`); falhas.forEach(f=>console.log("   FALHA "+f));
}
avaliar("superior",["dados/conteudo.js","dados/casos.js","motor.js","testes/bateria.js"],null,null,"BATERIA");
avaliar("basica",["dados/conteudo.js","dados/casos.js","dados/basica.js","motor.js","testes/bateria_basica.js"],"dados/basica.js","window.DADOS=window.TRILHAS.basica","BATERIA_BASICA");
avaliar("basica_aula",["dados/conteudo.js","dados/casos.js","dados/basica_aula.js","motor.js","testes/bateria_basica_aula.js"],"dados/basica_aula.js","window.DADOS=window.TRILHAS.basica_aula","BATERIA_BASICA_AULA");
if(fs.existsSync(p.join(app,"testes/bateria_validade.js"))){
  avaliar("validade-superior",["dados/conteudo.js","dados/casos.js","motor.js","testes/bateria_validade.js"],null,null,"BATERIA_VALIDADE");
  avaliar("validade-basica",["dados/conteudo.js","dados/casos.js","dados/basica.js","motor.js","testes/bateria_validade.js"],"dados/basica.js","window.DADOS=window.TRILHAS.basica","BATERIA_VALIDADE_BASICA");
}
if(fs.existsSync(p.join(app,"testes/bateria_alteracao.js"))){
  const ctx={console}; ctx.window=ctx; vm.createContext(ctx);
  for(const a of ["dados/conteudo.js","dados/casos.js","motor.js","alterar.js","testes/bateria_alteracao.js"]) vm.runInContext(fs.readFileSync(p.join(app,a),'utf8'),ctx,{filename:a});
  const B=ctx.BATERIA_ALTERACAO, A=ctx.Alterar; let ok=0; const falhas=[];
  for(const c of B){ const e=[]; let info="";
    try{
      if(c.ler!==undefined){ const r=A.ler(c.ler); const cods=r.problemas.map(x=>x.codigo); info=cods.join(",");
        if(c.artigos!==undefined&&r.artigos.length!==c.artigos)e.push("artigos "+r.artigos.length+" ≠ "+c.artigos);
        (c.ids||[]).forEach(i=>{if(!r.dispositivos[i])e.push("sem id "+i)});
        if(c.semProblema&&r.problemas.length)e.push("problemas: "+info);
        (c.temProblema||[]).forEach(k=>{if(!cods.includes(k))e.push("faltou "+k)});
        Object.entries(c.caput||{}).forEach(([k,t])=>{const d=r.dispositivos[k+".cap"]; if(!d||d.texto!==t)e.push("caput "+k+" = "+(d&&d.texto))});
      } else {
        const m=A.montar(c.e), {problemas}=A.revisar(c.e), cods=problemas.map(x=>x.codigo); info=cods.join(",");
        (c.alteradora||[]).forEach(s=>{if(!m.alteradora.includes(s))e.push("alteradora sem: "+s)});
        (c.naoAlteradora||[]).forEach(s=>{if(m.alteradora.includes(s))e.push("alteradora contém: "+s)});
        (c.compilado||[]).forEach(s=>{if(!m.compilado.includes(s))e.push("compilado sem: "+s)});
        (c.naoCompilado||[]).forEach(s=>{if(m.compilado.includes(s))e.push("compilado contém: "+s)});
        (c.tem||[]).forEach(k=>{if(!cods.includes(k))e.push("faltou "+k)}); (c.naoTem||[]).forEach(k=>{if(cods.includes(k))e.push("indevido "+k)});
        if(c.semNivel&&problemas.some(x=>x.nivel===c.semNivel))e.push("há "+c.semNivel);
        if(process.env.VER) console.log("----"+c.nome+"\n"+m.alteradora+"\n== compilado ==\n"+m.compilado);
      }
    }catch(x){e.push("exceção "+x.message)}
    if(!e.length)ok++; else falhas.push(c.nome+" -> "+e.join("; ")+" | acusou: "+info);
  }
  console.log(`alteracao: ${ok}/${B.length}`); falhas.forEach(f=>console.log("   FALHA "+f));
}
if(fs.existsSync(p.join(app,"testes/bateria_turma.js")))
  avaliar("turma",["dados/conteudo.js","dados/casos.js","motor.js","testes/bateria_turma.js"],null,null,"BATERIA_TURMA");
if(fs.existsSync(p.join(app,"testes/bateria_capes.js")))
  avaliar("capes",["dados/conteudo.js","dados/casos.js","motor.js","testes/bateria_capes.js"],null,null,"BATERIA_CAPES");
if(fs.existsSync(p.join(app,"testes/bateria_capes_regressao.js")))
  avaliar("capes-regressao",["dados/conteudo.js","dados/casos.js","motor.js","testes/bateria_capes_regressao.js"],null,null,"BATERIA_CAPES_REGRESSAO");
if(fs.existsSync(p.join(app,"testes/bateria_capes_regressao2.js")))
  avaliar("capes-regressao2",["dados/conteudo.js","dados/casos.js","motor.js","testes/bateria_capes_regressao2.js"],null,null,"BATERIA_CAPES_REGRESSAO2");
if(fs.existsSync(p.join(app,"testes/bateria_parecer.js"))) require('child_process').execFileSync(process.execPath,[p.join(app,"testes/rodar_parecer.js"),app],{stdio:"inherit"});
