/**
 * CATRACADA / NATURAL ZONE — SHOPIFY OS 2.0 FRONTEND ENGINE (ES6+)
 * - Menu Mobile e Navegação Suave
 * - Carrossel de Produtos Interativo
 * - Integração Nativa com Shopify Ajax Cart API (/cart.js, /cart/add.js, /cart/change.js)
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNavigation();
  initHeroCarousel();
  initProductCarousel();
  initFeedbackCarousel();
  initProductPage();
  initCouponCopy();
  initCouponPopup();
  initAjaxCart();
});

/* 2.5. Carrossel Horizontal de Feedback dos Clientes */
function initFeedbackCarousel() {
  const track = document.querySelector('[data-feedback-track]');
  const prevBtn = document.querySelector('[data-feedback-prev]');
  const nextBtn = document.querySelector('[data-feedback-next]');
  if (!track) return;

  const getStep = () => {
    const firstCard = track.querySelector('.feedback-card');
    return firstCard ? firstCard.getBoundingClientRect().width + 20 : 340;
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (track.scrollLeft <= 10) {
        track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: -getStep(), behavior: 'smooth' });
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 10) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: getStep(), behavior: 'smooth' });
      }
    });
  }
}

/* 1.5. Carrossel dos 4 Itens à Direita do Hero */
function initHeroCarousel() {
  const carousel = document.querySelector('[data-hero-carousel]');
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll('[data-hero-slide]'));
  const dots = Array.from(carousel.querySelectorAll('[data-hero-dot]'));
  const prevBtn = carousel.querySelector('[data-hero-prev]');
  const nextBtn = carousel.querySelector('[data-hero-next]');

  if (slides.length === 0) return;
  let currentIndex = 0;

  const goToSlide = (index) => {
    currentIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === currentIndex);
    });
    dots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === currentIndex);
      dot.setAttribute('aria-selected', String(idx === currentIndex));
    });
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => goToSlide(idx));
  });
}

/* 1. Menu Mobile */
function initMobileNavigation() {
  const toggleBtn = document.querySelector('[data-mobile-menu-toggle]');
  const nav = document.querySelector('[data-site-nav]');
  if (!toggleBtn || !nav) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* 2. Carrossel de Produtos (Catracada Test, Black Dragon Test, Catracada Turbo) */
function initProductCarousel() {
  const track = document.querySelector('[data-carousel-track]');
  const prevBtn = document.querySelector('[data-carousel-prev]');
  const nextBtn = document.querySelector('[data-carousel-next]');
  if (!track) return;

  const getScrollStep = () => {
    const firstCard = track.querySelector('.product-card');
    return firstCard ? firstCard.getBoundingClientRect().width + 24 : 320;
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
    });
  }
}

/* 3. Shopify Ajax Cart API */
function initAjaxCart() {
  const drawer = document.querySelector('[data-cart-drawer]');
  const backdrop = document.querySelector('[data-cart-backdrop]');
  const openBtns = document.querySelectorAll('[data-cart-open]');
  const closeBtns = document.querySelectorAll('[data-cart-close]');

  const openDrawer = () => {
    if (!drawer || !backdrop) return;
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
  };

  const closeDrawer = () => {
    if (!drawer || !backdrop) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
  };

  openBtns.forEach((btn) => btn.addEventListener('click', (e) => {
    e.preventDefault();
    openDrawer();
  }));

  closeBtns.forEach((btn) => btn.addEventListener('click', closeDrawer));
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  // Intercepta formulários de adição ao carrinho
  document.querySelectorAll('[data-ajax-cart-form]').forEach((form) => {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submitBtn = form.querySelector('[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'ADICIONANDO...';
      }

      const formData = new FormData(form);

      try {
        const response = await fetch(window.Shopify?.routes?.root ? `${window.Shopify.routes.root}cart/add.js` : '/cart/add.js', {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) throw new Error('Falha ao adicionar ao carrinho Shopify');

        await refreshCartDrawer();
        if (submitBtn) submitBtn.textContent = 'ADICIONADO!';
        openDrawer();
      } catch (err) {
        // Fallback seguro caso esteja rodando em preview estático local fora da Shopify
        handleLocalPreviewCartFallback(form, openDrawer);
      } finally {
        setTimeout(() => {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
          }
        }, 900);
      }
    });
  });
}

