// === APP.js - Controlador principal NeuroBalance Learning ===
// SPA con router hash-based y state management

// Estado global de la app
window.appState = {
  cursoData: null,
  testsData: null,
  casosData: null,
  fichasData: null,
  papersData: null,
  progreso: null,
  currentView: 'inicio',
  casosFiltro: 'todos',
  quizAnswers: {},
  quizTotal: 0,
  loaded: false
};

// ============================================================
// Carga de datos
// ============================================================
async function loadAllData() {
  const basePath = '';
  const files = [
    { key: 'cursoData', path: 'data/curso.json' },
    { key: 'testsData', path: 'data/tests_preguntas.json' },
    { key: 'casosData', path: 'data/casos_generados.json' },
    { key: 'fichasData', path: 'data/patrones_fichas.json' },
    { key: 'papersData', path: 'data/biblioteca_papers.json' }
  ];

  const results = await Promise.allSettled(
    files.map(f => fetch(basePath + f.path).then(r => {
      if (!r.ok) throw new Error(`HTTP ${r.status} para ${f.path}`);
      return r.json();
    }))
  );

  for (let i = 0; i < files.length; i++) {
    if (results[i].status === 'fulfilled') {
      window.appState[files[i].key] = results[i].value;
    } else {
      console.warn(`Error cargando ${files[i].path}:`, results[i].reason);
    }
  }

  // Cargar progreso de localStorage
  loadProgress();
  window.appState.loaded = true;
}

// ============================================================
// Progreso - localStorage
// ============================================================
function loadProgress() {
  const raw = localStorage.getItem('nb_progreso');
  window.appState.progreso = raw ? JSON.parse(raw) : {
    lecciones: {},
    tests: {},
    ultimaVisita: null
  };
  window.appState.progreso.ultimaVisita = new Date().toISOString();
  saveProgress();
}

function saveProgress() {
  localStorage.setItem('nb_progreso', JSON.stringify(window.appState.progreso));
}

// ============================================================
// Router hash-based
// ============================================================
function getRoute() {
  const hash = window.location.hash || '#/inicio';
  return hash.replace('#', '').split('/').filter(Boolean);
}

function navigate() {
  const parts = getRoute();
  const view = parts[0] || 'inicio';

  // Actualizar nav activa
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.route === view);
  });

  renderView(parts);
}

window.navigateTo = function(path) {
  window.location.hash = path;
};

// ============================================================
// Renderizado de vistas
// ============================================================
function renderView(parts) {
  const container = document.getElementById('app-view');
  const state = window.appState;

  if (!state.loaded) {
    container.innerHTML = '<div class="loading-screen"><div class="spinner"></div><p>Cargando NeuroBalance...</p></div>';
    return;
  }

  const view = parts[0] || 'inicio';
  let html = '';

  try {
    switch (view) {
      case 'inicio':
        html = renderInicio();
        break;

      case 'curso':
        html = renderCurso(parts);
        break;

      case 'casos':
        html = renderCasos(parts);
        break;

      case 'biblioteca':
        html = renderBiblioteca();
        break;

      case 'progreso':
        html = renderProgreso();
        break;

      default:
        html = '<h2>Página no encontrada</h2><p>Usa la navegación para volver al inicio.</p>';
    }
  } catch (err) {
    console.error('Error renderizando vista:', err);
    html = `
      <div class="card" style="border-left:4px solid var(--danger)">
        <h3>Error al cargar la vista</h3>
        <p>${err.message}</p>
        <button class="btn btn-primary mt-1" onclick="window.navigateTo('/inicio')">Volver al inicio</button>
      </div>
    `;
  }

  container.innerHTML = html;
  // Scroll arriba tras navegación
  window.scrollTo(0, 0);
}

