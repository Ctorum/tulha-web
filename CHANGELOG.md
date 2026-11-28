# Changelog

## 2026-11-28

- Autenticação e onboarding de tulha: login/cadastro, criar ou entrar numa tulha por código de convite, gerenciamento de membros em `/tulha`, guarda de rota em `AppShell`.
- Corrigido um crash que atingia todo visitante sem sessão salva (incógnito, aparelho novo): `AppShell` renderizava a página da rota atual fora do `<PantryProvider>` antes do redirecionamento pro login acontecer.
- Cache da despensa e fila de sincronização agora são limpos no logout/saída da tulha, evitando vazar dado de uma conta pra outra no mesmo aparelho.
- Botão "Adicionar" da barra inferior corrigido de um desalinhamento visível (faltava `width: 100%`).
- Busca de ingrediente no formulário de adicionar item redesenhada: lista de resultados de verdade (filtra por nome e apelido) no lugar do `<datalist>` nativo, que era inconsistente no mobile e não buscava por apelido.
- Tokens de API em `/tulha`: cada pessoa gera seu próprio token pessoal (revogável, igual GitHub/Stripe) pra conectar o Tulha a outras ferramentas — o valor bruto só aparece uma vez, na hora da criação.
