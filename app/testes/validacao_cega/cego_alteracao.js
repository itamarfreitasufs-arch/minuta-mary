/* Teste cego do modo "alterar norma vigente" (v20). Textos escritos depois da bateria congelada, em formatos de cópia
   que a bateria não cobre: PDF com cabeçalho, rodapé e número de página, SEI com assinatura, Planalto com anotações
   "(Redação dada...)" e "(Revogado pela...)", capítulos e seções, "I." em vez de "I –", tudo numa linha só.
   As expectativas foram escritas antes da primeira rodada. Uso: node cego_alteracao.js <pasta app> */
const vm = require('vm'), fs = require('fs'), p = require('path');
const app = process.argv[2] || p.join(__dirname, '..', '..');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
for (const a of ["dados/conteudo.js", "dados/casos.js", "motor.js", "alterar.js"]) vm.runInContext(fs.readFileSync(p.join(app, a), 'utf8'), ctx, { filename: a });
const A = ctx.Alterar;

const PDF = `UNIVERSIDADE FEDERAL DE EXEMPLO
CONSELHO DE ENSINO, PESQUISA E EXTENSÃO
RESOLUÇÃO Nº 12/2025/CONSEPE
Estabelece normas para o uso de inteligência artificial
nos cursos de graduação.
O CONSELHO DE ENSINO, PESQUISA E EXTENSÃO da Universidade Federal de Exemplo, no uso de suas atribuições legais e estatutárias, RESOLVE:
CAPÍTULO I
DAS DISPOSIÇÕES GERAIS
Art. 1º Esta Resolução estabelece normas para o uso de ferramentas de inteligência artificial generativa nos cursos de
graduação da Universidade.
Art. 2º Para os fins desta Resolução, considera-se:
I - inteligência artificial generativa: sistema capaz de produzir texto, imagem ou
código a partir de instruções;
II - uso declarado: uso informado pelo estudante no próprio trabalho.
Página 1 de 3
CAPÍTULO II
DO USO NAS ATIVIDADES ACADÊMICAS
Art. 3º O uso de inteligência artificial nas atividades avaliativas depende de autorização do docente, nos termos do art.
2º desta Resolução.
§ 1º A autorização constará do plano de ensino.
§ 2º Na falta de autorização expressa, o uso é vedado nas atividades avaliativas.
Art. 4º O estudante declarará:
I - a ferramenta utilizada;
II - a finalidade do uso, especificando:
a) a etapa do trabalho;
b) o tipo de apoio recebido;
III - a data de acesso.
Página 2 de 3
CAPÍTULO III
DAS DISPOSIÇÕES FINAIS
Art. 5º Os casos omissos serão resolvidos pela Pró-Reitoria de Graduação.
Art. 6º Esta Resolução entra em vigor na data de sua publicação.
Cidade, 10 de março de 2025.
MARIA DA SILVA
Presidente do Conselho
Página 3 de 3`;

const SEI = `PORTARIA Nº 45, DE 2 DE ABRIL DE 2025
O DIRETOR DO CENTRO DE EDUCAÇÃO, no uso de suas atribuições, resolve:
Art. 1o Instituir a Comissão de Acompanhamento do Uso de Inteligência Artificial no Centro.
Art. 2o A Comissão será composta por:
I. dois docentes;
II. um técnico-administrativo;
III. um discente.
Parágrafo Único - Os membros terão mandato de dois anos.
Art. 3o Esta Portaria entra em vigor na data de sua publicação.
Documento assinado eletronicamente por João Pereira, Diretor, em 02/04/2025, às 10:12.
A autenticidade deste documento pode ser conferida no site.`;

const PLANALTO = `Art. 1º Esta Resolução regula o uso de inteligência artificial no Programa.
Art. 2º O uso de inteligência artificial deve ser declarado. (Redação dada pela Resolução nº 2/2024)
§ 1º A declaração acompanha o trabalho.
§ 1º-A A declaração indicará a ferramenta. (Incluído pela Resolução nº 2/2024)
§ 2º (Revogado pela Resolução nº 2/2024)
Art. 2º-A Compete à Coordenação orientar os discentes. (Incluído pela Resolução nº 2/2024)
Art. 3º (Revogado).
Art. 4º Esta Resolução entra em vigor na data de sua publicação.`;

