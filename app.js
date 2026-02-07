// ========================================
// PREMIUM AIR TICKETING - FULL INTERACTIVITY
// ========================================

// 🌙 DARK MODE TOGGLE + PERSISTENCE
document.getElementById('themeToggle').onclick = () => {
  const isDark = document.body.dataset.theme === 'dark';
  document.body.dataset.theme = isDark ? 'light' : 'dark';
  localStorage.setItem('theme', document.body.dataset.theme);
};

// Load saved theme
document.body.dataset.theme = localStorage.getItem('theme') || 'light';

// ⏰ LIVE CLOCK HEADER
function updateLiveTime() {
  const now = new Date();
  document.getElementById('liveTime').textContent = now.toLocaleString('en-IN', {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });
}
updateLiveTime();
setInterval(updateLiveTime, 30000); // Update every 30s

// 🔄 SWAP CITIES ANIMATION
document.querySelector('.swap-btn').onclick = () => {
  const origin = document.getElementById('origin');
  const dest = document.getElementById('dest');
  [origin.value, dest.value] = [dest.value, origin.value];
  
  // Smooth animation
  document.querySelector('.swap-btn').style.transform = 'rotate(180deg)';
  setTimeout(() => {
    document.querySelector('.swap-btn').style.transform = 'rotate(0deg)';
  }, 200);
};

// 📱 MAIN SEARCH - Loading + Error Handling
document.getElementById('searchForm').onsubmit = async (e) => {
  e.preventDefault();
  
  // Loading UI
  const btn = document.querySelector('.search-btn');
  const spinner = document.getElementById('searchSpinner');
  const btnText = document.querySelector('.btn-text');
  
  spinner.style.display = 'block';
  btnText.textContent = 'Searching flights...';
  btn.disabled = true;
  
  const origin = document.getElementById('origin').value;
  const dest = document.getElementById('dest').value;
  
  // Validation
  if (!origin || !dest) {
    alert('🛫 Please select both departure and arrival cities!');
    resetSearchBtn();
    return;
  }
  
  try {
    // 🚀 CALL PREMIUM API
    const response = await fetch(`/api/flights?from=${origin}&to=${dest}`);
    const result = await response.json();
    
    if (result.success && result.data?.length > 0) {
      displayFlights(result.data);
      document.getElementById('filters').style.display = 'flex';
    } else {
      showNoFlights();
    }
  } catch (error) {
    console.error('API Error:', error);
    document.getElementById('results').innerHTML = `
      <div class="flight-card">
        <div style="text-align:center; padding:2rem; color:#ef4444;">
          <h3>❌ Search Failed</h3>
          <p>Please check your connection and try again</p>
          <button onclick="location.reload()" style="background:#3b82f6;color:white;padding:0.8rem 2rem;border:none;border-radius:8px;cursor:pointer;">🔄 Retry</button>
        </div>
      </div>
    `;
  }
  
  resetSearchBtn();
};

function resetSearchBtn() {
  setTimeout(() => {
    document.getElementById('searchSpinner').style.display = 'none';
    document.querySelector('.btn-text').textContent = '🔍 Search Flights';
    document.querySelector('.search-btn').disabled = false;
  }, 500);
}

// 🎚️ PRICE FILTER + NON-STOP
let allFlightsData = [];
document.getElementById('priceSlider').oninput = (e) => {
  document.getElementById('priceRange').textContent = 
    `₹${parseInt(e.target.value).toLocaleString('en-IN')}+`;
  applyFilters();
};

document.getElementById('nonStop').onchange = applyFilters;

function displayFlights(flights) {
  allFlightsData = flights;
  applyFilters();
}

