const DEMO_USERS = [1,2,3,4,5].map(n => ({ username: `user${n}`, password: `pass${n}` }));
const INITIAL_BUSES = [
  { busNumber: 101, source: 'City A', destination: 'City B', totalSeats: 50, fare: 500, type: 'AC Seater' },
  { busNumber: 102, source: 'City C', destination: 'City D', totalSeats: 40, fare: 400, type: 'Express' },
  { busNumber: 103, source: 'City E', destination: 'City F', totalSeats: 30, fare: 300, type: 'Non-AC' }
];
const STORAGE_KEY = 'routemate-data-v1';
let data = loadData();
let currentUser = sessionStorage.getItem('routemate-user') || '';
let activePage = 'overview';
let toastTimer;

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.buses) && Array.isArray(saved.bookings)) return saved;
  } catch (error) { console.warn('Could not read saved RouteMate data.', error); }
  return { buses: INITIAL_BUSES.map(bus => ({ ...bus, availableSeats: bus.totalSeats })), bookings: [] };
}
function saveData() { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
function money(amount) { return `₹${Number(amount).toLocaleString('en-IN')}`; }
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
function showToast(message) {
  const toast = document.getElementById('toast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function login(event) {
  event.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const valid = DEMO_USERS.some(user => user.username === username && user.password === password);
  if (!valid) { document.getElementById('loginError').textContent = 'Incorrect username or password. Try user1 / pass1.'; return; }
  currentUser = username; sessionStorage.setItem('routemate-user', username); showDashboard();
}
function logout() { currentUser = ''; sessionStorage.removeItem('routemate-user'); document.getElementById('dashboardView').classList.add('hidden'); document.getElementById('loginView').classList.remove('hidden'); document.getElementById('loginForm').reset(); document.getElementById('loginError').textContent = ''; }
function showDashboard() {
  document.getElementById('loginView').classList.add('hidden'); document.getElementById('dashboardView').classList.remove('hidden');
  document.getElementById('sideUsername').textContent = currentUser; document.getElementById('topUsername').textContent = currentUser; document.getElementById('userAvatar').textContent = currentUser.slice(-1).toUpperCase();
  document.getElementById('dateLabel').textContent = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()).toUpperCase();
  renderPage('overview');
}
function setPage(page) {
  activePage = page;
  document.querySelectorAll('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.page === page));
  renderPage(page);
}
function renderPage(page) {
  const heading = { overview: 'Your travel overview', buses: 'Find your next bus', bookings: 'Your reservations' }[page];
  document.getElementById('pageHeading').textContent = heading;
  if (page === 'overview') renderOverview();
  if (page === 'buses') renderBuses();
  if (page === 'bookings') renderBookings();
}
function renderOverview() {
  const mine = data.bookings.filter(booking => booking.username === currentUser);
  const seats = mine.reduce((sum, booking) => sum + booking.seats, 0);
  const spent = mine.reduce((sum, booking) => sum + booking.totalFare, 0);
  document.getElementById('pageContent').innerHTML = `
    <div class="welcome-row"><div><h3>Hello, ${escapeHTML(currentUser)} 👋</h3><p>Ready to plan your next journey?</p></div><button class="btn btn-primary" data-action="find-bus">＋ Book a ticket</button></div>
    <div class="stats-grid">
      <article class="stat-card"><div class="stat-top"><span>MY BOOKINGS</span><span class="stat-icon">▣</span></div><div class="stat-value">${mine.length}</div><div class="stat-sub">Total reservations made</div></article>
      <article class="stat-card"><div class="stat-top"><span>SEATS RESERVED</span><span class="stat-icon">♙</span></div><div class="stat-value">${seats}</div><div class="stat-sub">Across all your bookings</div></article>
      <article class="stat-card"><div class="stat-top"><span>TOTAL FARE</span><span class="stat-icon">₹</span></div><div class="stat-value">${money(spent)}</div><div class="stat-sub">Your reservation total</div></article>
    </div>
    <div class="section-heading"><h3>Available routes</h3><button class="text-link" data-action="find-bus">View all buses →</button></div>
    <div class="bus-list">${data.buses.map(busCard).join('')}</div>
    <div class="panel" style="margin-top:20px"><div class="panel-heading"><h3>Quick travel tip</h3><span class="pill">ROUTEMATE</span></div><p class="muted" style="margin:0">Check the available seat count before booking. Your reservations are saved in this browser, so you can return to them after refreshing the page.</p></div>`;
}
function busCard(bus) {
  return `<article class="bus-card"><div class="bus-card-top"><span class="bus-number">BUS ${bus.busNumber}</span><span class="bus-type">${escapeHTML(bus.type)}</span></div><div class="route-line"><div class="route-city"><strong>${escapeHTML(bus.source)}</strong><small>FROM</small></div><div class="route-middle">⟶</div><div class="route-city" style="text-align:right"><strong>${escapeHTML(bus.destination)}</strong><small>TO</small></div></div><div class="route-meta"><span>${bus.availableSeats} / ${bus.totalSeats} seats left</span><strong>${money(bus.fare)}</strong></div><div class="card-actions"><button class="btn btn-light" data-book="${bus.busNumber}" ${bus.availableSeats === 0 ? 'disabled' : ''}>Book seats →</button></div></article>`;
}
function renderBuses(filter = '') {
  const query = filter.toLowerCase();
  const matches = data.buses.filter(bus => `${bus.busNumber} ${bus.source} ${bus.destination} ${bus.type}`.toLowerCase().includes(query));
  document.getElementById('pageContent').innerHTML = `<div class="welcome-row"><div><h3>Choose your route</h3><p>Browse the available buses and reserve your seats.</p></div></div><div class="search-row"><input class="search-input" id="busSearch" placeholder="Search bus, source or destination..." value="${escapeHTML(filter)}"/><span class="pill">${matches.length} ROUTES</span></div><div class="bus-list" id="busResults">${matches.length ? matches.map(busCard).join('') : '<div class="panel empty-state"><b>No routes found</b>Try another bus number or city.</div>'}</div>`;
  document.getElementById('busSearch').addEventListener('input', event => renderBuses(event.target.value));
}
function renderBookings() {
  const mine = data.bookings.filter(booking => booking.username === currentUser).sort((a,b) => b.createdAt - a.createdAt);
  document.getElementById('pageContent').innerHTML = `<div class="welcome-row"><div><h3>Your tickets</h3><p>View and manage reservations made with this account.</p></div><button class="btn btn-primary" data-action="find-bus">＋ New booking</button></div><div class="booking-list">${mine.length ? mine.map(booking => `<article class="booking-card"><div class="booking-badge">▣</div><div class="booking-info"><strong>${escapeHTML(booking.source)} → ${escapeHTML(booking.destination)}</strong><p>Bus ${booking.busNumber} · ${booking.seats} seat(s) · ${new Date(booking.createdAt).toLocaleDateString('en-IN')}</p><p>Booking ID: ${escapeHTML(booking.id)}</p></div><div class="booking-right"><strong>${money(booking.totalFare)}</strong><small>${booking.seats} seat(s)</small><button class="btn btn-danger" data-cancel="${escapeHTML(booking.id)}">Cancel</button></div></article>`).join('') : '<div class="panel empty-state"><b>No bookings yet</b>Your reserved tickets will appear here.<br><br><button class="btn btn-primary" data-action="find-bus">Find a bus</button></div>'}</div>`;
}
function openBooking(busNumber) {
  const bus = data.buses.find(item => item.busNumber === Number(busNumber)); if (!bus) return;
  if (bus.availableSeats < 1) { showToast('Sorry, this bus is fully booked.'); return; }
  const modal = document.createElement('div'); modal.className = 'modal-backdrop'; modal.id = 'activeModal';
  modal.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-head"><h3 id="modalTitle">Reserve your seats</h3><button class="close-btn" data-close aria-label="Close">×</button></div><p>Bus ${bus.busNumber}: ${escapeHTML(bus.source)} to ${escapeHTML(bus.destination)}. ${bus.availableSeats} seats are currently available.</p><label for="seatCount">Number of seats</label><input id="seatCount" type="number" min="1" max="${bus.availableSeats}" value="1"/><div class="fare-summary"><span>Total fare</span><strong id="fareTotal">${money(bus.fare)}</strong></div><div class="modal-actions"><button class="btn btn-light" data-close>Go back</button><button class="btn btn-primary" id="confirmBooking">Confirm booking</button></div></section>`;
  document.body.appendChild(modal);
  const input = modal.querySelector('#seatCount');
  input.addEventListener('input', () => { const count = Math.max(0, Number(input.value) || 0); modal.querySelector('#fareTotal').textContent = money(count * bus.fare); });
  modal.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => modal.remove()));
  modal.addEventListener('click', event => { if (event.target === modal) modal.remove(); });
  modal.querySelector('#confirmBooking').addEventListener('click', () => {
    const count = Number(input.value);
    if (!Number.isInteger(count) || count < 1 || count > bus.availableSeats) { showToast(`Enter between 1 and ${bus.availableSeats} seats.`); return; }
    bus.availableSeats -= count;
    data.bookings.push({ id: `RM${Date.now().toString().slice(-8)}`, username: currentUser, busNumber: bus.busNumber, source: bus.source, destination: bus.destination, seats: count, totalFare: count * bus.fare, createdAt: Date.now() });
    saveData(); modal.remove(); renderPage(activePage); showToast(`${count} seat(s) booked successfully!`);
  });
}
function cancelBooking(id) {
  const index = data.bookings.findIndex(booking => booking.id === id && booking.username === currentUser);
  if (index < 0) { showToast('Booking not found for this account.'); return; }
  if (!confirm('Are you sure you want to cancel this booking?')) return;
  const [booking] = data.bookings.splice(index, 1);
  const bus = data.buses.find(item => item.busNumber === booking.busNumber);
  if (bus) bus.availableSeats = Math.min(bus.totalSeats, bus.availableSeats + booking.seats);
  saveData(); renderBookings(); showToast('Booking cancelled and seats released.');
}
document.getElementById('loginForm').addEventListener('submit', login);
document.getElementById('logoutBtn').addEventListener('click', logout);
document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => setPage(button.dataset.page)));
document.getElementById('pageContent').addEventListener('click', event => {
  const bookButton = event.target.closest('[data-book]'); if (bookButton) openBooking(bookButton.dataset.book);
  const cancelButton = event.target.closest('[data-cancel]'); if (cancelButton) cancelBooking(cancelButton.dataset.cancel);
  const actionButton = event.target.closest('[data-action="find-bus"]'); if (actionButton) setPage('buses');
});
if (currentUser && DEMO_USERS.some(user => user.username === currentUser)) showDashboard();
