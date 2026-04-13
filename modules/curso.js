// === Módulo Curso - NeuroBalance Learning ===
// Renderiza módulos, lecciones y tests del curso SNA-HRV

const CursoModule = {
  // Renderizar lista de módulos
  renderModulos(data, progreso) {
    const modulos = data.modulos;
    let html = `
      <div class="welcome-hero" style="padding: 20px 0">
        <h2>Curso SNA-HRV</h2>
        <p>4 módulos con ${data.total_lecciones} lecciones para dominar el diagnóstico autonómico</p>
      </div>
    `;

    for (const mod of modulos) {
      const leccionesCompletadas = this.getLeccionesCompletadas(mod.id, progreso);
      const totalLecciones = mod.lecciones.length;
      const pct = totalLecciones > 0 ? Math.round((leccionesCompletadas / totalLecciones) * 100) : 0;
      const testScore = this.getTestScore(mod.id, progreso);

      html += `
        <div class="card" tabindex="0" role="button"
             onclick="window.navigateTo('/curso/${mod.id}')"
             onkeydown="if(event.key==='Enter') window.navigateTo('/curso/${mod.id}')">
          <div class="card-header">
            <span style="font-size:1.5rem" aria-hidden="true">${this.getModuleIcon(mod.id)}</span>
            <div style="flex:1">
              <div class="card-title">${mod.nombre}</div>
              <div class="card-subtitle">${totalLecciones} lecciones</div>
            </div>
            ${pct === 100 ? '<span class="badge badge-verde">Completado</span>' : ''}
          </div>
          <p style="color:var(--text-secondary);font-size:0.95rem;margin-bottom:12px">${mod.descripcion}</p>
          <div class="progress-bar-container" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progreso del módulo">
            <div class="progress-bar-fill ${pct === 100 ? 'complete' : ''}" style="width:${pct}%"></div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.85rem;color:var(--text-muted)">
            <span>${leccionesCompletadas}/${totalLecciones} lecciones</span>
            <span>${testScore !== null ? 'Test: ' + testScore + '%' : 'Test pendiente'}</span>
          </div>
        </div>
      `;
    }

    return html;
  },

  // Renderizar un módulo con sus lecciones
  renderModulo(modulo, progreso) {
    const leccionesCompletadas = this.getLeccionesCompletadasSet(modulo.id, progreso);

    let html = `
      <button class="btn btn-outline mb-2" onclick="window.navigateTo('/curso')">
        ← Volver a módulos
      </button>
      <h2 style="margin:16px 0 8px">${this.getModuleIcon(modulo.id)} ${modulo.nombre}</h2>
      <p class="text-muted mb-2">${modulo.descripcion}</p>
    `;

    if (modulo.podcast_drive_id) {
      html += `
        <div class="card" style="background:var(--accent-bg)">
          <strong>🎧 Podcast del módulo</strong>
          <p class="text-muted" style="font-size:0.9rem">Audio disponible desde Drive</p>
          <audio controls style="width:100%;margin-top:8px">
            <source src="https://drive.google.com/uc?id=${modulo.podcast_drive_id}" type="audio/mpeg">
            Tu navegador no soporta audio.
          </audio>
        </div>
      `;
    } else {
      html += `
        <div class="card" style="background:var(--warning-bg);border-left:4px solid var(--warning)">
          <strong>🎧 Podcast próximamente</strong>
          <p style="font-size:0.9rem;color:var(--text-secondary)">El audio de este módulo se añadirá en una futura actualización.</p>
        </div>
      `;
    }

    html += '<h3 style="margin:20px 0 12px">Lecciones</h3>';

    for (let i = 0; i < modulo.lecciones.length; i++) {
      const lec = modulo.lecciones[i];
      const completada = leccionesCompletadas.has(lec.id);

      html += `
        <div class="card" tabindex="0" role="button"
             onclick="window.navigateTo('/curso/${modulo.id}/${lec.id}')"
             onkeydown="if(event.key==='Enter') window.navigateTo('/curso/${modulo.id}/${lec.id}')">
          <div class="card-header">
            <span style="font-size:1.2rem;min-width:36px;text-align:center" aria-hidden="true">
              ${completada ? '✅' : '📖'}
            </span>
            <div>
              <div class="card-title" style="font-size:1rem">${i + 1}. ${lec.titulo}</div>
              <div class="card-subtitle">${lec.conceptos_clave.slice(0, 3).join(' · ')}</div>
            </div>
          </div>
        </div>
      `;
    }

    // Botón de test
    const testScore = this.getTestScore(modulo.id, progreso);
    html += `
      <div class="card mt-2" style="text-align:center;border:2px solid var(--accent)">
        <h3>Test del módulo</h3>
        <p class="text-muted">${testScore !== null ? 'Última puntuación: ' + testScore + '%' : '12 preguntas de opción múltiple'}</p>
        <button class="btn btn-primary mt-1" onclick="window.navigateTo('/curso/${modulo.id}/test')">
          ${testScore !== null ? 'Repetir test' : 'Hacer test'}
        </button>
      </div>
    `;

    return html;
  },

  // Renderizar lección individual
  renderLeccion(modulo, leccion, progreso) {
    const completada = this.isLeccionCompletada(leccion.id, progreso);
    // Convertir saltos de línea en párrafos
    const contenido = leccion.contenido
      .split('\n\n')
      .filter(p => p.trim())
      .map(p => {
        if (p.startsWith('### ')) return `<h3>${p.replace('### ', '')}</h3>`;
        if (p.startsWith('## ')) return `<h3>${p.replace('## ', '')}</h3>`;
        if (p.startsWith('- ')) {
          const items = p.split('\n').map(l => `<li>${l.replace(/^- /, '')}</li>`).join('');
          return `<ul>${items}</ul>`;
        }
        return `<p>${p}</p>`;
      })
      .join('');

    let html = `
      <button class="btn btn-outline mb-2" onclick="window.navigateTo('/curso/${modulo.id}')">
        ← Volver a ${modulo.nombre}
      </button>
      <h2 style="margin:16px 0">${leccion.titulo}</h2>
      <div class="lesson-content">${contenido}</div>
    `;

    if (leccion.conceptos_clave && leccion.conceptos_clave.length > 0) {
      html += `
        <div class="concepts-box">
          <strong>Conceptos clave:</strong>
          <ul style="margin-top:8px">
            ${leccion.conceptos_clave.map(c => `<li>${c}</li>`).join('')}
          </ul>
        </div>
      `;
    }

    if (leccion.ejemplos && leccion.ejemplos.length > 0) {
      html += `
        <div class="concepts-box" style="border-left-color:var(--success)">
          <strong>Ejemplos prácticos:</strong>
          <ul style="margin-top:8px">
            ${leccion.ejemplos.map(e => `<li>${e}</li>`).join('')}
          </ul>
        </div>
      `;
    }

    if (leccion.errores_comunes && leccion.errores_comunes.length > 0) {
      html += `
        <div class="errors-box">
          <strong>Errores comunes a evitar:</strong>
          <ul style="margin-top:8px">
            ${leccion.errores_comunes.map(e => `<li>${e}</li>`).join('')}
          </ul>
        </div>
      `;
    }

    html += `
      <div style="text-align:center;margin-top:24px">
        <button class="btn ${completada ? 'btn-success' : 'btn-primary'}"
                onclick="window.markLessonComplete('${leccion.id}', '${modulo.id}')">
          ${completada ? '✅ Completada' : 'Marcar como completada'}
        </button>
      </div>
      <p style="font-size:0.75rem;color:var(--text-muted);margin-top:16px;text-align:right">
        Fuente: ${leccion.fuente_nombre}
      </p>
    `;

    return html;
  },

  // Renderizar test del módulo
  renderTest(moduloId, preguntas, progreso) {
    if (!preguntas || preguntas.length === 0) {
      return '<p class="text-center text-muted">No hay preguntas disponibles para este módulo.</p>';
    }

    let html = `
      <button class="btn btn-outline mb-2" onclick="window.navigateTo('/curso/${moduloId}')">
        ← Volver al módulo
      </button>
      <h2 style="margin:16px 0">Test: ${moduloId}</h2>
      <p class="text-muted mb-2">${preguntas.length} preguntas — selecciona la respuesta correcta</p>
      <div id="quiz-container">
    `;

    for (let i = 0; i < preguntas.length; i++) {
      const q = preguntas[i];
      html += `
        <div class="quiz-question card" id="q-${q.id}">
          <p><span class="badge badge-azul">${q.nivel}</span> ${i + 1}. ${q.pregunta}</p>
          <div class="quiz-options">
            ${Object.entries(q.opciones).map(([key, val]) => `
              <div class="quiz-option" tabindex="0" role="button"
                   data-question="${q.id}" data-answer="${key}"
                   onclick="window.answerQuestion('${q.id}', '${key}')"
                   onkeydown="if(event.key==='Enter') window.answerQuestion('${q.id}', '${key}')">
                <strong>${key}.</strong> ${val}
              </div>
            `).join('')}
          </div>
          <div class="quiz-feedback hidden" id="feedback-${q.id}"></div>
        </div>
      `;
    }

    html += `
      </div>
      <div id="quiz-results" class="hidden card mt-2" style="text-align:center;border:2px solid var(--accent)">
        <h3>Resultado del test</h3>
        <div class="stat-value" id="quiz-score">0%</div>
        <p id="quiz-detail" class="text-muted"></p>
        <button class="btn btn-primary mt-2" onclick="window.navigateTo('/curso/${moduloId}')">
          Volver al módulo
        </button>
      </div>
    `;

    return html;
  },

  // Helpers de progreso
  getLeccionesCompletadas(moduloId, progreso) {
    if (!progreso || !progreso.lecciones) return 0;
    return Object.keys(progreso.lecciones).filter(k => k.startsWith(moduloId) && progreso.lecciones[k]).length;
  },

  getLeccionesCompletadasSet(moduloId, progreso) {
    const set = new Set();
    if (progreso && progreso.lecciones) {
      for (const [k, v] of Object.entries(progreso.lecciones)) {
        if (k.startsWith(moduloId) && v) set.add(k);
      }
    }
    return set;
  },

  isLeccionCompletada(leccionId, progreso) {
    return progreso && progreso.lecciones && progreso.lecciones[leccionId] === true;
  },

  getTestScore(moduloId, progreso) {
    if (!progreso || !progreso.tests || !progreso.tests[moduloId]) return null;
    return progreso.tests[moduloId].score;
  },

  getModuleIcon(id) {
    const icons = { M1: '🧠', M2: '⚡', M3: '🎯', M4: '💊' };
    return icons[id] || '📚';
  }
};