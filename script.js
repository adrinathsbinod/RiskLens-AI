document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // 1. SCROLL FADE-IN ANIMATIONS (IntersectionObserver)
  // ============================================================
  const fadeInElements = document.querySelectorAll('.fade-in-up');

  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;

        // Stagger children if they exist
        const children = el.querySelectorAll('.fade-in-up');
        if (children.length > 0) {
          children.forEach((child, i) => {
            child.style.transitionDelay = `${i * 0.1}s`;
            child.classList.add('visible');
          });
        }

        el.classList.add('visible');
        fadeObserver.unobserve(el);
      }
    });
  }, { threshold: 0.1 });

  fadeInElements.forEach((el) => fadeObserver.observe(el));


  // ============================================================
  // 2. SMOOTH SCROLL FOR NAV LINKS
  // ============================================================
  const NAVBAR_OFFSET = 80;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      const topPos = targetEl.getBoundingClientRect().top + window.pageYOffset - NAVBAR_OFFSET;
      window.scrollTo({ top: topPos, behavior: 'smooth' });

      // Close mobile nav if open
      const navMenu = document.getElementById('navLinks');
      const navToggleBtn = document.getElementById('navToggle');
      if (navMenu && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        if (navToggleBtn) navToggleBtn.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });


  // ============================================================
  // 3. NAVBAR SCROLL EFFECT
  // ============================================================
  const navbar = document.querySelector('.navbar');

  if (navbar) {
    const handleNavScroll = () => {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    };

    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll(); // run on load in case page is already scrolled
  }


  // ============================================================
  // 4 & 10. STAT COUNTER ANIMATION (with easing)
  // ============================================================
  const statNumbers = document.querySelectorAll('.stat-number');

  const easeOutQuad = (t) => t * (2 - t);

  const animateCounter = (el) => {
    const target = parseFloat(el.getAttribute('data-target')) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const prefix = el.getAttribute('data-prefix') || '';
    const duration = 2000;
    const startTime = performance.now();

    const isDecimal = target % 1 !== 0;
    const decimalPlaces = isDecimal
      ? (target.toString().split('.')[1] || '').length
      : 0;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuad(progress);
      const current = easedProgress * target;

      let display;
      if (isDecimal) {
        display = current.toFixed(decimalPlaces);
      } else {
        display = Math.floor(current).toLocaleString('en-US');
      }

      el.textContent = `${prefix}${display}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        // Ensure final value is exact
        const finalDisplay = isDecimal
          ? target.toFixed(decimalPlaces)
          : target.toLocaleString('en-US');
        el.textContent = `${prefix}${finalDisplay}${suffix}`;
      }
    };

    requestAnimationFrame(tick);
  };

  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        statObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  statNumbers.forEach((el) => statObserver.observe(el));


  // ============================================================
  // 5 & 9. ROI CALCULATOR
  // ============================================================
  const industryMultipliers = {
    logistics: 0.025,
    manufacturing: 0.02,
    retail: 0.018,
    energy: 0.03,
  };

  const volumeSlider = document.getElementById('shipmentVolume');
  const volumeDisplay = document.getElementById('volumeDisplay');
  const avgValueInput = document.getElementById('shipmentValue');
  const industrySelect = document.getElementById('industry');
  const roiResultEl = document.getElementById('roiResult');

  let currentDisplayedRoi = 0;
  let roiAnimationFrame = null;

  const formatCurrency = (value) => {
    return '$' + Math.round(value).toLocaleString('en-US');
  };

  const animateRoiValue = (from, to) => {
    if (roiAnimationFrame) cancelAnimationFrame(roiAnimationFrame);

    const duration = 600;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuad(progress);
      const current = from + (to - from) * eased;

      if (roiResultEl) {
        roiResultEl.textContent = formatCurrency(current);
      }

      if (progress < 1) {
        roiAnimationFrame = requestAnimationFrame(tick);
      } else {
        currentDisplayedRoi = to;
        if (roiResultEl) roiResultEl.textContent = formatCurrency(to);
      }
    };

    roiAnimationFrame = requestAnimationFrame(tick);
  };

  const calculateROI = () => {
    if (!volumeSlider || !avgValueInput || !industrySelect) return;

    const volume = parseInt(volumeSlider.value, 10) || 0;
    const avgValue = parseFloat(avgValueInput.value) || 0;
    const industry = industrySelect.value;
    const multiplier = industryMultipliers[industry] || 0.025;

    const annualRisk = volume * avgValue * multiplier;

    // Update volume display
    if (volumeDisplay) {
      volumeDisplay.textContent = volume.toLocaleString('en-US');
    }

    // Update slider fill
    if (volumeSlider) {
      const pct = ((volume - 100) / (10000 - 100)) * 100;
      volumeSlider.style.setProperty('--value', pct + '%');
    }

    // Animate ROI result
    animateRoiValue(currentDisplayedRoi, annualRisk);
  };

  if (volumeSlider) {
    volumeSlider.addEventListener('input', calculateROI);
    // Set initial display
    if (volumeDisplay) {
      volumeDisplay.textContent = parseInt(volumeSlider.value, 10).toLocaleString('en-US');
    }
  }
  if (avgValueInput) avgValueInput.addEventListener('input', calculateROI);
  if (industrySelect) industrySelect.addEventListener('change', calculateROI);

  // Run initial calculation
  calculateROI();


  // ============================================================
  // 6. MOBILE NAVIGATION
  // ============================================================
  const navToggleBtn = document.getElementById('navToggle');
  const navMobileMenu = document.getElementById('navLinks');

  if (navToggleBtn && navMobileMenu) {
    navToggleBtn.addEventListener('click', () => {
      const isActive = navMobileMenu.classList.toggle('active');
      navToggleBtn.classList.toggle('active');

      // Prevent body scroll when menu is open
      document.body.style.overflow = isActive ? 'hidden' : '';
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (
        navMobileMenu.classList.contains('active') &&
        !navMobileMenu.contains(e.target) &&
        !navToggleBtn.contains(e.target)
      ) {
        navMobileMenu.classList.remove('active');
        navToggleBtn.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }


  // ============================================================
  // 7. HERO DASHBOARD SIMULATION (Alert Feed & Dynamic Threat Nodes)
  // ============================================================
  const alertsData = [
    { severity: 'critical', location: 'Port of Shanghai', type: 'Typhoon Warning', time: '2 min ago', top: '34.8%', left: '83.7%' },
    { severity: 'warning', location: 'Suez Canal', type: 'Vessel Congestion', time: '5 min ago', top: '35.7%', left: '59.0%' },
    { severity: 'critical', location: 'I-95 Corridor, USA', type: 'Flash Flood Alert', time: '8 min ago', top: '28.6%', left: '29.1%' },
    { severity: 'info', location: 'Rotterdam Port', type: 'Customs Delay', time: '12 min ago', top: '20.1%', left: '51.2%' },
    { severity: 'warning', location: 'Mumbai Port', type: 'Monsoon Advisory', time: '15 min ago', top: '43.6%', left: '70.2%' },
    { severity: 'critical', location: 'Panama Canal', type: 'Drought Level Critical', time: '18 min ago', top: '50.6%', left: '27.9%' },
    { severity: 'warning', location: 'Strait of Malacca', type: 'Piracy Risk Elevated', time: '22 min ago', top: '55.6%', left: '78.4%' },
    { severity: 'info', location: 'LA/Long Beach', type: 'Port Congestion', time: '25 min ago', top: '33.0%', left: '17.2%' },
  ];

  const alertFeed = document.getElementById('alertFeed');
  const mapContainer = document.querySelector('.dashboard-map');
  const mapSvg = mapContainer ? mapContainer.querySelector('svg') : null;
  let alertIndex = 0;

  // Create a single tooltip element and append it to mapContainer
  let tooltipEl = null;
  if (mapContainer) {
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'map-tooltip';
    mapContainer.appendChild(tooltipEl);
  }

  const highlightAlert = (id, alert) => {
    const alertEl = document.querySelector(`.feed-item[data-id="${id}"]`);
    const nodeEl = document.querySelector(`.threat-node-group[data-alert-id="${id}"]`);

    if (alertEl) alertEl.classList.add('active-highlight');
    if (nodeEl) {
      nodeEl.classList.add('active-highlight');
      
      if (tooltipEl && mapContainer) {
        let severityLabel = 'INFO';
        let titleClass = 'blue';
        if (alert.severity === 'critical') {
          severityLabel = 'CRITICAL';
          titleClass = 'red';
        } else if (alert.severity === 'warning') {
          severityLabel = 'WARNING';
          titleClass = 'amber';
        }

        tooltipEl.innerHTML = `
          <div class="map-tooltip-title map-tooltip-title--${titleClass}">${severityLabel}: ${alert.type}</div>
          <div class="map-tooltip-location">${alert.location} <span style="font-size: 0.65rem; opacity: 0.6; font-weight: normal; margin-left: 4px;">(${alert.time})</span></div>
        `;
        
        // Dynamically compute pixel position from the actual rendered SVG node
        const bbox = nodeEl.getBoundingClientRect();
        const parentBbox = mapContainer.getBoundingClientRect();
        const leftPx = bbox.left - parentBbox.left + bbox.width / 2;
        const topPx = bbox.top - parentBbox.top;

        tooltipEl.style.left = `${leftPx}px`;
        tooltipEl.style.top = `${topPx}px`;
        tooltipEl.style.display = 'block';
        // Trigger reflow for transition
        tooltipEl.offsetHeight;
        tooltipEl.classList.add('active');
      }
    }
  };

  const unhighlightAlert = (id) => {
    const alertEl = document.querySelector(`.feed-item[data-id="${id}"]`);
    const nodeEl = document.querySelector(`.threat-node-group[data-alert-id="${id}"]`);

    if (alertEl) alertEl.classList.remove('active-highlight');
    if (nodeEl) nodeEl.classList.remove('active-highlight');

    if (tooltipEl) {
      tooltipEl.classList.remove('active');
      // Hide after transition
      setTimeout(() => {
        if (tooltipEl && !tooltipEl.classList.contains('active')) {
          tooltipEl.style.display = 'none';
        }
      }, 200);
    }
  };

  const createAlertElement = (alert, id) => {
    const div = document.createElement('div');
    div.className = `feed-item`;
    div.style.opacity = '0';
    div.style.transform = 'translateY(-10px)';
    div.style.transition = 'opacity 0.4s ease, transform 0.4s ease, background 0.3s ease, border-color 0.3s ease, transform 0.3s ease';
    div.setAttribute('data-id', id);

    div.innerHTML = `
      <span class="feed-item-severity feed-item-severity--${alert.severity}"></span>
      <span class="feed-item-text">${alert.type} — ${alert.location}</span>
      <span class="feed-item-time">${alert.time}</span>
    `;

    // Add interactive highlights
    div.addEventListener('mouseenter', () => highlightAlert(id, alert));
    div.addEventListener('mouseleave', () => unhighlightAlert(id));

    return div;
  };

  const createThreatNodeElement = (alert, id) => {
    const svgNS = "http://www.w3.org/2000/svg";
    const g = document.createElementNS(svgNS, 'g');
    g.setAttribute('class', 'threat-node-group');
    g.setAttribute('data-alert-id', id);
    
    // Translate percentage positions to raw SVG coordinates (500 width, 280 height)
    const x = 500 * (parseFloat(alert.left) / 100);
    const y = 280 * (parseFloat(alert.top) / 100);
    
    let severityClass = 'blue';
    let color = '#2D7EF8';
    if (alert.severity === 'critical') {
      severityClass = 'red';
      color = '#EF4444';
    } else if (alert.severity === 'warning') {
      severityClass = 'amber';
      color = '#F8A22D';
    }

    // Outer pulsing ring
    const pulseCircle = document.createElementNS(svgNS, 'circle');
    pulseCircle.setAttribute('cx', x);
    pulseCircle.setAttribute('cy', y);
    pulseCircle.setAttribute('r', '8');
    pulseCircle.setAttribute('class', `threat-node-pulse threat-node-pulse--${severityClass}`);
    pulseCircle.setAttribute('fill', 'none');
    pulseCircle.setAttribute('stroke', color);
    pulseCircle.setAttribute('stroke-width', '1.5');
    
    // Add staggered random delay to pulsing animation
    const delay = (Math.random() * 2).toFixed(1);
    pulseCircle.style.animationDelay = `${delay}s`;

    // Inner core dot
    const coreCircle = document.createElementNS(svgNS, 'circle');
    coreCircle.setAttribute('cx', x);
    coreCircle.setAttribute('cy', y);
    coreCircle.setAttribute('r', '4');
    coreCircle.setAttribute('class', `threat-node-core threat-node-core--${severityClass}`);
    coreCircle.setAttribute('fill', color);

    g.appendChild(pulseCircle);
    g.appendChild(coreCircle);

    // Apply scaling transform-origin for center scaling on active
    g.style.cursor = 'pointer';
    g.style.opacity = '0';
    g.style.transition = 'opacity 0.5s ease, transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    g.style.transformOrigin = `${x}px ${y}px`;

    // Add interactive highlights
    g.addEventListener('mouseenter', () => highlightAlert(id, alert));
    g.addEventListener('mouseleave', () => unhighlightAlert(id));

    return g;
  };

  const cycleAlerts = () => {
    if (!alertFeed) return;

    const alert = alertsData[alertIndex % alertsData.length];
    const alertId = `alert-${Date.now()}`;
    
    // Create Alert Feed Item
    const alertEl = createAlertElement(alert, alertId);
    alertFeed.prepend(alertEl);

    // Create Map Threat Node inside SVG
    let nodeEl = null;
    if (mapSvg) {
      nodeEl = createThreatNodeElement(alert, alertId);
      mapSvg.appendChild(nodeEl);
    }

    // Trigger fade-in on next frame
    requestAnimationFrame(() => {
      alertEl.style.opacity = '1';
      alertEl.style.transform = 'translateY(0)';
      if (nodeEl) {
        nodeEl.style.opacity = '1';
      }
    });

    // Remove oldest if more than 5 visible
    const items = alertFeed.querySelectorAll('.feed-item');
    if (items.length > 5) {
      const oldest = items[items.length - 1];
      const oldestId = oldest.getAttribute('data-id');

      oldest.style.opacity = '0';
      oldest.style.transform = 'translateY(10px)';
      setTimeout(() => oldest.remove(), 400);

      if (mapSvg && oldestId) {
        const matchingNode = mapSvg.querySelector(`[data-alert-id="${oldestId}"]`);
        if (matchingNode) {
          matchingNode.style.opacity = '0';
          setTimeout(() => matchingNode.remove(), 500);
        }
      }
    }

    alertIndex++;
  };

  if (alertFeed) {
    // Seed initial alerts
    const initialAlerts = alertsData.slice(0, 4).reverse();
    initialAlerts.forEach((alert, index) => {
      const alertId = `alert-init-${index}`;
      
      const el = createAlertElement(alert, alertId);
      alertFeed.appendChild(el);
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';

      if (mapSvg) {
        const nodeEl = createThreatNodeElement(alert, alertId);
        mapSvg.appendChild(nodeEl);
        nodeEl.style.opacity = '1';
      }
    });
    alertIndex = 4;

    // Cycle every 3 seconds
    setInterval(cycleAlerts, 3000);
  }


  // ============================================================
  // 8. FORM VALIDATION (Demo Booking)
  // ============================================================
  const demoForm = document.getElementById('demoForm');

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const showFormMessage = (form, message, isError = false) => {
    // Remove any existing message
    const existing = form.querySelector('.form-message');
    if (existing) existing.remove();

    const msgEl = document.createElement('div');
    msgEl.className = `form-message ${isError ? 'form-error' : 'form-success'}`;
    msgEl.textContent = message;
    msgEl.style.cssText = `
      padding: 12px 16px;
      border-radius: 8px;
      margin-top: 16px;
      font-weight: 500;
      animation: fadeInMsg 0.3s ease;
      ${isError
        ? 'background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3);'
        : 'background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3);'
      }
    `;

    form.appendChild(msgEl);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (msgEl.parentNode) {
        msgEl.style.opacity = '0';
        msgEl.style.transition = 'opacity 0.3s ease';
        setTimeout(() => msgEl.remove(), 300);
      }
    }, 5000);
  };

  if (demoForm) {
    const formSuccess = document.getElementById('formSuccess');

    demoForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Clear previous inline errors
      demoForm.querySelectorAll('.field-error').forEach((el) => el.remove());

      const fields = demoForm.querySelectorAll('input[required], select[required], textarea[required]');
      let isValid = true;
      let firstInvalid = null;

      fields.forEach((field) => {
        // Remove previous error styling
        field.classList.remove('input-error');

        const value = field.value.trim();

        if (!value) {
          isValid = false;
          field.classList.add('input-error');
          if (!firstInvalid) firstInvalid = field;
          return;
        }

        // Email validation
        if (field.type === 'email' && !isValidEmail(value)) {
          isValid = false;
          field.classList.add('input-error');

          const errorSpan = document.createElement('span');
          errorSpan.className = 'field-error';
          errorSpan.textContent = 'Please enter a valid email address';
          errorSpan.style.cssText = 'color: #ef4444; font-size: 0.8rem; display: block; margin-top: 4px;';
          field.parentNode.appendChild(errorSpan);

          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!isValid) {
        showFormMessage(demoForm, 'Please fill in all required fields correctly.', true);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Show success message
      if (formSuccess) {
        formSuccess.style.display = 'block';
        demoForm.style.display = 'none';
      }
    });

    // Remove error styling on input
    demoForm.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        field.classList.remove('input-error');
        const errorSpan = field.parentNode.querySelector('.field-error');
        if (errorSpan) errorSpan.remove();
      });
    });
  }


  // ============================================================
  // INJECT KEYFRAME ANIMATION FOR FORM MESSAGE
  // ============================================================
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes fadeInMsg {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .input-error {
      border-color: #ef4444 !important;
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15) !important;
    }
    
    /* Interactive Dashboard Map Highlights & Tooltips */
    .feed-item {
      cursor: pointer;
      transition: background 0.3s ease, border-color 0.3s ease, transform 0.3s ease, opacity 0.4s ease !important;
    }
    .feed-item.active-highlight {
      background: rgba(45, 126, 248, 0.08) !important;
      border-color: rgba(45, 126, 248, 0.4) !important;
      transform: translateX(4px) !important;
    }
    
    /* SVG Threat Nodes Styling */
    .threat-node-group {
      cursor: pointer;
      transition: opacity 0.5s ease, transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
    }
    .threat-node-group.active-highlight {
      transform: scale(1.6) !important;
    }
    .threat-node-pulse {
      transform-box: fill-box;
      transform-origin: center;
      opacity: 0.8;
      pointer-events: none;
    }
    .threat-node-core {
      transform-box: fill-box;
      transform-origin: center;
      transition: transform 0.3s ease;
    }
    
    @keyframes svg-threat-pulse-red {
      0% { transform: scale(1); opacity: 0.8; }
      70% { transform: scale(3.5); opacity: 0; }
      100% { transform: scale(3.5); opacity: 0; }
    }
    @keyframes svg-threat-pulse-amber {
      0% { transform: scale(1); opacity: 0.7; }
      70% { transform: scale(3); opacity: 0; }
      100% { transform: scale(3); opacity: 0; }
    }
    @keyframes svg-threat-pulse-blue {
      0% { transform: scale(1); opacity: 0.6; }
      70% { transform: scale(2.8); opacity: 0; }
      100% { transform: scale(2.8); opacity: 0; }
    }
    
    .threat-node-pulse--red { animation: svg-threat-pulse-red 2.5s ease-out infinite; }
    .threat-node-pulse--amber { animation: svg-threat-pulse-amber 2.5s ease-out infinite; }
    .threat-node-pulse--blue { animation: svg-threat-pulse-blue 2.5s ease-out infinite; }
    
    /* Floating Glassmorphic Tooltip */
    .map-tooltip {
      position: absolute;
      transform: translate(-50%, -120%);
      background: rgba(10, 15, 30, 0.95);
      border: 1px solid rgba(45, 126, 248, 0.4);
      border-radius: 6px;
      padding: 8px 12px;
      font-size: 0.72rem;
      color: #94a3b8;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6), 0 0 10px rgba(45, 126, 248, 0.15);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      pointer-events: none;
      z-index: 100;
      white-space: nowrap;
      transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275), left 0.15s ease, top 0.15s ease;
      opacity: 0;
      display: none;
    }
    .map-tooltip.active {
      opacity: 1;
      transform: translate(-50%, -132%);
    }
    .map-tooltip-title {
      font-weight: 700;
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 3px;
    }
    .map-tooltip-title--red { color: #ef4444; }
    .map-tooltip-title--amber { color: #f8a22d; }
    .map-tooltip-title--blue { color: #2d7ef8; }
    .map-tooltip-location {
      color: #f1f5f9;
      font-weight: 500;
    }
  `;
  document.head.appendChild(styleSheet);

});
