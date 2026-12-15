const FORM_RECIPIENT_EMAIL = 'ciasteczek19@gmail.com';

const TEAM_MEMBERS = [
  {
    id: 'member-1',
    name: 'Imię i Nazwisko',
    role: 'Stanowisko / Specjalizacja',
    bio: 'Miejsce na krótki opis zakresu obowiązków (np. diagnostyka wrzecion, przyjęcia serwisowe i wyceny).',
    phone: '+48 000 000 000',
    email: 'biuro@woltech-serwis.pl',
    photo: ''
  },
  {
    id: 'member-2',
    name: 'Imię i Nazwisko',
    role: 'Stanowisko / Specjalizacja',
    bio: 'Miejsce na krótki opis zakresu obowiązków (np. regeneracja mechaniczna, wymiana łożysk precyzyjnych i wyważanie).',
    phone: '+48 000 000 000',
    email: 'serwis@woltech-serwis.pl',
    photo: ''
  },
  {
    id: 'member-3',
    name: 'Imię i Nazwisko',
    role: 'Stanowisko / Specjalizacja',
    bio: 'Miejsce na krótki opis zakresu obowiązków (np. elektrowrzeciona, przewijanie stojanów i testy końcowe).',
    phone: '+48 000 000 000',
    email: 'elektro@woltech-serwis.pl',
    photo: ''
  }
];

function initSpindleShowcase() {
  const stage = document.getElementById('spindleStage');
  const layers = document.querySelectorAll('.hero-warstwa');
  const cadLayer = document.getElementById('spindleCadLayer');
  const scanBeam = document.getElementById('scanBeam');
  const btnExplode = document.getElementById('btnExplode');
  const btnSection = document.getElementById('btnSection');
  const statusText = document.getElementById('spindleStatusText');

  if (!stage || !cadLayer || !scanBeam || !btnExplode || !btnSection) return;

  let autoTimer = null;
  let modeTimer = null;
  let scanFrameId = null;
  let userPaused = false;
  let currentMode = 'assembled';

  function cancelPendingTimers() {
    if (scanFrameId) {
      cancelAnimationFrame(scanFrameId);
      scanFrameId = null;
    }
    if (modeTimer) {
      clearTimeout(modeTimer);
      modeTimer = null;
    }
  }

  function setLayersState(state) {
    layers.forEach((layer) => {
      layer.setAttribute('data-stan', state);
    });
  }

  function setScanProgress(percent) {
    const clamped = Math.max(0, Math.min(100, percent));
    cadLayer.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    scanBeam.style.left = `${clamped}%`;
  }

  function resetCadImmediately() {
    cancelPendingTimers();
    cadLayer.style.opacity = '0';
    cadLayer.style.visibility = 'hidden';
    setScanProgress(0);
    scanBeam.classList.remove('active');
  }

  function animateScan(fromPercent, toPercent, durationMs, onComplete) {
    cancelPendingTimers();
    cadLayer.style.visibility = 'visible';
    cadLayer.style.opacity = '1';

    const startTime = performance.now();
    scanBeam.classList.add('active');

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      const current = fromPercent + (toPercent - fromPercent) * eased;
      setScanProgress(current);

      if (progress < 1) {
        scanFrameId = requestAnimationFrame(step);
      } else {
        scanFrameId = null;
        if (toPercent === 0 || toPercent === 100) {
          setTimeout(() => scanBeam.classList.remove('active'), 200);
        }
        if (toPercent === 0) {
          cadLayer.style.opacity = '0';
          cadLayer.style.visibility = 'hidden';
        }
        if (onComplete) onComplete();
      }
    }

    scanFrameId = requestAnimationFrame(step);
  }

  function setAssembledMode(callback) {
    cancelPendingTimers();
    currentMode = 'assembled';
    setLayersState('zlozone');
    btnExplode.classList.remove('active');
    btnExplode.textContent = 'Rozłóż części';
    btnSection.classList.remove('active');
    btnSection.textContent = 'Pokaż przekrój';
    statusText.textContent = 'Pełna regeneracja mechaniczna i elektryczna wrzecion CNC wszystkich marek.';

    modeTimer = setTimeout(() => {
      if (currentMode === 'assembled') {
        stage.dataset.mode = 'assembled';
        if (callback) callback();
      }
    }, 800);
  }

  function setExplodedMode() {
    resetCadImmediately();
    currentMode = 'exploded';
    stage.dataset.mode = 'exploded';
    requestAnimationFrame(() => {
      setLayersState('rozlozone');
    });
    btnExplode.classList.add('active');
    btnExplode.textContent = 'Złóż wrzeciono';
    btnSection.classList.remove('active');
    btnSection.textContent = 'Pokaż przekrój';
    statusText.textContent = 'Weryfikacja podzespołów: oprawa przednia, zespół łożyskowy, skrzynka przyłączy, korpus i wentylator.';
  }

  function setSectionMode() {
    cancelPendingTimers();
    currentMode = 'section';
    setLayersState('zlozone');
    stage.dataset.mode = 'assembled';
    btnExplode.classList.remove('active');
    btnExplode.textContent = 'Rozłóż części';
    btnSection.classList.add('active');
    btnSection.textContent = 'Widok zewnętrzny';
    statusText.textContent = 'Dokumentacja techniczna i geometria wewnętrzna: oprawka HSK, łożyska skośne, wirnik i stojan.';
    animateScan(0, 100, 1100);
  }

  function stopAutoSequence() {
    userPaused = true;
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
  }

  function runAutoSequence() {
    if (userPaused) return;

    autoTimer = setTimeout(() => {
      if (userPaused) return;
      setExplodedMode();

      autoTimer = setTimeout(() => {
        if (userPaused) return;
        setAssembledMode(() => {
          if (userPaused) return;
          autoTimer = setTimeout(() => {
            if (userPaused) return;
            setSectionMode();

            autoTimer = setTimeout(() => {
              if (userPaused) return;
              animateScan(100, 0, 750, () => {
                setAssembledMode();
                runAutoSequence();
              });
            }, 3000);
          }, 900);
        });
      }, 3400);
    }, 2000);
  }

  btnExplode.addEventListener('click', (e) => {
    e.preventDefault();
    stopAutoSequence();
    if (currentMode === 'exploded') {
      setAssembledMode();
    } else {
      setExplodedMode();
    }
  });

  btnSection.addEventListener('click', (e) => {
    e.preventDefault();
    stopAutoSequence();
    if (currentMode === 'section') {
      animateScan(100, 0, 750, () => {
        setAssembledMode();
      });
    } else {
      setSectionMode();
    }
  });

  resetCadImmediately();
  runAutoSequence();
}