const LINHA = "Art. 1º Esta Instrução Normativa orienta o uso de inteligência artificial na biblioteca. Art. 2º São usos permitidos: I – busca de referências; II – resumo de catálogo; III – tradução de títulos. Parágrafo único. Os usos serão registrados. Art. 3º Esta Instrução Normativa entra em vigor na data de sua publicação.";

const SECAO = `Art. 1º Esta Resolução trata do uso de IA na pesquisa.
Seção I
Da Declaração
Art. 2º O pesquisador declarará o uso.
Art. 3º A declaração será pública.
Seção II
Da Revisão
Art. 4º A revisão ocorrerá a cada dois anos.
Art. 5º Esta Resolução entra em vigor na data de sua publicação.`;

const BASE = { instancia: "conselho", esfera: "federal", orgao: "Conselho de Ensino, Pesquisa e Extensão", instituicao: "Universidade Federal de Exemplo",
  fundamento: "o art. 20 do Estatuto", iniciativa: "a Pró-Reitoria de Graduação", modo: "regular", vigenciaDias: 30, selecoes: {}, livre: { texto: "" }, publicos: [] };
const est = (texto, norma, alt) => Object.assign(JSON.parse(JSON.stringify(BASE)), { alteracao: Object.assign({ norma, texto, mudancas: {}, acrescimos: [] }, alt) });

