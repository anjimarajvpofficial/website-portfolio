'use strict';

/* ==================== HEADER ==================== */
(function() {
    const menuToggle = document.getElementById('menuToggle');
    const closeOffcanvasBtn = document.getElementById('closeOffcanvas');
    const offcanvasMenu = document.getElementById('offcanvasMenu');
    const overlay = document.getElementById('overlay');
    const body = document.body;

    // Function to open offcanvas menu
    function openOffcanvas() {
        offcanvasMenu.classList.add('open');
        overlay.classList.add('active');
        body.classList.add('no-scroll');
        menuToggle.setAttribute('aria-expanded', 'true');
        offcanvasMenu.setAttribute('aria-hidden', 'false');
        // Focus management: focus the close button for accessibility
        if (closeOffcanvasBtn) {
            closeOffcanvasBtn.focus();
        }
    }

    // Function to close offcanvas menu
    function closeOffcanvas() {
        offcanvasMenu.classList.remove('open');
        overlay.classList.remove('active');
        body.classList.remove('no-scroll');
        menuToggle.setAttribute('aria-expanded', 'false');
        offcanvasMenu.setAttribute('aria-hidden', 'true');
        menuToggle.focus(); // Return focus to toggle button
    }

    // Event listeners
    menuToggle.addEventListener('click', openOffcanvas);

    closeOffcanvasBtn.addEventListener('click', closeOffcanvas);

    // Close menu when overlay is clicked
    overlay.addEventListener('click', closeOffcanvas);

    // Close menu on Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && offcanvasMenu.classList.contains('open')) {
            closeOffcanvas();
        }
    });

    // Optional: Close offcanvas when a nav link is clicked (for single-page smooth scroll or navigation)
    const offcanvasLinks = document.querySelectorAll('.offcanvas-nav a');
    offcanvasLinks.forEach(link => {
        link.addEventListener('click', function() {
            // If you want the menu to close immediately after clicking a link, uncomment:
            // closeOffcanvas();
            // But if you're navigating to a new page, it will close automatically on page load.
            // For demo purposes, we'll close it to show the interaction.
            closeOffcanvas();
        });
    });

    // Handle window resize: if viewport becomes larger than 900px, close offcanvas if open
    // to avoid a stray offcanvas menu on desktop.
    window.addEventListener('resize', function() {
        if (window.innerWidth > 900 && offcanvasMenu.classList.contains('open')) {
            closeOffcanvas();
        }
    });

    // For demo: prevent default on social links and nav links (remove in production)
    // Not necessary, but keeps the demo from jumping.
    document.querySelectorAll('a[href="#"]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
        });
    });
})();

/* ==================== PORTFOLIO ==================== */
(function() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    function activateTab(tabId) {
        // Update buttons
        tabButtons.forEach(btn => {
            const isActive = btn.dataset.tab === tabId;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        // Update panels
        tabPanels.forEach(panel => {
            const isActive = panel.id === `panel-${tabId}`;
            panel.classList.toggle('active', isActive);
        });
    }

    // Attach click listeners
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            activateTab(btn.dataset.tab);
        });
    });

    // Optional: keyboard arrow navigation for accessibility
    tabButtons.forEach((btn, index) => {
        btn.addEventListener('keydown', (e) => {
            let targetIndex = null;
            if (e.key === 'ArrowRight') {
                targetIndex = (index + 1) % tabButtons.length;
            } else if (e.key === 'ArrowLeft') {
                targetIndex = (index - 1 + tabButtons.length) % tabButtons.length;
            } else if (e.key === 'Home') {
                targetIndex = 0;
            } else if (e.key === 'End') {
                targetIndex = tabButtons.length - 1;
            }
            if (targetIndex !== null) {
                e.preventDefault();
                tabButtons[targetIndex].focus();
                activateTab(tabButtons[targetIndex].dataset.tab);
            }
        });
    });
})();

