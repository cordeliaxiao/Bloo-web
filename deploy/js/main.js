/**
 * Bloo Grumpfin Landing Page
 * Clean version - no text scramble effects
 */

document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const emailForms = document.querySelectorAll('.email-form');
    const modal = document.getElementById('successModal');
    const modalClose = document.getElementById('modalClose');
    const nav = document.querySelector('.nav');

    // ============================================
    // GOOGLE SHEETS SUBMISSION
    // ============================================
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwVNNJkwChQwgvB5II4AGY8hBgDC6NjJ34meiTVAaZTiEGEUkHLDtXtf5VNWlcJqnm6kw/exec';

    async function submitToGoogleSheets(email) {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // Required for Google Apps Script
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: email,
                source: 'Bloo Landing Page'
            })
        });

        // no-cors mode doesn't return response body, assume success
        return { success: true };
    }

    // ============================================
    // EMAIL FORM HANDLING
    // ============================================
    emailForms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const emailInput = form.querySelector('input[type="email"]');
            const submitBtn = form.querySelector('button[type="submit"]');
            const btnText = submitBtn.querySelector('.btn-text');
            const btnIcon = submitBtn.querySelector('.btn-icon');
            const email = emailInput.value.trim();

            if (!email || !isValidEmail(email)) {
                shakeElement(emailInput);
                return;
            }

            // Optimistic update - show success immediately
            showInlineSuccess(form, email);
            emailInput.value = '';

            // Brief button feedback
            submitBtn.disabled = true;
            if (btnText) btnText.textContent = 'Done!';
            if (btnIcon) btnIcon.style.opacity = '0';

            // Send to Google Sheets in background (don't wait)
            submitToGoogleSheets(email)
                .then(() => console.log('%c[Bloo] Email saved to Google Sheets', 'color: #5eb8d9;'))
                .catch(err => console.warn('Background save failed:', err));

            // Reset button
            setTimeout(() => {
                submitBtn.disabled = false;
                if (btnText) btnText.textContent = 'Notify Me';
                if (btnIcon) btnIcon.style.opacity = '1';
            }, 1500);
        });
    });

    // Show inline success message (no modal)
    function showInlineSuccess(form, email) {
        // Remove any existing success message
        const existing = form.parentNode.querySelector('.inline-success');
        if (existing) existing.remove();

        // Create success message
        const successMsg = document.createElement('div');
        successMsg.className = 'inline-success';
        successMsg.innerHTML = `
            <span class="success-icon">✓</span>
            <span class="success-text">You're in! We'll notify you when we launch.</span>
        `;

        // Insert after form
        form.parentNode.insertBefore(successMsg, form.nextSibling);

        // Auto remove after 8 seconds
        setTimeout(() => {
            successMsg.classList.add('fade-out');
            setTimeout(() => successMsg.remove(), 400);
        }, 8000);
    }

    // Add inline success styles
    const successStyle = document.createElement('style');
    successStyle.textContent = `
        .inline-success {
            margin-top: 20px;
            padding: 16px 24px;
            background: linear-gradient(135deg, rgba(94, 184, 217, 0.15) 0%, rgba(78, 205, 196, 0.1) 100%);
            border: 1px solid rgba(94, 184, 217, 0.4);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
            animation: successPop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .success-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 28px;
            height: 28px;
            background: #5eb8d9;
            color: #0a0d12;
            border-radius: 50%;
            font-size: 14px;
            font-weight: bold;
            flex-shrink: 0;
        }

        .success-text {
            color: #e8eaed;
            font-size: 15px;
            font-weight: 500;
        }

        .inline-success.fade-out {
            opacity: 0;
            transform: translateY(-10px) scale(0.95);
            transition: all 0.4s ease-out;
        }

        @keyframes successPop {
            0% {
                opacity: 0;
                transform: translateY(15px) scale(0.9);
            }
            70% {
                transform: translateY(-3px) scale(1.02);
            }
            100% {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }
    `;
    document.head.appendChild(successStyle);

    // Email validation
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // Shake animation for invalid input
    function shakeElement(element) {
        element.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            element.style.animation = '';
        }, 500);
    }

    // Add shake keyframes
    const shakeStyle = document.createElement('style');
    shakeStyle.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            20% { transform: translateX(-8px); }
            40% { transform: translateX(8px); }
            60% { transform: translateX(-4px); }
            80% { transform: translateX(4px); }
        }
    `;
    document.head.appendChild(shakeStyle);

    // ============================================
    // SUCCESS MODAL (kept but not auto-triggered)
    // ============================================
    function showSuccessModal() {
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function hideModal() {
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (modalClose) {
        modalClose.addEventListener('click', hideModal);
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hideModal();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            hideModal();
        }
    });

    // ============================================
    // NAVIGATION SCROLL EFFECT
    // ============================================
    const scrollThreshold = 100;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > scrollThreshold) {
            nav.style.background = 'rgba(15, 19, 24, 0.95)';
            nav.style.backdropFilter = 'blur(10px)';
        } else {
            nav.style.background = 'linear-gradient(to bottom, rgba(15, 19, 24, 1) 0%, transparent 100%)';
            nav.style.backdropFilter = 'none';
        }
    });

    // ============================================
    // SMOOTH SCROLL FOR NAV LINKS
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = 80;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ============================================
    // INTERSECTION OBSERVER FOR ANIMATIONS
    // ============================================
    const fadeInObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                fadeInObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.feature-card, .reward-card, .story-content, .about-content').forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = `opacity 0.6s ease-out ${index * 0.1}s, transform 0.6s ease-out ${index * 0.1}s`;
        fadeInObserver.observe(el);
    });

    const visibleStyle = document.createElement('style');
    visibleStyle.textContent = `
        .visible {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    `;
    document.head.appendChild(visibleStyle);

    // ============================================
    // PARALLAX FLOATING ELEMENTS (subtle)
    // ============================================
    const floatElements = document.querySelectorAll('.float-element');

    document.addEventListener('mousemove', (e) => {
        const mouseX = e.clientX / window.innerWidth - 0.5;
        const mouseY = e.clientY / window.innerHeight - 0.5;

        floatElements.forEach((el, index) => {
            const speed = (index + 1) * 10;
            const x = mouseX * speed;
            const y = mouseY * speed;
            el.style.transform = `translate(${x}px, ${y}px)`;
        });
    });

    // ============================================
    // RANDOM ERROR MESSAGES (Easter Egg - subtle)
    // ============================================
    const errorMessages = [
        'Error 404: Joy Not Found',
        'Loading enthusiasm... Failed',
        'motivation.exe has stopped',
        'Warning: Low energy detected'
    ];

    const floatingErrors = document.querySelectorAll('.floating-error');

    setInterval(() => {
        floatingErrors.forEach(error => {
            if (Math.random() > 0.9) {
                const randomMessage = errorMessages[Math.floor(Math.random() * errorMessages.length)];
                error.textContent = randomMessage;
            }
        });
    }, 8000);

    // ============================================
    // CONSOLE EASTER EGG
    // ============================================
    console.log('%c BLOO GRUMPFIN ', 'background: #5eb8d9; color: #0a0d12; padding: 10px; font-weight: bold;');
    console.log('%c"I have legs, but nowhere to go."', 'color: #9aa1ad; font-style: italic;');
});
