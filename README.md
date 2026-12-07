# Utilidades Lar — CasaFácil Reviews

Portal editorial independente de reviews, testes técnicos e tabelas comparativas de utilidades do lar, eletroportáteis e organização doméstica.

## Estrutura

- `index.php`, `artigo.php`, `comparativo.php`, `pagina.php`: páginas PHP públicas.
- `admin/`: autenticação e painel administrativo.
- `config/` e `includes/`: configuração e componentes PHP compartilhados.
- `database.sql`: estrutura e dados iniciais do MySQL.
- `src/`, `server.ts`, `vite.config.ts`: aplicação React/TypeScript e servidor Node.
- `assets/`: CSS e JavaScript do portal PHP.

## Requisitos

- PHP 8+ com PDO MySQL.
- MySQL 8+ ou compatível.
- Node.js compatível com as versões declaradas em `package.json` para executar a aplicação Vite/React.

## Instalação PHP / Hostinger

1. Crie um banco MySQL e importe `database.sql` pelo phpMyAdmin.
2. Configure as variáveis de ambiente `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS` e `APP_URL` no ambiente de hospedagem.
3. Configure `ADMIN_DEFAULT_PASS` com uma senha forte antes do primeiro acesso administrativo. O primeiro administrador é criado quando o painel inicializa e ainda não existe usuário administrador.
4. Publique os arquivos PHP e as pastas `admin/`, `assets/`, `config/` e `includes/` na hospedagem.
5. Habilite HTTPS.

## Aplicação Node / React

1. Execute `npm install`.
2. Configure `ADMIN_DEFAULT_PASS` e `SESSION_SECRET` no ambiente. Configure `GEMINI_API_KEY` se a integração Gemini for utilizada.
3. Execute `npm run dev` para desenvolvimento ou `npm run build` para gerar a versão de produção.

Não coloque arquivos `.env` reais, senhas, tokens ou credenciais no Git. O arquivo `.env.example` contém apenas valores ilustrativos.

## Segurança

O repositório não contém uma senha administrativa padrão. Defina `ADMIN_DEFAULT_PASS` por variável de ambiente antes de iniciar o sistema.
