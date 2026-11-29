# Validação cega da ficha de validade (versão 1.5)

Cada `rodadaN.js` tem frases que as regras não tinham visto quando a rodada foi escrita, com o código esperado (ou nenhum). Rode com `node app/testes/validacao_cega/rodadaN.js app` a partir da raiz do pacote. `modelos_sem_alarme.js` cola cada texto-modelo correto do app como "dispositivo seu" e conta alarmes falsos. Resultados em `../RELATORIO_validade.md`.

## Modo de alterar norma vigente (versão 1.6)

`cego_alteracao.js`, `cego_alteracao2.js` e `cego_alteracao3.js`: três rodadas com textos colados em formatos que a bateria congelada não cobre (PDF com página e assinatura, SEI, Planalto com anotações, capítulos e seções, linha única, CRLF, "Art. 1.º"). Expectativas escritas antes de cada rodada. Rode com `node app/testes/validacao_cega/cego_alteracaoN.js app`. Resultados em `../RELATORIO_alteracao.md`.
