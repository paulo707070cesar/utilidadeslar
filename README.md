# CasaFácil Reviews

Portal editorial de reviews e guias de compra para utilidades domésticas. A versão recomendada para hospedagem compartilhada utiliza **PHP 8.2+ e MySQL/MariaDB**. React/Vite/Express permanece no repositório como implementação alternativa e não é necessário para executar a versão PHP.

## Instalação na Hostinger

1. Crie um banco MySQL e usuário no hPanel e conceda todos os privilégios.
2. Importe `database.sql` pelo phpMyAdmin, selecionando antes o banco criado.
3. Envie os arquivos PHP e as pastas `admin`, `assets`, `config`, `includes` e `src/assets/images` para a pasta do domínio.
4. Copie `config/database.local.php.example` para `config/database.local.php` e preencha as credenciais e a URL final. O arquivo real é ignorado pelo Git.
5. Ative SSL/HTTPS no hPanel.
6. Crie o primeiro administrador conforme instruções abaixo.
7. Teste home, categorias, artigos, comparativo, páginas institucionais e painel.

## Configuração do banco

`config/database.local.php` deve retornar:

```php
<?php
return [
 'APP_URL' => 'https://seu-dominio.com.br',
 'DB_HOST' => 'localhost',
 'DB_NAME' => 'nome_do_banco',
 'DB_USER' => 'usuario_do_banco',
 'DB_PASS' => 'senha_do_banco',
];
```

Não envie esse arquivo ao GitHub.

## Primeiro administrador

Não existe mais criação automática de usuário/senha padrão. Gere um hash com PHP:

```bash
php -r "echo password_hash('SUA_SENHA_FORTE', PASSWORD_DEFAULT), PHP_EOL;"
```

Depois execute no phpMyAdmin, substituindo os valores:

```sql
INSERT INTO usuarios_admin (email, nome, senha_hash)
VALUES ('seu-email@dominio.com', 'Administrador', 'COLE_AQUI_O_HASH_GERADO');
```

Acesse `/admin/login.php`.

## Antes de publicar

Os artigos, notas, autores, preços, links de afiliados e alegações de testes incluídos no banco são demonstrativos. Verifique e substitua por dados reais antes de apresentar como avaliações realizadas. Configure `APP_URL` para o domínio final e faça backup antes de atualizações.

A aplicação Node/Express não é necessária para executar a versão PHP em hospedagem compartilhada.