function applyFilters() {
  const maxPrice = parseInt(document.getElementById('priceSlider').value);
  const nonStopOnly = document.getElementById('nonStop').checked;
  
  const filteredFlights = allFlightsData.filter(flight => 
    flight.price <= maxPrice && (!nonStopOnly || flight.stops === 0)
  );
  
  renderFlights(filteredFlights);
  
  // Update counter
  const counter = document.querySelector('.results');
  counter.insertAdjacentHTML('afterbegin', 
    `<div class="filter-counter" style="
      background:var(--card);padding:1rem;margin-bottom:1rem;border-radius:12px;
      text-align:center;font-weight:600;color:#64748b;">
      ${filteredFlights.length} flights found
    </div>`);
}

function renderFlights(flights) {
  const resultsEl = document.getElementById('results');
  if (flights.length === 0) {
    resultsEl.innerHTML = `
      <div class="flight-card" style="text-align:center;padding:3rem;">
        <div style="font-size:3rem;margin-bottom:1rem;">🛫</div>
        <h3>No flights match your filters</h3>
        <p>Try adjusting price or removing non-stop filter</p>
      </div>
    `;
    return;
  }
  
  resultsEl.innerHTML = flights.map(flight => createFlightCard(flight)).join('');
}

function createFlightCard(flight) {
  const savings = flight.originalPrice - flight.price;
  return `
    <div class="flight-card" data-flight-id="${flight.id}">
      <!-- Airline Logo + Flight Number -->
      <div class="flight-header">
        <span style="font-size:1.2rem;background:#${flight.airline === 'IndiGo' ? 'ff6b35' : 
          flight.airline === 'Air India' ? 'e91e63' : 
          flight.airline === 'Vistara' ? '8e24aa' : 'f57c00'};
          color:white;padding:0.3rem 0.8rem;border-radius:20px;">
          ${flight.airline}
        </span>
        ${flight.flightNo}
      </div>
      
      <!-- Route + Timing -->
      <div class="flight-details">
        <div style="font-size:1.3rem;font-weight:700;">
          ${flight.originFull} <span style="color:#94a3b8;">→</span> ${flight.destFull}
        </div>
        <div style="color:#64748b;">${flight.duration} | ${flight.stops ? `${flight.stops} stop` : 'Direct'}</div>
        <div style="color:#64748b;">${flight.time.depart} - ${flight.time.arrive} | ${flight.seats} seats</div>
        <div style="color:#64748b;">✈️ ${flight.aircraft} | ${flight.baggage} checked-in</div>
      </div>
      
      <!-- PRICE with discount badge -->
      <div style="display:flex;align-items:center;gap:1rem;margin:1.5rem 0;">
        <div class="flight-price">₹${flight.price.toLocaleString('en-IN')}</div>
        ${savings > 0 ? `
          <div style="
            background:#10b981;color:white;padding:0.3rem 0.8rem;border-radius:20px;
            font-size:0.85rem;font-weight:600;">
            Save ₹${savings.toLocaleString()}
          </div>
        ` : ''}
        <div style="color:#94a3b8;text-decoration:line-through;font-size:1.1rem;">
          ₹${flight.originalPrice.toLocaleString()}
        </div>
      </div>
      
      <!-- CTA Button -->
      <button class="book-btn" onclick="openPremiumBooking('${flight.id}')">
        ✨ Book ${flight.airline} Flight
      </button>
    </div>
  `;
}

// 💎 PREMIUM BOOKING MODAL
function openPremiumBooking(flightId) {
  const flight = allFlightsData.find(f => f.id === flightId);
  if (!flight) return;
  
  document.getElementById('selectedFlightTitle').innerHTML = `
    <span style="background:#${flight.airline === 'IndiGo' ? 'ff6b35' : flight.airline === 'Air India' ? 'e91e63' : '8e24aa'};
                   color:white;padding:0.3rem 0.8rem;border-radius:20px;font-size:0.9rem;">
      ${flight.airline}
    </span> ${flight.flightNo}`;
  
  document.getElementById('flightDetails').innerHTML = `
    <div style="display:grid;gap:1rem;font-size:1.1rem;">
      <div><strong>🛫 Route:</strong> ${flight.originFull} → ${flight.destFull}</div>
      <div><strong>📅 Timing:</strong> ${flight.time.depart} - ${flight.time.arrive} (${flight.duration})</div>
      <div><strong>✈️ Aircraft:</strong> ${flight.aircraft} | Direct flight</div>
      <div><strong>💺 Seats:</strong> ${flight.seats} available</div>
      <div><strong>🧳 Baggage:</strong> ${flight.baggage} + ${flight.meal}</div>
      <div style="font-size:1.5rem;color:#10b981;font-weight:700;">
        Final: ₹${flight.price.toLocaleString('en-IN')}
      </div>
    </div>
  `;
  
  document.getElementById('finalPrice').textContent = flight.price.toLocaleString('en-IN');
  document.getElementById('bookingModal').style.display = 'block';
  document.body.style.overflow = 'hidden'; // Prevent scroll
}

