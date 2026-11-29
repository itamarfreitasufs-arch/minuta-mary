# Relatório de testes: alterar norma vigente (versão 1.6, publicada como 20)

Pedido: a advogada Clara indicou a LC nº 95/1998; a versão 1.5 cobriu os arts. 7º a 11 e deixou o art. 12 (alteração de norma) para depois. Esta versão o implementa.

## 1. Bateria congelada

`bateria_alteracao.js`, 26 casos: 6 de leitura da cópia colada (L01–L06), 12 de montagem da norma alteradora e do texto compilado (M01–M12) e 8 de revisão (R01–R08). O hash SHA-256 foi gravado em `HASH_alteracao.txt` antes de existir a primeira linha de `alterar.js`, e a bateria não foi editada depois.

| Bateria | Antes (v19) | v20 |
|---|---|---|
| alteração (nova) | 0/26 (o modo não existia) | **26/26** |
| superior | 26/27 | 26/27 |
| básica | 25/27 | 25/27 |
| básica, sala de aula | 14/14 | 14/14 |
| validade, superior | 27/27 | 27/27 |
| validade, básica | 8/8 | 8/8 |

As falhas das baterias antigas são as mesmas de antes (defeito conhecido do próprio teste, que procura "a a " em texto correto).

## 2. Validação cega

Três rodadas, cada uma com textos escritos depois das correções da anterior e expectativas fixadas antes de rodar. Resultado na primeira execução de cada rodada e depois das correções:

| Rodada | Formatos | 1ª execução | Depois |
|---|---|---|---|
| 1 (`cego_alteracao.js`) | PDF com cabeçalho, capítulos, número de página e assinatura; SEI; Planalto com anotações; linha única; seções | 9/12 | 11/12 |
| 2 (`cego_alteracao2.js`) | regimento escolar com "Art. 1º -"; doze artigos com "Art. 10."; quebras no meio de "art. 27"; portaria | 3/9; corrigido o erro do próprio teste, que não carregava a trilha da educação básica, 7/9 | 9/9 |
| 3 (`cego_alteracao3.js`) | "Art. 1.º"; CRLF e tabulação; incisos e alíneas dentro de parágrafos; artigo acrescido com incisos | 6/9 | 7/9 |

Defeitos reais achados e corrigidos: capítulo antes do art. 1º ia para o cabeçalho; "Art. 1º - O" lia o "O" como letra de acréscimo; "Art. 1.º" deixava o "º" no texto; texto novo que entrega a nota à máquina não era acusado (regra VEDADO_41_IX para texto escrito pela pessoa); "poderá compartilhar dados ... sem consentimento" passava como regra protetiva; linha pontilhada faltando quando se pula um inciso dentro de parágrafo.

Falhas que ficam, por defeito da expectativa e não do app: C09 esperava "Art. 2º-A Compete" como colado, e o app normaliza para "Art. 2º-A." (forma do Planalto); E03 e E07 esperavam "(NR)" logo depois do inciso alterado, e o app põe antes uma linha pontilhada porque o § 2º, que não muda, vem depois (forma do Manual de Redação da Presidência).

Somando as três rodadas na primeira execução, 22 de 30 casos válidos passaram (73%); dos 8 restantes, 3 eram defeito da expectativa e 5 eram defeito do app, todos corrigidos. Depois das correções, 27 de 30 passam e os 3 restantes são os defeitos de expectativa acima.

## 3. Alarmes falsos

Os 333 textos-modelo do app continuam com 1 alarme de validade e nenhum de técnica, como na v19. As cinco rodadas cegas da ficha de validade mantêm os resultados da v19.

## 4. Navegador

Playwright (Chromium), em 1200 px e 390 px: abrir pelo botão da tela inicial, carregar o exemplo, dar nova redação a um artigo, acrescentar um inciso no meio (vira II-A), sair e voltar (o que foi feito fica guardado), baixar o .docx. Sem erro de script e sem rolagem horizontal.

## 5. Limites

A leitura da cópia usa regras fixas. Tabelas, anexos, notas de rodapé no meio do texto e normas com numeração fora do padrão podem ser lidos errado: o app mostra o que leu e avisa saltos de numeração, e o texto compilado serve para conferir. Não foram testados Firefox, Safari do iPhone e cópias de sistemas institucionais além do SEI. Nenhum jurista testou o modo às cegas.
