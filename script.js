/*
 * CareCloud - Healthcare Cloud Mini Project Demo
 * -------------------------------------------------
 * This is a front-end teaching simulator, not a real cloud service.
 * All application data is saved in the browser's localStorage.
 * The cloud connection, upload, sync and encryption labels are simulated.
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'carecloud_healthcare_demo_v1';
  const DOCTORS = [
    'Dr. Priya Sharma',
    'Dr. Rahul Menon',
    'Dr. Nikhil Rao',
    'Dr. Aditi Shah'
  ];

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  let selectedRole = 'Doctor';
  let currentUser = null;
  let activePage = 'dashboard';
  let syncTimer = null;
  let currentUploadId = null;
  let lastToastTimer = null;

  const todayISO = () => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  };

  const shiftDate = (days) => {
    const date = new Date(`${todayISO()}T12:00:00`);
    date.setDate(date.getDate() + days);
    return toISODate(date);
  };

  const toISODate = (date) => {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  };

  const makeId = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('');
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);
  const prettyDate = (iso) => {
    if (!iso) return 'Not set';
    const date = new Date(`${iso}T12:00:00`);
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  };
  const prettyTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(date);
  };
  const relativeTime = (iso) => {
    if (!iso) return 'Recently';
    const difference = Math.max(0, Date.now() - new Date(iso).getTime());
    const minutes = Math.floor(difference / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hr ago`;
    return `${Math.floor(hours / 24)} day ago`;
  };

  function createInitialData() {
    const now = new Date().toISOString();
    const patients = [
      { id: makeId('pt'), name: 'Asha Rao', age: 32, disease: 'Asthma', status: 'Stable', createdAt: now, createdBy: 'CareCloud Demo', syncStatus: 'synced' },
      { id: makeId('pt'), name: 'Rohan Mehta', age: 58, disease: 'Type 2 Diabetes', status: 'Monitoring', createdAt: now, createdBy: 'CareCloud Demo', syncStatus: 'synced' },
      { id: makeId('pt'), name: 'Meera Nair', age: 45, disease: 'Hypertension', status: 'Stable', createdAt: now, createdBy: 'CareCloud Demo', syncStatus: 'synced' },
      { id: makeId('pt'), name: 'Arjun Das', age: 12, disease: 'Seasonal Allergy', status: 'Stable', createdAt: now, createdBy: 'CareCloud Demo', syncStatus: 'synced' }
    ];
    const appointments = [
      { id: makeId('ap'), patient: 'Asha Rao', doctor: DOCTORS[0], date: todayISO(), time: '10:30', status: 'Scheduled', createdAt: now, createdBy: 'CareCloud Demo', syncStatus: 'synced' },
      { id: makeId('ap'), patient: 'Meera Nair', doctor: DOCTORS[1], date: todayISO(), time: '12:00', status: 'Scheduled', createdAt: now, createdBy: 'CareCloud Demo', syncStatus: 'synced' },
      { id: makeId('ap'), patient: 'Rohan Mehta', doctor: DOCTORS[0], date: shiftDate(2), time: '09:30', status: 'Scheduled', createdAt: now, createdBy: 'CareCloud Demo', syncStatus: 'synced' },
      { id: makeId('ap'), patient: 'Arjun Das', doctor: DOCTORS[2], date: shiftDate(-1), time: '15:00', status: 'Scheduled', createdAt: now, createdBy: 'CareCloud Demo', syncStatus: 'synced' },
      { id: makeId('ap'), patient: 'Asha Rao', doctor: DOCTORS[3], date: shiftDate(-3), time: '11:15', status: 'Scheduled', createdAt: now, createdBy: 'CareCloud Demo', syncStatus: 'synced' }
    ];
    return {
      patients,
      appointments,
      activities: [
        { id: makeId('act'), text: 'Sample patient records loaded', at: now, actor: 'CareCloud Demo', role: 'System' },
        { id: makeId('act'), text: 'Cloud workspace initialised', at: now, actor: 'CareCloud Demo', role: 'System' }
      ],
      cloudOnline: true,
      lastSyncAt: now
    };
  }

  function loadData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const initial = createInitialData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(saved);
      if (!parsed || !Array.isArray(parsed.patients) || !Array.isArray(parsed.appointments)) {
        throw new Error('Stored demo data is not valid.');
      }
      parsed.activities = Array.isArray(parsed.activities) ? parsed.activities : [];
      parsed.cloudOnline = parsed.cloudOnline !== false;
      parsed.lastSyncAt = parsed.lastSyncAt || new Date().toISOString();
      return parsed;
    } catch (error) {
      console.warn('CareCloud storage could not be read. Starting with sample data.', error);
      const initial = createInitialData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
  }

  let data = loadData();

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Unable to save CareCloud data:', error);
      showToast('Browser storage is full or unavailable. Remove some sample records and try again.');
      return false;
    }
  }

  function addActivity(text) {
    data.activities.unshift({
      id: makeId('act'), text, at: new Date().toISOString(),
      actor: currentUser?.name || 'CareCloud Demo', role: currentUser?.role || 'System'
    });
    data.activities = data.activities.slice(0, 30);
    saveData();
  }

  function showToast(message) {
    const region = $('#toastRegion');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-symbol">✓</span><span>${escapeHTML(message)}</span>`;
    region.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3400);
  }

  function setPage(page) {
    const allowed = ['dashboard', 'patients', 'appointments', 'sync', 'benefits'];
    if (!allowed.includes(page)) return;
    activePage = page;
    $$('.page-section').forEach((section) => section.classList.toggle('hidden', section.id !== `page-${page}`));
    $$('.nav-link').forEach((button) => button.classList.toggle('active', button.dataset.page === page));
    const titles = { dashboard: 'Dashboard', patients: 'Patient records', appointments: 'Appointments', sync: 'Cloud sync centre', benefits: 'Cloud benefits' };
    $('#pageTitle').textContent = titles[page];
    $('#sidebar').classList.remove('open');
    renderActivePage();
  }

  function renderActivePage() {
    renderHeader();
    renderDashboard();
    renderPatients();
    renderAppointments();
    renderSync();
  }

  function renderHeader() {
    if (!currentUser) return;
    $('#currentUserName').textContent = currentUser.name;
    $('#currentUserRole').textContent = currentUser.role;
    $('#userInitials').textContent = initials(currentUser.name) || 'CC';
    const online = data.cloudOnline;
    $('#headerCloudText').textContent = online ? 'Cloud Online' : 'Cloud Offline';
    $('#headerCloudStatus').querySelector('.status-dot').style.background = online ? 'var(--amber)' : '#A9B8BD';
    const pending = getPendingCount();
    $('#pendingNavBadge').textContent = pending;
    $('#pendingNavBadge').classList.toggle('hidden', pending === 0);
  }

  function visiblePatients() {
    if (currentUser?.role !== 'Patient') return [...data.patients];
    return data.patients.filter((patient) => patient.name.toLowerCase() === currentUser.name.toLowerCase());
  }

  function visibleAppointments() {
    if (currentUser?.role !== 'Patient') return [...data.appointments];
    return data.appointments.filter((appointment) => appointment.patient.toLowerCase() === currentUser.name.toLowerCase());
  }

  function getPendingCount() {
    return [...data.patients, ...data.appointments].filter((item) => item.syncStatus === 'pending' || item.syncStatus === 'uploading').length;
  }

  function getSyncedCount() {
    return [...data.patients, ...data.appointments].filter((item) => item.syncStatus === 'synced').length;
  }

  function getStorageKB() {
    const bytes = new Blob([JSON.stringify(data)]).size;
    return Math.max(1, bytes / 1024);
  }

  function renderDashboard() {
    if (!currentUser) return;
    const ownPatients = visiblePatients();
    const ownAppointments = visibleAppointments();
    const todayAppointments = ownAppointments.filter((appointment) => appointment.date === todayISO() && appointment.status === 'Scheduled').length;
    const patientMode = currentUser.role === 'Patient';
    const stats = patientMode ? [
      { label: 'My patient records', value: ownPatients.length, icon: '♙', caption: 'Matching your profile' },
      { label: 'My appointments today', value: todayAppointments, icon: '▣', caption: 'Scheduled consultations' },
      { label: 'Cloud storage used', value: `${getStorageKB().toFixed(1)} KB`, icon: '☁', caption: 'Browser demo storage' },
      { label: 'Doctors online', value: '3', icon: '＋', caption: 'Sample care team' }
    ] : [
      { label: 'Total patients', value: data.patients.length, icon: '♙', caption: 'Patient records in workspace' },
      { label: 'Appointments today', value: todayAppointments, icon: '▣', caption: 'Scheduled for today' },
      { label: 'Cloud storage used', value: `${getStorageKB().toFixed(1)} KB`, icon: '☁', caption: 'Browser demo storage' },
      { label: 'Doctors online', value: currentUser.role === 'Doctor' ? '4' : '3', icon: '＋', caption: 'Demo care team presence' }
    ];
    $('#statsGrid').innerHTML = stats.map((stat) => `
      <article class="panel stat-card"><div class="stat-top"><span>${escapeHTML(stat.label)}</span><span class="stat-icon">${stat.icon}</span></div><div class="stat-value">${escapeHTML(stat.value)}</div><div class="stat-caption">${escapeHTML(stat.caption)}</div></article>
    `).join('');

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    $('#welcomeTitle').textContent = `${greeting}, ${currentUser.name.split(' ')[0]}`;
    const roleCopy = {
      Doctor: 'Clinical overview: patient records, consultation schedules and care-team activity.',
      Admin: 'Operations overview: clinic-wide activity, resource usage and data synchronisation.',
      Patient: 'Your personal view of health information and upcoming consultations.'
    };
    $('#welcomeCopy').textContent = roleCopy[currentUser.role] || 'Here is your CareCloud workspace overview.';
    $('#quickEyebrow').textContent = patientMode ? 'PATIENT SHORTCUTS' : currentUser.role === 'Admin' ? 'ADMIN SHORTCUTS' : 'CLINICAL SHORTCUTS';
    $('#quickTitle').textContent = patientMode ? 'Manage your care' : currentUser.role === 'Admin' ? 'Manage the clinic' : 'Keep care moving';
    $('#quickPatientIcon').textContent = patientMode ? '♙' : currentUser.role === 'Admin' ? '▦' : '＋';
    $('#quickPatientText').textContent = patientMode ? 'View my records' : currentUser.role === 'Admin' ? 'Manage records' : 'Add patient';
    $('#quickAppointmentText').textContent = patientMode ? 'Book consultation' : 'Book appointment';
    $('#todayLabel').textContent = prettyDate(todayISO());
    renderWeeklyChart(ownAppointments);
    renderActivity();
    $('#dashboardSyncMessage').textContent = !data.cloudOnline
      ? `${getPendingCount()} change(s) waiting locally while offline.`
      : getPendingCount() > 0 ? `${getPendingCount()} change(s) waiting to sync.` : 'All demo records are synchronised.';
  }

  function renderWeeklyChart(appointments) {
    const host = $('#weeklyChart');
    const days = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date(`${todayISO()}T12:00:00`);
      date.setDate(date.getDate() - offset);
      const iso = toISODate(date);
      days.push({ iso, label: new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(date), count: appointments.filter((appointment) => appointment.date === iso && appointment.status === 'Scheduled').length, isToday: offset === 0 });
    }
    const max = Math.max(1, ...days.map((day) => day.count));
    host.innerHTML = days.map((day) => {
      const height = day.count === 0 ? 4 : Math.max(9, (day.count / max) * 100);
      return `<div class="chart-column"><span class="chart-value">${day.count}</span><div class="chart-track"><div class="chart-bar ${day.isToday ? 'today' : ''}" style="height:${height}%"></div></div><span class="chart-day">${day.label}</span></div>`;
    }).join('');
  }

  function renderActivity() {
    const list = $('#activityList');
    let activities = data.activities;
    if (currentUser?.role === 'Patient') {
      activities = activities.filter((item) => item.actor.toLowerCase() === currentUser.name.toLowerCase() || item.role === 'System');
    }
    activities = activities.slice(0, 5);
    if (!activities.length) {
      list.innerHTML = '<div class="activity-empty">No recent activity yet.</div>';
      return;
    }
    list.innerHTML = activities.map((item) => `
      <div class="activity-item"><span class="activity-icon">${item.text.toLowerCase().includes('appointment') ? '▣' : item.text.toLowerCase().includes('sync') ? '↻' : '♙'}</span><div><div class="activity-text">${escapeHTML(item.text)}</div><div class="activity-time">${escapeHTML(item.actor)} · ${relativeTime(item.at)}</div></div></div>
    `).join('');
  }

  function renderPatients() {
    if (!currentUser) return;
    const onlineAndSynced = data.cloudOnline && getPendingCount() === 0;
    $('#patientSecurityBadges').innerHTML = onlineAndSynced
      ? '<span>☁ Stored on Cloud*</span><span>◈ Encrypted (demo)*</span><span>✓ Synced</span>'
      : '<span>▣ Saved Locally*</span><span>◈ Encryption demo*</span><span>◷ Sync Pending</span>';
    const search = $('#patientSearch').value.trim().toLowerCase();
    const filter = $('#patientFilter').value;
    const patientMode = currentUser.role === 'Patient';
    $('#openAddPatient').classList.toggle('hidden', patientMode);
    let records = visiblePatients().filter((patient) => {
      const matchesSearch = !search || patient.name.toLowerCase().includes(search) || patient.disease.toLowerCase().includes(search);
      const matchesStatus = filter === 'all' || patient.status === filter;
      return matchesSearch && matchesStatus;
    });
    $('#patientCount').textContent = records.length;
    $('#patientsTable').innerHTML = records.map((patient) => `
      <tr>
        <td><div class="patient-cell"><span class="patient-avatar">${escapeHTML(initials(patient.name))}</span><span><strong>${escapeHTML(patient.name)}</strong><small>Added ${prettyDate(patient.createdAt?.slice(0, 10))}</small></span></div></td>
        <td>${escapeHTML(patient.age)}</td><td>${escapeHTML(patient.disease)}</td>
        <td><span class="status-badge ${patient.status.toLowerCase()}">${escapeHTML(patient.status)}</span></td>
        <td><span class="sync-badge ${patient.syncStatus !== 'synced' ? 'pending' : ''}">${patient.syncStatus === 'synced' ? '✓ Synced' : '◷ Sync pending'}</span></td>
        <td><div class="row-actions"><button class="table-action" data-view-patient="${escapeHTML(patient.id)}">View</button>${currentUser.role === 'Admin' ? `<button class="table-action delete" data-delete-patient="${escapeHTML(patient.id)}">Delete</button>` : ''}</div></td>
      </tr>`).join('');
    $('#patientEmpty').classList.toggle('hidden', records.length > 0);
    if (patientMode && visiblePatients().length === 0) {
      $('#patientEmpty h3').textContent = 'No matching profile found';
      $('#patientEmpty p').textContent = 'Ask the clinic team to register your patient profile using this name.';
    } else {
      $('#patientEmpty h3').textContent = 'No patient records found';
      $('#patientEmpty p').textContent = 'Try another search or add a new patient record.';
    }
  }

  function populatePatientSuggestions() {
    $('#patientSuggestions').innerHTML = data.patients.map((patient) => `<option value="${escapeHTML(patient.name)}"></option>`).join('');
    if (currentUser?.role === 'Patient') {
      $('#appointmentPatient').value = currentUser.name;
      $('#appointmentPatient').readOnly = true;
    } else {
      $('#appointmentPatient').readOnly = false;
    }
  }

  function renderAppointments() {
    if (!currentUser) return;
    const dateInput = $('#appointmentDate');
    dateInput.min = todayISO();
    if (!dateInput.value) dateInput.value = todayISO();
    $('#appointmentDoctor').innerHTML = DOCTORS.map((doctor) => `<option value="${escapeHTML(doctor)}">${escapeHTML(doctor)}</option>`).join('');
    populatePatientSuggestions();
    const filter = $('#appointmentFilter').value;
    const appointments = visibleAppointments().filter((appointment) => filter === 'all' || appointment.status === filter).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    $('#appointmentTotal').textContent = visibleAppointments().length;
    $('#appointmentsList').innerHTML = appointments.length ? appointments.map((appointment) => {
      const date = new Date(`${appointment.date}T12:00:00`);
      const canCancel = appointment.status === 'Scheduled' && (currentUser.role !== 'Patient' || appointment.patient.toLowerCase() === currentUser.name.toLowerCase());
      return `<div class="appointment-item"><div class="app-date"><strong>${date.getDate()}</strong><small>${new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date).toUpperCase()}</small></div><div class="appointment-info"><strong>${escapeHTML(appointment.patient)}</strong><small>${escapeHTML(appointment.doctor)} · ${prettyTime(appointment.time)}</small><small>${prettyDate(appointment.date)}</small></div><div class="appointment-meta"><span class="status-badge ${appointment.status === 'Cancelled' ? 'monitoring' : ''}">${escapeHTML(appointment.status)}</span>${canCancel ? `<button class="cancel-btn" data-cancel-appointment="${escapeHTML(appointment.id)}">Cancel</button>` : ''}</div></div>`;
    }).join('') : '<div class="empty-inline">No appointments match this filter.</div>';
  }

  function renderSync() {
    if (!currentUser) return;
    const online = data.cloudOnline;
    const pending = getPendingCount();
    $('#syncStatusLarge').innerHTML = `<span class="status-dot" style="background:${online ? 'var(--amber)' : '#A9B8BD'}"></span><strong>Cloud ${online ? 'Online' : 'Offline'}</strong>`;
    $('#connectionToggle').setAttribute('aria-checked', String(online));
    $('#connectionHeading').textContent = online ? 'You are connected' : 'You are offline';
    $('#connectionDescription').textContent = online ? 'New changes can be marked as synchronised in this demo.' : 'Changes are stored in this browser and queued for later sync.';
    $('#pendingCount').textContent = pending;
    $('#syncedCount').textContent = getSyncedCount();
    $('#lastSyncTime').textContent = relativeTime(data.lastSyncAt);
    $('#manualSyncBtn').disabled = !online || pending === 0;
    $('#manualSyncBtn').style.opacity = $('#manualSyncBtn').disabled ? '.55' : '1';
    $('#syncResult').classList.toggle('pending', pending > 0 || !online);
    $('#syncResult').querySelector('span').textContent = pending > 0 || !online ? '◷' : '✓';
    $('#syncResult').querySelector('strong').textContent = !online ? 'Sync Pending' : pending > 0 ? 'Changes waiting to sync' : 'All Synced';
    $('#syncResult').querySelector('small').textContent = !online ? `${pending} change(s) remain on this device.` : pending > 0 ? `${pending} item(s) will sync when requested.` : 'Your demo records are up to date.';
    $('#dashboardSyncMessage').textContent = !online ? `${pending} change(s) waiting locally while offline.` : pending > 0 ? `${pending} change(s) waiting to sync.` : 'All demo records are synchronised.';
    if (!syncTimer) $('#syncProgress').classList.add('hidden');
  }

  function renderPatientDetails(patient) {
    $('#detailsTitle').textContent = patient.name;
    $('#patientDetailsContent').innerHTML = `
      <div class="details-list">
        <div class="detail-box"><small>Age</small><strong>${escapeHTML(patient.age)} years</strong></div>
        <div class="detail-box"><small>Patient status</small><strong>${escapeHTML(patient.status)}</strong></div>
        <div class="detail-box"><small>Condition</small><strong>${escapeHTML(patient.disease)}</strong></div>
        <div class="detail-box"><small>Sync state</small><strong>${patient.syncStatus === 'synced' ? 'Synced' : 'Sync pending'}</strong></div>
        <div class="detail-box"><small>Record created</small><strong>${prettyDate(patient.createdAt?.slice(0, 10))}</strong></div>
        <div class="detail-box"><small>Created by</small><strong>${escapeHTML(patient.createdBy || 'Care team')}</strong></div>
      </div>
      <div class="details-note">Educational sample record. In a real healthcare system, access should be authorised and patient information should be protected throughout storage, processing and sharing.</div>`;
    openModal('detailsModal');
  }

  function openModal(id) {
    $(`#${id}`).classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    $(`#${id}`).classList.add('hidden');
    if (!$$('.modal-backdrop:not(.hidden)').length) document.body.style.overflow = '';
  }

  function login(name, role) {
    currentUser = { name: name.trim(), role };
    $('#loginScreen').classList.add('hidden');
    $('#appShell').classList.remove('hidden');
    addActivity(`${currentUser.role} signed in`);
    setPage('dashboard');
    showToast(`Welcome, ${currentUser.name}. You are signed in as ${currentUser.role}.`);
  }

  function logout() {
    if (syncTimer) {
      clearInterval(syncTimer);
      syncTimer = null;
    }
    currentUser = null;
    $('#appShell').classList.add('hidden');
    $('#loginScreen').classList.remove('hidden');
    $('#loginForm').reset();
    selectedRole = 'Doctor';
    updateRoleButtons();
    $('#userName').focus();
  }

  function updateRoleButtons() {
    $$('.role-option').forEach((button) => {
      const selected = button.dataset.role === selectedRole;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  function resetPatientUploadStages() {
    ['stageLocal', 'stageUploading', 'stageCloud'].forEach((id) => {
      $(`#${id}`).classList.remove('current', 'done');
    });
    $('#patientUploadBar').style.width = '0%';
    $('#uploadStatusText').textContent = 'Saving record...';
  }

  function setPatientUploadStage(stage) {
    const stages = ['stageLocal', 'stageUploading', 'stageCloud'];
    const activeIndex = stages.indexOf(stage);
    stages.forEach((id, index) => {
      $(`#${id}`).classList.toggle('current', index === activeIndex);
      $(`#${id}`).classList.toggle('done', index < activeIndex);
    });
    $('#patientUploadBar').style.width = `${[15, 65, 100][activeIndex]}%`;
  }

  async function addPatient(event) {
    event.preventDefault();
    if (currentUser.role === 'Patient') return;
    const name = $('#patientName').value.trim().replace(/\s+/g, ' ');
    const age = Number($('#patientAge').value);
    const disease = $('#patientDisease').value.trim();
    const status = $('#patientStatus').value;
    if (!name || !disease || !Number.isInteger(age) || age < 0 || age > 120) {
      showToast('Enter a valid name, condition and age between 0 and 120.');
      return;
    }
    if (data.patients.some((patient) => patient.name.toLowerCase() === name.toLowerCase())) {
      showToast('A patient with this name already exists in the demo.');
      return;
    }
    const patient = {
      id: makeId('pt'), name, age, disease, status,
      createdAt: new Date().toISOString(), createdBy: currentUser.name,
      syncStatus: data.cloudOnline ? 'uploading' : 'pending'
    };
    data.patients.unshift(patient);
    addActivity(`Patient record added for ${name}`);
    saveData();
    renderActivePage();
    $('#uploadFlow').classList.remove('hidden');
    $('#savePatientBtn').disabled = true;
    $('#savePatientBtn').textContent = 'Saving...';
    setPatientUploadStage('stageLocal');
    $('#uploadStatusText').textContent = 'Record saved locally on this device.';

    await new Promise((resolve) => window.setTimeout(resolve, 400));
    if (data.cloudOnline) {
      setPatientUploadStage('stageUploading');
      $('#uploadStatusText').textContent = 'Uploading to simulated cloud...';
      await new Promise((resolve) => window.setTimeout(resolve, 650));
      if (data.cloudOnline) {
        patient.syncStatus = 'synced';
        data.lastSyncAt = new Date().toISOString();
        setPatientUploadStage('stageCloud');
        $('#uploadStatusText').textContent = 'Cloud saved. Sync complete in this demo.';
        addActivity(`Cloud sync completed for ${name}`);
      } else {
        patient.syncStatus = 'pending';
        $('#uploadStatusText').textContent = 'Connection changed. Saved locally; sync pending.';
      }
    } else {
      patient.syncStatus = 'pending';
      $('#uploadStatusText').textContent = 'Saved locally. Sync pending until cloud is online.';
      showToast('Patient saved locally. It will sync when connection returns.');
    }
    saveData();
    renderActivePage();
    await new Promise((resolve) => window.setTimeout(resolve, 700));
    closeModal('patientModal');
    $('#patientForm').reset();
    $('#uploadFlow').classList.add('hidden');
    $('#savePatientBtn').disabled = false;
    $('#savePatientBtn').textContent = 'Save patient';
    currentUploadId = null;
    showToast(data.cloudOnline ? 'Patient record added and synced.' : 'Patient record saved. Sync is pending.');
  }

  function deletePatient(id) {
    if (currentUser.role !== 'Admin') return;
    const patient = data.patients.find((item) => item.id === id);
    if (!patient) return;
    const confirmed = window.confirm(`Delete the demo record for ${patient.name}? Related appointments will remain as appointment history.`);
    if (!confirmed) return;
    data.patients = data.patients.filter((item) => item.id !== id);
    addActivity(`Patient record deleted for ${patient.name}`);
    saveData();
    renderActivePage();
    showToast('Patient record deleted from this browser.');
  }

  function addAppointment(event) {
    event.preventDefault();
    const patientName = $('#appointmentPatient').value.trim().replace(/\s+/g, ' ');
    const doctor = $('#appointmentDoctor').value;
    const date = $('#appointmentDate').value;
    const time = $('#appointmentTime').value;
    if (!patientName || !doctor || !date || !time) {
      showToast('Complete all appointment fields before booking.');
      return;
    }
    if (date < todayISO()) {
      showToast('Choose today or a future date for the appointment.');
      return;
    }
    if (currentUser.role === 'Patient' && patientName.toLowerCase() !== currentUser.name.toLowerCase()) {
      showToast('Patients can book appointments only under their own name.');
      return;
    }
    const appointment = {
      id: makeId('ap'), patient: patientName, doctor, date, time, status: 'Scheduled',
      createdAt: new Date().toISOString(), createdBy: currentUser.name,
      syncStatus: data.cloudOnline ? 'synced' : 'pending'
    };
    data.appointments.push(appointment);
    addActivity(`Appointment booked for ${patientName} with ${doctor}`);
    if (data.cloudOnline) data.lastSyncAt = new Date().toISOString();
    saveData();
    renderActivePage();
    if (currentUser.role !== 'Patient') $('#appointmentForm').reset();
    $('#appointmentDate').value = todayISO();
    showToast(data.cloudOnline ? 'Appointment booked and synced.' : 'Appointment saved locally. Sync pending.');
  }

  function cancelAppointment(id) {
    const appointment = data.appointments.find((item) => item.id === id);
    if (!appointment || appointment.status !== 'Scheduled') return;
    if (currentUser.role === 'Patient' && appointment.patient.toLowerCase() !== currentUser.name.toLowerCase()) return;
    if (!window.confirm(`Cancel the appointment for ${appointment.patient} on ${prettyDate(appointment.date)}?`)) return;
    appointment.status = 'Cancelled';
    appointment.syncStatus = data.cloudOnline ? 'synced' : 'pending';
    addActivity(`Appointment cancelled for ${appointment.patient}`);
    if (data.cloudOnline) data.lastSyncAt = new Date().toISOString();
    saveData();
    renderActivePage();
    showToast(data.cloudOnline ? 'Appointment cancelled.' : 'Cancellation saved locally. Sync pending.');
  }

  function setCloudOnline(isOnline) {
    if (syncTimer) {
      clearInterval(syncTimer);
      syncTimer = null;
    }
    data.cloudOnline = isOnline;
    if (!isOnline) {
      addActivity('Cloud connection switched offline');
      saveData();
      renderActivePage();
      showToast('Cloud is offline. New changes will be queued locally.');
      return;
    }
    addActivity('Cloud connection restored');
    saveData();
    renderActivePage();
    showToast('Cloud connection restored. Checking pending changes...');
    if (getPendingCount() > 0) startSync();
  }

  function startSync() {
    if (!data.cloudOnline) {
      showToast('Cloud is offline. Connect before syncing.');
      return;
    }
    const pending = getPendingCount();
    if (pending === 0) {
      showToast('All records are already synced.');
      renderSync();
      return;
    }
    if (syncTimer) clearInterval(syncTimer);
    $('#syncProgress').classList.remove('hidden');
    $('#syncProgressText').textContent = 'Syncing to Cloud...';
    $('#syncProgressPercent').textContent = '0%';
    $('#syncProgressBar').style.width = '0%';
    $('#syncResult').classList.add('pending');
    $('#syncResult').querySelector('strong').textContent = 'Sync in progress';
    let progress = 0;
    syncTimer = window.setInterval(() => {
      if (!data.cloudOnline) {
        clearInterval(syncTimer);
        syncTimer = null;
        $('#syncProgressText').textContent = 'Sync paused - offline';
        return;
      }
      progress = Math.min(100, progress + 20);
      $('#syncProgressPercent').textContent = `${progress}%`;
      $('#syncProgressBar').style.width = `${progress}%`;
      if (progress >= 100) {
        clearInterval(syncTimer);
        syncTimer = null;
        [...data.patients, ...data.appointments].forEach((item) => {
          if (item.syncStatus === 'pending' || item.syncStatus === 'uploading') item.syncStatus = 'synced';
        });
        data.lastSyncAt = new Date().toISOString();
        addActivity('All pending records synced to cloud');
        saveData();
        $('#syncProgressText').textContent = 'Sync complete';
        $('#syncProgress').classList.add('hidden');
        renderActivePage();
        showToast('All pending changes are now synced.');
      }
    }, 180);
  }

  // Login: role cards update a single selected role; no password is required in the demo.
  $$('.role-option').forEach((button) => button.addEventListener('click', () => {
    selectedRole = button.dataset.role;
    updateRoleButtons();
  }));

  $('#loginForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = $('#userName').value.trim().replace(/\s+/g, ' ');
    if (!name) {
      showToast('Enter your name to continue.');
      return;
    }
    login(name, selectedRole);
  });

  // Navigation buttons work from the sidebar and from dashboard quick actions.
  $$('.nav-link').forEach((button) => button.addEventListener('click', () => setPage(button.dataset.page)));
  $$('[data-go]').forEach((button) => button.addEventListener('click', () => setPage(button.dataset.go)));
  $('#quickPanel').addEventListener('click', (event) => {
    const button = event.target.closest('[data-go]');
    if (button) setPage(button.dataset.go);
  });
  $('#headerCloudStatus').addEventListener('click', () => setPage('sync'));
  $('#mobileMenuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#logoutBtn').addEventListener('click', logout);

  // Patient records: live search, status filter, add, view and admin-only deletion.
  $('#openAddPatient').addEventListener('click', () => {
    if (currentUser?.role === 'Patient') return;
    $('#patientForm').reset();
    $('#uploadFlow').classList.add('hidden');
    $('#savePatientBtn').disabled = false;
    $('#savePatientBtn').textContent = 'Save patient';
    resetPatientUploadStages();
    openModal('patientModal');
    $('#patientName').focus();
  });
  $('#patientForm').addEventListener('submit', addPatient);
  $('#patientSearch').addEventListener('input', renderPatients);
  $('#patientFilter').addEventListener('change', renderPatients);
  $('#patientsTable').addEventListener('click', (event) => {
    const viewButton = event.target.closest('[data-view-patient]');
    const deleteButton = event.target.closest('[data-delete-patient]');
    if (viewButton) {
      const patient = data.patients.find((item) => item.id === viewButton.dataset.viewPatient);
      if (patient && (currentUser.role !== 'Patient' || patient.name.toLowerCase() === currentUser.name.toLowerCase())) renderPatientDetails(patient);
    }
    if (deleteButton) deletePatient(deleteButton.dataset.deletePatient);
  });

  // Appointment list is re-rendered immediately after each create/cancel action.
  $('#appointmentForm').addEventListener('submit', addAppointment);
  $('#appointmentFilter').addEventListener('change', renderAppointments);
  $('#appointmentsList').addEventListener('click', (event) => {
    const cancelButton = event.target.closest('[data-cancel-appointment]');
    if (cancelButton) cancelAppointment(cancelButton.dataset.cancelAppointment);
  });

  // Cloud status toggle, manual sync and automatic sync when the connection returns.
  $('#connectionToggle').addEventListener('click', () => setCloudOnline(!data.cloudOnline));
  $('#manualSyncBtn').addEventListener('click', startSync);

  // Reusable modal close controls and click-outside behaviour.
  $$('[data-close-modal]').forEach((button) => button.addEventListener('click', () => closeModal(button.dataset.closeModal)));
  $$('.modal-backdrop').forEach((backdrop) => backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closeModal(backdrop.id);
  }));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') $$('.modal-backdrop:not(.hidden)').forEach((modal) => closeModal(modal.id));
  });

  // First page values and sample dashboard date.
  $('#todayLabel').textContent = prettyDate(todayISO());
  $('#userName').focus();
})();
