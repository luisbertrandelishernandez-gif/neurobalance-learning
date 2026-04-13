// === Módulo Biblioteca - NeuroBalance Learning ===
// Papers de referencia + Fichas rápidas de patrones SNA

const BibliotecaModule = {
  currentTab: 'fichas',
  searchTerm: '',

  // Renderizar vista principal
  renderMain(papersData, fichasData) {
    let html = `
      <h2 style="margin-bottom:12px">Biblioteca</h2>

      <div class="tabs">
        <button class="tab-btn ${this.currentTab === 'fichas' ? 'active' : ''}"
                onclick="window.setBiblioTab('fichas')">
          Fichas Patrones
        </button>
        <button class="tab-btn ${this.currentTab === 'papers' ? 'active' : ''}"
                onclick="window.setBiblioTab('papers')">
          Papers
        </button>
      </div>

      <input type="search" class="search-box" placeholder="Buscar..."
             value="${this.searchTerm}"
             oninput="window.searchBiblio(this.value)"
             aria-label="Buscar en biblioteca">
    `;

    if (this.currentTab === 'fichas') {
      html += this.renderFichas(fichasData);
    } else {
      html += this.renderPapers(papersData);
    }

    return html;
  },

  // Renderizar fichas de patrones
  renderFichas(fichasData) {
    if (!fichasData || !fichasData.fichas) return '<p class="text-muted">No hay fichas disponibles.</p>';

    let fichas = fichasData.fichas;
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      fichas = fichas.filter(f =>
        f.nombre.toLowerCase().includes(term) ||
        f.id.toLowerCase().includes(term) ||
        f.perfil.toLowerCase().includes(term) ||
        f.sintomas_tipicos.some(s => s.toLowerCase().includes(term))
      );
    }

    let html = '';
    for (const ficha of fichas) {
      const colorMap = {
        rojo: '#e53935', azul: '#1e88e5', verde: '#43a047',
        naranja: '#fb8c00', negro: '#37474f', morado: '#8e24aa',
        amarillo: '#f9a825', gris: '#78909c'
      };
      const color = colorMap[ficha.color] || '#666';

      html += `
        <div class="card ficha-card" style="border-top:5px solid ${color}">
          <div class="card-header">
            <span style="font-size:1.5rem">${ficha.emoji}</span>
            <div>
              <div class="card-title">${ficha.id} — ${ficha.nombre}</div>
              <div class="card-subtitle">${ficha.perfil}</div>
            </div>
          </div>

          <details>
            <summary style="cursor:pointer;font-weight:600;padding:8px 0">Ver ficha completa</summary>

            <h4 style="margin:12px 0 6px">Criterios HRV</h4>
            <div class="caso-metricas">
              ${ficha.criterios_numericos_clave.map(c => `
                <div class="metrica-item">
                  <div class="valor" style="font-size:0.9rem">${c.condicion}</div>
                  <div class="label">${c.metrica}</div>
                </div>
              `).join('')}
            </div>

            <h4 style="margin:12px 0 6px">Síntomas típicos</h4>
            <ul>
              ${ficha.sintomas_tipicos.map(s => `<li>${s}</li>`).join('')}
            </ul>

            <h4 style="margin:12px 0 6px">Prueba determinante</h4>
            <p style="background:var(--accent-bg);padding:10px;border-radius:6px">${ficha.prueba_determinante}</p>

            <h4 style="margin:12px 0 6px">Tratamiento</h4>
            <ul>
              ${ficha.tratamiento_principal.map(t => `<li>${t}</li>`).join('')}
            </ul>

            <h4 style="margin:12px 0 6px">Diagnóstico diferencial</h4>
            <p style="background:var(--warning-bg);padding:10px;border-radius:6px;font-size:0.9rem">
              ${ficha.diagnostico_diferencial}
            </p>

            <h4 style="margin:12px 0 6px">Indicadores de mejoría</h4>
            <ul>
              ${ficha.indicadores_mejoria.map(i => `<li>${i}</li>`).join('')}
            </ul>

            <p class="text-muted" style="font-size:0.8rem;margin-top:8px">
              Bloque terapéutico: ${ficha.bloque_terapeutico}
            </p>
          </details>
        </div>
      `;
    }

    if (fichas.length === 0) {
      html = '<p class="text-center text-muted">No se encontraron fichas con ese término.</p>';
    }

    return html;
  },

  // Renderizar papers
  renderPapers(papersData) {
    if (!papersData || !papersData.papers) return '<p class="text-muted">No hay papers disponibles.</p>';

    let papers = papersData.papers;
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      papers = papers.filter(p =>
        p.titulo.toLowerCase().includes(term) ||
        p.autores.some(a => a.toLowerCase().includes(term)) ||
        p.resumen.toLowerCase().includes(term) ||
        p.conceptos_relacionados.some(c => c.toLowerCase().includes(term))
      );
    }

    let html = '';
    if (papersData.estado === 'SEMILLA') {
      html += `
        <div class="card" style="background:var(--warning-bg);border-left:4px solid var(--warning)">
          <strong>Biblioteca en fase semilla</strong>
          <p style="font-size:0.9rem">Contiene papers de referencia fundamentales. Se ampliará con importación desde Drive cuando MOT-002 esté operativo.</p>
        </div>
      `;
    }

    for (const paper of papers) {
      html += `
        <div class="card">
          <div class="card-title" style="font-size:1rem">${paper.titulo}</div>
          <p class="card-subtitle">${paper.autores.join(', ')} (${paper.anio})</p>
          <p style="font-size:0.85rem;color:var(--text-muted)">${paper.revista}</p>
          <details style="margin-top:8px">
            <summary style="cursor:pointer;color:var(--accent);font-weight:600">Ver resumen</summary>
            <p style="margin-top:8px;font-size:0.95rem">${paper.resumen}</p>
            <div class="btn-group mt-1">
              ${paper.conceptos_relacionados.map(c => `<span class="badge badge-azul">${c}</span>`).join('')}
            </div>
            ${paper.url_original ? `<a href="${paper.url_original}" target="_blank" rel="noopener" class="btn btn-outline mt-1" style="font-size:0.85rem">Ver paper original</a>` : ''}
          </details>
        </div>
      `;
    }

    if (papers.length === 0) {
      html += '<p class="text-center text-muted">No se encontraron papers con ese término.</p>';
    }

    return html;
  }
};