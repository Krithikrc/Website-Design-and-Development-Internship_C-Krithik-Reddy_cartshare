

// Global state variables
let activeUser = null;
let activeRoom = null;

// --- Data Access Layer ---

// Get all registered users from localStorage
function getUsers() {
  const users = localStorage.getItem('cartshare_users');
  return users ? JSON.parse(users) : [];
}

// Save a new user profile to localStorage
function saveUser(user) {
  const users = getUsers();
  users.push(user);
  localStorage.setItem('cartshare_users', JSON.stringify(users));
}

// Get the list of cart items for a specific Room Code
function getCart(roomCode) {
  const cart = localStorage.getItem(`cartshare_cart_${roomCode}`);
  return cart ? JSON.parse(cart) : [];
}

// Save active cart list to localStorage
function saveCart(roomCode, cart) {
  localStorage.setItem(`cartshare_cart_${roomCode}`, JSON.stringify(cart));
}

// Get activity logs for a Room Code
function getLogs(roomCode) {
  const logs = localStorage.getItem(`cartshare_logs_${roomCode}`);
  return logs ? JSON.parse(logs) : [];
}

// Save logs back to localStorage
function saveLogs(roomCode, logs) {
  localStorage.setItem(`cartshare_logs_${roomCode}`, JSON.stringify(logs));
}

// Append a log entry to room logs
function addLog(roomCode, text) {
  const logs = getLogs(roomCode);
  const time = getFormattedTime();
  logs.push({ time, text });
  saveLogs(roomCode, logs);
}

// Utility: Format current time as [HH:MM]
function getFormattedTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

// Utility: HTML Injection escape function
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// Bootstrap alert helper
function showAlert(containerId, type, message) {
  const container = document.getElementById(containerId);
  if (container) {
    container.innerHTML = `
      <div class="alert alert-${type} alert-dismissible fade show small py-2" role="alert">
        ${message}
        <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>
    `;
  }
}

// --- View Router & State Transitions ---

function showAuthView() {
  document.getElementById('auth-container').classList.remove('d-none');
  document.getElementById('room-container').classList.add('d-none');
  document.getElementById('dashboard-container').classList.add('d-none');
  document.getElementById('app-navbar').classList.add('d-none');
  document.getElementById('app-mobile-banner').classList.add('d-none');
}

function showRoomView() {
  if (!activeUser) return showAuthView();
  
  document.getElementById('auth-container').classList.add('d-none');
  document.getElementById('room-container').classList.remove('d-none');
  document.getElementById('dashboard-container').classList.add('d-none');
  document.getElementById('app-navbar').classList.add('d-none');
  document.getElementById('app-mobile-banner').classList.add('d-none');
  
  // Update welcome message
  document.getElementById('welcome-user-heading').textContent = activeUser.name;
}

function showDashboardView() {
  if (!activeUser) return showAuthView();
  if (!activeRoom) return showRoomView();
  
  document.getElementById('auth-container').classList.add('d-none');
  document.getElementById('room-container').classList.add('d-none');
  document.getElementById('dashboard-container').classList.remove('d-none');
  document.getElementById('app-navbar').classList.remove('d-none');
  document.getElementById('app-mobile-banner').classList.remove('d-none');
  
  // Fill details in headers
  document.getElementById('session-user-name').textContent = activeUser.name;
  document.getElementById('session-user-phone').textContent = activeUser.phone;
  document.getElementById('session-user-room').textContent = activeRoom;
  
  document.getElementById('session-user-name-mobile').textContent = activeUser.name;
  document.getElementById('session-user-room-mobile').textContent = activeRoom;
  
  document.getElementById('receipt-room-badge').textContent = `Room Code: ${activeRoom}`;
  
  // Load initial cart and activity logs
  loadCartAndLogs();
}

// --- Authentication Controllers ---

// Register profile form submission
function handleRegister(event) {
  event.preventDefault();
  
  const name = document.getElementById('register-name').value.trim();
  const phone = document.getElementById('register-phone').value.trim();
  const email = document.getElementById('register-email').value.trim();
  
  const users = getUsers();
  if (users.some(u => u.phone === phone)) {
    showAlert('register-alert', 'danger', 'Error: A user with this phone number is already registered.');
    return;
  }
  
  const newUser = { name, phone, email };
  saveUser(newUser);
  
  showAlert('register-alert', 'success', 'Profile created! Auto-logging in...');
  
  // Save user profile to sessionStorage and go to room selection screen
  setTimeout(() => {
    activeUser = newUser;
    sessionStorage.setItem('cartshare_active_user', JSON.stringify(activeUser));
    document.getElementById('register-form').reset();
    showRoomView();
  }, 1000);
}

