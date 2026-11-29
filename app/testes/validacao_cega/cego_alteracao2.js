/* Teste cego do modo "alterar", segunda rodada: textos novos, escritos depois das correções da primeira rodada,
   com expectativas fixadas antes de rodar. Uso: node cego_alteracao2.js <pasta app> */
const vm = require('vm'), fs = require('fs'), p = require('path');
const app = process.argv[2] || p.join(__dirname, '..', '..');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
for (const a of ["dados/conteudo.js", "dados/casos.js", "dados/basica.js", "motor.js", "alterar.js"]) vm.runInContext(fs.readFileSync(p.join(app, a), 'utf8'), ctx, { filename: a });
/* Como no app: a instância "escola" vive na trilha da educação básica. */
const trilha = e => { ctx.DADOS = e && e.instancia === "escola" ? ctx.TRILHAS.basica : ctx.TRILHAS.superior; };
const A = ctx.Alterar;
const ESCOLA = `REGIMENTO DE USO DE TECNOLOGIAS DA ESCOLA ESTADUAL EXEMPLO
TÍTULO ÚNICO
DO USO DE INTELIGÊNCIA ARTIFICIAL
Art. 1º - O uso de inteligência artificial pelos estudantes observará este Regimento.
Art. 2º - Os professores orientarão os estudantes sobre:
I – os limites do uso;
II – a checagem de informações;
III – a proteção de dados.
Art. 3º - As famílias serão informadas no início do ano letivo.
Parágrafo único - A informação será feita por escrito.
Art. 4º - Este Regimento entra em vigor na data de sua aprovação.
Sala das Sessões, 5 de fevereiro de 2025.`;
const DEZ = Array.from({ length: 12 }, (_, i) => `Art. ${i + 1}${i < 9 ? "º" : "."} Dispositivo número ${i + 1}.`).join("\n");
const QUEBRA = `Art. 1º O Programa adotará boas práticas no uso de inteligência
artificial, observadas as diretrizes da Resolução CNE/CP nº 1/2026 e o disposto no art.
27 da mesma Resolução.
Art. 2º O orientador e o orientando registrarão, no plano de trabalho, os usos previstos de
inteligência artificial.
§ 1º O registro será revisto a cada semestre.
§ 2º O registro
será anexado ao relatório anual.
Art. 3º Esta Resolução entra em vigor na data de sua publicação.
Prof. Dr. José Souza
Coordenador do Programa`;
const BASE = { instancia: "escola", esfera: "estadual", orgao: "Conselho Escolar", instituicao: "Escola Estadual Exemplo", fundamento: "o art. 5º do Regimento Escolar", iniciativa: "a Direção", modo: "regular", vigenciaDias: 0, selecoes: {}, livre: { texto: "" }, publicos: [] };
const est = (texto, norma, alt, extra) => Object.assign(JSON.parse(JSON.stringify(BASE)), extra || {}, { alteracao: Object.assign({ norma, texto, mudancas: {}, acrescimos: [] }, alt) });
const casos = [
  { nome: "D01 escola: \"Art. 1º -\", título único, 4 artigos, sala das sessões fora", ler: ESCOLA, artigos: 4, ids: ["art2.inc3", "art3.parU"], semProblema: true,
    texto: { "art1.cap": "O uso de inteligência artificial pelos estudantes observará este Regimento.", "art4.cap": "Este Regimento entra em vigor na data de sua aprovação.", "art3.parU": "A informação será feita por escrito." } },
  { nome: "D02 doze artigos com \"Art. 10.\"", ler: DEZ, artigos: 12, ids: ["art10", "art12"], semProblema: true, texto: { "art10.cap": "Dispositivo número 10." } },
  { nome: "D03 linhas quebradas no meio de \"art. 27\" e de \"O registro\"", ler: QUEBRA, artigos: 3,
    texto: { "art1.cap": "O Programa adotará boas práticas no uso de inteligência artificial, observadas as diretrizes da Resolução CNE/CP nº 1/2026 e o disposto no art. 27 da mesma Resolução.",
      "art2.par2": "O registro será anexado ao relatório anual.", "art3.cap": "Esta Resolução entra em vigor na data de sua publicação." } },
  { nome: "D04 escola: inciso IV no fim e parágrafo virando § 1º e § 2º", e: est(ESCOLA, "o Regimento de Uso de Tecnologias da Escola", { acrescimos: [{ depoisDe: "art2.inc3", tipo: "inc", texto: "o respeito à autoria." }, { depoisDe: "art3.parU", tipo: "par", texto: "A escola ouvirá as famílias sobre o tema." }] }),
    alteradora: ["IV – o respeito à autoria.", "§ 1º A informação será feita por escrito.", "§ 2º A escola ouvirá as famílias sobre o tema.", "Altera o Regimento de Uso de Tecnologias da Escola."], compilado: ["III – a proteção de dados.", "IV – o respeito à autoria."] },
  { nome: "D05 doze artigos: alterar o art. 10 e acrescer 11-A", e: est(DEZ, "a Resolução nº 3/2024", { mudancas: { "art10": { acao: "redacao", texto: "Novo texto do décimo." } }, acrescimos: [{ depoisDe: "art11", tipo: "art", texto: "Novo artigo." }] }),
    alteradora: ["“Art. 10. Novo texto do décimo.” (NR)", "“Art. 11-A. Novo artigo.”"], compilado: ["Art. 11-A. Novo artigo.\nArt. 12. Dispositivo"] },
  { nome: "D06 doze artigos, 7 mexidos: reprodução integral", e: est(DEZ, "a Resolução nº 3/2024", { mudancas: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(n => ["art" + n, { acao: "revogar" }])) }), tem: ["ALT_CONSIDERAVEL"] },
  { nome: "D07 texto novo da escola entregando nota à máquina", e: est(ESCOLA, "o Regimento", { acrescimos: [{ depoisDe: "art3", tipo: "art", texto: "A nota das redações será atribuída por ferramenta de inteligência artificial, sem revisão do professor." }] }),
    temAlgum: true },
  { nome: "D08 nova redação sem texto não conta como alteração", e: est(ESCOLA, "o Regimento", { mudancas: { "art2": { acao: "redacao", texto: "  " } } }), tem: ["ALT_VAZIA"] },
  { nome: "D09 portaria (autoridade singular) criando dever geral no texto novo", e: est(QUEBRA, "a Portaria nº 8/2025", { acrescimos: [{ depoisDe: "art2", tipo: "art", texto: "Todos os discentes deverão apresentar declaração de uso de inteligência artificial em todos os trabalhos." }] }, { instancia: "proreitoria", esfera: "federal", orgao: "Pró-Reitoria de Pós-Graduação" }),
    tem: ["INOVACAO_SEM_BASE"] }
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
    if (c.e) { trilha(c.e); const m = A.montar(c.e), ps = A.revisar(c.e).problemas, cods = ps.map(x => x.codigo); info = cods.join(",");
      (c.alteradora || []).forEach(s => { if (!m.alteradora.includes(s)) e.push("alteradora sem: " + s); });
      (c.compilado || []).forEach(s => { if (!m.compilado.includes(s)) e.push("compilado sem: " + JSON.stringify(s)); });
      (c.tem || []).forEach(k => { if (!cods.includes(k)) e.push("faltou " + k); });
      if (c.temAlgum && !ps.some(x => /texto novo/.test(x.art || ""))) e.push("nenhum alerta sobre o texto novo");
      if (process.env.VER) console.log(m.alteradora + "\n==\n" + m.compilado); }
  } catch (x) { e.push("exceção " + x.message); }
  if (!e.length) ok++; else console.log("FALHA " + c.nome + " -> " + e.join("; ") + (info ? " | " + info : ""));
}
console.log(`cego_alteracao2: ${ok}/${casos.length}`);
