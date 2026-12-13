document.addEventListener('DOMContentLoaded', () => {
  // Dark theme toggle
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('theme') || 'light';
  
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    themeToggle.textContent = '☀️';
  }
  
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });

  const form = document.getElementById('regForm');
  const fields = {
    firstName: document.getElementById('firstName'),
    lastName: document.getElementById('lastName'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    dob: document.getElementById('dob'),
    gender: () => document.querySelector('input[name="gender"]:checked'),
    roll: document.getElementById('roll'),
    course: document.getElementById('course'),
    country: document.getElementById('country'),
    address: document.getElementById('address'),
    city: document.getElementById('city'),
    state: document.getElementById('state'),
    postalCode: document.getElementById('postalCode'),
    password: document.getElementById('password'),
    confirmPassword: document.getElementById('confirmPassword'),
    photo: document.getElementById('photo'),
  };

  function showError(id, msg) {
    const el = document.getElementById(id + 'Error');
    const inputEl = document.getElementById(id);

    if (!el) return;

    if (msg) {
      el.textContent = msg;
      inputEl?.classList?.add('invalid');
    } else {
      el.textContent = '';
      inputEl?.classList?.remove('invalid');
    }
  }

  function validateEmail(value) {
    // simple email regex (sufficient for client validation)
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validatePhone(value) {
    return /^\d{10}$/.test(value);
  }

  function calculateAge(dobStr) {
    if (!dobStr) return null;
    const dob = new Date(dobStr);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    return age;
  }

  function validatePassword(pw) {
    // at least 8 chars, 1 upper, 1 lower, 1 digit
    return /(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}/.test(pw);
  }

  function validatePhoto(fileInput) {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return { ok: true };
    const okTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!okTypes.includes(file.type)) return { ok: false, msg: 'Only jpg/png/gif/webp allowed.' };
    if (file.size > 2 * 1024 * 1024) return { ok: false, msg: 'File must be smaller than 2MB.' };
    return { ok: true };
  }

  function validateField(name) {
    switch (name) {
      case 'firstName':
        if (!fields.firstName.value.trim() || fields.firstName.value.trim().length < 2) showError('firstName', 'Enter at least 2 characters.');
        else showError('firstName', '');
        break;
      case 'lastName':
        if (!fields.lastName.value.trim() || fields.lastName.value.trim().length < 2) showError('lastName', 'Enter at least 2 characters.');
        else showError('lastName', '');
        break;
      case 'email':
        if (!fields.email.value || !validateEmail(fields.email.value)) showError('email', 'Enter a valid email.');
        else showError('email', '');
        break;
      case 'phone':
        if (!fields.phone.value || !validatePhone(fields.phone.value)) showError('phone', 'Enter a 10-digit phone number.');
        else showError('phone', '');
        break;
      case 'dob': {
        const age = calculateAge(fields.dob.value);
        if (!fields.dob.value) showError('dob', 'Enter date of birth.');
        else if (age === null || age < 16) showError('dob', 'Student must be at least 16 years old.');
        else showError('dob', '');
        break;
      }
      case 'gender':
        if (!fields.gender()) showError('gender', 'Select gender.');
        else showError('gender', '');
        break;
      case 'roll':
        if (!fields.roll.value || !/^SR-\d{4}$/.test(fields.roll.value)) showError('roll', 'Roll must match SR-1234.');
        else showError('roll', '');
        break;
      case 'course':
        if (!fields.course.value) showError('course', 'Select a course.');
        else showError('course', '');
        break;
      case 'country':
        if (!fields.country.value) showError('country', 'Select a country.');
        else showError('country', '');
        break;
      case 'address':
        // Address is optional, but if provided it should be meaningful.
        if (fields.address.value && fields.address.value.trim().length < 5) {
          showError('address', 'Address seems too short.');
        } else {
          showError('address', '');
        }
        break;
      case 'city':
        if (fields.country.value === 'United States') {
          if (!fields.city.value.trim()) showError('city', 'City required for US address.');
          else showError('city', '');
        } else {
          showError('city', '');
        }
        break;
      case 'state':
        if (fields.country.value === 'United States') {
          if (!fields.state.value.trim()) showError('state', 'State required.');
          else if (!/^[A-Z]{2}$/.test(fields.state.value.trim())) showError('state', 'Use 2-letter state code (e.g., CA).');
          else showError('state', '');
        } else {
          showError('state', '');
        }
        break;
      case 'postalCode':
        if (fields.country.value === 'United States') {
          if (!fields.postalCode.value.trim()) showError('postalCode', 'ZIP required.');
          else if (!/^\d{5}(?:-\d{4})?$/.test(fields.postalCode.value.trim())) showError('postalCode', 'Invalid ZIP format.');
          else showError('postalCode', '');
        } else {
          // For non-US, light validation: length check
          if (fields.postalCode.value && fields.postalCode.value.length < 3) showError('postalCode', 'Too short.');
          else showError('postalCode', '');
        }
        break;
      case 'password':
        if (!fields.password.value || !validatePassword(fields.password.value)) showError('password', 'Password must be 8+ chars with upper, lower and number.');
        else showError('password', '');
        // re-check confirm
        validateField('confirmPassword');
        break;
      case 'confirmPassword':
        if (!fields.confirmPassword.value) showError('confirmPassword', 'Confirm your password.');
        else if (fields.password.value !== fields.confirmPassword.value) showError('confirmPassword', 'Passwords do not match.');
        else showError('confirmPassword', '');
        break;
      case 'photo': {
        const res = validatePhoto(fields.photo);
        if (!fields.photo.files || fields.photo.files.length === 0) {
          showError('photo', '');
        } else {
          showError('photo', res.ok ? '' : res.msg);
        }
        break;
      }
    }
  }

  // attach blur/change listeners
  ['firstName','lastName','email','phone','dob','roll','course','country','address','city','state','postalCode','password','confirmPassword','photo'].forEach(name => {
    const el = fields[name];
    if (!el) return;
    el.addEventListener('blur', () => validateField(name));
    el.addEventListener('change', () => validateField(name));
  });

  document.querySelectorAll('input[name="gender"]').forEach(r => r.addEventListener('change', () => validateField('gender')));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    // validate all fields
    ['firstName','lastName','email','phone','dob','gender','roll','course','country','address','city','state','postalCode','password','confirmPassword','photo'].forEach(validateField);

    // collect any shown errors
    const errors = Array.from(document.querySelectorAll('.error')).some(div => div.textContent.trim() !== '');
    const msgEl = document.getElementById('formMessage');

    if (errors) {
      msgEl.textContent = 'Please fix the errors above.';
      msgEl.className = 'form-message error';
      msgEl.focus();
      return;
    }

    const formData = new FormData(form);
    const payload = {};
    formData.forEach((value, key) => {
      payload[key] = value instanceof File ? (value.name || '') : value;
    });

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      msgEl.textContent = data.message || 'Registration successful.';
      msgEl.className = 'form-message success';
      console.log('Submitted data:', payload);

      setTimeout(() => form.reset(), 600);
    } catch (error) {
      msgEl.textContent = error.message || 'Registration failed.';
      msgEl.className = 'form-message error';
      console.error(error);
    }
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    document.querySelectorAll('.error').forEach(e => e.textContent = '');
    const msgEl = document.getElementById('formMessage');
    msgEl.textContent = '';
    msgEl.className = 'form-message';
  });
});