// Login form submission
function handleLogin(event) {
  event.preventDefault();
  
  const phone = document.getElementById('login-phone').value.trim();
  const users = getUsers();
  const matchedUser = users.find(u => u.phone === phone);
  
  if (!matchedUser) {
    showAlert('login-alert', 'danger', 'Phone number not registered. Please create a profile first.');
    return;
  }
  
  activeUser = matchedUser;
  sessionStorage.setItem('cartshare_active_user', JSON.stringify(activeUser));
  document.getElementById('login-form').reset();
  showRoomView();
}

// Complete user log out
function handleLogoutUser() {
  // If active in a room, log departure
  if (activeUser && activeRoom) {
    addLog(activeRoom, `${activeUser.name} left Room ${activeRoom}`);
  }
  
  sessionStorage.removeItem('cartshare_active_user');
  sessionStorage.removeItem('cartshare_active_room');
  activeUser = null;
  activeRoom = null;
  showAuthView();
}

// --- Room Selection Controllers ---

// Join Room form submission
function handleJoinRoom(event) {
  event.preventDefault();
  if (!activeUser) return;
  
  const room = document.getElementById('room-code-input').value.trim().toUpperCase();
  if (!room) return;
  
  activeRoom = room;
  sessionStorage.setItem('cartshare_active_room', activeRoom);
  
  // Log connect event to active room
  addLog(room, `${activeUser.name} (${activeUser.phone}) joined Room ${room}`);
  
  // Enter Dashboard
  showDashboardView();
  document.getElementById('room-form').reset();
}

// Leave room back to Room Selection screen
function handleLeaveRoom() {
  if (activeUser && activeRoom) {
    addLog(activeRoom, `${activeUser.name} left Room ${activeRoom}`);
  }
  
  sessionStorage.removeItem('cartshare_active_room');
  activeRoom = null;
  showRoomView();
}

// --- Collaborative Cart Operations & Drawing UI ---

function loadCartAndLogs() {
  if (!activeRoom) return;
  
  const cart = getCart(activeRoom);
  const logs = getLogs(activeRoom);
  
  renderCart(cart);
  renderLogs(logs);
}

