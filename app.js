// Ruido analógico VHS fijo en Canvas
const noiseCanvas = document.getElementById('vhs-noise-canvas');
const ctx = noiseCanvas ? noiseCanvas.getContext('2d') : null;

function resizeNoise() {
  if (!noiseCanvas) return;
  noiseCanvas.width = Math.min(window.innerWidth, 420);
  noiseCanvas.height = Math.min(window.innerHeight, 280);
}

function drawNoise() {
  if (ctx && noiseCanvas) {
    const w = noiseCanvas.width;
    const h = noiseCanvas.height;
    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.random() * 255;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  requestAnimationFrame(drawNoise);
}

resizeNoise();
window.addEventListener('resize', resizeNoise);
requestAnimationFrame(drawNoise);

// Efecto de exposición prolongada / revelado al hacer scroll
const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  },
  { threshold: 0.1 }
);

document.querySelectorAll('.seg-card, .video-card, .card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  observer.observe(el);
});

// Lightbox carrusel aislado por sección
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lightbox-img');
const lbVid = document.getElementById('lightbox-video');
const lbCap = document.getElementById('lightbox-caption');
const lbClose = document.querySelector('.lightbox-close');
let activeGroup = [];
let lbIdx = 0;

function showLbItem(idx) {
  if (!activeGroup.length) return;
  lbIdx = (idx + activeGroup.length) % activeGroup.length;
  const el = activeGroup[lbIdx];
  const isVid = el.tagName === 'VIDEO';
  if (lbVid) { lbVid.pause(); lbVid.style.display = isVid ? 'block' : 'none'; }
  lbImg.style.display = isVid ? 'none' : 'block';
  if (isVid) { lbVid.src = el.currentSrc || el.src; }
  else { lbImg.src = el.src; lbImg.alt = el.alt; }
  const title = el.closest('.video-card, .seg-card')?.querySelector('h4')?.textContent || el.alt || '';
  lbCap.textContent = title;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}

function bindCarouselGroup(selector) {
  const items = Array.from(document.querySelectorAll(selector));
  items.forEach((el, i) => {
    el.style.cursor = 'zoom-in';
    el.addEventListener('click', e => {
      e.preventDefault();
      activeGroup = items;
      showLbItem(i);
    });
  });
}

bindCarouselGroup('#videos-proceso .video-card img, #videos-proceso .video-card video');
bindCarouselGroup('#antecedentes .segmented-grid:not(.referentes-row) .seg-card img');
bindCarouselGroup('.referentes-row .seg-card img');

document.querySelector('.lightbox-nav.prev')?.addEventListener('click', () => showLbItem(lbIdx - 1));
document.querySelector('.lightbox-nav.next')?.addEventListener('click', () => showLbItem(lbIdx + 1));

if (lbClose && lightbox) {
  const closeLb = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    if (lbVid) lbVid.pause();
  };
  lbClose.addEventListener('click', closeLb);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLb(); });
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') showLbItem(lbIdx - 1);
    if (e.key === 'ArrowRight') showLbItem(lbIdx + 1);
  });
}

// Alternar imágenes con efecto VHS
setInterval(() => {
  document.querySelectorAll('img[data-alt-src]').forEach(img => {
    img.classList.add('vhs-morph');
    setTimeout(() => {
      const current = img.getAttribute('src');
      const altSrc = img.getAttribute('data-alt-src');
      img.setAttribute('src', altSrc);
      img.setAttribute('data-alt-src', current);
      img.classList.remove('vhs-morph');
    }, 320);
  });
}, 3500);

// Rebobinado al navegar o scrollear hacia arriba
const hudPlay = document.querySelector('.vhs-hud span:first-child');
let lastScrollY = window.scrollY;
let rewindTimer = null;

function triggerRewind(duration = 420) {
  document.body.classList.add('is-rewinding');
  if (hudPlay) hudPlay.textContent = 'REW ◀◀';
  clearTimeout(rewindTimer);
  rewindTimer = setTimeout(() => {
    document.body.classList.remove('is-rewinding');
    if (hudPlay) hudPlay.textContent = 'PLAY ▶';
  }, duration);
}

window.addEventListener('scroll', () => {
  if (window.scrollY > 0 && window.scrollY < lastScrollY - 120) {
    triggerRewind(300);
  }
  lastScrollY = window.scrollY;
}, { passive: true });

