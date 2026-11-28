const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');

menuButton.hidden = false;
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  if (!event.target.closest('a') || menuButton.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  const section = document.getElementById(event.target.closest('a').hash.slice(1));
  if (section) {
    section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});
window.matchMedia('(min-width: 821px)').addEventListener('change', () => setMenu(false));

document.querySelectorAll('[data-language]').forEach(link => {
  link.addEventListener('click', event => {
    if (!location.hash || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href);
    url.hash = location.hash;
    event.preventDefault();
    location.href = url.href;
  });
});

const lightbox = document.querySelector('.lightbox');
if (lightbox) {
  const items = [...document.querySelectorAll('.gallery-item')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const more = document.querySelector('[data-more]');
  const boxImage = lightbox.querySelector('img');
  const boxCaption = lightbox.querySelector('figcaption');
  const count = lightbox.querySelector('.lightbox-count');
  const previous = lightbox.querySelector('[data-prev]');
  const next = lightbox.querySelector('[data-next]');
  let filter = 'all';
  let expanded = false;
  let position = 0;
  let visible = [];
  let opener;

  function updateGallery() {
    const matched = items.filter(item => filter === 'all' || item.dataset.category === filter);
    visible = filter === 'all' && !expanded ? matched.slice(0, 6) : matched;
    items.forEach(item => { item.hidden = !visible.includes(item); });
    filters.forEach(button => { button.setAttribute('aria-pressed', String(button.dataset.filter === filter)); });
    more.hidden = filter !== 'all' || items.length <= 6;
    more.textContent = expanded ? more.dataset.less : more.dataset.show;
    more.setAttribute('aria-expanded', String(expanded));
  }

  function showPhoto(index) {
    position = (index + visible.length) % visible.length;
    const item = visible[position];
    const link = item.querySelector('[data-photo]');
    boxImage.src = link.href;
    boxImage.alt = link.querySelector('img').alt;
    boxCaption.textContent = item.querySelector('figcaption').textContent;
    count.textContent = `${position + 1} / ${visible.length}`;
    previous.disabled = next.disabled = visible.length < 2;
  }

  document.querySelector('.filters').hidden = false;
  filters.forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    updateGallery();
  }));
  more.addEventListener('click', () => {
    expanded = !expanded;
    updateGallery();
  });
  items.forEach(item => item.querySelector('[data-photo]').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof lightbox.showModal !== 'function') return;
    event.preventDefault();
    opener = event.currentTarget;
    showPhoto(visible.indexOf(item));
    lightbox.showModal();
    lightbox.querySelector('[data-close]').focus();
  }));
  lightbox.querySelector('[data-close]').addEventListener('click', () => lightbox.close());
  previous.addEventListener('click', () => showPhoto(position - 1));
  next.addEventListener('click', () => showPhoto(position + 1));
  lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
  lightbox.addEventListener('close', () => opener?.focus());
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(position + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  updateGallery();
}

const form = document.querySelector('.contact-form');
const status = document.querySelector('#delivery');
const copy = JSON.parse(form.dataset.copy);
const submit = form.querySelector('[type=submit]');
const fields = [...form.querySelectorAll('input, select, textarea')];

form.noValidate = true;
submit.disabled = false;
fields.forEach(field => field.addEventListener('input', () => field.removeAttribute('aria-invalid')));
document.querySelector('[data-outreach-link]').addEventListener('click', () => {
  form.elements.topic.value ||= '0';
});

function validate() {
  let firstInvalid;
  let message;
  fields.forEach(field => {
    field.removeAttribute('aria-invalid');
    const value = field.value.trim();
    let error = '';
    if (!value) error = copy.required;
    else if (field.validity.typeMismatch) error = copy.invalid;
    else if (field.name === 'message' && value.length < 10) error = copy.short;
    if (error) {
      field.setAttribute('aria-invalid', 'true');
      if (!firstInvalid) {
        firstInvalid = field;
        message = error;
      }
    }
  });
  if (!firstInvalid) return true;
  status.textContent = message;
  firstInvalid.focus();
  return false;
}

async function submitMessage(event) {
  event.preventDefault();
  if (submit.disabled) return;
  if (!validate()) return;
  const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
  values.topic = copy.topics[Number(values.topic)];
  const { email, endpoint } = form.dataset;
  if (endpoint) {
    submit.disabled = true;
    status.textContent = copy.sending;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
        signal: AbortSignal.timeout(15000),
      });
      const accepted = response.status === 204 || (response.ok && (await response.json()).ok === true);
      if (!accepted) throw new Error('Contact service rejected the message.');
      status.textContent = copy.success;
      form.reset();
    } catch {
      status.textContent = copy.failure;
    } finally {
      submit.disabled = false;
    }
  } else if (email) {
    const subject = encodeURIComponent(`AgroQoru — ${values.topic}`);
    const body = encodeURIComponent(`${values.message}\n\n${values.name}\n${values.email}`);
    location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    status.textContent = copy.drafted;
  } else {
    status.textContent = copy.unavailable;
  }
}

form.addEventListener('submit', submitMessage);
submit.addEventListener('click', submitMessage);