function renderTeam() {
  const grid = document.getElementById('teamGrid');
  if (!grid) return;

  grid.innerHTML = TEAM_MEMBERS.map((member) => {
    const photoMarkup = member.photo
      ? `<img src="${member.photo}" alt="${member.name}">`
      : `<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
           <circle cx="12" cy="8" r="4"/>
           <path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"/>
         </svg>
         <span>Zdjęcie do uzupełnienia</span>`;

    return `
      <article class="team-card" data-member-id="${member.id}">
        <button type="button" class="team-trigger" aria-expanded="false">
          <div class="team-photo">${photoMarkup}</div>
          <div class="team-summary">
            <div>
              <h3>${member.name}</h3>
              <p>${member.role}</p>
            </div>
            <span class="team-toggle-icon" aria-hidden="true">+</span>
          </div>
        </button>
        <div class="team-details">
          <p class="team-bio">${member.bio}</p>
          <div class="team-links">
            <a href="tel:${member.phone.replace(/\s+/g, '')}">Tel: ${member.phone}</a>
            <a href="mailto:${member.email}">E-mail: ${member.email}</a>
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.team-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const card = trigger.closest('.team-card');
      const isOpen = card.classList.contains('active');

      grid.querySelectorAll('.team-card').forEach((otherCard) => {
        otherCard.classList.remove('active');
        otherCard.querySelector('.team-trigger').setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        card.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

function initNavigation() {
  const toggle = document.getElementById('mobileToggle');
  const nav = document.querySelector('.main-nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('open');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

function initFormTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  const hiddenInput = document.getElementById('requestType');
  const submitBtn = document.getElementById('submitBtn');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const type = tab.dataset.type;
      hiddenInput.value = type;
      submitBtn.textContent = type === 'Zgłoszenie awarii' ? 'Wyślij zgłoszenie awarii' : 'Wyślij zapytanie o wycenę';
    });
  });
}

function initServiceForm() {
  const form = document.getElementById('serviceForm');
  const statusEl = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    statusEl.className = 'form-status';
    statusEl.textContent = '';

    const companyName = document.getElementById('companyName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const spindleModel = document.getElementById('spindleModel').value.trim();
    const city = document.getElementById('city').value.trim();
    const description = document.getElementById('description').value.trim();
    const requestType = document.getElementById('requestType').value;

    if (!companyName || !phone || !email || !description) {
      statusEl.classList.add('error');
      statusEl.textContent = 'Uzupełnij wszystkie wymagane pola oznaczone gwiazdką (*).';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Wysyłanie...';

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(FORM_RECIPIENT_EMAIL)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `WolTech – ${requestType}: ${companyName}`,
          Typ_zgloszenia: requestType,
          Klient: companyName,
          Telefon: phone,
          Email: email,
          Model_wrzeciona: spindleModel || 'Nie podano',
          Miejscowosc: city || 'Nie podano',
          Opis: description
        })
      });

      if (!response.ok) {
        throw new Error('Błąd wysyłki');
      }

      statusEl.classList.add('success');
      statusEl.textContent = 'Zgłoszenie zostało wysłane. Skontaktujemy się z Tobą najszybciej jak to możliwe.';
      form.reset();
    } catch (error) {
      statusEl.classList.add('error');
      statusEl.textContent = 'Nie udało się wysłać formularza. Spróbuj ponownie lub zadzwoń bezpośrednio do naszego zespołu.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = requestType === 'Zgłoszenie awarii' ? 'Wyślij zgłoszenie awarii' : 'Wyślij zapytanie o wycenę';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  initSpindleShowcase();
  renderTeam();
  initNavigation();
  initFormTabs();
  initServiceForm();
});