// Modal controls
document.querySelector('.close').onclick = closeModal;
document.getElementById('bookingModal').onclick = (e) => {
  if (e.target === document.getElementById('bookingModal')) closeModal();
};

function closeModal() {
  document.getElementById('bookingModal').style.display = 'none';
  document.body.style.overflow = 'auto';
}

// ✅ BOOKING - Production Flow
document.getElementById('bookForm').onsubmit = async (e) => {
  e.preventDefault();
  
  const formData = {
    flightId: allFlightsData.find(f => f.id === document.querySelector('[onclick*="openPremiumBooking"]')?.getAttribute('onclick')?.match(/'([^']+)'/)?.[1])?.id,
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    total: parseInt(document.getElementById('finalPrice').textContent.replace(/[^\d]/g, ''))
  };
  
  if (!formData.name || !formData.email) {
    alert('Please fill name and email!');
    return;
  }
  
  try {
    const response = await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    const booking = await response.json();
    
    if (booking.success) {
      showEpicSuccess(booking);
    }
  } catch (error) {
    alert('Booking failed! Please try again.');
  }
};

// 🎉 EPIC SUCCESS ANIMATION
function showEpicSuccess(booking) {
  closeModal();
  
  document.getElementById('bookingRef').innerHTML = `
    <strong>Booking #${booking.id}</strong><br>
    E-ticket sent to ${booking.email || 'your email'}
  `;
  
  const successEl = document.getElementById('successAnim');
  successEl.style.display = 'block';
  
  // Animate confetti-like effect
  successEl.style.animation = 'none';
  setTimeout(() => successEl.style.animation = 'successBounce 0.6s ease', 10);
  
  setTimeout(() => {
    successEl.style.display = 'none';
    // Reset form for next booking
    document.getElementById('bookForm').reset();
  }, 5000);
}

// 🛫 NO FLIGHTS MESSAGE
function showNoFlights() {
  document.getElementById('results').innerHTML = `
    <div class="flight-card" style="text-align:center;padding:4rem;background:linear-gradient(135deg,#fef3c7,#fed7aa);">
      <div style="font-size:4rem;margin-bottom:1rem;">✈️</div>
      <h2 style="color:#92400e;font-size:2rem;margin-bottom:1rem;">No flights available</h2>
      <p style="color:#a16207;font-size:1.1rem;">Try different dates or cities</p>
      <div style="margin-top:2rem;">
        <button onclick="location.reload()" style="
          background:linear-gradient(135deg,#f59e0b,#d97706);
          color:white;padding:1rem 2.5rem;border:none;border-radius:12px;
          font-weight:600;cursor:pointer;font-size:1.1rem;">
          🔄 Search Again
        </button>
      </div>
    </div>
  `;
}

// 📱 PWA READY - Install prompt
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  deferredPrompt = e;
  // Show install button (add to UI if needed)
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
    document.querySelector('.search-btn').click();
  }
  if (e.key === 'Escape') closeModal();
});

// Service Worker for offline (PWA)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(console.error);
}

// ========================================
// END PREMIUM JAVASCRIPT
// ========================================
console.log('✈️ IndiGo Air Premium JS Loaded - Ready for production!');