document.querySelectorAll('.nav-links a, .brand').forEach(link => {
  link.addEventListener('click', () => triggerRewind(450));
});

// Dropdowns de Problemáticas y Cinta VHS
document.querySelectorAll('.problem-row').forEach(row => {
  row.addEventListener('click', () => row.classList.toggle('open'));
});

const tapePlanMap = ['general', 'arduino', 'software', 'software', 'general'];
const tapeSteps = document.querySelectorAll('.tape-step');
tapeSteps.forEach((step, idx) => {
  step.addEventListener('click', () => {
    const alreadyOpen = step.classList.contains('open');
    tapeSteps.forEach(s => s.classList.remove('open'));
    if (!alreadyOpen) step.classList.add('open');
    if (typeof selectPlan === 'function') {
      selectPlan(tapePlanMap[idx] || 'general');
    }
    window.dispatchEvent(new CustomEvent('memoria:instancia', { detail: { idx } }));
  });
});

// Planos Interactivos
const planCustom = document.getElementById('plan-custom');

function selectPlan(plan) {
  document.querySelectorAll('.plan-tab').forEach(t => t.classList.toggle('active', t.dataset.plan === plan));
  if (!planCustom) return;

  if (plan === 'general') {
    planCustom.innerHTML = `
      <h4 class="mono" style="color:var(--amber); margin-bottom:12px;">[01] CONEXIÓN GENERAL (TINTAS + CARRUSEL + SISTEMA)</h4>
      <svg class="plan-svg" viewBox="0 0 900 220" xmlns="http://www.w3.org/2000/svg">
        <rect x="20" y="70" width="150" height="70" rx="8" fill="#131620" stroke="#fbbf24" />
        <text x="35" y="102" fill="#eef2f7" font-size="12" font-weight="700">3 Frascos Tinta</text>
        <text x="35" y="120" fill="#98a2b3" font-size="10">Cinta cobre (A0-A2)</text>

        <path class="draw-wire" d="M 170 105 L 250 105" stroke="#fbbf24" stroke-width="2.5" fill="none" />
        <rect x="250" y="70" width="150" height="70" rx="8" fill="#131620" stroke="#22d3ee" />
        <text x="275" y="102" fill="#eef2f7" font-size="12" font-weight="700">Arduino UNO</text>
        <text x="275" y="120" fill="#98a2b3" font-size="10">USB Serial + Pin ~9</text>

        <path class="draw-wire" d="M 400 105 L 480 105" stroke="#22d3ee" stroke-width="2.5" fill="none" />
        <rect x="480" y="70" width="160" height="70" rx="8" fill="#131620" stroke="#f43f8e" />
        <text x="495" y="102" fill="#eef2f7" font-size="12" font-weight="700">Touch + Resolume</text>
        <text x="495" y="120" fill="#98a2b3" font-size="10">Spout + Cámara en vivo</text>

        <path class="draw-wire" d="M 640 105 L 720 105" stroke="#f43f8e" stroke-width="2.5" fill="none" />
        <rect x="720" y="70" width="160" height="70" rx="8" fill="#131620" stroke="#34d399" />
        <text x="735" y="102" fill="#eef2f7" font-size="12" font-weight="700">Retroproyector</text>
        <text x="735" y="120" fill="#98a2b3" font-size="10">Carrusel CDs/Prismas + Tul</text>
      </svg>
      <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:10px; margin-top:14px; font-size:0.82rem; color:var(--muted);">
        <div style="border-left:3px solid var(--amber); padding-left:8px;"><strong style="color:var(--text);">Táctil / Serial:</strong> A0–A2 (1 MΩ → GND) → USB 9600 baudios.</div>
        <div style="border-left:3px solid var(--cyan); padding-left:8px;"><strong style="color:var(--text);">Spout / Syphon:</strong> TouchDesigner → Resolume Arena.</div>
        <div style="border-left:3px solid var(--magenta); padding-left:8px;"><strong style="color:var(--text);">Luz / Refracción:</strong> Proyector → Vidrio → Cabezal → Carrusel → Tul.</div>
      </div>
    `;
  } else if (plan === 'arduino') {
    planCustom.innerHTML = `
      <h4 class="mono" style="color:var(--cyan); margin-bottom:12px;">[02] CONEXIÓN HARDWARE (ARDUINO + IRF830 + CARRUSEL + TINTAS)</h4>
      <svg class="plan-svg" viewBox="0 0 900 220" xmlns="http://www.w3.org/2000/svg">
        <rect x="20" y="55" width="170" height="100" rx="8" fill="#131620" stroke="#22d3ee" />
        <text x="40" y="88" fill="#eef2f7" font-size="12" font-weight="700">Arduino UNO</text>
        <text x="40" y="108" fill="#98a2b3" font-size="10">Pin ~9 → 1 kΩ → Gate</text>
        <text x="40" y="126" fill="#98a2b3" font-size="10">A0-A2 (1 MΩ → GND)</text>

        <path class="draw-wire" d="M 190 95 L 330 95" stroke="#34d399" stroke-width="2.5" fill="none" />
        <rect x="330" y="55" width="170" height="100" rx="8" fill="#131620" stroke="#34d399" />
        <text x="355" y="88" fill="#eef2f7" font-size="12" font-weight="700">MOSFET IRF830</text>
        <text x="355" y="108" fill="#98a2b3" font-size="10">1:Gate · 2:Drain · 3:Source</text>
        <text x="355" y="126" fill="#98a2b3" font-size="10">Source → GND Común</text>

        <path class="draw-wire" d="M 500 95 L 640 95" stroke="#f43f8e" stroke-width="2.5" fill="none" />
        <rect x="640" y="55" width="220" height="100" rx="8" fill="#131620" stroke="#fbbf24" />
        <text x="660" y="88" fill="#eef2f7" font-size="12" font-weight="700">Motor DC + Carrusel</text>
        <text x="660" y="108" fill="#98a2b3" font-size="10">Fuente 4,5V 500mA (+)</text>
        <text x="660" y="126" fill="#98a2b3" font-size="10">Diodo 1N4007 paralelo</text>
      </svg>
      <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:10px; margin-top:14px; font-size:0.82rem; color:var(--muted);">
        <div style="border-left:3px solid #d94878; padding-left:8px;"><strong style="color:var(--text);">1.</strong> Rojo (+) 4,5V + Motor + franja gris 1N4007.</div>
        <div style="border-left:3px solid var(--amber); padding-left:8px;"><strong style="color:var(--text);">2.</strong> Otro borne Motor + sin franja 1N4007 → Drain (2).</div>
        <div style="border-left:3px solid var(--cyan); padding-left:8px;"><strong style="color:var(--text);">3.</strong> Negro (-) 4,5V + GND Arduino + Source (3) al riel GND.</div>
        <div style="border-left:3px solid #34d399; padding-left:8px;"><strong style="color:var(--text);">4.</strong> Pin ~9 → R 1 kΩ → Gate (1) | <strong style="color:var(--text);">5.</strong> Tintas A0–A2 + 1 MΩ → GND.</div>
      </div>
    `;
  } else if (plan === 'software') {
    planCustom.innerHTML = `
      <h4 class="mono" style="color:var(--magenta); margin-bottom:12px;">[03] CONEXIÓN SOFTWARE (TOUCHDESIGNER + SPOUT + RESOLUME)</h4>
      <svg class="plan-svg" viewBox="0 0 900 240" xmlns="http://www.w3.org/2000/svg">
        <rect x="20" y="60" width="150" height="95" rx="8" fill="#131620" stroke="#a78bfa" />
        <text x="36" y="95" fill="#eef2f7" font-size="12" font-weight="700">Videos VHS</text>
        <text x="36" y="114" fill="#98a2b3" font-size="10">Pregrabados</text>
        <text x="36" y="132" fill="#98a2b3" font-size="10">(Sin cámara en vivo)</text>

        <path class="draw-wire" d="M 170 107 L 235 107" stroke="#a78bfa" stroke-width="2.5" fill="none" />
        <rect x="235" y="45" width="215" height="125" rx="8" fill="#131620" stroke="#f43f8e" />
        <text x="252" y="76" fill="#eef2f7" font-size="12" font-weight="700">TouchDesigner</text>
        <text x="252" y="98" fill="#98a2b3" font-size="10">• T1: Estela / Feedback / Glitch</text>
        <text x="252" y="116" fill="#98a2b3" font-size="10">• T2: Líquidos + Color</text>
        <text x="252" y="134" fill="#98a2b3" font-size="10">• T3: Zoom / Quemado</text>
        <text x="252" y="152" fill="#f43f8e" font-size="10">Salida: OUT_TO_RESOLUME</text>

        <path class="draw-wire" d="M 450 107 L 520 107" stroke="#f43f8e" stroke-width="2.5" fill="none" />
        <rect x="520" y="45" width="215" height="125" rx="8" fill="#131620" stroke="#22d3ee" />
        <text x="538" y="76" fill="#eef2f7" font-size="12" font-weight="700">Resolume Arena</text>
        <text x="538" y="98" fill="#98a2b3" font-size="10">• Capa 1: Spout / Syphon (TD)</text>
        <text x="538" y="116" fill="#98a2b3" font-size="10">• Capa 2: Cámara en vivo (Inicio + Tintas)</text>
        <text x="538" y="134" fill="#98a2b3" font-size="10">• Capa 3: Máscara circular óptica</text>

        <path class="draw-wire" d="M 735 107 L 790 107" stroke="#fbbf24" stroke-width="2.5" fill="none" />
        <rect x="790" y="65" width="95" height="85" rx="8" fill="#131620" stroke="#fbbf24" />
        <text x="802" y="110" fill="#eef2f7" font-size="11" font-weight="700">Proyector</text>
      </svg>
    `;
  }
}
selectPlan('general');

