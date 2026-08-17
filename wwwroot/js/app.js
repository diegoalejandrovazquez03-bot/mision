/**
 * App.js - Cliente JavaScript interactivo para la gestión de Personas & Sueños Profesionales
 * Conexión mediante Fetch API con el Backend ASP.NET Core C# MVC
 */

document.addEventListener('DOMContentLoaded', () => {
    // Endpoints del servidor C# API REST
    const API_BASE_URL = '/api/persons';

    // Elementos del DOM
    const tableBody = document.getElementById('persons-table-body');
    const emptyState = document.getElementById('empty-state');
    const searchInput = document.getElementById('search-input');
    const btnClearSearch = document.getElementById('btn-clear-search');
    const filterProfessionSelect = document.getElementById('filter-profession');
    
    // Estadísticas
    const statTotalPersons = document.getElementById('stat-total-persons');
    const statUniqueProfessions = document.getElementById('stat-unique-professions');
    const statLatestPerson = document.getElementById('stat-latest-person');
    const statLatestTime = document.getElementById('stat-latest-time');

    // Formulario de Registro en Hero
    const heroQuickForm = document.getElementById('hero-quick-form');
    const heroFirstNameInput = document.getElementById('hero-first-name');
    const heroLastNameInput = document.getElementById('hero-last-name');
    const heroDreamProfessionInput = document.getElementById('hero-dream-profession');

    // Modal & Formulario
    const modal = document.getElementById('person-modal');
    const personForm = document.getElementById('person-form');
    const modalTitleText = document.getElementById('modal-title-text');
    const modalIcon = document.getElementById('modal-icon');
    const personIdInput = document.getElementById('person-id');
    const firstNameInput = document.getElementById('first-name');
    const lastNameInput = document.getElementById('last-name');
    const dreamProfessionInput = document.getElementById('dream-profession');
    
    // Botones modal
    const btnOpenModal = document.getElementById('btn-open-modal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelModal = document.getElementById('btn-cancel-modal');

    // Navegación
    const pageHeading = document.getElementById('page-heading');
    const pageSubheading = document.getElementById('page-subheading');
    const navDashboard = document.getElementById('nav-dashboard');
    const navPersons = document.getElementById('nav-persons');
    const navStats = document.getElementById('nav-stats');

    // Secciones para la navegación por pestañas
    const heroWelcomeSection = document.getElementById('hero-welcome-section');
    const statsGridSection = document.getElementById('stats-grid-section');
    const personsTableSection = document.getElementById('persons-table-section');

    // Inicializar aplicación
    init();

    function init() {
        fetchPersons();
        fetchStats();
        setupEventListeners();
        switchView('dashboard');
        initAdsAndThreatSystem();
    }

    // Configuración de escuchadores de eventos
    function setupEventListeners() {
        // Formulario de Registro en el Hero Banner
        if (heroQuickForm) {
            heroQuickForm.addEventListener('submit', handleHeroFormSubmit);
        }

        // Modal Controls
        if (btnOpenModal) btnOpenModal.addEventListener('click', () => openModal());
        if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);
        if (btnCancelModal) btnCancelModal.addEventListener('click', closeModal);
        
        // Cerrar modal al hacer clic en el fondo
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        // Enviar formulario (Crear / Actualizar)
        personForm.addEventListener('submit', handleFormSubmit);

        // Búsqueda y Filtros en tiempo real
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value;
            btnClearSearch.style.display = query.length > 0 ? 'block' : 'none';
            filterAndRenderTable();
        });

        btnClearSearch.addEventListener('click', () => {
            searchInput.value = '';
            btnClearSearch.style.display = 'none';
            filterAndRenderTable();
        });

        filterProfessionSelect.addEventListener('change', () => {
            filterAndRenderTable();
        });

        // Navegación por Pestañas / Vistas
        if (navDashboard) {
            navDashboard.addEventListener('click', (e) => {
                e.preventDefault();
                switchView('dashboard');
            });
        }

        if (navPersons) {
            navPersons.addEventListener('click', (e) => {
                e.preventDefault();
                switchView('persons');
            });
        }

        if (navStats) {
            navStats.addEventListener('click', (e) => {
                e.preventDefault();
                switchView('stats');
            });
        }
    }

    function switchView(view) {
        if (view === 'dashboard') {
            setActiveNav(navDashboard);
            if (heroWelcomeSection) heroWelcomeSection.style.display = 'block';
            if (statsGridSection) statsGridSection.style.display = 'grid';
            if (personsTableSection) personsTableSection.style.display = 'none';
        } else if (view === 'persons') {
            setActiveNav(navPersons);
            if (heroWelcomeSection) heroWelcomeSection.style.display = 'none';
            if (statsGridSection) statsGridSection.style.display = 'none';
            if (personsTableSection) personsTableSection.style.display = 'block';
        } else if (view === 'stats') {
            setActiveNav(navStats);
            if (heroWelcomeSection) heroWelcomeSection.style.display = 'none';
            if (statsGridSection) statsGridSection.style.display = 'grid';
            if (personsTableSection) personsTableSection.style.display = 'block';
        }
    }

    function setActiveNav(element) {
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        element.classList.add('active');
    }

    // =========================================================================
    // Llamadas API Backend C#
    // =========================================================================

    // Obtenemos listado de personas desde la API REST en C#
    async function fetchPersons() {
        try {
            const response = await fetch(API_BASE_URL);
            if (!response.ok) throw new Error('Error al conectar con la API de C#');
            
            personsCache = await response.json();
            populateProfessionFilter(personsCache);
            filterAndRenderTable();
        } catch (error) {
            console.error('Error fetching persons:', error);
            showToast('❌ No se pudo conectar con el servidor C#', 'error');
        }
    }

    // Obtenemos estadísticas generales
    async function fetchStats() {
        try {
            const response = await fetch(`${API_BASE_URL}/stats`);
            if (!response.ok) return;

            const stats = await response.json();
            statTotalPersons.textContent = stats.totalPersons || 0;
            statUniqueProfessions.textContent = stats.uniqueProfessions || 0;

            if (stats.latestPerson) {
                statLatestPerson.textContent = `${stats.latestPerson.firstName} ${stats.latestPerson.lastName}`;
                const date = new Date(stats.latestPerson.createdAt);
                statLatestTime.textContent = `🎯 ${stats.latestPerson.dreamProfession} (${date.toLocaleDateString()})`;
            } else {
                statLatestPerson.textContent = 'Sin registros';
                statLatestTime.textContent = 'Esperando datos';
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    }

    // Guardar registro desde el Formulario Central de Bienvenida (Hero)
    async function handleHeroFormSubmit(e) {
        e.preventDefault();

        const personData = {
            firstName: heroFirstNameInput.value.trim(),
            lastName: heroLastNameInput.value.trim(),
            dreamProfession: heroDreamProfessionInput.value.trim()
        };

        if (!personData.firstName || !personData.lastName || !personData.dreamProfession) {
            showToast('Por favor completa todos los campos requeridos', 'error');
            return;
        }

        const btnSave = document.getElementById('btn-hero-save');
        if (btnSave) btnSave.disabled = true;

        try {
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(personData)
            });

            if (!response.ok) throw new Error('Error al guardar registro en C#');

            showToast('✨ Persona registrada con éxito', 'success');
            heroQuickForm.reset();
            fetchPersons();
            fetchStats();
        } catch (error) {
            console.error('Error saving person from hero form:', error);
            showToast('❌ Error al guardar el registro en la base de datos', 'error');
        } finally {
            if (btnSave) btnSave.disabled = false;
        }
    }

    // Guardar (Crear o Editar) persona en C# API
    async function handleFormSubmit(e) {
        e.preventDefault();

        const personData = {
            firstName: firstNameInput.value.trim(),
            lastName: lastNameInput.value.trim(),
            dreamProfession: dreamProfessionInput.value.trim()
        };

        if (!personData.firstName || !personData.lastName || !personData.dreamProfession) {
            showToast('Por favor completa todos los campos requeridos', 'error');
            return;
        }

        try {
            let response;
            if (isEditing) {
                const id = personIdInput.value;
                personData.id = parseInt(id);
                response = await fetch(`${API_BASE_URL}/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(personData)
                });
            } else {
                response = await fetch(API_BASE_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(personData)
                });
            }

            if (!response.ok) throw new Error('Error al procesar en el backend C#');

            showToast(isEditing ? '✓ Registro actualizado con éxito' : '✓ Persona registrada con éxito', 'success');
            closeModal();
            fetchPersons();
            fetchStats();
        } catch (error) {
            console.error('Error saving person:', error);
            showToast('❌ Error al guardar el registro en la base de datos', 'error');
        }
    }

    // Eliminar persona mediante C# API
    window.deletePerson = async function(id, name) {
        if (!confirm(`¿Estás seguro de que deseas eliminar a "${name}" de los registros?`)) {
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) throw new Error('Error al eliminar registro');

            showToast('✓ Registro eliminado correctamente', 'success');
            fetchPersons();
            fetchStats();
        } catch (error) {
            console.error('Error deleting person:', error);
            showToast('❌ No se pudo eliminar el registro', 'error');
        }
    };

    // Editar persona (Abrir modal con datos rellenados)
    window.editPerson = function(id) {
        const person = personsCache.find(p => p.id === id);
        if (!person) return;

        isEditing = true;
        personIdInput.value = person.id;
        firstNameInput.value = person.firstName;
        lastNameInput.value = person.lastName;
        dreamProfessionInput.value = person.dreamProfession;

        modalTitleText.textContent = 'Editar Registro de Persona';
        modalIcon.className = 'fa-solid fa-user-pen';

        openModal(true);
    };

    // =========================================================================
    // Renderizado UI y Filtros
    // =========================================================================

    function filterAndRenderTable() {
        const query = searchInput.value.toLowerCase().trim();
        const selectedProf = filterProfessionSelect.value.toLowerCase().trim();

        const filtered = personsCache.filter(person => {
            const fullName = `${person.firstName} ${person.lastName}`.toLowerCase();
            const prof = person.dreamProfession.toLowerCase();

            const matchesQuery = !query || fullName.includes(query) || prof.includes(query);
            const matchesProf = !selectedProf || prof === selectedProf;

            return matchesQuery && matchesProf;
        });

        renderTable(filtered);
    }

    function renderTable(persons) {
        tableBody.innerHTML = '';

        if (persons.length === 0) {
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        persons.forEach(person => {
            const tr = document.createElement('tr');

            const dateStr = new Date(person.createdAt).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            tr.innerHTML = `
                <td class="person-id">#${String(person.id).padStart(3, '0')}</td>
                <td class="person-name">
                    <i class="fa-regular fa-user" style="margin-right: 0.4rem; color: #a855f7;"></i>
                    ${escapeHtml(person.firstName)}
                </td>
                <td style="color: var(--text-secondary); font-weight: 500;">
                    ${escapeHtml(person.lastName)}
                </td>
                <td>
                    <span class="profession-badge">
                        <i class="fa-solid fa-rocket"></i>
                        ${escapeHtml(person.dreamProfession)}
                    </span>
                </td>
                <td style="color: var(--text-muted); font-size: 0.82rem;">
                    ${dateStr}
                </td>
                <td class="text-right">
                    <div class="action-btns">
                        <button class="btn-action btn-edit" onclick="editPerson(${person.id})" title="Editar persona">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="btn-action btn-delete" onclick="deletePerson(${person.id}, '${escapeHtml(person.firstName)} ${escapeHtml(person.lastName)}')" title="Eliminar persona">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;

            tableBody.appendChild(tr);
        });
    }

    function populateProfessionFilter(persons) {
        const currentValue = filterProfessionSelect.value;
        const professions = Array.from(new Set(persons.map(p => p.dreamProfession.trim()))).sort();

        filterProfessionSelect.innerHTML = '<option value="">Todas las profesiones</option>';

        professions.forEach(prof => {
            const option = document.createElement('option');
            option.value = prof;
            option.textContent = prof;
            if (prof.toLowerCase() === currentValue.toLowerCase()) {
                option.selected = true;
            }
            filterProfessionSelect.appendChild(option);
        });
    }

    // Modal Helpers
    function openModal(editMode = false) {
        if (!editMode) {
            isEditing = false;
            personForm.reset();
            personIdInput.value = '';
            modalTitleText.textContent = 'Registrar Nueva Persona';
            modalIcon.className = 'fa-solid fa-user-plus';
        }
        modal.classList.add('active');
        firstNameInput.focus();
    }

    function closeModal() {
        modal.classList.remove('active');
        personForm.reset();
        isEditing = false;
    }

    // Toast Notification System
    function showToast(message, type = 'success') {
        const toastContainer = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const iconClass = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation';
        
        toast.innerHTML = `
            <i class="${iconClass}"></i>
            <span>${message}</span>
        `;

        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>"']/g, function(m) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            }[m];
        });
    }

    // ==========================================================================
    // SISTEMA DE ANUNCIOS POPUPS INTERCALADOS Y PANTALLA DE INFORMACIÓN COMPROMETIDA
    // ==========================================================================
    let threatTimerInterval = null;
    let alarmAudioLoopInterval = null;
    let secondsLeft = 480; // 8 minutos (8 * 60 = 480 segundos)
    
    // Lista de variaciones válidas para "Génesis 1:27"
    const VALID_SECURITY_CODES = [
        'GÉNESIS 1:27', 
        'GENESIS 1:27', 
        'GÉNESIS 1 27', 
        'GENESIS 1 27',
        'GENESIS 1: 27',
        'GÉNESIS 1: 27'
    ];

    const BIBLE_VERSE_TEXT = "Y creó Dios al hombre a su imagen, a imagen de Dios lo creó; varón y hembra los creó";

    // Web Audio API Synthesizer para Sonido de Suspenso y Alarma (100% nativo)
    let audioCtx = null;

    function getAudioContext() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        return audioCtx;
    }

    function playSuspenseAlarmSound() {
        try {
            const ctx = getAudioContext();
            const now = ctx.currentTime;

            // 1. Oscilador 1: Tono grave de suspenso oscilante (Drone de suspenso)
            const droneOsc = ctx.createOscillator();
            const droneGain = ctx.createGain();
            droneOsc.type = 'sawtooth';
            droneOsc.frequency.setValueAtTime(65, now);
            droneOsc.frequency.linearRampToValueAtTime(45, now + 3.0);

            droneGain.gain.setValueAtTime(0.35, now);
            droneGain.gain.exponentialRampToValueAtTime(0.01, now + 3.5);

            droneOsc.connect(droneGain);
            droneGain.connect(ctx.destination);

            droneOsc.start(now);
            droneOsc.stop(now + 3.5);

            // 2. Oscilador 2: Pulso de Sirena de Emergencia (Beeps de alerta)
            for (let i = 0; i < 4; i++) {
                const alarmOsc = ctx.createOscillator();
                const alarmGain = ctx.createGain();

                const startTime = now + (i * 0.45);
                alarmOsc.type = 'triangle';
                alarmOsc.frequency.setValueAtTime(880, startTime);
                alarmOsc.frequency.setValueAtTime(440, startTime + 0.15);

                alarmGain.gain.setValueAtTime(0.3, startTime);
                alarmGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.38);

                alarmOsc.connect(alarmGain);
                alarmGain.connect(ctx.destination);

                alarmOsc.start(startTime);
                alarmOsc.stop(startTime + 0.38);
            }
        } catch (e) {
            console.warn('Audio API no soportado o bloqueado:', e);
        }
    }

    function playErrorPenaltySound() {
        try {
            const ctx = getAudioContext();
            const now = ctx.currentTime;

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(160, now);
            osc.frequency.linearRampToValueAtTime(60, now + 0.4);

            gain.gain.setValueAtTime(0.45, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + 0.45);
        } catch (e) {
            console.warn('Error al reproducir audio:', e);
        }
    }

    function playSalvationFanfare() {
        try {
            const ctx = getAudioContext();
            const now = ctx.currentTime;

            // Acorde armónico de triunfo y salvación
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + (idx * 0.1));

                gain.gain.setValueAtTime(0.2, now + (idx * 0.1));
                gain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now + (idx * 0.1));
                osc.stop(now + 2.5);
            });
        } catch (e) {
            console.warn('Audio error:', e);
        }
    }

    const worldCupTargetAd = {
        id: 'ad-worldcup',
        tag: '¡PREMIO MUNDIAL!',
        title: '⚽ ¡GANASTE UN BALÓN Y UN ALBÚM DEL MUNDIAL! 🏆',
        desc: '¡Felicidades fanático! Haz clic aquí para reclamar tu balón oficial de la FIFA y el álbum con paquete de estampas.',
        btnText: '¡RECLAMAR MI BALÓN Y ALBÚM AQUÍ!',
        isTarget: true
    };

    const otherAds = [
        {
            id: 'ad-iphone',
            tag: '¡OFERTA EXCLUSIVA!',
            title: '🎁 ¡GANASTE UN IPHONE 15 PRO MAX!',
            desc: '¡Felicidades! Has sido seleccionado como ganador del sorteo del mes.',
            btnText: 'RECLAMAR IPHONE AHORA',
            isTarget: false
        },
        {
            id: 'ad-cash',
            tag: '¡SORTEO REPRESS!',
            title: '💰 ¡GANASTE $500,000 PESOS EN EFECTIVO!',
            desc: 'Transferencia directa a tu cuenta bancaria lista para retirar hoy mismo.',
            btnText: 'RECLAMAR EFECTIVO',
            isTarget: false
        },
        {
            id: 'ad-travel',
            tag: '¡VIAJE GRATIS!',
            title: '✈️ ¡GANASTE UN VIAJE A CANCÚN TODO PAGADO!',
            desc: '5 días y 4 noches en resort 5 estrellas con todo incluido para 2 personas.',
            btnText: 'OBTENER BOLETOS',
            isTarget: false
        }
    ];

    let otherAdIndex = 0;
    let showTargetAdNext = false; // Alternar entre ad genérico y ad objetivo (1 a 1)

    function initAdsAndThreatSystem() {
        const adsContainer = document.getElementById('ads-container');
        const btnVerifyCode = document.getElementById('btn-verify-code');
        const securityCodeInput = document.getElementById('security-code-input');
        const btnCloseSalvation = document.getElementById('btn-close-salvation');

        if (!adsContainer) return;

        // Mostrar primer anuncio emergente después de 1 segundo
        setTimeout(() => {
            spawnNextAd();
        }, 1000);

        // Intercalar anuncios periódicamente cada 5 SEGUNDOS (5,000 ms)
        setInterval(() => {
            spawnNextAd();
        }, 5000);

        // Escuchadores de eventos para verificación de código
        if (btnVerifyCode) {
            btnVerifyCode.addEventListener('click', handleVerifyCode);
        }

        if (securityCodeInput) {
            securityCodeInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    handleVerifyCode();
                }
            });
        }

        // Cerrar pantalla de salvación y volver al panel
        if (btnCloseSalvation) {
            btnCloseSalvation.addEventListener('click', () => {
                const salvationOverlay = document.getElementById('salvation-overlay');
                if (salvationOverlay) salvationOverlay.style.display = 'none';
            });
        }
    }

    function spawnNextAd() {
        const adsContainer = document.getElementById('ads-container');
        const threatOverlay = document.getElementById('threat-overlay');
        const salvationOverlay = document.getElementById('salvation-overlay');
        
        if (!adsContainer || 
            (threatOverlay && threatOverlay.style.display === 'flex') || 
            (salvationOverlay && salvationOverlay.style.display === 'flex')) return;

        // Mantener máximo 2 anuncios simultáneos en pantalla
        if (adsContainer.children.length >= 2) {
            adsContainer.removeChild(adsContainer.firstChild);
        }

        // Determinar qué anuncio mostrar (Alternado 1 a 1: Otro ad -> Ad del Mundial -> Otro ad -> Ad del Mundial)
        let adData;
        if (showTargetAdNext) {
            adData = worldCupTargetAd;
            showTargetAdNext = false;
        } else {
            adData = otherAds[otherAdIndex];
            otherAdIndex = (otherAdIndex + 1) % otherAds.length;
            showTargetAdNext = true;
        }

        const adElement = document.createElement('div');
        adElement.className = `ad-popup ${adData.isTarget ? 'target-ad' : ''}`;
        adElement.innerHTML = `
            <button class="ad-close-btn">&times;</button>
            <span class="ad-header-tag"><i class="fa-solid fa-gift"></i> ${escapeHtml(adData.tag)}</span>
            <div class="ad-title">${escapeHtml(adData.title)}</div>
            <div class="ad-desc">${escapeHtml(adData.desc)}</div>
            <button class="ad-btn">${escapeHtml(adData.btnText)}</button>
        `;

        // Botón de cerrar individual
        const closeBtn = adElement.querySelector('.ad-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                adElement.remove();
            });
        }

        // Clic en la tarjeta de anuncio
        adElement.addEventListener('click', () => {
            if (adData.isTarget) {
                triggerThreatAlert();
                adElement.remove();
            } else {
                showToast(`Has hecho clic en: "${adData.title}". ¡Busca el premio del Mundial!`, 'error');
            }
        });

        adsContainer.appendChild(adElement);
    }

    function triggerThreatAlert() {
        const threatOverlay = document.getElementById('threat-overlay');
        const codeInput = document.getElementById('security-code-input');
        const codeFeedback = document.getElementById('code-feedback');
        
        if (!threatOverlay) return;

        // Reproducir sonido de suspenso / alarma de inmediato
        playSuspenseAlarmSound();

        // Repetir el sonido de alarma en bucle cada 3.8 segundos durante los 8 minutos
        if (alarmAudioLoopInterval) clearInterval(alarmAudioLoopInterval);
        alarmAudioLoopInterval = setInterval(() => {
            if (threatOverlay.style.display === 'flex') {
                playSuspenseAlarmSound();
            } else {
                clearInterval(alarmAudioLoopInterval);
            }
        }, 3800);

        // Resetear variables y vista
        secondsLeft = 480; // 8 minutos
        updateTimerDisplay();
        if (codeInput) codeInput.value = '';
        if (codeFeedback) {
            codeFeedback.textContent = '';
            codeFeedback.className = 'code-feedback';
        }

        threatOverlay.style.display = 'flex';
        showToast('⚠️ ¡SISTEMA INTERCEPTADO! Tu información ha sido comprometida.', 'error');

        // Iniciar temporizador de 8 minutos
        if (threatTimerInterval) clearInterval(threatTimerInterval);
        threatTimerInterval = setInterval(() => {
            secondsLeft--;
            if (secondsLeft <= 0) {
                secondsLeft = 0;
                updateTimerDisplay();
                stopAllAlarmTimers();
                handleTimeExpired();
            } else {
                updateTimerDisplay();
            }
        }, 1000);

        if (codeInput) codeInput.focus();
    }

    function stopAllAlarmTimers() {
        if (threatTimerInterval) clearInterval(threatTimerInterval);
        if (alarmAudioLoopInterval) clearInterval(alarmAudioLoopInterval);
    }

    function updateTimerDisplay() {
        const timerDisplay = document.getElementById('threat-timer-display');
        if (!timerDisplay) return;

        const minutes = Math.floor(secondsLeft / 60);
        const seconds = secondsLeft % 60;

        const formattedMins = String(minutes).padStart(2, '0');
        const formattedSecs = String(seconds).padStart(2, '0');

        timerDisplay.textContent = `${formattedMins}:${formattedSecs}`;
    }

    function normalizeCode(str) {
        if (!str) return '';
        return str
            .normalize("NFD")
            .replace(/[\u0300-\u06ff]/g, "") // Quitar acentos si aplican
            .toUpperCase()
            .trim();
    }

    function handleVerifyCode() {
        const codeInput = document.getElementById('security-code-input');
        const codeFeedback = document.getElementById('code-feedback');
        const threatCard = document.querySelector('.threat-card');
        const penaltyBadge = document.getElementById('penalty-badge');

        if (!codeInput) return;

        const enteredRaw = codeInput.value.trim();
        const enteredNormalized = normalizeCode(enteredRaw);

        if (enteredRaw === '') {
            if (codeFeedback) {
                codeFeedback.textContent = '⚠️ Ingresa el código de seguridad.';
                codeFeedback.className = 'code-feedback error';
            }
            return;
        }

        // Verificar si la entrada coincide con Génesis 1:27 o variaciones
        const isMatch = VALID_SECURITY_CODES.some(validCode => 
            normalizeCode(validCode) === enteredNormalized || enteredRaw.toUpperCase() === validCode.toUpperCase()
        );

        if (isMatch) {
            // CÓDIGO CORRECTO: DETENER ALARMA Y MOSTRAR PASAJE BÍBLICO DE GÉNESIS 1:27
            stopAllAlarmTimers();
            playSalvationFanfare();

            const threatOverlay = document.getElementById('threat-overlay');
            const salvationOverlay = document.getElementById('salvation-overlay');
            const bibleVerseText = document.getElementById('bible-verse-text');

            if (threatOverlay) threatOverlay.style.display = 'none';

            if (bibleVerseText) {
                bibleVerseText.textContent = `"${BIBLE_VERSE_TEXT}"`;
            }

            if (salvationOverlay) {
                salvationOverlay.style.display = 'flex';
            }

            showToast('✨ ¡INFORMACIÓN SALVADA! Génesis 1:27 verificado.', 'success');

        } else {
            // CÓDIGO ERRRÓNEO: DESCONTAR 30 SEGUNDOS
            secondsLeft = Math.max(0, secondsLeft - 30);
            updateTimerDisplay();

            // Reproducir sonido grave de penalización
            playErrorPenaltySound();

            // Animación de penalización y sacudida de pantalla
            if (threatCard) {
                threatCard.classList.remove('shake-penalty');
                void threatCard.offsetWidth; // Force reflow
                threatCard.classList.add('shake-penalty');
            }

            if (penaltyBadge) {
                penaltyBadge.style.display = 'block';
                setTimeout(() => {
                    penaltyBadge.style.display = 'none';
                }, 1500);
            }

            if (codeFeedback) {
                codeFeedback.textContent = '❌ CÓDIGO ERROREO: Se han descontado 30 SEGUNDOS de tu contador.';
                codeFeedback.className = 'code-feedback error';
            }

            if (secondsLeft <= 0) {
                stopAllAlarmTimers();
                handleTimeExpired();
            }
        }
    }

    function handleTimeExpired() {
        const codeFeedback = document.getElementById('code-feedback');
        const timerDisplay = document.getElementById('threat-timer-display');
        
        stopAllAlarmTimers();

        if (timerDisplay) {
            timerDisplay.textContent = '00:00';
            timerDisplay.style.color = '#ff0000';
        }

        if (codeFeedback) {
            codeFeedback.textContent = '⚠️ ¡TIEMPO AGOTADO! Tu información ha sido bloqueada permanentemente.';
            codeFeedback.className = 'code-feedback error';
        }

        showToast('❌ Tiempo agotado. Tu información ha sido comprometida.', 'error');
    }
});