// Render cart table & update grand total
function renderCart(cart) {
  const tbody = document.getElementById('cart-items-body');
  tbody.innerHTML = '';
  
  let grandTotal = 0;
  
  if (cart.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-3">
          Cart is currently empty. Add items on the left to start!
        </td>
      </tr>
    `;
  } else {
    cart.forEach(item => {
      const subtotal = item.price * item.quantity;
      grandTotal += subtotal;
      
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="fw-medium text-dark">${escapeHtml(item.name)}</td>
        <td class="text-end font-monospace">$${item.price.toFixed(2)}</td>
        <td class="text-center">${item.quantity}</td>
        <td class="text-end fw-semibold font-monospace">$${subtotal.toFixed(2)}</td>
        <td>
          <span class="badge bg-light text-dark border text-wrap" style="max-width: 130px;" title="${item.phone}">
            ${escapeHtml(item.addedBy)}
          </span>
        </td>
        <td class="action-column text-center">
          <button class="btn btn-sm btn-outline-danger py-0 px-2" onclick="removeItem('${item.id}')">
            <i class="bi bi-trash"></i> Remove
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
  
  document.getElementById('cart-grand-total').textContent = `$${grandTotal.toFixed(2)}`;
  
  // Update progress tracking
  updateThresholdTracker(grandTotal);
}

// Render log activity entries
function renderLogs(logs) {
  const logBody = document.getElementById('activity-log-body');
  logBody.innerHTML = '';
  
  if (logs.length === 0) {
    logBody.innerHTML = `<div class="text-muted small text-center">No activity logged yet.</div>`;
  } else {
    logs.forEach(log => {
      const div = document.createElement('div');
      div.className = 'log-entry py-1 border-bottom border-light';
      div.innerHTML = `<span class="text-secondary font-monospace">[${log.time}]</span> ${escapeHtml(log.text)}`;
      logBody.appendChild(div);
    });
  }
  
  // Auto-scroll activity log
  logBody.scrollTop = logBody.scrollHeight;
}

// Add an item to the room cart
function handleAddItem(event) {
  event.preventDefault();
  if (!activeUser || !activeRoom) return;
  
  const nameEl = document.getElementById('item-name');
  const priceEl = document.getElementById('item-price');
  const qtyEl = document.getElementById('item-qty');
  
  const name = nameEl.value.trim();
  const price = parseFloat(priceEl.value);
  const qty = parseInt(qtyEl.value, 10);
  
  if (!name || isNaN(price) || price <= 0 || isNaN(qty) || qty <= 0) return;
  
  const cart = getCart(activeRoom);
  const newItem = {
    id: Date.now().toString() + '_' + Math.random().toString(36).substring(2, 7),
    name: name,
    price: price,
    quantity: qty,
    addedBy: activeUser.name,
    phone: activeUser.phone
  };
  
  cart.push(newItem);
  saveCart(activeRoom, cart);
  
  // Log operation
  addLog(activeRoom, `${activeUser.name} added ${qty}x ${name} ($${(price * qty).toFixed(2)})`);
  
  // Reset form
  nameEl.value = '';
  priceEl.value = '';
  qtyEl.value = 1;
  
  // Re-draw locally
  loadCartAndLogs();
}

// Remove an item from the room cart
function removeItem(id) {
  if (!activeUser || !activeRoom) return;
  
  let cart = getCart(activeRoom);
  const targetItem = cart.find(i => i.id === id);
  if (!targetItem) return;
  
  cart = cart.filter(i => i.id !== id);
  saveCart(activeRoom, cart);
  
  // Log operation
  addLog(activeRoom, `${activeUser.name} removed ${targetItem.name}`);
  
  // Re-draw locally
  loadCartAndLogs();
}

// --- Threshold Tracker ---
function updateThresholdTracker(grandTotal) {
  const threshold = 75.00;
  const progressBar = document.getElementById('threshold-progress-bar');
  const statusAlert = document.getElementById('threshold-status-alert');
  
  const percentage = Math.min((grandTotal / threshold) * 100, 100);
  
  progressBar.style.width = `${percentage}%`;
  progressBar.setAttribute('aria-valuenow', percentage.toFixed(0));
  progressBar.textContent = `${percentage.toFixed(0)}%`;
  
  if (grandTotal >= threshold) {
    progressBar.className = 'progress-bar progress-bar-striped progress-bar-animated bg-success';
    statusAlert.className = 'alert alert-success py-2 mt-2 mb-0 text-center fw-bold animate-pulse';
    statusAlert.innerHTML = `<i class="bi bi-patch-check-fill text-success"></i> Free Shipping Threshold Achieved! Delivery Fees Waived.`;
  } else {
    progressBar.className = 'progress-bar progress-bar-striped progress-bar-animated bg-primary';
    statusAlert.className = 'alert alert-warning py-2 mt-2 mb-0 text-center fw-medium';
    const remaining = (threshold - grandTotal).toFixed(2);
    statusAlert.innerHTML = `<i class="bi bi-exclamation-triangle-fill text-warning"></i> Add <strong>$${remaining}</strong> more to unlock Free Shipping!`;
  }
}

// --- Tab Storage Sync ---
window.addEventListener('storage', function(event) {
  if (!activeRoom) return;
  
  // Refresh if active room cart or logs were mutated externally
  if (event.key === `cartshare_cart_${activeRoom}` || event.key === `cartshare_logs_${activeRoom}`) {
    loadCartAndLogs();
  }
});

// --- Exports (PDF and Print Layouts) ---

function downloadPDF() {
  if (!activeUser || !activeRoom) return;
  
  // Set printing timestamp/room code in receipt header
  const printRooms = document.querySelectorAll('.print-room-code');
  printRooms.forEach(el => el.textContent = activeRoom);
  
  const printTimestamps = document.querySelectorAll('.print-timestamp');
  const now = new Date();
  const dateStr = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  printTimestamps.forEach(el => el.textContent = dateStr);
  
  const element = document.getElementById('receipt-area');
  
  // Inject temporary class into body to hide action components
  document.body.classList.add('export-pdf-mode');
  
  const opt = {
    margin:       [12, 12, 12, 12],
    filename:     `CartShare_Room_${activeRoom}_Receipt.pdf`,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };
  
  html2pdf().set(opt).from(element).save().then(() => {
    document.body.classList.remove('export-pdf-mode');
  }).catch(err => {
    console.error('PDF export failed:', err);
    document.body.classList.remove('export-pdf-mode');
  });
}

function triggerPrint() {
  if (!activeUser || !activeRoom) return;
  
  const printRooms = document.querySelectorAll('.print-room-code');
  printRooms.forEach(el => el.textContent = activeRoom);
  
  const printTimestamps = document.querySelectorAll('.print-timestamp');
  const now = new Date();
  const dateStr = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  printTimestamps.forEach(el => el.textContent = dateStr);
  
  window.print();
}

// --- Page Initialization ---
window.addEventListener('DOMContentLoaded', () => {
  const savedUser = sessionStorage.getItem('cartshare_active_user');
  const savedRoom = sessionStorage.getItem('cartshare_active_room');
  
  if (savedUser) {
    try {
      activeUser = JSON.parse(savedUser);
      if (savedRoom) {
        activeRoom = savedRoom;
        showDashboardView();
      } else {
        showRoomView();
      }
    } catch (e) {
      sessionStorage.removeItem('cartshare_active_user');
      sessionStorage.removeItem('cartshare_active_room');
      showAuthView();
    }
  } else {
    showAuthView();
  }
});
