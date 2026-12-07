/**
 * CasaFácil Reviews — Vanilla JS (/assets/js/main.js)
 * Controle do menu responsivo, filtros da tabela comparativa e busca em tempo real.
 */
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var collapse = document.getElementById('nav-collapse');
  var pills = document.querySelectorAll('.compare-filters__pills .category-pill');
  var rows = document.querySelectorAll('#compare-table tbody tr');
  var countEl = document.getElementById('compare-count');
  var searchInput = document.getElementById('search-compare');

  if (toggle && collapse) {
    toggle.addEventListener('click', function () {
      var isOpen = collapse.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  var activeFilter = 'todos';

  function applyFilters() {
    if (!rows.length) return;
    var query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    var visible = 0;

    rows.forEach(function (row) {
      var tags = row.getAttribute('data-tags') || '';
      var text = (row.textContent || '').toLowerCase();
      var matchTag = activeFilter === 'todos' || tags.indexOf(activeFilter) !== -1;
      var matchQuery = !query || text.indexOf(query) !== -1;
      var show = matchTag && matchQuery;
      row.setAttribute('style', show ? '' : 'display:none');
      if (show) visible += 1;
    });

    if (countEl) {
      countEl.textContent = 'Exibindo ' + visible + ' de ' + rows.length + ' modelos testados';
    }
  }

  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      pills.forEach(function (p) {
        p.classList.remove('category-pill--active');
      });
      pill.classList.add('category-pill--active');
      activeFilter = pill.getAttribute('data-filter') || 'todos';
      applyFilters();
    });
  });

  if (searchInput && rows.length) {
    searchInput.addEventListener('input', applyFilters);
  }
})();
