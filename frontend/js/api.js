const session = {
  get token() { return localStorage.getItem('token'); },
  get role() { return localStorage.getItem('userRole'); },
  clear() { localStorage.removeItem('token'); localStorage.removeItem('userRole'); }
};
const canCreate = () => !!session.token && ['creator', 'admin'].includes(session.role);

function toLogin(message) {
  session.clear();
  if (message) sessionStorage.setItem('flash', message);
  location.replace('login.html');
}

async function apiFetch(endpoint, options = {}) {
  // Accept wajib: tanpa ini Laravel mencoba redirect saat 401
  const headers = { Accept: 'application/json', ...options.headers };
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (session.token) headers.Authorization = `Bearer ${session.token}`;

  let response;
  try {
    response = await fetch(API_BASE_URL + endpoint, { ...options, headers });
  } catch {
    throw new Error('Server tidak dapat dihubungi. Cek backend dan CORS.');
  }
  const body = await response.json().catch(() => null);
  if (response.ok) return body;

  if (response.status === 401 && endpoint !== '/login') toLogin('Sesi berakhir, silakan login kembali.');
  let message = body?.message || 'Terjadi kesalahan pada server.';
  if (response.status === 403) message = `Akses ditolak. ${body?.message ?? ''}`;
  if (response.status === 413) message = 'File terlalu besar untuk server.';
  throw Object.assign(new Error(message), { status: response.status, errors: body?.errors });
}

// Membuat elemen dengan textContent (aman dari XSS)
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function cover(m) {
  if (!m.file_url) return el('div', { className: 'cover empty', textContent: 'Belum ada file' });
  if (m.file_type?.startsWith('image/')) return el('img', { className: 'cover', src: m.file_url, alt: m.title });
  if (m.file_type?.startsWith('video/')) return el('video', { className: 'cover', src: m.file_url, controls: true });
  return el('div', { className: 'cover empty' }, el('a', { href: m.file_url, target: '_blank', textContent: 'Buka file' }));
}

function showErrors(form, error) {
  for (const [field, messages] of Object.entries(error.errors ?? {})) {
    const slot = form.querySelector(`[data-error="${field}"]`);
    if (slot) slot.textContent = messages[0];
  }
  form.querySelector('.status').textContent = error.message;
}

// Loading, tombol nonaktif, dan error untuk semua form
function handleForm(form, action) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('[type=submit]');
    const status = form.querySelector('.status');
    form.querySelectorAll('[data-error]').forEach((s) => (s.textContent = ''));
    button.disabled = true;
    status.textContent = 'Memproses...';
    try {
      const data = new FormData(form); // diambil sebelum input berubah
      status.textContent = (await action(data)) ?? '';
    } catch (error) {
      showErrors(form, error);
    } finally {
      button.disabled = false;
    }
  });
}

function renderNav() {
  const nav = document.querySelector('nav');
  nav.append(el('a', { href: 'index.html', className: 'brand', textContent: 'FlipPlay' }));
  if (canCreate()) nav.append(el('a', { href: 'studio.html', textContent: 'Creator Studio' }));
  if (!session.token) {
    nav.append(el('a', { href: 'login.html', textContent: 'Masuk' }), el('a', { href: 'register.html', textContent: 'Daftar' }));
    return;
  }
  const out = el('button', { textContent: 'Keluar' });
  out.onclick = async () => {
    out.disabled = true;
    out.textContent = 'Keluar...';
    try {
      await apiFetch('/logout', { method: 'POST' });
      toLogin('Anda sudah keluar.');
    } catch (error) {
      toLogin(error.status === 401 ? 'Sesi berakhir, silakan login kembali.' : 'Keluar di perangkat ini saja; server tidak merespons.');
    }
  };
  nav.append(out);
}
renderNav();