async function refreshCartDrawer() {
  const response = await fetch(window.Shopify?.routes?.root ? `${window.Shopify.routes.root}cart.js` : '/cart.js', {
    headers: { 'Accept': 'application/json' }
  });
  if (!response.ok) return;
  const cart = await response.json();
  renderCartState(cart);
}

function formatMoneyBRL(cents) {
  const value = (Number(cents) || 0) / 100;
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderCartState(cart) {
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = cart.item_count;
  });

  const itemsContainer = document.querySelector('[data-cart-items]');
  const subtotalEl = document.querySelector('[data-cart-subtotal]');
  const shippingHintEl = document.querySelector('[data-cart-shipping-hint]');
  const freeShippingCents = 20000;

  if (subtotalEl) subtotalEl.textContent = formatMoneyBRL(cart.total_price);
  if (shippingHintEl) {
    if (cart.total_price >= freeShippingCents) {
      shippingHintEl.innerHTML = '<strong style="color: #22C55E;">Parabéns! Você ganhou FRETE GRÁTIS</strong> (acima de R$ 200,00).';
    } else if (cart.total_price > 0) {
      const remaining = freeShippingCents - cart.total_price;
      shippingHintEl.innerHTML = `Faltam <strong style="color: var(--color-accent-red);">${formatMoneyBRL(remaining)}</strong> para ganhar <strong>FRETE GRÁTIS</strong>!`;
    } else {
      shippingHintEl.innerHTML = '<strong>FRETE GRÁTIS</strong> em pedidos acima de R$ 200,00 • 1ª compra: cupom <strong>PRIMEIRA10</strong>.';
    }
  }

  if (!itemsContainer) return;

  if (!cart.items || cart.items.length === 0) {
    itemsContainer.innerHTML = `<p style="color: var(--color-text-secondary); text-align:center; padding: 2rem 0;">Seu carrinho está vazio.</p>`;
    return;
  }

  itemsContainer.innerHTML = cart.items.map((item) => {
    const variantLine = item.variant_title && item.variant_title !== 'Default Title'
      ? `<div style="font-size:0.78rem; color:var(--color-text-secondary);">${escapeHtml(item.variant_title)}</div>`
      : '';
    return `
      <div class="cart-item" data-line-key="${escapeHtml(item.key)}">
        <img class="cart-item__img" src="${escapeHtml(item.image || '')}" alt="${escapeHtml(item.title)}" width="70" height="70" loading="lazy">
        <div>
          <div class="cart-item__title">${escapeHtml(item.product_title)}</div>
          ${variantLine}
          <div class="cart-item__price">${formatMoneyBRL(item.final_line_price)}</div>
          <div class="cart-item__qty">
            <button type="button" class="cart-qty-btn" onclick="updateCartItemQty('${escapeHtml(item.key)}', ${item.quantity - 1})">-</button>
            <span>${item.quantity}</span>
            <button type="button" class="cart-qty-btn" onclick="updateCartItemQty('${escapeHtml(item.key)}', ${item.quantity + 1})">+</button>
          </div>
        </div>
        <button type="button" class="cart-qty-btn" aria-label="Remover" onclick="updateCartItemQty('${escapeHtml(item.key)}', 0)">&times;</button>
      </div>
    `;
  }).join('');
}

window.updateCartItemQty = async function(key, quantity) {
  try {
    const response = await fetch(window.Shopify?.routes?.root ? `${window.Shopify.routes.root}cart/change.js` : '/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ id: key, quantity })
    });
    if (response.ok) {
      const cart = await response.json();
      renderCartState(cart);
    }
  } catch (e) {
    console.warn('Atualização de quantidade disponível apenas no ambiente Shopify.', e);
  }
};

/* Fallback de demonstração quando aberto via arquivo local estático */
const previewCart = { item_count: 0, total_price: 0, items: [] };
function handleLocalPreviewCartFallback(form, openDrawer) {
  const title = form.getAttribute('data-product-title') || 'Suplemento Catracada';
  const priceCents = Number(form.getAttribute('data-product-price') || 7990);
  const image = form.getAttribute('data-product-image') || 'Catracada_LOGO.png';
  const key = title.toLowerCase().replace(/\s+/g, '-');

  const existing = previewCart.items.find((i) => i.key === key);
  if (existing) {
    existing.quantity += 1;
    existing.final_line_price = existing.quantity * priceCents;
  } else {
    previewCart.items.push({
      key,
      title,
      product_title: title,
      quantity: 1,
      final_line_price: priceCents,
      image
    });
  }
  previewCart.item_count = previewCart.items.reduce((acc, i) => acc + i.quantity, 0);
  previewCart.total_price = previewCart.items.reduce((acc, i) => acc + i.final_line_price, 0);
  renderCartState(previewCart);
  openDrawer();
}

