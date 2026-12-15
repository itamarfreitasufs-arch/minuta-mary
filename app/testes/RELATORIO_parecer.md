# Parecer (triagem) de norma existente — protótipo 1.9, 15/12/2026

Pedido de Itamar Freitas (15/12/2026): a Mary dar "parecer" sobre normas que já existem, sem usar IA. O protótipo (`app/parecer.js`, tela "Conferir uma norma que já existe") lê a norma colada e devolve uma ficha artigo por artigo: confere, conflita, atenção ou sem referência, mais o que falta frente ao piso da Resolução CNE/CP nº 1/2026 e, na pós-graduação stricto sensu, da Portaria CAPES nº 494/2026. Cada ponto traz a fonte. A tela e o arquivo dizem que é triagem, não parecer jurídico.

## Como funciona
1. Lê os artigos com o leitor do modo de alteração (`Alterar.ler`); guia e plano numerados "1." viram artigos, e "1. DOS USOS" vira título.
2. Tira do cabeçalho o tipo de ato e a instância (plano de ensino, guia, resolução de programa, de curso, do conselho, portaria, instrução normativa), o âmbito, o fundamento, a revisão e a vigência. A pessoa pode corrigir o tipo.
3. Reconhece cada artigo como um modelo do app (semelhança de palavras) ou como texto próprio; o texto próprio ganha tema por palavras-chave (declaração, literacia, defesa oral, nota, detector...).
4. Roda a revisão do Motor sobre a norma reconstruída e, um por um, sobre cada texto próprio.
5. Acrescenta conferências da norma inteira: proibição total contra permissão, remissão a declaração ou a usos de apoio que não existem, detector que abre processo noutro artigo, nota dada pela máquina, IA entre os autores, falta de vigência.

## Baterias (congeladas antes do código)
- `bateria_parecer.js` (pública, 18 normas curtas de redação própria). Hash em `HASH_parecer.txt`.
- `bateria_parecer_turma.js` (privada: as minutas são da turma e ficam fora do repositório). 19 minutas que a turma do PRODEMA enviou em 09/12/2026 (a 20ª é cópia idêntica), gabarito escrito à mão lendo cada uma. Hash em `HASH_parecer_turma.txt`.
- `validacao_cega/cego_parecer1.js`: 10 normas em formatos que as baterias não cobrem (PDF quebrado, SEI, "Art. 1.º", portaria, instrução normativa, capítulos nomeados), expectativas escritas antes de rodar.

## Resultados
| Rodada | Pública | Turma: minutas sem falha | Turma: achados esperados | Turma: alarmes indevidos | Turma: leitura (artigos e tipo) | Cega |
|---|---|---|---|---|---|---|
| 1ª, sem ajuste | 16/18 | 12/19 | 28/33 | 1 | 17/19 | — |
| 2ª, depois de 2 correções | 18/18 | 18/19 | 33/33 | 1 | 19/19 | 7/10 na 1ª passada |
| 3ª, depois da rodada cega | 18/18 | 18/19 | 33/33 | 1 | 19/19 | 10/10 (já não é cega) |

Correções da 1ª para a 2ª: as conferências próprias do parecer eram descartadas por engano (filtro de códigos do Motor), e a "Resolução CONSEPE" citada no preâmbulo fazia ler resolução de programa como do conselho. Da rodada cega: portaria com o nome da universidade antes do título, nota "avaliada pela plataforma", detector num artigo e processo noutro, "listado entre os autores".

O único alarme indevido que resta (M19, conflito de redação) é um conflito real que o gabarito deixou de prever: a minuta permite revisão gramatical com IA e recomenda, sob pena, não usar IA "na redação de trabalhos", sem ressalva. O gabarito congelado não foi mudado.

Conferência extra: as minutas montadas com as opções recomendadas do próprio app (PPG, conselho, plano de ensino, guia, curso) passam pela triagem sem nenhum conflito. O curso era lido como programa e foi corrigido.

## Limites
- 17 das 19 minutas da turma saíram da própria Mary. Elas medem sobretudo se a triagem reconhece os modelos do app e as escolhas ruins que ele oferece. Texto escrito do zero só foi medido pela rodada cega, que acertou 7 de 10 na primeira passada.
- As regras leem padrões de texto. Redação incomum passa (ex.: nota dada por "plataforma" só foi pega depois da rodada cega).
- Falta medir em normas institucionais reais, escritas por pessoas (resoluções e portarias de universidades).
