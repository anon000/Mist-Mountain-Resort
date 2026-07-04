// Mist Mountain Resort — Admin dashboard logic

const AVAILABILITY_KEY = 'mistMountainAvailability';

const ROOMS = [
  { key: 'deluxe', name: 'Deluxe Room', cap: 'Good for 2 · max 6 with add-ons', max: 16, default: 16 },
  { key: 'barkada1', name: 'Barkada Room 1', cap: 'Good for up to 10 persons', max: 2, default: 2 },
  { key: 'barkada2', name: 'Barkada Room 2', cap: 'Good for up to 8 persons', max: 2, default: 2 },
];

function loadAvailability() {
  try {
    const raw = localStorage.getItem(AVAILABILITY_KEY);
    const saved = raw ? JSON.parse(raw) : {};
    const merged = {};
    ROOMS.forEach((room) => {
      merged[room.key] = Object.prototype.hasOwnProperty.call(saved, room.key)
        ? Number(saved[room.key])
        : room.default;
    });
    return merged;
  } catch (e) {
    const fallback = {};
    ROOMS.forEach((room) => { fallback[room.key] = room.default; });
    return fallback;
  }
}

function saveAvailability(data) {
  localStorage.setItem(AVAILABILITY_KEY, JSON.stringify(data));
  showSavedNote();
}

let savedNoteTimeout;
function showSavedNote() {
  const note = document.getElementById('savedNote');
  if (!note) return;
  note.textContent = 'Saved ✓';
  note.classList.add('is-visible');
  clearTimeout(savedNoteTimeout);
  savedNoteTimeout = setTimeout(() => note.classList.remove('is-visible'), 1600);
}

function renderCards() {
  const grid = document.getElementById('adminGrid');
  const data = loadAvailability();
  grid.innerHTML = '';

  ROOMS.forEach((room) => {
    const count = data[room.key];
    const card = document.createElement('div');
    card.className = 'admin-card';
    card.innerHTML = `
      <h3>${room.name}</h3>
      <p class="admin-cap">${room.cap}</p>
      <div class="stepper">
        <button type="button" data-action="minus" data-room="${room.key}" aria-label="Decrease ${room.name} availability">−</button>
        <span class="stepper-value" id="value-${room.key}">${count}</span>
        <button type="button" data-action="plus" data-room="${room.key}" aria-label="Increase ${room.name} availability">+</button>
      </div>
      <span class="admin-card-status ${count <= 0 ? 'admin-card-status--full' : ''}" id="status-${room.key}">
        ${count <= 0 ? 'Fully booked' : count + ' available'}
      </span>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll('button[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-room');
      const action = btn.getAttribute('data-action');
      const room = ROOMS.find((r) => r.key === key);
      const current = loadAvailability();
      let next = current[key];

      if (action === 'plus') next = next + 1;
      if (action === 'minus') next = Math.max(0, next - 1);

      current[key] = next;
      saveAvailability(current);
      updateCard(room, next);
    });
  });
}

function updateCard(room, count) {
  const valueEl = document.getElementById(`value-${room.key}`);
  const statusEl = document.getElementById(`status-${room.key}`);
  if (valueEl) valueEl.textContent = count;
  if (statusEl) {
    statusEl.textContent = count <= 0 ? 'Fully booked' : `${count} available`;
    statusEl.classList.toggle('admin-card-status--full', count <= 0);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderCards();

  const resetBtn = document.getElementById('resetBtn');
  resetBtn.addEventListener('click', () => {
    const defaults = {};
    ROOMS.forEach((room) => { defaults[room.key] = room.default; });
    saveAvailability(defaults);
    renderCards();
  });
});