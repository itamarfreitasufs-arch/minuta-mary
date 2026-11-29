# Validação cega da ficha de validade (versão 1.5)

Cada `rodadaN.js` tem frases que as regras não tinham visto quando a rodada foi escrita, com o código esperado (ou nenhum). Rode com `node app/testes/validacao_cega/rodadaN.js app` a partir da raiz do pacote. `modelos_sem_alarme.js` cola cada texto-modelo correto do app como "dispositivo seu" e conta alarmes falsos. Resultados em `../RELATORIO_validade.md`.
