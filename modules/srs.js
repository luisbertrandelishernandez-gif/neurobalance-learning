// === SRS (Spaced Repetition System) - NeuroBalance Learning ===
// Algoritmo SM-2 simplificado para casos clínicos

const SRS = {
  // Obtener cola SRS desde localStorage
  getQueue() {
    const raw = localStorage.getItem('nb_srs_queue');
    return raw ? JSON.parse(raw) : {};
  },

  // Guardar cola
  saveQueue(queue) {
    localStorage.setItem('nb_srs_queue', JSON.stringify(queue));
  },

  // Obtener estado de un caso
  getCaseState(casoId) {
    const queue = this.getQueue();
    return queue[casoId] || {
      intervalo: 1,       // días hasta próxima revisión
      facilidad: 2.5,     // factor de facilidad (SM-2)
      repeticiones: 0,    // veces revisado
      aciertos_consecutivos: 0,
      ultimo_intento: null,
      proxima_revision: null,
      total_intentos: 0,
      total_aciertos: 0
    };
  },

  // Actualizar estado tras respuesta
  updateCase(casoId, correcto) {
    const queue = this.getQueue();
    const state = this.getCaseState(casoId);
    const ahora = new Date().toISOString();

    state.total_intentos++;
    state.ultimo_intento = ahora;

    if (correcto) {
      state.total_aciertos++;
      state.aciertos_consecutivos++;
      state.repeticiones++;

      // SM-2: incrementar intervalo
      if (state.repeticiones === 1) {
        state.intervalo = 1;
      } else if (state.repeticiones === 2) {
        state.intervalo = 3;
      } else {
        state.intervalo = Math.round(state.intervalo * state.facilidad);
      }

      // Ajustar facilidad (mínimo 1.3)
      state.facilidad = Math.max(1.3, state.facilidad + 0.1);
    } else {
      state.aciertos_consecutivos = 0;
      state.repeticiones = 0;
      state.intervalo = 1;
      state.facilidad = Math.max(1.3, state.facilidad - 0.2);
    }

    // Calcular próxima revisión
    const proxima = new Date();
    proxima.setDate(proxima.getDate() + state.intervalo);
    state.proxima_revision = proxima.toISOString();

    queue[casoId] = state;
    this.saveQueue(queue);
    return state;
  },

  // Seleccionar siguiente caso con lógica SRS
  selectNextCase(todosLosCasos, patronFiltro) {
    let casos = todosLosCasos;
    if (patronFiltro && patronFiltro !== 'todos') {
      casos = casos.filter(c => c.patron_correcto === patronFiltro);
    }

    if (casos.length === 0) return null;

    const queue = this.getQueue();
    const ahora = new Date();
    const hoy = ahora.toISOString().split('T')[0];

    // Separar casos pendientes de revisión vs nuevos
    const pendientes = [];
    const nuevos = [];
    const hechos_hoy = [];

    for (const caso of casos) {
      const state = queue[caso.caso_id];
      if (!state) {
        nuevos.push(caso);
      } else if (state.ultimo_intento && state.ultimo_intento.startsWith(hoy)) {
        hechos_hoy.push(caso);
      } else if (state.proxima_revision && new Date(state.proxima_revision) <= ahora) {
        pendientes.push(caso);
      } else if (state.aciertos_consecutivos < 3) {
        pendientes.push(caso);
      } else {
        nuevos.push(caso); // dominados pero disponibles
      }
    }

    // Prioridad: 70% pendientes fallados, 30% nuevos
    const random = Math.random();
    let pool;
    if (pendientes.length > 0 && (random < 0.7 || nuevos.length === 0)) {
      pool = pendientes;
      // Ordenar por facilidad ascendente (los más difíciles primero)
      pool.sort((a, b) => {
        const sa = queue[a.caso_id]?.facilidad || 2.5;
        const sb = queue[b.caso_id]?.facilidad || 2.5;
        return sa - sb;
      });
    } else if (nuevos.length > 0) {
      pool = nuevos;
    } else {
      pool = casos; // fallback: cualquiera
    }

    // Selección aleatoria con peso hacia los primeros (más prioritarios)
    const idx = Math.floor(Math.random() * Math.min(5, pool.length));
    return pool[idx];
  },

  // Estadísticas SRS
  getStats() {
    const queue = this.getQueue();
    const entries = Object.entries(queue);
    const dominados = entries.filter(([_, s]) => s.aciertos_consecutivos >= 3).length;
    const en_progreso = entries.filter(([_, s]) => s.total_intentos > 0 && s.aciertos_consecutivos < 3).length;
    const total_intentos = entries.reduce((sum, [_, s]) => sum + s.total_intentos, 0);
    const total_aciertos = entries.reduce((sum, [_, s]) => sum + s.total_aciertos, 0);

    return {
      total_revisados: entries.length,
      dominados,
      en_progreso,
      sin_intentar: 0, // se calcula fuera con total de casos
      total_intentos,
      total_aciertos,
      tasa_acierto: total_intentos > 0 ? Math.round((total_aciertos / total_intentos) * 100) : 0
    };
  },

  // Estadísticas por patrón
  getStatsByPattern(casos) {
    const queue = this.getQueue();
    const stats = {};

    for (const caso of casos) {
      const patron = caso.patron_correcto;
      if (!stats[patron]) {
        stats[patron] = { total: 0, intentos: 0, aciertos: 0, dominados: 0 };
      }
      stats[patron].total++;

      const state = queue[caso.caso_id];
      if (state) {
        stats[patron].intentos += state.total_intentos;
        stats[patron].aciertos += state.total_aciertos;
        if (state.aciertos_consecutivos >= 3) stats[patron].dominados++;
      }
    }

    return stats;
  },

  // Reset completo
  reset() {
    localStorage.removeItem('nb_srs_queue');
  }
};