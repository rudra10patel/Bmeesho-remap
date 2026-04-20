const screens = Array.from(document.querySelectorAll('[data-screen]'));
const app = document.getElementById('app');

let navStack = ['splash'];

const DUMMY_PRODUCTS = [
  {
    name: 'Women Printed Kurti (Cotton Blend)',
    price: 349,
    mrp: 899,
    off: 61,
    rating: 4.2,
    reviews: '18k',
    badge: 'Free Delivery',
  },
  {
    name: 'Men Solid Casual Shirt (Slim Fit)',
    price: 299,
    mrp: 799,
    off: 63,
    rating: 4.0,
    reviews: '9k',
    badge: 'Top Rated',
  },
  {
    name: 'Kids Combo Set (T-shirt + Shorts)',
    price: 269,
    mrp: 699,
    off: 62,
    rating: 4.3,
    reviews: '6k',
    badge: 'Free Delivery',
  },
  {
    name: 'Home Cotton Bedsheet (Double)',
    price: 399,
    mrp: 999,
    off: 60,
    rating: 4.1,
    reviews: '11k',
    badge: 'Trending',
  },
  {
    name: 'Oxidised Jewellery Set (Necklace + Earrings)',
    price: 179,
    mrp: 499,
    off: 64,
    rating: 4.4,
    reviews: '22k',
    badge: 'Bestseller',
  },
  {
    name: 'Stationery Kit (Pens + Highlighters)',
    price: 149,
    mrp: 399,
    off: 63,
    rating: 4.0,
    reviews: '3k',
    badge: 'Value Pack',
  },
  {
    name: 'Women Stylish Sandals (Comfort Sole)',
    price: 329,
    mrp: 899,
    off: 63,
    rating: 4.1,
    reviews: '7k',
    badge: 'Free Delivery',
  },
  {
    name: 'Kitchen Storage Containers (Set of 6)',
    price: 249,
    mrp: 699,
    off: 64,
    rating: 4.2,
    reviews: '5k',
    badge: 'New',
  },
];

function formatINR(value) {
  try {
    return new Intl.NumberFormat('en-IN').format(value);
  } catch {
    return String(value);
  }
}

function renderHomeProducts() {
  const host = document.getElementById('homeProducts');
  if (!host) return;
  if (host.dataset.rendered === '1') return;

  host.innerHTML = DUMMY_PRODUCTS.map((p, idx) => {
    const emoji = idx % 2 === 0 ? '🛍️' : '✨';
    return `
      <article class="productCard" aria-label="${p.name}">
        <div class="productImg" aria-hidden="true">
          <div class="productBadge">${emoji} ${p.badge}</div>
        </div>
        <div class="productBody">
          <div class="productName">${p.name}</div>
          <div class="productPriceRow">
            <div class="productPrice">₹ ${formatINR(p.price)}</div>
            <div class="productMrp">₹ ${formatINR(p.mrp)}</div>
            <div class="productOff">${p.off}% off</div>
          </div>
          <div class="productMeta"><b>${p.rating}</b> ⭐ · ${p.reviews} reviews</div>
        </div>
      </article>
    `;
  }).join('');

  host.dataset.rendered = '1';
}

function getInitialScreenFromHash() {
  const raw = (window.location.hash || '').replace('#', '').trim();
  const allowed = new Set([
    'splash',
    'welcome',
    'login',
    'phone',
    'otp',
    'done',
    'home',
    'categories',
    'profile',
    'cart',
    'supplier',
  ]);
  return allowed.has(raw) ? raw : null;
}

function syncTabbars(activeScreen) {
  const allTabs = Array.from(document.querySelectorAll('.tabbar .tab'));
  allTabs.forEach((btn) => btn.classList.remove('tab--active'));

  const match = Array.from(document.querySelectorAll(`.tabbar [data-action="nav:${activeScreen}"]`));
  match.forEach((btn) => btn.classList.add('tab--active'));
}

function showScreen(name, { push = true } = {}) {
  screens.forEach((s) => s.classList.toggle('screen--active', s.dataset.screen === name));

  // Keep URL in sync so refresh preserves current screen.
  if (window.location.hash !== `#${name}`) {
    window.history.replaceState(null, '', `#${name}`);
  }

  if (push) {
    const last = navStack[navStack.length - 1];
    if (last !== name) navStack.push(name);
  }

  syncTabbars(name);
}

function back() {
  if (navStack.length <= 1) return;
  navStack.pop();
  const prev = navStack[navStack.length - 1];
  showScreen(prev, { push: false });
}

function maskIndianNumber(value) {
  const digits = (value || '').replace(/\D/g, '');
  if (digits.length < 2) return '+91-**********98';
  const last2 = digits.slice(-2);
  return `+91-**********${last2}`;
}

function setupOtpInputs() {
  const inputs = Array.from(document.querySelectorAll('.otp'));
  inputs.forEach((input, idx) => {
    input.addEventListener('input', () => {
      input.value = (input.value || '').replace(/\D/g, '').slice(0, 1);
      if (input.value && inputs[idx + 1]) inputs[idx + 1].focus();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !input.value && inputs[idx - 1]) {
        inputs[idx - 1].focus();
      }
    });
  });
}

app.addEventListener('click', (e) => {
  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) return;

  const action = actionEl.dataset.action;

  if (action.startsWith('nav:')) {
    const target = action.split(':')[1];
    showScreen(target);
    return;
  }

  if (action === 'back') back();
  if (action === 'toLogin') showScreen('login');
  if (action === 'toPhone') showScreen('phone');

  if (action === 'toOtp') {
    const phone = document.getElementById('phoneInput')?.value || '';
    const masked = document.getElementById('maskedNumber');
    if (masked) masked.textContent = maskIndianNumber(phone);

    showScreen('otp');
    const firstOtp = document.querySelector('.otp');
    if (firstOtp) firstOtp.focus();
  }

  if (action === 'toDone') {
    showScreen('done');
    window.setTimeout(() => showScreen('home'), 900);
  }

  if (action === 'resend') {
    const otpInputs = Array.from(document.querySelectorAll('.otp'));
    otpInputs.forEach((i) => (i.value = ''));
    if (otpInputs[0]) otpInputs[0].focus();
  }
});

// Auto-advance splash -> welcome like the app
window.addEventListener('load', () => {
  setupOtpInputs();
  renderHomeProducts();

  const initial = getInitialScreenFromHash();
  if (initial && initial !== 'splash') {
    navStack = [initial];
    showScreen(initial, { push: false });
    return;
  }

  showScreen('splash', { push: true });
  window.setTimeout(() => showScreen('welcome'), 900);
});

// Phone input: auto-format +91- prefix feel (lightweight)
const phoneInput = document.getElementById('phoneInput');
if (phoneInput) {
  phoneInput.addEventListener('input', () => {
    const digits = phoneInput.value.replace(/\D/g, '').slice(0, 10);
    phoneInput.value = digits ? `+91-${digits}` : '+91-';
  });

  phoneInput.addEventListener('focus', () => {
    if (!phoneInput.value) phoneInput.value = '+91-';
  });
}
