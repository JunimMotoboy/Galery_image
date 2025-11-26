// Interseção para revelar itens com efeito de cascata
document.addEventListener('DOMContentLoaded', function () {
  const items = document.querySelectorAll('.gallery .item');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const index = Array.from(items).indexOf(entry.target);
        entry.target.style.transitionDelay = (index * 80) + 'ms';
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  items.forEach(item => observer.observe(item));

  // Lightbox acessível com teclado (Escape, setas) e gerenciamento de foco
  const galleryImgs = Array.from(document.querySelectorAll('.gallery .item img'));

  let currentIndex = -1;
  let previousFocus = null;

  function createLightbox(index) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.tabIndex = -1;

    // markup: card with front (img + overlay arrows) and back (template) + controls (flip/close)
    lb.innerHTML = `
      <div class="card" role="document">
        <div class="card-inner">
          <div class="front">
            <img src="" alt="" />
            <div class="overlay">
              <button class="lb-touch lb-touch-left" aria-label="Anterior (toque)" title="Anterior"></button>
              <button class="lb-btn lb-prev" aria-label="Imagem anterior" title="Anterior">
                <svg class="icon" width="18" height="18" aria-hidden="true"><use href="#icon-prev"></use></svg>
              </button>
              <button class="lb-btn lb-next" aria-label="Próxima imagem" title="Próxima">
                <svg class="icon" width="18" height="18" aria-hidden="true"><use href="#icon-next"></use></svg>
              </button>
              <button class="lb-touch lb-touch-right" aria-label="Próxima (toque)" title="Próxima"></button>
            </div>
          </div>
          <div class="back"><div class="back-text" tabindex="0"></div></div>
        </div>
      </div>
      <button class="lb-btn lb-flip" aria-label="Virar imagem" title="Virar"><svg class="icon" width="14" height="14" aria-hidden="true"><use href="#icon-flip"></use></svg></button>
      <button class="lb-btn lb-close" aria-label="Fechar" title="Fechar"><svg class="icon" width="14" height="14" aria-hidden="true"><use href="#icon-close"></use></svg><span class="lb-label">Fechar</span></button>
    `;

    document.body.appendChild(lb);
    requestAnimationFrame(() => lb.classList.add('show'));

    // foco e histórico
    previousFocus = document.activeElement;
    lb.focus();

    const cardInner = lb.querySelector('.card-inner');
    const imgEl = lb.querySelector('.front img');
    const backTextEl = lb.querySelector('.back-text');
    const btnPrev = lb.querySelector('.lb-prev');
    const btnNext = lb.querySelector('.lb-next');
    const btnFlip = lb.querySelector('.lb-flip');
    const btnClose = lb.querySelector('.lb-close');
    const touchLeft = lb.querySelector('.lb-touch-left');
    const touchRight = lb.querySelector('.lb-touch-right');

    function showIndex(i) {
      currentIndex = (i + galleryImgs.length) % galleryImgs.length;
      const node = galleryImgs[currentIndex];
      // preferir URL maior se fornecida via `data-full`, senão usar src
      const fullSrc = node.dataset.full || node.src;
      imgEl.alt = node.alt || '';
      // pré-carregar imagem para evitar mostrar versão encolhida antes do load
      const tmp = new Image();
      tmp.onload = () => {
        imgEl.src = fullSrc;
      };
      tmp.onerror = () => {
        // fallback: usar src mesmo se load falhar
        imgEl.src = node.src;
      };
      tmp.src = fullSrc;
      // montar verso com template: title, author/date e descrição
      const t = node.dataset.title || '';
      const a = node.dataset.author || '';
      const d = node.dataset.date || '';
      const desc = node.dataset.desc || '';
      backTextEl.innerHTML = `
        <div class="back-meta">
          ${t ? `<h3 class="back-title">${t}</h3>` : ''}
          ${a || d ? `<p class="back-meta-line">${a}${a && d ? ' — ' : ''}${d}</p>` : ''}
          ${desc ? `<div class="back-desc">${desc}</div>` : ''}
        </div>
      `;
      lb.setAttribute('aria-label', `Imagem ${currentIndex + 1} de ${galleryImgs.length}`);
      // reset flip when switching images
      cardInner.classList.remove('flipped');
    }

    function closeLB() {
      lb.classList.remove('show');
      document.removeEventListener('keydown', onKey);
      btnPrev.removeEventListener('click', onPrev);
      btnNext.removeEventListener('click', onNext);
      btnFlip.removeEventListener('click', onFlip);
      btnClose.removeEventListener('click', onClose);
      lb.removeEventListener('click', onClickOutside);
      const removeAfter = () => { lb.remove(); };
      lb.addEventListener('transitionend', removeAfter, { once: true });
      if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
    }

    function onPrev(e) { e.stopPropagation(); showIndex(currentIndex - 1); }
    function onNext(e) { e.stopPropagation(); showIndex(currentIndex + 1); }
    function onFlip(e) { e.stopPropagation(); cardInner.classList.toggle('flipped'); btnFlip.setAttribute('aria-pressed', String(cardInner.classList.contains('flipped'))); }
    function onClose(e) { e.stopPropagation(); closeLB(); }

    function onTouchLeft(e){ e.stopPropagation(); showIndex(currentIndex - 1); }
    function onTouchRight(e){ e.stopPropagation(); showIndex(currentIndex + 1); }

    function onKey(e) {
      if (e.key === 'Escape') closeLB();
      else if (e.key === 'ArrowRight') showIndex(currentIndex + 1);
      else if (e.key === 'ArrowLeft') showIndex(currentIndex - 1);
      else if (e.key === 'f' || e.key === 'F') { cardInner.classList.toggle('flipped'); }
      else if (e.key === 'd' || e.key === 'D') { lb.classList.toggle('debug'); }
    }

    function onClickOutside(e) { if (e.target === lb) closeLB(); }

    document.addEventListener('keydown', onKey);
    lb.addEventListener('click', onClickOutside);
    btnPrev.addEventListener('click', onPrev);
    btnNext.addEventListener('click', onNext);
    btnFlip.addEventListener('click', onFlip);
    btnClose.addEventListener('click', onClose);
    if(touchLeft) touchLeft.addEventListener('click', onTouchLeft);
    if(touchRight) touchRight.addEventListener('click', onTouchRight);

    // swipe support: simple threshold
    let touchStartX = null;
    let touchStartY = null;
    lb.addEventListener('touchstart', (ev) => {
      if(ev.touches && ev.touches[0]){
        touchStartX = ev.touches[0].clientX;
        touchStartY = ev.touches[0].clientY;
      }
    }, {passive:true});
    lb.addEventListener('touchend', (ev) => {
      if(touchStartX == null) return;
      const touchEndX = (ev.changedTouches && ev.changedTouches[0]) ? ev.changedTouches[0].clientX : null;
      const touchEndY = (ev.changedTouches && ev.changedTouches[0]) ? ev.changedTouches[0].clientY : null;
      if(touchEndX == null) return;
      const dx = touchEndX - touchStartX;
      const dy = Math.abs((touchEndY||0) - (touchStartY||0));
      const absDx = Math.abs(dx);
      if(absDx > 40 && absDx > dy){
        if(dx < 0) showIndex(currentIndex + 1); else showIndex(currentIndex - 1);
      }
      touchStartX = null; touchStartY = null;
    }, {passive:true});

    // prevent image click from closing
    imgEl.addEventListener('click', (ev) => ev.stopPropagation());

    // inicializa com o index recebido
    showIndex(index);
    // colocar foco no botão fechar para navegação
    btnClose.focus();
  }

  galleryImgs.forEach((imgNode, idx) => {
    imgNode.setAttribute('tabindex', '0');
    imgNode.setAttribute('role', 'button');
    imgNode.setAttribute('aria-label', `Abrir imagem ${idx + 1}`);
    // abrir lightbox em clique, toque ou pointer (fallback para mobile)
    const openOnce = (e) => {
      // evitar múltiplos disparos (pointer + click)
      if (imgNode._lbOpening) return;
      imgNode._lbOpening = true;
      setTimeout(() => { imgNode._lbOpening = false; }, 350);
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      createLightbox(idx);
    };
    imgNode.addEventListener('click', openOnce);
    imgNode.addEventListener('pointerup', openOnce);
    imgNode.addEventListener('touchend', openOnce, { passive: false });
    imgNode.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        createLightbox(idx);
      }
    });
  });

  // --- Hero parallax e CTA ---
  const hero = document.querySelector('.hero');
  const heroContent = document.querySelector('.hero-content');
  const shapes = document.querySelectorAll('.shape');

  if (hero && heroContent) {
    let raf = null;
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 .. 0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const tx = Math.round(x * 12);
      const ty = Math.round(y * 10);

      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        heroContent.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        const bg = hero.querySelector('.hero-bg');
        if (bg) bg.style.transform = `translate3d(${tx * 0.2}px, ${ty * 0.2}px, 0)`;
        shapes.forEach((s, i) => {
          const ix = tx * ((i % 2) ? -1 : 1) * (4 + i * 2);
          const iy = ty * ((i % 2) ? -1 : 1) * (3 + i * 1.2);
          s.style.transform = `translate3d(${ix}px, ${iy}px, 0)`;
        });
      });
    });

    hero.addEventListener('mouseleave', () => {
      if (raf) cancelAnimationFrame(raf);
      heroContent.style.transform = '';
      const bg = hero.querySelector('.hero-bg');
      if (bg) bg.style.transform = '';
      shapes.forEach(s => s.style.transform = '');
    });
  }

  // CTA: rolar para galeria
  const btn = document.getElementById('view-gallery');
  if (btn) {
    btn.addEventListener('click', () => {
      const gallery = document.querySelector('.gallery');
      if (gallery) gallery.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

});