// --- Inicio ---
function renderInicio() {
  const prog = window.appState.progreso;
  const cursoData = window.appState.cursoData;
  const totalLecciones = cursoData ? cursoData.total_lecciones : 0;
  const completadas = prog && prog.lecciones ? Object.values(prog.lecciones).filter(Boolean).length : 0;
  const pctCurso = totalLecciones > 0 ? Math.round((completadas / totalLecciones) * 100) : 0;

  return `
    <div class="welcome-hero">
      <h2>Bienvenido a NeuroBalance</h2>
      <p>Tu plataforma de aprendizaje sobre el Sistema Nervioso Autónomo y la Variabilidad de la Frecuencia Cardíaca</p>

      ${pctCurso > 0 ? `
        <div class="card" style="max-width:400px;margin:16px auto">
          <strong>Tu progreso global: ${pctCurso}%</strong>
          <div class="progress-bar-container">
            <div class="progress-bar-fill ${pctCurso === 100 ? 'complete' : ''}" style="width:${pctCurso}%"></div>
          </div>
        </div>
      ` : ''}

      <div class="feature-grid">
        <div class="feature-card" tabindex="0" role="button"
             onclick="window.navigateTo('/curso')"
             onkeydown="if(event.key==='Enter') window.navigateTo('/curso')">
          <div class="feature-icon">🧠</div>
          <h3>Curso</h3>
          <p>${totalLecciones} lecciones en 4 módulos sobre SNA-HRV</p>
        </div>

        <div class="feature-card" tabindex="0" role="button"
             onclick="window.navigateTo('/casos')"
             onkeydown="if(event.key==='Enter') window.navigateTo('/casos')">
          <div class="feature-icon">🏥</div>
          <h3>Casos Clínicos</h3>
          <p>${window.appState.casosData ? window.appState.casosData.total_casos : 0} casos para practicar diagnóstico</p>
        </div>

        <div class="feature-card" tabindex="0" role="button"
             onclick="window.navigateTo('/biblioteca')"
             onkeydown="if(event.key==='Enter') window.navigateTo('/biblioteca')">
          <div class="feature-icon">📚</div>
          <h3>Biblioteca</h3>
          <p>9 fichas de patrones + papers de referencia</p>
        </div>

        <div class="feature-card" tabindex="0" role="button"
             onclick="window.navigateTo('/progreso')"
             onkeydown="if(event.key==='Enter') window.navigateTo('/progreso')">
          <div class="feature-icon">📊</div>
          <h3>Progreso</h3>
          <p>Dashboard, mapa de calor y exportación</p>
        </div>
      </div>
    </div>
  `;
}

// --- Curso ---
function renderCurso(parts) {
  const data = window.appState.cursoData;
  if (!data) return '<p class="text-center text-muted">Datos del curso no disponibles.</p>';

  const prog = window.appState.progreso;

  if (parts.length === 1) {
    return CursoModule.renderModulos(data, prog);
  }

  const moduloId = parts[1];
  const modulo = data.modulos.find(m => m.id === moduloId);
  if (!modulo) return '<p>Módulo no encontrado.</p>';

  if (parts.length === 2) {
    return CursoModule.renderModulo(modulo, prog);
  }

  if (parts[2] === 'test') {
    const testsData = window.appState.testsData;
    const preguntas = testsData && testsData.modulos && testsData.modulos[moduloId]
      ? testsData.modulos[moduloId].preguntas : [];
    window.appState.quizAnswers = {};
    window.appState.quizTotal = preguntas.length;
    return CursoModule.renderTest(moduloId, preguntas, prog);
  }

  const leccionId = parts[2];
  const leccion = modulo.lecciones.find(l => l.id === leccionId);
  if (!leccion) return '<p>Lección no encontrada.</p>';

  return CursoModule.renderLeccion(modulo, leccion, prog);
}

// --- Casos ---
function renderCasos(parts) {
  const data = window.appState.casosData;
  if (!data) return '<p class="text-center text-muted">Datos de casos no disponibles.</p>';

  if (parts.length === 1) {
    return CasosModule.renderMain(data, window.appState.casosFiltro);
  }

  const casoId = parts[1];
  const caso = data.casos.find(c => c.caso_id === casoId);
  if (!caso) return '<p>Caso no encontrado.</p>';

  return CasosModule.renderCaso(caso);
}

// --- Biblioteca ---
function renderBiblioteca() {
  return BibliotecaModule.renderMain(
    window.appState.papersData,
    window.appState.fichasData
  );
}

// --- Progreso ---
function renderProgreso() {
  return ProgresoModule.renderDashboard(
    window.appState.progreso,
    window.appState.casosData
  );
}

// ============================================================
// Acciones globales
// ============================================================

// Marcar lección como completada
window.markLessonComplete = function(leccionId, moduloId) {
  const prog = window.appState.progreso;
  prog.lecciones[leccionId] = true;
  saveProgress();
  navigate(); // re-render
};

