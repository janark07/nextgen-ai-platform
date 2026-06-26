import './style.css';

// ==========================================
// 1. Initial Loader fade-out (Orchestrated <500ms)
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
  const loader = document.getElementById('initial-loader');
  if (loader) {
    // Hide loader after a brief delay to allow CSS transitions to start immediately
    setTimeout(() => {
      loader.classList.add('fade-out');
    }, 200); // 200ms delay + 300ms transition = 500ms orchestration
  }
  
  // Initialize Pricing calculations on load
  initializePricing();
});

// ==========================================
// 2. Feature 1: Matrix-Driven Pricing Engine
// ==========================================
const pricingMatrix = {
  baseRates: {
    starter: 19,
    pro: 49,
    enterprise: 149
  },
  currencies: {
    USD: { symbol: '$', rate: 1.0 },
    EUR: { symbol: '€', rate: 0.9 },
    INR: { symbol: '₹', rate: 80.0 }
  },
  billing: {
    monthly: { multiplier: 1.0, label: '/mo' },
    annual: { multiplier: 0.8, label: '/mo' } // Represents the flat 20% annual discount
  }
};

function initializePricing() {
  const currencySelect = document.getElementById('currency-select');
  const billingToggle = document.getElementById('billing-toggle');
  const labelMonthly = document.getElementById('label-monthly');
  const labelAnnual = document.getElementById('label-annual');

  if (!currencySelect || !billingToggle) return;

  function updatePrices() {
    const currencyKey = currencySelect.value;
    const isAnnual = billingToggle.getAttribute('aria-checked') === 'true';
    const billingKey = isAnnual ? 'annual' : 'monthly';

    const currency = pricingMatrix.currencies[currencyKey];
    const billing = pricingMatrix.billing[billingKey];

    // Toggle active state classes on labels
    if (isAnnual) {
      labelMonthly.classList.remove('active');
      labelAnnual.classList.add('active');
    } else {
      labelMonthly.classList.add('active');
      labelAnnual.classList.remove('active');
    }

    // Performance-Isolated DOM node updates
    // Directly target the exact text nodes containing pricing to prevent layout reflows/re-renders
    for (const tier in pricingMatrix.baseRates) {
      const baseRate = pricingMatrix.baseRates[tier];
      const computedValue = Math.round(baseRate * currency.rate * billing.multiplier);

      const priceValEl = document.getElementById(`price-val-${tier}`);
      const priceSymEl = document.getElementById(`price-sym-${tier}`);
      const priceSufEl = document.getElementById(`price-suf-${tier}`);

      // Isolate updates strictly to these specific DOM text nodes
      if (priceValEl && priceValEl.textContent !== computedValue.toLocaleString()) {
        priceValEl.textContent = computedValue.toLocaleString();
      }
      if (priceSymEl && priceSymEl.textContent !== currency.symbol) {
        priceSymEl.textContent = currency.symbol;
      }
      if (priceSufEl && priceSufEl.textContent !== billing.label) {
        priceSufEl.textContent = billing.label;
      }
    }
  }

  // Register Event Listeners
  currencySelect.addEventListener('change', updatePrices);
  
  billingToggle.addEventListener('click', () => {
    const isChecked = billingToggle.getAttribute('aria-checked') === 'true';
    billingToggle.setAttribute('aria-checked', (!isChecked).toString());
    updatePrices();
  });

  // Initial pricing computation
  updatePrices();
}

// ==========================================
// 3. Feature 2: Bento-to-Accordion Wrapper & Context Lock
// ==========================================
let activeFeatureIndex = 0; // Globally tracked state variable

function initializeFeatures() {
  const bentoCards = document.querySelectorAll('.bento-card');
  const accordionItems = document.querySelectorAll('.accordion-item');
  const accordionHeaders = document.querySelectorAll('.accordion-header');

  // Setter function to keep BOTH layouts in sync
  function setActiveFeatureIndex(index) {
    activeFeatureIndex = index;

    // 1. Sync Desktop Bento Cards
    bentoCards.forEach(card => {
      const cardIndex = parseInt(card.getAttribute('data-index'), 10);
      if (cardIndex === index) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });

    // 2. Sync Mobile Accordion Items
    accordionItems.forEach(item => {
      const itemIndex = parseInt(item.getAttribute('data-index'), 10);
      const header = item.querySelector('.accordion-header');
      if (itemIndex === index) {
        item.classList.add('active');
        if (header) header.setAttribute('aria-expanded', 'true');
      } else {
        item.classList.remove('active');
        if (header) header.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Desktop Hover triggers: update the active index
  bentoCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      const index = parseInt(card.getAttribute('data-index'), 10);
      setActiveFeatureIndex(index);
    });
  });

  // Mobile Click triggers: update the active index
  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.accordion-item');
      if (!item) return;
      const index = parseInt(item.getAttribute('data-index'), 10);
      setActiveFeatureIndex(index);
    });
  });

  // ==========================================================
  // Context Lock Constraint implementation on resize
  // ==========================================================
  // Because the active index state is unified and both UI representations
  // listen to it, when the browser resizes past the mobile breakpoint,
  // the mobile accordion instantly and smoothly transfers the context
  // of the hovered bento-card. We can log this for debugging.
  let isMobile = window.innerWidth <= 768;
  
  window.addEventListener('resize', () => {
    const currentIsMobile = window.innerWidth <= 768;
    if (currentIsMobile !== isMobile) {
      isMobile = currentIsMobile;
      console.log(`[Context Lock] Viewport transitioned. Transferring active index ${activeFeatureIndex} to ${isMobile ? 'Accordion' : 'Bento'}`);
      // Re-trigger layout sync to ensure correct CSS rendering classes are applied
      setActiveFeatureIndex(activeFeatureIndex);
    }
  });

  // Set default state index on load
  setActiveFeatureIndex(0);
}

// Run features initialization when DOM is loaded
window.addEventListener('DOMContentLoaded', initializeFeatures);