const casos = [
  { nome: "C01 PDF: 6 artigos, sem lixo de página", ler: PDF, artigos: 6, ids: ["art2.inc2", "art3.par2", "art4.inc2.ali2", "art6"], semProblema: true,
    texto: { "art1.cap": "Esta Resolução estabelece normas para o uso de ferramentas de inteligência artificial generativa nos cursos de graduação da Universidade.",
      "art2.inc1": "inteligência artificial generativa: sistema capaz de produzir texto, imagem ou código a partir de instruções;",
      "art3.cap": "O uso de inteligência artificial nas atividades avaliativas depende de autorização do docente, nos termos do art. 2º desta Resolução.",
      "art2.inc2": "uso declarado: uso informado pelo estudante no próprio trabalho.",
      "art6.cap": "Esta Resolução entra em vigor na data de sua publicação.", "art4.inc3": "a data de acesso." } },
  { nome: "C02 PDF: capítulos ficam antes do artigo certo", fn: () => { const L = A.ler(PDF); return L.artigos[2].extras.join("|") === "CAPÍTULO II|DO USO NAS ATIVIDADES ACADÊMICAS" && L.artigos[4].extras[0] === "CAPÍTULO III" && L.artigos[0].extras[0] === "CAPÍTULO I"; } },
  { nome: "C03 PDF: assinatura e data fora do último artigo", fn: () => { const L = A.ler(PDF); return L.dispositivos["art6.cap"].texto === "Esta Resolução entra em vigor na data de sua publicação." && L.rodape.some(x => /MARIA/.test(x)); } },
  { nome: "C04 SEI: \"Art. 1o\", \"I.\" e \"Parágrafo Único -\"; carimbo fora", ler: SEI, artigos: 3, ids: ["art2.inc3", "art2.parU"], semProblema: true,
    texto: { "art2.parU": "Os membros terão mandato de dois anos.", "art3.cap": "Esta Portaria entra em vigor na data de sua publicação." } },
  { nome: "C05 Planalto: anotações, 1º-A, 2º-A e revogados", ler: PLANALTO, artigos: 5, ids: ["art2.par1-A", "art2-A", "art3"],
    fn: () => { const L = A.ler(PLANALTO); return L.dispositivos["art3"].art.revogado && L.dispositivos["art2.par2"].obj.revogado; } },
  { nome: "C06 numa linha só", ler: LINHA, artigos: 3, ids: ["art2.inc3", "art2.parU"], texto: { "art2.inc3": "tradução de títulos." } },
  { nome: "C07 seções com nome em caixa baixa não grudam no artigo", ler: SECAO, artigos: 5, texto: { "art1.cap": "Esta Resolução trata do uso de IA na pesquisa.", "art3.cap": "A declaração será pública." },
    fn: () => A.ler(SECAO).artigos[1].extras.join("|") === "Seção I|Da Declaração" },
  { nome: "C08 Planalto: acrescer depois do § 1º-A dá § 1º-B; depois do 2º-A dá 2º-B", e: est(PLANALTO, "a Resolução nº 1/2023 deste Colegiado", { acrescimos: [{ depoisDe: "art2.par1-A", tipo: "par", texto: "A declaração indicará a data." }, { depoisDe: "art2-A", tipo: "art", texto: "Cabe ao orientador conferir a declaração." }] }),
    alteradora: ["§ 1º-B A declaração indicará a data.", "“Art. 2º-B. Cabe ao orientador"], compilado: ["§ 1º-A A declaração indicará a ferramenta. (Incluído pela Resolução nº 2/2024)\n§ 1º-B A declaração indicará a data."] },
  { nome: "C09 Planalto: depois do art. 2º sem letra livre vai 2º-B, não repete 2º-A", e: est(PLANALTO, "a Resolução nº 1/2023", { acrescimos: [{ depoisDe: "art2", tipo: "art", texto: "Novo." }] }),
    alteradora: ["Art. 2º-B. Novo."], compilado: ["Art. 2º-A Compete à Coordenação orientar os discentes. (Incluído pela Resolução nº 2/2024)\nArt. 2º-B. Novo."] },
  { nome: "C10 PDF: alínea c no fim, nova redação de inciso, vigência de 30 dias", e: est(PDF, "a Resolução nº 12/2025/CONSEPE", { mudancas: { "art2.inc2": { acao: "redacao", texto: "uso declarado: uso informado pelo estudante no trabalho e no formulário próprio." } }, acrescimos: [{ depoisDe: "art4.inc2.ali2", tipo: "ali", texto: "o trecho do trabalho em que houve apoio;" }] }),
    alteradora: ["II - ", "II – uso declarado: uso informado pelo estudante no trabalho e no formulário próprio.", "c) o trecho do trabalho em que houve apoio;", "após decorridos 30 dias de sua publicação", "Altera a Resolução nº 12/2025/CONSEPE."].slice(1),
    naoAlteradora: ["MARIA DA SILVA", "Página"], compilado: ["b) o tipo de apoio recebido;\nc) o trecho do trabalho em que houve apoio;\nIII - a data de acesso."].map(x => x.replace("III - ", "III – ")),
    naoCompilado: ["Página", "MARIA DA SILVA"] },
  { nome: "C11 SEI: revogar inciso II e parágrafo único: lista de revogados", e: est(SEI, "a Portaria nº 45/2025", { mudancas: { "art2.inc2": { acao: "revogar" }, "art2.parU": { acao: "revogar" } } }),
    alteradora: ["Ficam revogados os seguintes dispositivos da Portaria nº 45/2025:", "I – o inciso II do art. 2º;", "II – o parágrafo único do art. 2º."], compilado: ["II – (revogado);", "Parágrafo único. (Revogado)."] },
  { nome: "C12 texto novo com dados pessoais por conselho: validade acusa", e: est(PDF, "a Resolução nº 12/2025/CONSEPE", { acrescimos: [{ depoisDe: "art5", tipo: "art", texto: "A Universidade poderá compartilhar os dados pessoais dos estudantes com empresas de tecnologia sem consentimento." }] }),
    tem: ["DADOS_PESSOAIS_LEI"] }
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
    if (c.fn && !c.fn()) e.push("verificação falhou");
    if (c.e) { const m = A.montar(c.e), cods = A.revisar(c.e).problemas.map(x => x.codigo); info = cods.join(",");
      (c.alteradora || []).forEach(s => { if (!m.alteradora.includes(s)) e.push("alteradora sem: " + s); });
      (c.naoAlteradora || []).forEach(s => { if (m.alteradora.includes(s)) e.push("alteradora contém: " + s); });
      (c.compilado || []).forEach(s => { if (!m.compilado.includes(s)) e.push("compilado sem: " + JSON.stringify(s)); });
      (c.naoCompilado || []).forEach(s => { if (m.compilado.includes(s)) e.push("compilado contém: " + s); });
      (c.tem || []).forEach(k => { if (!cods.includes(k)) e.push("faltou " + k); });
      if (process.env.VER) console.log(m.alteradora + "\n==\n" + m.compilado); }
  } catch (x) { e.push("exceção " + x.message); }
  if (!e.length) ok++; else console.log("FALHA " + c.nome + " -> " + e.join("; ") + (info ? " | " + info : ""));
}
console.log(`cego_alteracao: ${ok}/${casos.length}`);
