// === Módulo Casos Clínicos - NeuroBalance Learning ===
// Entrenador de clasificación de patrones SNA

const CasosModule = {
  currentCaso: null,
  respondido: false,

  // Renderizar vista principal de casos
  renderMain(casosData, patronFiltro) {
    const patrones = ['todos', 'P1', 'P4', 'P5', 'P9', 'P10', 'P14', 'P-CRONO', 'P-GAIN', 'P-MIX'];
    const stats = SRS.getStats();
    const totalCasos = casosData.casos.length;
    stats.sin_intentar = totalCasos - stats.total_revisados;

    let html = `
      <h2 style="margin-bottom:8px">Casos Clínicos</h2>
      <p class="text-muted mb-2">Clasifica cada caso en el patrón SNA correcto</p>

      <div class="stat-grid mb-2">
        <div class="stat-card">
          <div class="stat-value">${stats.total_revisados}</div>
          <div class="stat-label">Revisados</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.dominados}</div>
          <div class="stat-label">Dominados</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.tasa_acierto}%</div>
          <div class="stat-label">Acierto</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.sin_intentar}</div>
          <div class="stat-label">Nuevos</div>
        </div>
      </div>

      <div class="card">
        <strong>Filtrar por patrón:</strong>
        <div class="btn-group mt-1">
          ${patrones.map(p => `
            <button class="btn ${patronFiltro === p ? 'btn-primary' : 'btn-outline'}"
                    style="font-size:0.8rem;padding:8px 12px"
                    onclick="window.setCasosFiltro('${p}')">
              ${p === 'todos' ? 'Todos' : p}
            </button>
          `).join('')}
        </div>
      </div>

      <div style="text-align:center;margin-top:16px">
        <button class="btn btn-primary" onclick="window.startNextCaso()">
          Siguiente caso
        </button>
      </div>
    `;

    return html;
  },

  // Renderizar un caso clínico
  renderCaso(caso) {
    this.currentCaso = caso;
    this.respondido = false;

    const p = caso.paciente;
    const hrv = caso.hrv_metricas;
    const signos = caso.otros_signos;

    let html = `
      <button class="btn btn-outline mb-2" onclick="window.navigateTo('/casos')">
        ← Volver a casos
      </button>

      <div class="card caso-card">
        <div class="card-header">
          <span style="font-size:1.5rem" aria-hidden="true">🏥</span>
          <div>
            <div class="card-title">${caso.caso_id}</div>
            <div class="card-subtitle badge badge-${this.getDifficultyColor(caso.dificultad)}">${caso.dificultad}</div>
          </div>
        </div>

        <h3 style="margin:12px 0 8px">Datos del paciente</h3>
        <p><strong>Edad:</strong> ${p.edad} años | <strong>Sexo:</strong> ${p.sexo === 'M' ? 'Masculino' : 'Femenino'}</p>
        <p><strong>Motivo de consulta:</strong> ${p.motivo_consulta}</p>

        <h4 style="margin:12px 0 6px">Antecedentes</h4>
        <ul>
          ${p.antecedentes.map(a => `<li>${a}</li>`).join('')}
        </ul>

        <h4 style="margin:12px 0 6px">Síntomas actuales</h4>
        <ul>
          ${caso.sintomas_actuales.map(s => `<li>${s}</li>`).join('')}
        </ul>

        <h3 style="margin:16px 0 8px">Métricas HRV</h3>
        <div class="caso-metricas">
          <div class="metrica-item">
            <div class="valor">${hrv.RMSSD_ms}</div>
            <div class="label">RMSSD (ms)</div>
          </div>
          <div class="metrica-item">
            <div class="valor">${hrv.SDNN_ms}</div>
            <div class="label">SDNN (ms)</div>
          </div>
          <div class="metrica-item">
            <div class="valor">${hrv.LF_HF}</div>
            <div class="label">LF/HF</div>
          </div>
          <div class="metrica-item">
            <div class="valor">${hrv.pNN50_pct}%</div>
            <div class="label">pNN50</div>
          </div>
          <div class="metrica-item">
            <div class="valor">${hrv.FC_media_lpm}</div>
            <div class="label">FC (lpm)</div>
          </div>
        </div>

        ${caso.hrv_multi_test ? `
        <h3 style="margin:16px 0 8px">Tests múltiples (patrón alternante)</h3>
        ${Object.entries(caso.hrv_multi_test).map(([testName, testData]) => `
          <div class="card" style="padding:10px;margin:6px 0;background:var(--accent-bg)">
            <strong>${testName.replace('_', ' ').toUpperCase()}</strong>
            ${testData.perfil ? `<span class="text-muted"> — ${testData.perfil}</span>` : ''}
            <div class="caso-metricas" style="margin-top:8px">
              ${testData.RMSSD_ms !== undefined ? `<div class="metrica-item"><div class="valor">${testData.RMSSD_ms}</div><div class="label">RMSSD</div></div>` : ''}
              ${testData.LF_HF !== undefined ? `<div class="metrica-item"><div class="valor">${testData.LF_HF}</div><div class="label">LF/HF</div></div>` : ''}
              ${testData.FC_media_lpm !== undefined ? `<div class="metrica-item"><div class="valor">${testData.FC_media_lpm}</div><div class="label">FC</div></div>` : ''}
            </div>
          </div>
        `).join('')}
        ` : ''}

        <h4 style="margin:12px 0 6px">Otros signos</h4>
        <table class="hrv-table">
          <tr><td><strong>PA</strong></td><td>${signos.PA_mmHg}</td></tr>
          <tr><td><strong>Peso</strong></td><td>${signos.peso_kg} kg</td></tr>
          <tr><td><strong>IMC</strong></td><td>${signos.IMC}</td></tr>
        </table>
      </div>

      <div class="card" id="clasificacion-card">
        <h3 style="margin-bottom:12px">¿Qué patrón SNA corresponde?</h3>
        <div class="patron-grid" id="patron-buttons">
          ${this.getPatronButtons()}
        </div>
      </div>

      <div id="caso-feedback" class="hidden"></div>
    `;

    return html;
  },

  // Generar botones de patrones
  getPatronButtons() {
    const patrones = [
      { id: 'P1', nombre: 'Hiperact. simpática', color: 'rojo' },
      { id: 'P4', nombre: 'Hipervagal comp.', color: 'azul' },
      { id: 'P5', nombre: 'Hipert. barorrefleja', color: 'rojo' },
      { id: 'P9', nombre: 'Simpático hipoact.', color: 'verde' },
      { id: 'P10', nombre: 'Fatiga barorrefleja', color: 'naranja' },
      { id: 'P14', nombre: 'Rigidez global', color: 'negro' },
      { id: 'P-CRONO', nombre: 'Cronodisrupción', color: 'morado' },
      { id: 'P-GAIN', nombre: 'Ganancia aument.', color: 'amarillo' },
      { id: 'P-MIX', nombre: 'Mixto inestable', color: 'gris' }
    ];

    return patrones.map(p => `
      <button class="patron-btn" data-patron="${p.id}"
              onclick="window.clasificarCaso('${p.id}')"
              aria-label="Seleccionar patrón ${p.id} ${p.nombre}">
        <span class="badge badge-${p.color}" style="display:block;margin-bottom:4px">${p.id}</span>
        <small>${p.nombre}</small>
      </button>
    `).join('');
  },

  // Procesar clasificación
  procesarClasificacion(patronSeleccionado) {
    if (this.respondido || !this.currentCaso) return;
    this.respondido = true;

    const caso = this.currentCaso;
    const correcto = patronSeleccionado === caso.patron_correcto;

    // Actualizar SRS
    SRS.updateCase(caso.caso_id, correcto);

    // Guardar en historial
    this.guardarHistorial(caso.caso_id, patronSeleccionado, correcto);

    // Marcar botones
    const buttons = document.querySelectorAll('.patron-btn');
    buttons.forEach(btn => {
      const patron = btn.dataset.patron;
      if (patron === caso.patron_correcto) {
        btn.classList.add('correct');
      } else if (patron === patronSeleccionado && !correcto) {
        btn.classList.add('incorrect');
      }
      btn.style.pointerEvents = 'none';
    });

    // Mostrar feedback
    const feedbackDiv = document.getElementById('caso-feedback');
    feedbackDiv.classList.remove('hidden');
    feedbackDiv.innerHTML = `
      <div class="card" style="border-left:5px solid ${correcto ? 'var(--success)' : 'var(--danger)'}">
        <h3 style="color:${correcto ? 'var(--success)' : 'var(--danger)'}">
          ${correcto ? '✅ ¡Correcto!' : '❌ Incorrecto'}
        </h3>
        <p><strong>Patrón correcto:</strong> ${caso.patron_correcto}</p>
        <div class="concepts-box mt-1">
          <strong>Razonamiento clínico:</strong>
          <p style="margin-top:8px">${caso.razonamiento_clinico}</p>
        </div>
        <div class="concepts-box mt-1" style="border-left-color:var(--success)">
          <strong>Tratamiento sugerido:</strong>
          <p style="margin-top:8px">${caso.tratamiento_sugerido}</p>
        </div>
        <div style="text-align:center;margin-top:16px">
          <button class="btn btn-primary" onclick="window.startNextCaso()">
            Siguiente caso
          </button>
        </div>
      </div>
    `;

    // Scroll al feedback
    feedbackDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  // Guardar en historial localStorage
  guardarHistorial(casoId, respuesta, correcto) {
    const key = 'nb_casos_historial';
    const raw = localStorage.getItem(key);
    const historial = raw ? JSON.parse(raw) : [];
    historial.push({
      casoId,
      patronRespuesta: respuesta,
      correcto,
      timestamp: new Date().toISOString()
    });
    // Mantener últimos 500 registros
    if (historial.length > 500) historial.splice(0, historial.length - 500);
    localStorage.setItem(key, JSON.stringify(historial));
  },

  getDifficultyColor(dificultad) {
    const map = { facil: 'verde', medio: 'naranja', dificil: 'rojo' };
    return map[dificultad] || 'gris';
  }
};