/* ==================== TESTIMONIALS ==================== */
(function() {
    const wrapper = document.getElementById('carouselWrapper');
    const track = document.getElementById('carouselTrack');
    const dotsContainer = document.getElementById('carouselDots');
    const cards = Array.from(track.children);

    // Number of cards visible based on viewport
    function getVisibleCount() {
        if (window.innerWidth <= 640) return 1;      // mobile
        if (window.innerWidth <= 1024) return 2;     // tablet
        return 3;                                     // desktop
    }

    let visibleCount = getVisibleCount();
    let currentIndex = 0;           // index of first visible card
    let autoPlayInterval = null;
    const AUTOPLAY_DELAY = 3500;    // 3.5 seconds

    // --- Create dots dynamically based on total "pages" ---
    function renderDots() {
        const totalPages = Math.ceil(cards.length / visibleCount);
        // If only 1 page, hide dots (no need)
        if (totalPages <= 1) {
            dotsContainer.style.display = 'none';
            return;
        }
        dotsContainer.style.display = 'flex';
        dotsContainer.innerHTML = ''; // clear

        for (let i = 0; i < totalPages; i++) {
            const dot = document.createElement('button');
            dot.classList.add('dot');
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-label', `Go to testimonial group ${i + 1}`);
            dot.dataset.pageIndex = i;
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => {
                goToPage(i);
                resetAutoPlay();
            });
            dotsContainer.appendChild(dot);
        }
    }

    // --- Update active dot ---
    function updateDots() {
        const totalPages = Math.ceil(cards.length / visibleCount);
        const dots = Array.from(dotsContainer.children);
        let activePage = Math.floor(currentIndex / visibleCount);
        // If currentIndex was moved by dragging, clamp
        if (activePage >= totalPages) activePage = totalPages - 1;
        if (activePage < 0) activePage = 0;

        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === activePage);
        });
    }

    // --- Move carousel to a specific card index (respecting visibleCount) ---
    function setTranslate() {
        if (cards.length === 0) return;
        // Ensure currentIndex stays within bounds
        const maxIndex = Math.max(0, cards.length - visibleCount);
        if (currentIndex > maxIndex) currentIndex = maxIndex;
        if (currentIndex < 0) currentIndex = 0;

        const cardWidth = cards[0].getBoundingClientRect().width;
        const gap = parseFloat(getComputedStyle(track).gap) || 0;
        const offset = (cardWidth + gap) * currentIndex;
        track.style.transform = `translateX(-${offset}px)`;
        updateDots();
    }

    // --- Go to a specific page (dot click) ---
    function goToPage(pageIndex) {
        const maxIndex = Math.max(0, cards.length - visibleCount);
        let newIndex = pageIndex * visibleCount;
        if (newIndex > maxIndex) newIndex = maxIndex;
        if (newIndex < 0) newIndex = 0;
        currentIndex = newIndex;
        setTranslate();
    }

    // --- Next slide (auto-play) ---
    function nextSlide() {
        const maxIndex = Math.max(0, cards.length - visibleCount);
        if (currentIndex >= maxIndex) {
            // loop back to start
            currentIndex = 0;
        } else {
            currentIndex = Math.min(currentIndex + visibleCount, maxIndex);
        }
        setTranslate();
    }

    // --- Auto-play controls ---
    function startAutoPlay() {
        if (autoPlayInterval) clearInterval(autoPlayInterval);
        autoPlayInterval = setInterval(nextSlide, AUTOPLAY_DELAY);
    }

    function resetAutoPlay() {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            startAutoPlay();
        }
    }

    function stopAutoPlay() {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }
    }

    // --- Pause on hover (desktop) ---
    wrapper.addEventListener('mouseenter', stopAutoPlay);
    wrapper.addEventListener('mouseleave', startAutoPlay);

    // --- Touch support (mobile) — pause auto-play while touching ---
    wrapper.addEventListener('touchstart', stopAutoPlay, { passive: true });
    wrapper.addEventListener('touchend', () => {
        startAutoPlay();
    }, { passive: true });

    // --- Recalculate on window resize (with debounce) ---
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            const newVisible = getVisibleCount();
            if (newVisible !== visibleCount) {
                visibleCount = newVisible;
                // Re-clamp currentIndex
                const maxIndex = Math.max(0, cards.length - visibleCount);
                if (currentIndex > maxIndex) currentIndex = maxIndex;
                // Re-render dots and reposition
                renderDots();
                setTranslate();
                // Restart auto-play (fresh)
                stopAutoPlay();
                startAutoPlay();
            } else {
                // Even if visibleCount unchanged, widths might have changed
                setTranslate();
            }
        }, 150);
    });

    // --- Initialize ---
    function init() {
        visibleCount = getVisibleCount();
        renderDots();
        setTranslate();
        startAutoPlay();
    }

    // Ensure images are loaded before measuring (for accurate widths)
    if (document.readyState === 'complete') {
        init();
    } else {
        window.addEventListener('load', init);
    }

    // Also recalc if fonts load later (affects card height, not width, but safe)
    if (document.fonts) {
        document.fonts.ready.then(() => {
            setTranslate();
        });
    }
})();

