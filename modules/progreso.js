// === Módulo Progreso - NeuroBalance Learning ===
// Dashboard de tracking + export/import + reset

const ProgresoModule = {
  // Renderizar dashboard
  renderDashboard(progreso, casosData) {
    const cursoStats = this.getCursoStats(progreso);
    const srsStats = SRS.getStats();
    const patternStats = casosData ? SRS.getStatsByPattern(casosData.casos) : {};

    if (casosData) {
      srsStats.sin_intentar = casosData.total_casos - srsStats.total_revisados;
    }

    let html = `
      <h2 style="margin-bottom:16px">Tu Progreso</h2>

      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-value">${cursoStats.porcentaje}%</div>
          <div class="stat-label">Curso completado</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${cursoStats.leccionesCompletadas}/${cursoStats.totalLecciones}</div>
          <div class="stat-label">Lecciones</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${cursoStats.testsRealizados}/4</div>
          <div class="stat-label">Tests hechos</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${srsStats.tasa_acierto}%</div>
          <div class="stat-label">Acierto casos</div>
        </div>
      </div>

      <h3 style="margin:24px 0 12px">Progreso por módulo</h3>
    `;

    // Barras de progreso por módulo
    const modulos = ['M1', 'M2', 'M3', 'M4'];
    const nombresModulos = {
      M1: 'Fundamentos SNA-HRV',
      M2: 'Fisiopatología del SNA',
      M3: 'Patrones diagnósticos',
      M4: 'Protocolos clínicos'
    };

    for (const mid of modulos) {
      const lecs = cursoStats.porModulo[mid] || { completadas: 0, total: 0 };
      const pct = lecs.total > 0 ? Math.round((lecs.completadas / lecs.total) * 100) : 0;
      const testScore = progreso && progreso.tests && progreso.tests[mid] ? progreso.tests[mid].score : null;

      html += `
        <div class="card" style="padding:14px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong>${nombresModulos[mid]}</strong>
            <span class="text-muted" style="font-size:0.85rem">${lecs.completadas}/${lecs.total}</span>
          </div>
          <div class="progress-bar-container" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-bar-fill ${pct === 100 ? 'complete' : ''}" style="width:${pct}%"></div>
          </div>
          ${testScore !== null ? `<span style="font-size:0.8rem;color:var(--text-muted)">Test: ${testScore}%</span>` : ''}
        </div>
      `;
    }

    // Mapa de calor de patrones
    html += `
      <h3 style="margin:24px 0 12px">Mapa de calor — Patrones</h3>
      <p class="text-muted mb-1" style="font-size:0.9rem">Verde = dominas, Rojo = necesitas práctica</p>
      <div class="heatmap-grid">
    `;

    const patronIds = ['P1', 'P4', 'P5', 'P9', 'P10', 'P14', 'P-CRONO', 'P-GAIN', 'P-MIX'];
    for (const pid of patronIds) {
      const st = patternStats[pid] || { total: 0, intentos: 0, aciertos: 0, dominados: 0 };
      const tasa = st.intentos > 0 ? Math.round((st.aciertos / st.intentos) * 100) : -1;
      let bgColor, textColor;

      if (tasa === -1) {
        bgColor = 'var(--bg-card)';
        textColor = 'var(--text-muted)';
      } else if (tasa >= 80) {
        bgColor = 'var(--success-bg)';
        textColor = 'var(--success)';
      } else if (tasa >= 50) {
        bgColor = 'var(--warning-bg)';
        textColor = '#e65100';
      } else {
        bgColor = 'var(--danger-bg)';
        textColor = 'var(--danger)';
      }

      html += `
        <div class="heatmap-cell" style="background:${bgColor};color:${textColor}">
          <div style="font-size:0.75rem;font-weight:800">${pid}</div>
          <div style="font-size:1.2rem;font-weight:800">${tasa >= 0 ? tasa + '%' : '—'}</div>
          <div style="font-size:0.7rem">${st.aciertos}/${st.intentos}</div>
        </div>
      `;
    }

    html += '</div>';

    // Últimos tests
    if (progreso && progreso.tests) {
      const tests = Object.entries(progreso.tests)
        .filter(([_, v]) => v.fecha)
        .sort((a, b) => new Date(b[1].fecha) - new Date(a[1].fecha))
        .slice(0, 5);

      if (tests.length > 0) {
        html += '<h3 style="margin:24px 0 12px">Últimos tests</h3>';
        for (const [mid, t] of tests) {
          html += `
            <div class="card" style="padding:12px;display:flex;justify-content:space-between;align-items:center">
              <div>
                <strong>${nombresModulos[mid] || mid}</strong>
                <div class="text-muted" style="font-size:0.8rem">${new Date(t.fecha).toLocaleDateString('es-ES')}</div>
              </div>
              <span style="font-size:1.3rem;font-weight:800;color:${t.score >= 70 ? 'var(--success)' : 'var(--danger)'}">${t.score}%</span>
            </div>
          `;
        }
      }
    }

    // Historial de casos recientes
    const historial = this.getHistorialReciente();
    if (historial.length > 0) {
      html += '<h3 style="margin:24px 0 12px">Últimos 10 casos</h3>';
      html += '<div style="overflow-x:auto"><table class="hrv-table"><thead><tr><th>Caso</th><th>Respuesta</th><th>Resultado</th><th>Fecha</th></tr></thead><tbody>';
      for (const h of historial) {
        html += `<tr>
          <td>${h.casoId}</td>
          <td>${h.patronRespuesta}</td>
          <td style="color:${h.correcto ? 'var(--success)' : 'var(--danger)'}">${h.correcto ? 'Acierto' : 'Fallo'}</td>
          <td>${new Date(h.timestamp).toLocaleDateString('es-ES')}</td>
        </tr>`;
      }
      html += '</tbody></table></div>';
    }

    // Acciones
    html += `
      <div class="card mt-3" style="text-align:center">
        <h3>Gestión de datos</h3>
        <div class="btn-group" style="justify-content:center;margin-top:12px">
          <button class="btn btn-primary" onclick="window.exportProgress()">Exportar progreso</button>
          <button class="btn btn-outline" onclick="document.getElementById('import-file-prog').click()">Importar progreso</button>
          <button class="btn btn-danger" onclick="window.resetProgress()">Reset completo</button>
        </div>
        <input type="file" id="import-file-prog" accept=".json" class="hidden"
               onchange="window.importProgress(this.files[0])">
      </div>
    `;

    return html;
  },

  // Estadísticas del curso
  getCursoStats(progreso) {
    const stats = {
      totalLecciones: 0,
      leccionesCompletadas: 0,
      testsRealizados: 0,
      porcentaje: 0,
      porModulo: {}
    };

    if (!progreso) return stats;

    // Contar lecciones (asumimos que el dato total viene del appState)
    const modulos = ['M1', 'M2', 'M3', 'M4'];
    for (const m of modulos) {
      const total = window.appState?.cursoData?.modulos?.find(mod => mod.id === m)?.lecciones?.length || 0;
      const completadas = progreso.lecciones ?
        Object.keys(progreso.lecciones).filter(k => k.startsWith(m) && progreso.lecciones[k]).length : 0;
      stats.porModulo[m] = { total, completadas };
      stats.totalLecciones += total;
      stats.leccionesCompletadas += completadas;
    }

    if (progreso.tests) {
      stats.testsRealizados = Object.keys(progreso.tests).length;
    }

    stats.porcentaje = stats.totalLecciones > 0 ?
      Math.round((stats.leccionesCompletadas / stats.totalLecciones) * 100) : 0;

    return stats;
  },

  // Historial reciente
  getHistorialReciente() {
    const raw = localStorage.getItem('nb_casos_historial');
    if (!raw) return [];
    const historial = JSON.parse(raw);
    return historial.slice(-10).reverse();
  }
};