document.querySelectorAll('.plan-tab').forEach(el => {
  el.addEventListener('click', () => {
    selectPlan(el.dataset.plan);
    document.getElementById('plan-viewer')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
});

// Marco Teórico: Carrusel deslizable sin botones de pestañas
// Marco Teórico: Carrusel deslizable con redacción narrativa
(function initMarcoTeorico() {
  const ejes = [
    {
      t: '01. Estatuto de la imagen y sus tres dimensiones',
      p1: 'En "Memoria distorsionada", la imagen funciona como una huella óptico-háptica ligada al cuerpo y a la presencia de lo ausente: los videos de la infancia en VHS dejan de ser un registro cerrado para volver a existir  mediante indicios, fragmentos y superposiciones.',
      p2: 'La materialidad analógica y digital —cinta VHS, retroproyector intervenido, tintas líquidas, cinta de cobre, tules, prismas y CDs— modela la morfología de la luz, el color y la textura, cargando la proyección de una dimensión afectiva que interpela a quien recorre la sala.'
    },
    {
      t: '02. Procesamiento analógico y digital (IM1 → IM2)',
      p1: 'La transformación sucesiva del archivo VHS funciona como una metáfora de la memoria humana: cada vez que un recuerdo se evoca, se deforma, se filtra y pierde o gana información. El pasaje de la imagen original a la imagen procesada hace visible esa fragilidad.',
      p2: 'A través de procesos de realimentación, baja de fotogramas por segundo en TouchDesigner, estelas de exposición prolongada, rebobinados y glitch, sumados a la intervención directa con tintas y anamorfosis óptica, el archivo familiar se reescribe en tiempo real.'
    },
    {
      t: '03. Estructura, plano base y proporciones',
      p1: 'La instalación desborda el encuadre rectangular tradicional para expandirse hacia un espacio envolvente de diferentes pantallas no convencionales, donde el espectador puede circular libremente y atravesar distintos planos de proyección.',
      p2: 'Las pantallas translúcidas distribuidos en la sala, establecen puntos de anclaje lumínico, simetrías y fugas espaciales que fragmentan la proyección en múltiples direcciones simultáneas.'
    },
    {
      t: '04. Luz, color y paletas cromáticas',
      p1: 'El color opera como una sensación relacional en permanente tensión entre consonancia y disonancia, traduciendo visualmente el contraste entre los recuerdos nítidos y aquellos que aparecen difusos o alterados por intervenciones.',
      p2: 'En el dispositivo se cruzan el sistema aditivo de la proyección digital RGB con el sistema sustractivo de las tintas líquidas sobre el vidrio esmerilado, y efectos digitales, generando variaciones constantes de matiz, saturación y temperatura lumínica.'
    },
    {
      t: '05. Textura óptica y háptica',
      p1: 'La obra explora el umbral entre lo táctil y lo óptico, provocando ilusiones hápticas y cruces sinestésicos donde la textura visual adquiere densidad física.',
      p2: 'La reflexión difusa de los CDs, combinada con la refracción transparente y traslúcida de los prismas, los tules, construye superficies cambiantes donde conviven paletas homogéneas y contrastes heterogéneos.'
    },
    {
      t: '06. Relaciones fondo-figura',
      p1: 'La dialéctica entre figura y fondo traduce la dinámica misma del recuerdo: escenas familiares que por momentos emergen reconocibles y por momentos se disuelven en el ruido y el líquido.',
      p2: 'La superposición de capas sobre pantallas dobles de tul y la proyección alternan momentos de alto contraste con zonas de bajo contraste donde las imágenes se funden por transparencia.'
    },
    {
      t: '07. Recorrido visual y dimensión temporal',
      p1: 'La mirada se despliega en el tiempo mediante fijaciones y desplazamientos espaciales que cada espectador decide al caminar la instalación, articulando el tiempo pasado del archivo VHS con el flujo presente de la performance.',
      p2: 'El giro automatizado del carrusel sobre el cabezal del retroproyector, los puntos de tensión lumínica en la sala y el contraste entre los saltos de rebobinado y la continuidad del movimiento construyen un recorrido abierto y multisensorial.'
    }
  ];

  const carousel = document.getElementById('eje-panel');
  if (!carousel) return;

  carousel.classList.remove('card');
  carousel.classList.add('biblio-carousel');
  carousel.style.marginBottom = '0';

  carousel.innerHTML = ejes
    .map(
      eje => `
      <article class="biblio-slide">
        <h4>${eje.t}</h4>
        <p style="color:var(--text); margin-bottom:8px;">${eje.p1}</p>
        <p style="color:var(--muted);">${eje.p2}</p>
      </article>
    `
    )
    .join('');

  let dotsWrap = document.getElementById('biblio-dots');
  if (!dotsWrap) {
    dotsWrap = document.createElement('div');
    dotsWrap.id = 'biblio-dots';
    dotsWrap.className = 'biblio-dots mono';
    dotsWrap.setAttribute('aria-hidden', 'true');
    carousel.insertAdjacentElement('afterend', dotsWrap);
  }

  dotsWrap.innerHTML = ejes
    .map((_, idx) => `<span class="biblio-dot-item ${idx === 0 ? 'active' : ''}"></span>`)
    .join('');

  const dots = Array.from(dotsWrap.querySelectorAll('.biblio-dot-item'));
  carousel.addEventListener(
    'scroll',
    () => {
      const slideWidth = carousel.clientWidth + 16;
      if (!slideWidth) return;
      const activeIndex = Math.min(
        ejes.length - 1,
        Math.max(0, Math.round(carousel.scrollLeft / slideWidth))
      );
      dots.forEach((dot, i) => dot.classList.toggle('active', i === activeIndex));
    },
    { passive: true }
  );
})();

// Flechas para deslizar el carrusel de bibliografía
(function initBiblioArrows() {
  const carousel = document.getElementById('eje-panel');
  if (!carousel) return;

  const wrap = carousel.closest('.biblio-carousel-wrap') || carousel.parentElement;
  if (!wrap) return;

  let prevBtn = document.getElementById('biblio-prev');
  let nextBtn = document.getElementById('biblio-next');

  if (!prevBtn) {
    prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.id = 'biblio-prev';
    prevBtn.className = 'biblio-arrow biblio-prev mono';
    prevBtn.setAttribute('aria-label', 'Anterior');
    prevBtn.textContent = '‹';
    wrap.insertBefore(prevBtn, carousel);
  }

  if (!nextBtn) {
    nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.id = 'biblio-next';
    nextBtn.className = 'biblio-arrow biblio-next mono';
    nextBtn.setAttribute('aria-label', 'Siguiente');
    nextBtn.textContent = '›';
    carousel.insertAdjacentElement('afterend', nextBtn);
  }

  function stepCarousel(dir) {
    const firstSlide = carousel.querySelector('.biblio-slide');
    const slideWidth = firstSlide
      ? firstSlide.getBoundingClientRect().width + 16
      : carousel.clientWidth + 16;
    const maxScroll = Math.max(0, carousel.scrollWidth - carousel.clientWidth);

    if (dir < 0 && carousel.scrollLeft <= 4) {
      carousel.scrollTo({ left: maxScroll, behavior: 'smooth' });
    } else if (dir > 0 && carousel.scrollLeft >= maxScroll - 4) {
      carousel.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      carousel.scrollBy({ left: dir * slideWidth, behavior: 'smooth' });
    }
  }

  prevBtn.addEventListener('click', () => stepCarousel(-1));
  nextBtn.addEventListener('click', () => stepCarousel(1));
})();

// HUD VHS al scrollear
(function initVhsHud() {
  const hud = document.querySelector('.vhs-hud');
  if (!hud) return;
  const spans = hud.querySelectorAll('span');
  const chapters = [
    { id: 'inicio', label: 'CH-01 SINOPSIS' },
    { id: 'muestra', label: 'CH-02 MUESTRA' },
    { id: 'poetica', label: 'CH-03 MOTIVACIÓN' },
    { id: 'proyecto-3d', label: 'CH-04 SALA 3D' },
    { id: 'videos-proceso', label: 'CH-05 PROCESO' },
    { id: 'antecedentes', label: 'CH-06 ARCHIVO' },
    { id: 'marco-teorico', label: 'CH-07 BIBLIOGRAFÍA' },
    { id: 'autoria', label: 'CH-08 AUTORÍA' }
  ];

  window.addEventListener('scroll', () => {
    const pct = Math.min(1, Math.max(0, window.scrollY / (document.body.scrollHeight - window.innerHeight || 1)));
    const totalSec = Math.floor(pct * 260);
    const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const ss = String(totalSec % 60).padStart(2, '0');
    if (spans[1]) spans[1].textContent = `SP · 00:${mm}:${ss}:00`;

    let activeCh = chapters[0].label;
    chapters.forEach(ch => {
      const el = document.getElementById(ch.id);
      if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) {
        activeCh = ch.label;
      }
    });
    if (spans[2]) spans[2].textContent = activeCh;
  }, { passive: true });
})();

// Menú hamburguesa en celulares
(function initMobileMenu() {
  const toggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (!toggle || !navLinks) return;

  function closeMenu() {
    navLinks.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = '☰ MENU';
  }

  toggle.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = navLinks.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.textContent = isOpen ? '✕ CERRAR' : '☰ MENU';
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', e => {
    if (!navLinks.classList.contains('is-open')) return;
    if (!navLinks.contains(e.target) && !toggle.contains(e.target)) {
      closeMenu();
    }
  });
})();

