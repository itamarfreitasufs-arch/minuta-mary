# Relatório: ficha de validade e técnica da LC nº 95/1998 (versão 1.5, 29/11/2026)

Origem: observação da advogada Clara, "uma lei tecnicamente bem redigida não é, necessariamente, uma lei constitucionalmente válida", com indicação da LC nº 95/1998 (arts. 7º a 11) e da Constituição (arts. 22, 24, 30, 59 e 61).

## 1. Bateria congelada

`bateria_validade.js`, 35 casos (27 na trilha superior, 8 na básica). O hash foi gravado em `HASH_validade.txt` antes da primeira rodada. Cada vício tem um par correto, que não pode ser acusado (controle de falso positivo).

| Versão | Superior | Básica | Total |
| --- | --- | --- | --- |
| 1.4 (v18) | 12/27 | 4/8 | 16/35 (só os controles e a revogação genérica) |
| 1.5 (v19) | 27/27 | 8/8 | 35/35 |

As baterias antigas mantêm o resultado da v18: superior 26/27, básica 25/27, sala de aula 14/14. As falhas são as mesmas, defeitos do próprio teste já registrados no README.

## 2. Validação cega

Para medir o que a bateria não mede (frases que as regras nunca viram), cada rodada usou frases novas, rotuladas antes de rodar. Depois de cada rodada as regras foram ajustadas, e a rodada seguinte trouxe frases novas. O número que vale é o da primeira execução de cada rodada.

| Rodada | Vícios achados (sensibilidade) | Alertas certos (precisão) | Casos corretos sem alerta |
| --- | --- | --- | --- |
| 1 | 12 de 18 (67%) | 55% | 4 de 6 |
| 2 | 4 de 14 (29%) | 100% | 6 de 6 |
| 3 | 8 de 14 (57%) | 67% | 6 de 9 |
| 4 | 10 de 14 (71%) | 100% | 10 de 10 |
| 5 (final) | 13 de 15 (87%) | 100% | 11 de 11 |

Depois dos ajustes, as cinco rodadas passam inteiras, com uma ressalva: na rodada 1, a regra de siglas acusa "CONSEPE" e "MEC" sem explicação. A LC nº 95/1998 (art. 11, II, e) pede a explicação na primeira referência, e o alerta foi mantido. Dois rótulos foram corrigidos depois da rodada 1 e da rodada 2, porque estavam errados: vedar o envio de dados pessoais a ferramentas de IA protege direitos e não é vício.

## 3. Alarmes falsos sobre os modelos do app

Os 333 textos-modelo corretos das três trilhas, colados como "dispositivo seu" em cada instância onde cabem, deram 1 alerta (0,3%): a Pró-Reitoria vedando aos membros de banca inserir trabalho inédito em IA recebe o aviso de indicar a norma que regulamenta. O aviso é defensável e foi mantido.

## 4. Limites

- As regras são fixas e sem IA. Elas acham padrões conhecidos de vício. Frases muito diferentes das testadas podem passar sem alerta.
- A medida é de um só redator de casos. Recomenda-se uma rodada cega escrita por outra pessoa, de preferência da área jurídica.
- Iniciativa e rito dependem do regimento local, que o app não lê: ele só pergunta e lembra.
- Falta o modo de alterar norma vigente (LC nº 95/1998, art. 12).

Como reproduzir: `node app/testes/rodar_node.js app` e `node app/testes/validacao_cega/rodadaN.js app` (N de 1 a 5).
