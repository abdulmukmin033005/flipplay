const form = document.querySelector('form');
const cancel = document.querySelector('#cancel');
const listStatus = document.querySelector('#list-status');
let editingId = null;
let currentPage = 1;

function setMode(m) {
  editingId = m?.id ?? null;
  form.reset();
  form.querySelectorAll('[data-error], .status').forEach((s) => (s.textContent = ''));
  document.querySelector('#mode').textContent = m ? `Ubah: ${m.title}` : 'Tambah konten';
  cancel.hidden = !m;
  if (!m) return;
  for (const key of ['title', 'genre', 'type', 'year', 'episodes']) form.elements[key].value = m[key] ?? '';
  form.scrollIntoView();
}
cancel.onclick = () => setMode(null);

async function remove(m, button) {
  if (!confirm(`Hapus "${m.title}"? Tindakan ini tidak bisa dibatalkan.`)) return;
  button.disabled = true;
  listStatus.textContent = 'Menghapus...';
  try {
    await apiFetch(`/media/${m.id}`, { method: 'DELETE' });
    if (editingId === m.id) setMode(null);
    await load(currentPage);
  } catch (error) {
    listStatus.textContent = error.message;
    button.disabled = false;
  }
}

async function load(page = 1) {
  listStatus.textContent = 'Memuat konten...';
  try {
    const { studio } = await apiFetch(`/creator/studio?page=${page}`);
    const { current_page, last_page } = studio.pagination;
    if (page > last_page) return load(last_page);
    currentPage = current_page;
    document.querySelector('.grid').replaceChildren(...studio.media.map((m) =>
      el('article', {}, cover(m), el('h2', { textContent: m.title }),
        el('button', { textContent: 'Ubah', onclick: () => setMode(m) }),
        el('button', { textContent: 'Hapus', onclick: (e) => remove(m, e.target) }))));
    listStatus.textContent = studio.media.length ? '' : 'Belum ada konten. Tambahkan lewat form di atas.';
    const pager = document.querySelector('.pager');
    pager.replaceChildren();
    if (current_page > 1) pager.append(el('button', { textContent: 'Sebelumnya', onclick: () => load(current_page - 1) }));
    if (current_page < last_page) pager.append(el('button', { textContent: 'Berikutnya', onclick: () => load(current_page + 1) }));
  } catch (error) {
    listStatus.textContent = error.message;
  }
}

handleForm(form, async (data) => {
  if (!data.get('file')?.size) data.delete('file');
  // PHP tidak membaca multipart pada PATCH, jadi pakai method spoofing
  if (editingId) data.append('_method', 'PATCH');
  await apiFetch(editingId ? `/media/${editingId}` : '/media', { method: 'POST', body: data });
  setMode(null);
  load();
  return 'Konten tersimpan.';
});

if (canCreate()) load();