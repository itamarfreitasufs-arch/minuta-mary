# Minuta, Mary! — Writing AI policies | Escola de legisladores

> **Versão em teste (1.8.2, 15 de dezembro de 2026).** Novas versões podem sair a qualquer momento. Avise se algo não servir à sua instituição.

Protocolo de **Itamar Freitas** (Universidade Federal de Sergipe), preparado com assistência de IA.

Uma escola de legisladores para escrever normas sobre uso de IA na educação, com base na Resolução CNE/CP nº 1/2026 e, na pós-graduação stricto sensu, na Portaria CAPES nº 494/2026. Quatro trilhas: educação básica ou superior, para a instituição ou para a sala de aula. O app funciona sem IA, com regras locais: nada do que você escreve sai do aparelho. A minuta é apoio educacional, sem valor jurídico, para revisão pela instância competente.

[App publicado](https://iaeduca.online/mary/). Pode ser instalado no celular, sem loja: abra o endereço e use "Instalar no celular", no rodapé.

## Como usar e testar

Abra `app/index.html` no navegador ou sirva a pasta `app/` em qualquer servidor estático. Veja [COMO_USAR.md](COMO_USAR.md).

Baterias congeladas (o hash de cada uma está em `app/testes/HASH*.txt`):

- `app/testes/index.html`: educação superior. Esperado **26/27**; a falha 27 é defeito do próprio teste, conforme [RELATORIO_rodada1.txt](app/testes/RELATORIO_rodada1.txt).
- `app/testes/basica.html`: educação básica, instituição. Esperado **25/27**; as falhas 01 e 23 vêm do mesmo defeito do teste (a busca por "a a " acha "revista a cada").
- `app/testes/basica_aula.html`: educação básica, sala de aula. Esperado **14/14**.
- `app/testes/validade.html`: validade e técnica da LC nº 95/1998, nas trilhas superior e básica. Esperado **27/27** e **8/8**.
- `app/testes/bateria_alteracao.js` e `app/testes/bateria_turma.js`: esperado **26/26** e **23/23**.
- `app/testes/bateria_capes.js`: Portaria CAPES nº 494/2026 na pós-graduação. Esperado **22/22**.
- `app/testes/bateria_capes_regressao.js` e `bateria_capes_regressao2.js`: conflitos achados no teste da 1.8.1. Esperado **5/6** e **4/4**; a falha R06 é defeito do próprio teste (usa a opção de publicações anterior à correção da 1.8.2).

Sem navegador: `node app/testes/rodar_node.js app` roda todas as baterias. A validação cega está em `app/testes/validacao_cega/`.

## Estrutura

- `app/`: interface e motor; `dados/conteudo.js` (superior), `dados/basica.js` (escola, rede, secretaria, conselho de educação), `dados/basica_aula.js` (professor da educação básica) e `dados/casos.js`.
- `app/testes/`: baterias congeladas, hashes e relatórios; `cobertura/` (superior) e `cobertura_basica/` (534 dúvidas da educação básica) contêm os resumos.
- `protocolo.md`: fundamentos, método e limites.
- Raiz: documentação, licenças, citação e arquivos de integridade.

## Licença e citação

© 2026 Itamar Freitas. Código sob MIT; textos e dados autorais sob CC BY 4.0. Trechos de terceiros conservam seu regime próprio. Veja [LICENSE.md](LICENSE.md), [AVISOS_DE_TERCEIROS.md](AVISOS_DE_TERCEIROS.md) e [CITATION.cff](CITATION.cff) para citar.

## Agradecimento

A ficha de validade da versão 1.5 nasceu da observação da advogada Clara: uma norma bem redigida não é, por isso, válida. Ela indicou a LC nº 95/1998 e os arts. 22, 24, 30, 59 e 61 da Constituição. Do mesmo pedido veio, na versão 1.6, o modo de alterar uma norma que já existe (LC nº 95/1998, art. 12).

## Limites

Versão em teste. As trilhas da educação básica são as mais novas. A revisão automática detecta defeitos conhecidos e não garante correção jurídica ou integral do texto. A ficha de validade usa regras fixas, sem IA: na validação cega, achou 87% dos vícios em frases que nunca tinha visto, sem alarme falso, mas não substitui a leitura de um jurista. O modo de alterar norma vigente lê a cópia colada por regras fixas: confira a leitura e o texto compilado antes de levar. O arquivo baixado é um `.docx` (abre no Word e no Google Docs). Firefox, Safari do iPhone e celular físico em rede lenta não foram testados. O acervo completo não integra o pacote.

Confira a integridade com `python verificar_integridade.py`.
