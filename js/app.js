document.addEventListener('DOMContentLoaded', () => {
  /* ================= 1. NAVEGACIÓN SINCRONIZADA (PC + MÓVIL) ================= */
  const allTabBtns = document.querySelectorAll('.tab-btn');
  const sections = document.querySelectorAll('.section');

  allTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;

      // Sincroniza estado activo tanto en sidebar de PC como en barra inferior móvil
      allTabBtns.forEach(b => {
        b.classList.toggle('active', b.dataset.target === targetId);
      });

      sections.forEach(s => {
        s.classList.toggle('active', s.id === targetId);
      });

      // Sube suavemente al inicio al cambiar de vista en móvil
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* ================= 2. COMPARADOR DE TRANSPORTE ================= */
  const transportData = {
    auto:     { title: "Impacto Alto (Auto individual)", pct: 90, color: "#dc2626", trees: 6, savings: "S/ 0", advice: "Compartir el auto o usar bus 2 veces por semana reduciría tu huella a la mitad." },
    taxi:     { title: "Impacto Alto (Taxi / App)", pct: 80, color: "#ea580c", trees: 5, savings: "S/ 40", advice: "Combinar tramos cortos con transporte público ahorra dinero y emisiones." },
    bus:      { title: "Impacto Moderado (Bus / Corredor)", pct: 40, color: "#d97706", trees: 2, savings: "S/ 140", advice: "Buena elección: viajas de forma mucho más eficiente que en auto privado." },
    tren:     { title: "Impacto Bajo (Tren Eléctrico)", pct: 20, color: "#15803d", trees: 1, savings: "S/ 180", advice: "Excelente opción rápida y de bajas emisiones para distancias largas." },
    bici:     { title: "Impacto Casi Nulo (Bicicleta)", pct: 5,  color: "#1b6b50", trees: 0, savings: "S/ 220", advice: "¡Óptimo! Mejoras tu salud, ahorras pasajes y no generas emisiones." },
    caminata: { title: "Impacto Cero (Caminata)", pct: 2,  color: "#1b6b50", trees: 0, savings: "S/ 220", advice: "¡La opción más sostenible y saludable para distancias cortas!" }
  };

  const transportSelect = document.getElementById('transportMode');
  const travelTimeInput = document.getElementById('travelTime');
  const timeLabel = document.getElementById('timeLabel');

  function updateImpactView() {
    const mode = transportData[transportSelect.value];
    const mins = parseInt(travelTimeInput.value, 10);
    const factor = mins / 30;

    timeLabel.textContent = `${mins} min`;
    document.getElementById('impactTitle').textContent = mode.title;

    const bar = document.getElementById('impactBar');
    bar.style.width = `${Math.min(100, Math.round(mode.pct * (0.7 + factor * 0.3)))}%`;
    bar.style.backgroundColor = mode.color;

    document.getElementById('impactAdvice').textContent = mode.advice;
    document.getElementById('eqTrees').textContent = Math.max(0, Math.round(mode.trees * factor));
    document.getElementById('eqSavings').textContent = mode.savings;
  }

  transportSelect.addEventListener('change', updateImpactView);
  travelTimeInput.addEventListener('input', updateImpactView);
  updateImpactView();

  /* ================= 3. FEEDBACK VISUAL Y PREVENCIÓN DE DUPLICADOS ================= */
  const saveTripBtn = document.getElementById('saveTripBtn');
  const tripFeedback = document.getElementById('tripFeedback');

  saveTripBtn.addEventListener('click', () => {
    tripFeedback.style.display = 'block';
    saveTripBtn.textContent = '✓ Viaje registrado hoy';
    saveTripBtn.disabled = true;
    saveTripBtn.style.opacity = '0.7';
  });

  /* ================= 4. CATÁLOGO DE ACCIONES Y METAS PERSONALES ================= */
  const actionsCatalog = [
    { id: 1, title: "Llevar botella reutilizable al campus", impact: "Alto impacto (evita 20 botellas/mes)", cost: "Ahorra S/ 50/mes", tags: ["gratis", "alto", "rapido"] },
    { id: 2, title: "Cambiar bus por bicicleta 2 días a la semana", impact: "Muy alto impacto", cost: "Ahorra S/ 35/mes", tags: ["gratis", "alto"] },
    { id: 3, title: "Desconectar cargadores y regletas al salir", impact: "Impacto medio", cost: "Ahorra S/ 18/mes en luz", tags: ["gratis", "rapido"] },
    { id: 4, title: "Elegir menú vegetariano 1 o 2 veces por semana", impact: "Alto impacto", cost: "Compatible con menú universitario", tags: ["alto", "rapido"] },
    { id: 5, title: "Imprimir apuntes solo a doble cara o usar PDF", impact: "Impacto medio", cost: "Ahorra S/ 25/ciclo", tags: ["gratis", "rapido"] }
  ];

  const selectedGoals = new Set();

  function renderActions(filter = 'all') {
    const container = document.getElementById('actionsList');
    container.innerHTML = '';

    const filtered = filter === 'all'
      ? actionsCatalog
      : actionsCatalog.filter(a => a.tags.includes(filter));

    filtered.forEach(action => {
      const isSelected = selectedGoals.has(action.id);
      const div = document.createElement('div');
      div.className = 'action-card';
      div.innerHTML = `
        <div>
          <strong>${action.title}</strong>
          <div class="action-meta">🌿 ${action.impact} &nbsp;|&nbsp; 💰 ${action.cost}</div>
        </div>
        <button class="btn-goal ${isSelected ? 'selected' : ''}" data-id="${action.id}">
          ${isSelected ? '✓ En mis metas' : '+ Elegir meta'}
        </button>
      `;
      container.appendChild(div);
    });
  }

  function renderMyGoals() {
    const container = document.getElementById('myGoalsContainer');
    document.getElementById('goalCountDesktop').textContent = selectedGoals.size;
    document.getElementById('goalCountMobile').textContent = selectedGoals.size;

    if (selectedGoals.size === 0) {
      container.innerHTML = '<p class="muted-text">Aún no has seleccionado metas. Ve a "Acciones a tu Medida" para elegir las que se adapten a ti.</p>';
      return;
    }

    container.innerHTML = '';
    actionsCatalog.filter(a => selectedGoals.has(a.id)).forEach(goal => {
      const div = document.createElement('div');
      div.className = 'action-card';
      div.innerHTML = `
        <div>
          <strong>${goal.title}</strong>
          <div class="action-meta">Meta elegida por ti &nbsp;|&nbsp; ${goal.cost}</div>
        </div>
        <button class="btn-goal selected" data-id="${goal.id}">Quitar</button>
      `;
      container.appendChild(div);
    });
  }

  function handleGoalToggle(e) {
    const btn = e.target.closest('.btn-goal');
    if (!btn) return;

    const id = parseInt(btn.dataset.id, 10);
    if (selectedGoals.has(id)) {
      selectedGoals.delete(id);
    } else {
      selectedGoals.add(id);
    }

    const activeFilter = document.querySelector('.filter-chip.active').dataset.filter;
    renderActions(activeFilter);
    renderMyGoals();
  }

  document.getElementById('actionsList').addEventListener('click', handleGoalToggle);
  document.getElementById('myGoalsContainer').addEventListener('click', handleGoalToggle);

  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderActions(chip.dataset.filter);
    });
  });

  renderActions();

  /* ================= 5. MODAL DE PRIVACIDAD (PC Y MÓVIL) ================= */
  const modal = document.getElementById('privacyModal');
  const openModal = () => { modal.style.display = 'flex'; };
  const closeModal = () => { modal.style.display = 'none'; };

  document.getElementById('openPrivacy').addEventListener('click', openModal);
  document.getElementById('openPrivacyMobile').addEventListener('click', openModal);
  document.getElementById('closePrivacy').addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
});