/* Página de Produto: Galeria de Mídia e Troca Dinâmica de Variantes */
function initProductPage() {
  const root = document.querySelector('[data-main-product]');
  if (!root) return;

  const mainImage = root.querySelector('[data-product-main-image]');
  const thumbs = Array.from(root.querySelectorAll('[data-product-thumb]'));

  const setActiveThumb = (mediaId) => {
    thumbs.forEach((btn) => {
      const isActive = String(btn.getAttribute('data-media-id')) === String(mediaId);
      btn.style.borderColor = isActive ? 'var(--color-accent-red)' : 'var(--color-border-subtle)';
    });
  };

  thumbs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-media-src');
      const alt = btn.getAttribute('data-media-alt') || '';
      const mediaId = btn.getAttribute('data-media-id');
      if (mainImage && src) {
        mainImage.src = src;
        mainImage.alt = alt;
      }
      setActiveThumb(mediaId);
    });
  });

  const variantSelect = root.querySelector('[data-variant-select]');
  const variantsJsonEl = root.querySelector('[data-product-variants]');
  if (!variantSelect || !variantsJsonEl) return;

  let variants = [];
  try {
    variants = JSON.parse(variantsJsonEl.textContent);
  } catch (e) {
    return;
  }

  const priceBlock = root.querySelector('[data-price-block]');
  const compareEl = priceBlock?.querySelector('[data-price-compare]');
  const rawEl = priceBlock?.querySelector('[data-price-raw]');
  const discountBadgeEl = priceBlock?.querySelector('[data-price-discount-badge]');
  const form = root.querySelector('[data-ajax-cart-form]');
  const addBtn = root.querySelector('[data-add-to-cart-btn]');
  const addBtnText = root.querySelector('[data-add-to-cart-text]');

  variantSelect.addEventListener('change', () => {
    const selectedId = Number(variantSelect.value);
    const variant = variants.find((v) => v.id === selectedId);
    if (!variant) return;

    if (compareEl) {
      if (variant.compare_at_price > variant.price) {
        compareEl.textContent = `De ${formatMoneyBRL(variant.compare_at_price)}`;
        compareEl.style.display = '';
      } else {
        compareEl.style.display = 'none';
      }
    }
    if (rawEl) rawEl.textContent = formatMoneyBRL(variant.price);
    if (discountBadgeEl) {
      if (variant.compare_at_price > variant.price) {
        const pct = Math.round(((variant.compare_at_price - variant.price) * 100) / variant.compare_at_price);
        discountBadgeEl.textContent = `-${pct}%`;
        discountBadgeEl.style.display = '';
      } else {
        discountBadgeEl.style.display = 'none';
      }
    }
    if (form) form.setAttribute('data-product-price', String(variant.price));

    if (addBtn && addBtnText) {
      addBtn.disabled = !variant.available;
      addBtnText.textContent = variant.available ? 'COMPRAR AGORA' : 'ESGOTADO';
    }

    if (mainImage && variant.featured_media_src) {
      mainImage.src = variant.featured_media_src;
      if (variant.featured_media_id) setActiveThumb(variant.featured_media_id);
    }
  });
}

/* Botão de Copiar Cupom (PRIMEIRA10) */
function initCouponCopy() {
  document.querySelectorAll('[data-copy-coupon]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.getAttribute('data-copy-coupon') || 'PRIMEIRA10';
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(code);
      } catch (e) {
        const input = document.createElement('input');
        input.value = code;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      btn.textContent = 'CUPOM COPIADO!';
      setTimeout(() => {
        btn.textContent = original;
      }, 2200);
    });
  });
}

/* Popup de Cupom ao Abrir o Site (PRIMEIRA10) */
function initCouponPopup() {
  const modal = document.querySelector('[data-coupon-modal]');
  if (!modal) return;

  const storageKey = 'catracada_coupon_popup_closed';
  if (sessionStorage.getItem(storageKey) === '1') return;

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    sessionStorage.setItem(storageKey, '1');
  };

  modal.querySelectorAll('[data-coupon-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  setTimeout(() => {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }, 600);
}
