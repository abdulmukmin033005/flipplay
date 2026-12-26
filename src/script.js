const form = document.getElementById('contact-form');

const validators = {
  name: {
    input: document.getElementById('name'),
    error: document.getElementById('name-error'),
    validate: (value) => (value.trim().length >= 2 ? '' : 'Nama lengkap wajib diisi minimal 2 karakter.')
  },
  email: {
    input: document.getElementById('email'),
    error: document.getElementById('email-error'),
    validate: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Format email tidak valid.')
  },
  message: {
    input: document.getElementById('message'),
    error: document.getElementById('message-error'),
    validate: (value) => (value.trim().length >= 10 ? '' : 'Pesan minimal 10 karakter.')
  }
};

function setFieldState(fieldName, message) {
  const { input, error } = validators[fieldName];
  const hasError = Boolean(message);

  input.classList.toggle('border-red-500', hasError);
  input.classList.toggle('focus:border-red-500', hasError);
  input.classList.toggle('border-slate-800', !hasError);

  if (hasError) {
    error.textContent = message;
    error.classList.remove('hidden');
  } else {
    error.textContent = '';
    error.classList.add('hidden');
  }

  return !hasError;
}

Object.keys(validators).forEach((fieldName) => {
  const field = validators[fieldName];

  field.input.addEventListener('input', () => {
    const message = field.validate(field.input.value);
    setFieldState(fieldName, message);
  });

  field.input.addEventListener('blur', () => {
    const message = field.validate(field.input.value);
    setFieldState(fieldName, message);
  });
});

if (form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    let isValid = true;

    Object.keys(validators).forEach((fieldName) => {
      const value = validators[fieldName].input.value;
      const message = validators[fieldName].validate(value);

      if (!setFieldState(fieldName, message)) {
        isValid = false;
      }
    });

    if (isValid) {
      alert('Pesan berhasil dikirim!');
      form.reset();
      Object.keys(validators).forEach((fieldName) => setFieldState(fieldName, ''));
    }
  });
}