// Responder pregunta de test
window.answerQuestion = function(questionId, answer) {
  if (window.appState.quizAnswers[questionId]) return;

  const parts = getRoute();
  const moduloId = parts[1];
  const testsData = window.appState.testsData;
  const preguntas = testsData.modulos[moduloId].preguntas;
  const question = preguntas.find(q => q.id === questionId);
  if (!question) return;

  const correcto = answer === question.respuesta_correcta;
  window.appState.quizAnswers[questionId] = { answer, correcto };

  // Marcar opciones visualmente
  const options = document.querySelectorAll(`[data-question="${questionId}"]`);
  options.forEach(opt => {
    opt.classList.add('disabled');
    if (opt.dataset.answer === question.respuesta_correcta) {
      opt.classList.add('correct');
    } else if (opt.dataset.answer === answer && !correcto) {
      opt.classList.add('incorrect');
    }
  });

  // Mostrar feedback
  const fb = document.getElementById(`feedback-${questionId}`);
  fb.classList.remove('hidden');
  fb.className = `quiz-feedback ${correcto ? 'correct' : 'incorrect'}`;
  fb.innerHTML = `<strong>${correcto ? '✅ Correcto' : '❌ Incorrecto'}</strong> — ${question.explicacion}`;

  // Verificar si se completó el test
  const answeredCount = Object.keys(window.appState.quizAnswers).length;
  if (answeredCount === window.appState.quizTotal) {
    const correctCount = Object.values(window.appState.quizAnswers).filter(a => a.correcto).length;
    const score = Math.round((correctCount / window.appState.quizTotal) * 100);

    // Guardar resultado
    window.appState.progreso.tests[moduloId] = {
      score,
      correctas: correctCount,
      total: window.appState.quizTotal,
      fecha: new Date().toISOString()
    };
    saveProgress();

    // Mostrar resultado final
    const resultsDiv = document.getElementById('quiz-results');
    resultsDiv.classList.remove('hidden');
    document.getElementById('quiz-score').textContent = score + '%';
    document.getElementById('quiz-detail').textContent =
      `${correctCount} de ${window.appState.quizTotal} respuestas correctas`;
    resultsDiv.scrollIntoView({ behavior: 'smooth' });
  }
};

// Casos clínicos
window.setCasosFiltro = function(filtro) {
  window.appState.casosFiltro = filtro;
  navigate();
};

window.startNextCaso = function() {
  const data = window.appState.casosData;
  if (!data) return;

  const caso = SRS.selectNextCase(data.casos, window.appState.casosFiltro);
  if (caso) {
    window.navigateTo('/casos/' + caso.caso_id);
  } else {
    alert('No hay más casos disponibles con el filtro actual.');
  }
};

window.clasificarCaso = function(patron) {
  CasosModule.procesarClasificacion(patron);
};

// Biblioteca
window.setBiblioTab = function(tab) {
  BibliotecaModule.currentTab = tab;
  navigate();
};

window.searchBiblio = function(term) {
  BibliotecaModule.searchTerm = term;
  // Debounce simple
  clearTimeout(window._searchTimeout);
  window._searchTimeout = setTimeout(() => navigate(), 200);
};

// Export/Import progreso
window.exportProgress = function() {
  const data = {
    progreso: window.appState.progreso,
    srs_queue: JSON.parse(localStorage.getItem('nb_srs_queue') || '{}'),
    casos_historial: JSON.parse(localStorage.getItem('nb_casos_historial') || '[]'),
    exportado: new Date().toISOString(),
    version: '1.0'
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `neurobalance-progreso-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

window.importProgress = function(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      if (data.progreso) {
        window.appState.progreso = data.progreso;
        saveProgress();
      }
      if (data.srs_queue) {
        localStorage.setItem('nb_srs_queue', JSON.stringify(data.srs_queue));
      }
      if (data.casos_historial) {
        localStorage.setItem('nb_casos_historial', JSON.stringify(data.casos_historial));
      }
      alert('Progreso importado correctamente.');
      navigate();
    } catch (err) {
      alert('Error al importar: ' + err.message);
    }
  };
  reader.readAsText(file);
};

window.resetProgress = function() {
  if (!confirm('¿Estás seguro? Se borrará todo tu progreso, historial de casos y cola SRS.')) return;
  if (!confirm('Esta acción no se puede deshacer. ¿Confirmas el reset?')) return;

  localStorage.removeItem('nb_progreso');
  localStorage.removeItem('nb_srs_queue');
  localStorage.removeItem('nb_casos_historial');
  loadProgress();
  navigate();
  alert('Progreso reseteado.');
};

// Footer export/import
document.getElementById('btn-export')?.addEventListener('click', window.exportProgress);
document.getElementById('btn-import')?.addEventListener('click', () => {
  document.getElementById('import-file')?.click();
});
document.getElementById('import-file')?.addEventListener('change', (e) => {
  window.importProgress(e.target.files[0]);
});

// ============================================================
// Tema claro/oscuro
// ============================================================
function initTheme() {
  const saved = localStorage.getItem('nb_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon(theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('nb_theme', next);
  updateThemeIcon(next);
}

function updateThemeIcon(theme) {
  const icon = document.getElementById('theme-icon');
  if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  // Actualizar aria-pressed para accesibilidad y el indicador visual CSS
  const btn = document.getElementById('btn-theme');
  if (btn) {
    btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    btn.setAttribute('aria-label',
      theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
  }
}

document.getElementById('btn-theme')?.addEventListener('click', toggleTheme);

// ============================================================
// Inicialización
// ============================================================
async function init() {
  initTheme();
  await loadAllData();
  window.addEventListener('hashchange', navigate);
  navigate();
}

init();