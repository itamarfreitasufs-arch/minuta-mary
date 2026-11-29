/* Teste cego do modo "alterar", terceira rodada: formatos e operações que as duas primeiras não cobriram.
   Expectativas fixadas antes de rodar. Uso: node cego_alteracao3.js <pasta app> */
const vm = require('vm'), fs = require('fs'), p = require('path');
const app = process.argv[2] || p.join(__dirname, '..', '..');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
for (const a of ["dados/conteudo.js", "dados/casos.js", "motor.js", "alterar.js"]) vm.runInContext(fs.readFileSync(p.join(app, a), 'utf8'), ctx, { filename: a });
const A = ctx.Alterar;
const PONTO = "Art. 1.º Esta norma trata do uso de IA.\nArt. 2.º O uso será declarado.\nArt. 3.º Esta norma entra em vigor na data de sua publicação.";
const CRLF = "Art. 1º\tEsta Resolução trata do tema.\r\nArt. 2º  O discente declarará o uso:\r\nI – no trabalho;\r\nII – no formulário.\r\nParágrafo único: A declaração é obrigatória.\r\nArt. 3º Esta Resolução entra em vigor na data de sua publicação.\r\n";
const FUNDO = `Art. 1º Esta Resolução trata do uso de IA.
Art. 2º A Comissão terá as seguintes atribuições.
Art. 3º O discente declarará o uso:
I – no trabalho;
II – no formulário, indicando:
a) a ferramenta;
b) a finalidade;
c) a data.
Art. 4º A banca verificará a declaração.
§ 1º A verificação considerará:
I – a coerência do uso;
II – a indicação das fontes.
§ 2º O parecer registrará o resultado.
Art. 5º Esta Resolução entra em vigor na data de sua publicação.`;
const BASE = { instancia: "ppg", esfera: "federal", orgao: "Colegiado do Programa", instituicao: "Universidade Federal de Exemplo", fundamento: "o art. 12 do Regimento", iniciativa: "a Coordenação", modo: "regular", vigenciaDias: 0, selecoes: {}, livre: { texto: "" }, publicos: [] };
const est = (texto, alt) => Object.assign(JSON.parse(JSON.stringify(BASE)), { alteracao: Object.assign({ norma: "a Resolução nº 9/2024 deste Colegiado", texto, mudancas: {}, acrescimos: [] }, alt) });
const casos = [
  { nome: "E01 \"Art. 1.º\" (ponto antes do ordinal)", ler: PONTO, artigos: 3, semProblema: true, texto: { "art1.cap": "Esta norma trata do uso de IA.", "art2.cap": "O uso será declarado." } },
  { nome: "E02 CRLF, tabulação, espaço duplo e \"Parágrafo único:\"", ler: CRLF, artigos: 3, ids: ["art2.inc2", "art2.parU"], semProblema: true,
    texto: { "art1.cap": "Esta Resolução trata do tema.", "art2.cap": "O discente declarará o uso:", "art2.parU": "A declaração é obrigatória." } },
  { nome: "E03 nova redação de inciso dentro de parágrafo", e: est(FUNDO, { mudancas: { "art4.par1.inc2": { acao: "redacao", texto: "a indicação das fontes e das ferramentas." } } }),
    alteradora: ["“Art. 4º ....", "§ 1º ....", "II – a indicação das fontes e das ferramentas.” (NR)"], compilado: ["§ 1º A verificação considerará:\nI – a coerência do uso;\nII – a indicação das fontes e das ferramentas.\n§ 2º"] },
  { nome: "E04 revogar alínea: feminino e caminho completo", e: est(FUNDO, { mudancas: { "art3.inc2.ali2": { acao: "revogar" } } }),
    alteradora: ["Fica revogada a alínea b do inciso II do art. 3º da Resolução nº 9/2024 deste Colegiado."], compilado: ["b) (revogada);"] },
  { nome: "E05 parágrafo em artigo que não tinha: parágrafo único", e: est(FUNDO, { acrescimos: [{ depoisDe: "art2", tipo: "par", texto: "As atribuições serão fixadas em portaria." }] }),
    alteradora: ["Parágrafo único. As atribuições serão fixadas em portaria.” (NR)"], compilado: ["Art. 2º A Comissão terá as seguintes atribuições.\nParágrafo único. As atribuições serão fixadas em portaria.\nArt. 3º"] },
  { nome: "E06 alínea no meio: a-A? não: b-A depois de b", e: est(FUNDO, { acrescimos: [{ depoisDe: "art3.inc2.ali2", tipo: "ali", texto: "a versão da ferramenta;" }] }),
    compilado: ["b) a finalidade;\nb-A) a versão da ferramenta;\nc) a data."] },
  { nome: "E07 inciso em parágrafo no fim: III do § 1º", e: est(FUNDO, { acrescimos: [{ depoisDe: "art4.par1", tipo: "inc", texto: "o registro no formulário." }] }),
    compilado: ["II – a indicação das fontes.\nIII – o registro no formulário.\n§ 2º"], alteradora: ["III – o registro no formulário.” (NR)"] },
  { nome: "E08 artigo acrescido com parágrafo e incisos próprios sai inteiro, sem (NR)", e: est(FUNDO, { acrescimos: [{ depoisDe: "art4", tipo: "art", texto: "O orientador acompanhará o uso:" }, { depoisDe: "art4-A", tipo: "inc", texto: "no plano de trabalho;" }, { depoisDe: "art4-A", tipo: "inc", texto: "no relatório." }] }),
    alteradora: ["“Art. 4º-A. O orientador acompanhará o uso:\nI – no plano de trabalho;\nII – no relatório.”"], naoAlteradora: ["II – no relatório.” (NR)"] },
  { nome: "E09 revisão: alteração sem nova redação nem acréscimo com texto, só \"manter\": vazia", e: est(FUNDO, { mudancas: { "art1": { acao: "manter" } } }), tem: ["ALT_VAZIA"] }
];
let ok = 0;
for (const c of casos) {
  const e = []; let info = "";
  try {
    if (c.ler !== undefined) { const r = A.ler(c.ler); info = r.problemas.map(x => x.msg).join(" / ");
      if (c.artigos !== undefined && r.artigos.length !== c.artigos) e.push("artigos " + r.artigos.length + " ≠ " + c.artigos);
      (c.ids || []).forEach(i => { if (!r.dispositivos[i]) e.push("sem id " + i); });
      if (c.semProblema && r.problemas.length) e.push("problemas: " + info);
      Object.entries(c.texto || {}).forEach(([k, t]) => { const d = r.dispositivos[k]; if (!d || d.texto !== t) e.push(k + " = «" + (d && d.texto) + "»"); }); }
    if (c.e) { const m = A.montar(c.e), cods = A.revisar(c.e).problemas.map(x => x.codigo); info = cods.join(",");
      (c.alteradora || []).forEach(s => { if (!m.alteradora.includes(s)) e.push("alteradora sem: " + JSON.stringify(s)); });
      (c.naoAlteradora || []).forEach(s => { if (m.alteradora.includes(s)) e.push("alteradora contém: " + s); });
      (c.compilado || []).forEach(s => { if (!m.compilado.includes(s)) e.push("compilado sem: " + JSON.stringify(s)); });
      (c.tem || []).forEach(k => { if (!cods.includes(k)) e.push("faltou " + k); });
      if (process.env.VER) console.log(m.alteradora + "\n==\n" + m.compilado); }
  } catch (x) { e.push("exceção " + x.message); }
  if (!e.length) ok++; else console.log("FALHA " + c.nome + " -> " + e.join("; ") + (info ? " | " + info : ""));
}
console.log(`cego_alteracao3: ${ok}/${casos.length}`);