/* ==================== FAQ ==================== */
(function() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        const icon = item.querySelector('.faq-icon');

        question.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');

            // Close all items (accordion behavior — only one open at a time)
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('open')) {
                    otherItem.classList.remove('open');
                    const otherQuestion = otherItem.querySelector('.faq-question');
                    const otherAnswer = otherItem.querySelector('.faq-answer');
                    otherQuestion.setAttribute('aria-expanded', 'false');
                    otherAnswer.style.maxHeight = null;
                }
            });

            // Toggle current item
            if (isOpen) {
                item.classList.remove('open');
                question.setAttribute('aria-expanded', 'false');
                answer.style.maxHeight = null;
            } else {
                item.classList.add('open');
                question.setAttribute('aria-expanded', 'true');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    // Recalculate open answer height on window resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            faqItems.forEach(item => {
                if (item.classList.contains('open')) {
                    const answer = item.querySelector('.faq-answer');
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                }
            });
        }, 150);
    });
})();

/* ==================== CONTACT ==================== */
(function() {
    /* ==========================================================
       CONFIGURATION
       Replace this with your WhatsApp number in international
       format WITHOUT the '+' sign.
       Example: '919876543210' for +91 98765 43210
       ========================================================== */
    const WHATSAPP_NUMBER = '919876543210'; // <-- CHANGE THIS

    const form = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');
    const nameInput = document.getElementById('name');
    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');

    /* ---------- Validation helpers ---------- */
    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function validatePhone(phone) {
        // Allows digits, spaces, +, -, parentheses; at least 7 digits
        const digits = phone.replace(/\D/g, '');
        return digits.length >= 7 && digits.length <= 15;
    }

    function clearError(input) {
        input.classList.remove('error');
    }

    function setError(input) {
        input.classList.add('error');
    }

    // Clear error on input
    [nameInput, phoneInput, emailInput].forEach(input => {
        input.addEventListener('input', () => clearError(input));
    });

    /* ---------- Submit handler ---------- */
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const name = nameInput.value.trim();
        const phone = phoneInput.value.trim();
        const email = emailInput.value.trim();

        let isValid = true;

        // Validate name
        if (name.length < 2) {
            setError(nameInput);
            isValid = false;
        }

        // Validate phone
        if (!validatePhone(phone)) {
            setError(phoneInput);
            isValid = false;
        }

        // Validate email
        if (!validateEmail(email)) {
            setError(emailInput);
            isValid = false;
        }

        if (!isValid) {
            // Focus first invalid field
            const firstError = form.querySelector('input.error');
            if (firstError) firstError.focus();
            return;
        }

        // ---------- Build WhatsApp message ----------
        const message =
            `*New Contact Request*%0A%0A` +
            `*Name:* ${encodeURIComponent(name)}%0A` +
            `*Phone:* ${encodeURIComponent(phone)}%0A` +
            `*Email:* ${encodeURIComponent(email)}%0A%0A` +
            `Sent from the contact form.`;

        const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

        // Show success feedback
        formSuccess.classList.add('show');

        // Open WhatsApp (new tab on desktop, app on mobile)
        window.open(whatsappURL, '_blank');

        // Reset form
        form.reset();

        // Hide success after a few seconds
        setTimeout(() => {
            formSuccess.classList.remove('show');
        }, 4000);
    });
})();
