<?php
/**
 * CasaFácil Reviews — Rodapé Global com Links Institucionais e Transparência
 */

declare(strict_types=1);
?>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-inner">
        <div>
          <div class="footer-brand"><?= e(SITE_NAME) ?></div>
          <p class="footer-copy">
            Jornalismo independente de consumo para utilidades do lar, eletroportáteis e organização doméstica.
            Aviso de afiliados: podemos receber comissão por compras qualificadas via links externos sem custo extra para você.
          </p>
        </div>
        <ul class="footer-links">
          <li><a href="<?= e(baseUrl('pagina/sobre')) ?>">Sobre</a></li>
          <li><a href="<?= e(baseUrl('pagina/politica-editorial')) ?>">Política Editorial</a></li>
          <li><a href="<?= e(baseUrl('pagina/privacidade')) ?>">Política de Privacidade</a></li>
          <li><a href="<?= e(baseUrl('pagina/termos')) ?>">Termos de Uso</a></li>
          <li><a href="<?= e(baseUrl('pagina/contato')) ?>">Contato</a></li>
          <li><a href="<?= e(baseUrl('comparativo')) ?>">Tabela Comparativa</a></li>
        </ul>
      </div>
    </div>
  </footer>

  <script src="<?= e(baseUrl('assets/js/main.js')) ?>" defer></script>
</body>
</html>