// Drop box plegable: en celulares arranca cerrado y cierra al volver a tocar lo mismo
(function initDropboxToggle() {
  const panel = document.getElementById('dropbox-panel');
  const header = panel ? panel.querySelector('.dropbox-header') : null;
  const btn = document.getElementById('dropbox-toggle');
  if (!panel || !header) return;

  let lastMobileKey = null;

  function isMobile() {
    return window.innerWidth <= 768;
  }

  function updateToggleLabel() {
    const collapsed = panel.classList.contains('collapsed');
    if (btn) {
      btn.textContent = collapsed ? 'Abrir +' : 'Cerrar ✕';
      btn.setAttribute('aria-expanded', String(!collapsed));
    }
  }

  if (isMobile()) {
    panel.classList.add('collapsed');
  }
  updateToggleLabel();

  header.addEventListener('click', e => {
    if (e.target === btn) return;
    panel.classList.toggle('collapsed');
    if (panel.classList.contains('collapsed')) lastMobileKey = null;
    updateToggleLabel();
  });

  if (btn) {
    btn.addEventListener('click', () => {
      panel.classList.toggle('collapsed');
      if (panel.classList.contains('collapsed')) lastMobileKey = null;
      updateToggleLabel();
    });
  }

  document.querySelectorAll('.btn-3d-nav').forEach(navBtn => {
    navBtn.addEventListener('click', () => {
      if (!isMobile()) return;
      const key = navBtn.dataset['3dSection'] || 'general';
      const wasOpen = !panel.classList.contains('collapsed');
      setTimeout(() => {
        if (wasOpen && lastMobileKey === key) {
          panel.classList.add('collapsed');
          lastMobileKey = null;
        } else {
          lastMobileKey = key;
        }
        updateToggleLabel();
      }, 30);
    });
  });

  document.querySelectorAll('.tape-step').forEach((step, idx) => {
    step.addEventListener('click', () => {
      if (!isMobile()) return;
      const key = 'tape-' + idx;
      const wasOpen = !panel.classList.contains('collapsed');
      setTimeout(() => {
        if (wasOpen && lastMobileKey === key) {
          panel.classList.add('collapsed');
          lastMobileKey = null;
        } else {
          lastMobileKey = key;
        }
        updateToggleLabel();
      }, 30);
    });
  });
})();
