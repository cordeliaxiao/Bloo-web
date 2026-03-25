/**
 * Bloo Landing Page V2 - Interactions
 * Carousel & Comparison Slider
 */

document.addEventListener('DOMContentLoaded', () => {

    // ============================================
    // SHA-256 HASHING UTILITY (for TikTok PII)
    // ============================================
    async function sha256(message) {
        var msgBuffer = new TextEncoder().encode(message);
        var hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        var hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(function(b) { return b.toString(16).padStart(2, '0'); }).join('');
    }

    // ============================================
    // TIKTOK EVENT TRACKING HELPERS
    // ============================================

    // Identify user with hashed PII — call before event tracking
    async function ttqIdentify(email) {
        if (!window.ttq || !email) return;
        var hashedEmail = await sha256(email.trim().toLowerCase());
        ttq.identify({
            email: hashedEmail,
            external_id: hashedEmail // use hashed email as external_id
        });
    }

    // ViewContent — section/product viewed
    function ttqViewContent(contentId, contentName, contentType) {
        if (!window.ttq) return;
        ttq.track('ViewContent', {
            contents: [{
                content_id: contentId || '',
                content_type: contentType || 'product',
                content_name: contentName || ''
            }],
            value: 0,
            currency: 'USD'
        });
    }

    // AddToWishlist — user wants to be notified (= wishlist)
    function ttqAddToWishlist(contentId, contentName, category) {
        if (!window.ttq) return;
        ttq.track('AddToWishlist', {
            contents: [{
                content_id: contentId || 'bloo-grumpfin',
                content_type: 'product',
                content_name: contentName || 'Bloo Grumpfin',
                content_category: category || 'plush_toy',
                price: 39,
                num_items: 1,
                brand: 'Midas Spark'
            }],
            value: 39,
            currency: 'USD',
            status: 'notify_me'
        });
    }

    // CompleteRegistration — email signup completed
    function ttqCompleteRegistration(contentId, contentName) {
        if (!window.ttq) return;
        ttq.track('CompleteRegistration', {
            contents: [{
                content_id: contentId || 'email-signup',
                content_type: 'product',
                content_name: contentName || 'Bloo Kickstarter Notification'
            }],
            value: 0,
            currency: 'USD'
        });
    }

    // AddToCart — user clicks a reward tier
    function ttqAddToCart(contentId, contentName, value) {
        if (!window.ttq) return;
        ttq.track('AddToCart', {
            contents: [{
                content_id: contentId || '',
                content_type: 'product',
                content_name: contentName || ''
            }],
            value: value || 0,
            currency: 'USD'
        });
    }

    // Search — reserved for future use
    function ttqSearch(query, contentId, contentName) {
        if (!window.ttq) return;
        ttq.track('Search', {
            contents: [{
                content_id: contentId || '',
                content_type: 'product',
                content_name: contentName || ''
            }],
            value: 0,
            currency: 'USD',
            search_string: query || ''
        });
    }

    // AddPaymentInfo — reserved for future checkout flow
    function ttqAddPaymentInfo(contentId, contentName, value) {
        if (!window.ttq) return;
        ttq.track('AddPaymentInfo', {
            contents: [{
                content_id: contentId || '',
                content_type: 'product',
                content_name: contentName || ''
            }],
            value: value || 0,
            currency: 'USD'
        });
    }

    // InitiateCheckout — reserved for future checkout flow
    function ttqInitiateCheckout(contentId, contentName, value) {
        if (!window.ttq) return;
        ttq.track('InitiateCheckout', {
            contents: [{
                content_id: contentId || '',
                content_type: 'product',
                content_name: contentName || ''
            }],
            value: value || 0,
            currency: 'USD'
        });
    }

    // PlaceAnOrder — reserved for future checkout flow
    function ttqPlaceAnOrder(contentId, contentName, value) {
        if (!window.ttq) return;
        ttq.track('PlaceAnOrder', {
            contents: [{
                content_id: contentId || '',
                content_type: 'product',
                content_name: contentName || ''
            }],
            value: value || 0,
            currency: 'USD'
        });
    }

    // Purchase — reserved for future checkout flow
    function ttqPurchase(contentId, contentName, value) {
        if (!window.ttq) return;
        ttq.track('Purchase', {
            contents: [{
                content_id: contentId || '',
                content_type: 'product',
                content_name: contentName || ''
            }],
            value: value || 0,
            currency: 'USD'
        });
    }

    // ============================================
    // VIDEO LAZY LOADING - 视频懒加载
    // ============================================
    function loadLazyVideo(video) {
        const src = video.getAttribute('data-src');
        if (src && !video.src) {
            video.src = src;
            video.load();
            video.play().catch(function() {});
            video.removeAttribute('data-src');
            video.classList.remove('lazy-video');
        }
    }

    function checkLazyVideos() {
        const lazyVideos = document.querySelectorAll('video.lazy-video[data-src]');
        lazyVideos.forEach(function(video) {
            const rect = video.getBoundingClientRect();
            // 视频距离视口底部 300px 以内就开始加载
            if (rect.top < window.innerHeight + 300) {
                loadLazyVideo(video);
            }
        });
    }

    // 初始检查 + 滚动时检查
    checkLazyVideos();
    window.addEventListener('scroll', checkLazyVideos, { passive: true });

    // ============================================
    // HERO GALLERY - 简化版轮播
    // ============================================
    const gallery = document.getElementById('heroGallery');
    const galleryPrev = document.getElementById('galleryPrev');
    const galleryNext = document.getElementById('galleryNext');
    const galleryDotsContainer = document.getElementById('galleryDots');

    if (gallery && galleryPrev && galleryNext && galleryDotsContainer) {
        const images = gallery.querySelectorAll('img');
        const totalSlides = images.length;
        let currentSlide = 0;
        let autoPlayTimer;

        // Create dots
        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement('button');
            dot.className = 'gallery-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
            dot.addEventListener('click', function() {
                goToSlide(i);
                resetAutoPlay();
            });
            galleryDotsContainer.appendChild(dot);
        }

        const dots = galleryDotsContainer.querySelectorAll('.gallery-dot');

        function goToSlide(index) {
            if (index >= totalSlides) index = 0;
            if (index < 0) index = totalSlides - 1;

            currentSlide = index;
            gallery.style.transform = 'translateX(-' + (currentSlide * 100) + '%)';

            // Update dots
            dots.forEach(function(dot, i) {
                dot.classList.toggle('active', i === currentSlide);
            });
        }

        function nextSlide() {
            goToSlide(currentSlide + 1);
        }

        function prevSlide() {
            goToSlide(currentSlide - 1);
        }

        function startAutoPlay() {
            autoPlayTimer = setInterval(nextSlide, 4000);
        }

        function resetAutoPlay() {
            clearInterval(autoPlayTimer);
            startAutoPlay();
        }

        // Event listeners
        galleryNext.addEventListener('click', function() {
            nextSlide();
            resetAutoPlay();
        });

        galleryPrev.addEventListener('click', function() {
            prevSlide();
            resetAutoPlay();
        });

        // Pause on hover
        gallery.parentElement.addEventListener('mouseenter', function() {
            clearInterval(autoPlayTimer);
        });

        gallery.parentElement.addEventListener('mouseleave', function() {
            startAutoPlay();
        });

        // Start auto play
        startAutoPlay();
    }

    // ============================================
    // COMPARISON SLIDER (Reality Check)
    // clip-path 直接作用于 <img>，事件挂在 document 上
    // ============================================
    const comparisonSlider = document.getElementById('comparisonSlider');
    if (comparisonSlider) {
        const wrapper = comparisonSlider.querySelector('.comparison-wrapper');
        const overlay = comparisonSlider.querySelector('.comparison-overlay');
        const handle = comparisonSlider.querySelector('.slider-handle');
        const hint = comparisonSlider.querySelector('.slide-hint');
        const realityTag = comparisonSlider.querySelector('.tag-reality');
        const visionTag = comparisonSlider.querySelector('.tag-vision');

        let isDragging = false;
        let currentPosition = 2;
        let rafId = null;
        let lastClientX = 0;

        function setPosition(percent) {
            var clamped = Math.max(2, Math.min(98, percent));
            currentPosition = clamped;
            overlay.style.clipPath = 'inset(0 0 0 ' + clamped + '%)';
            handle.style.left = clamped + '%';

            if (realityTag) {
                realityTag.style.opacity = clamped > 10 ? '1' : '0';
            }
            if (visionTag) {
                visionTag.style.opacity = clamped < 90 ? '1' : '0';
            }
        }

        function getPercent(clientX) {
            var rect = wrapper.getBoundingClientRect();
            return ((clientX - rect.left) / rect.width) * 100;
        }

        function onMove(e) {
            if (!isDragging) return;
            e.preventDefault();
            lastClientX = e.touches ? e.touches[0].clientX : e.clientX;
            if (rafId) return;
            rafId = requestAnimationFrame(function() {
                setPosition(getPercent(lastClientX));
                rafId = null;
            });
        }

        function onEnd() {
            isDragging = false;
            wrapper.style.cursor = 'ew-resize';
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onEnd);
            document.removeEventListener('touchmove', onMove);
            document.removeEventListener('touchend', onEnd);
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        }

        function onStart(e) {
            isDragging = true;
            wrapper.style.cursor = 'grabbing';
            e.preventDefault();

            var clientX = e.touches ? e.touches[0].clientX : e.clientX;
            setPosition(getPercent(clientX));

            document.addEventListener('mousemove', onMove, { passive: false });
            document.addEventListener('mouseup', onEnd);
            document.addEventListener('touchmove', onMove, { passive: false });
            document.addEventListener('touchend', onEnd);

            if (hint) {
                hint.style.opacity = '0';
                setTimeout(function() { hint.style.display = 'none'; }, 300);
            }
        }

        wrapper.addEventListener('mousedown', onStart);
        wrapper.addEventListener('touchstart', onStart, { passive: false });

        wrapper.addEventListener('click', function(e) {
            if (e.target === handle || handle.contains(e.target)) return;
            setPosition(getPercent(e.clientX));
            if (hint) {
                hint.style.opacity = '0';
                setTimeout(function() { hint.style.display = 'none'; }, 300);
            }
        });

        handle.setAttribute('tabindex', '0');
        handle.setAttribute('role', 'slider');
        handle.setAttribute('aria-valuemin', '0');
        handle.setAttribute('aria-valuemax', '100');
        handle.setAttribute('aria-valuenow', '2');

        handle.addEventListener('keydown', function(e) {
            var newPosition = currentPosition;
            if (e.key === 'ArrowLeft') {
                newPosition = Math.max(2, currentPosition - 5);
            } else if (e.key === 'ArrowRight') {
                newPosition = Math.min(98, currentPosition + 5);
            }
            if (newPosition !== currentPosition) {
                setPosition(newPosition);
                handle.setAttribute('aria-valuenow', String(Math.round(newPosition)));
            }
        });

        setPosition(2);
    }

    // ============================================
    // EMAIL FORM HANDLING (shared across all CTAs)
    // ============================================
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwVNNJkwChQwgvB5II4AGY8hBgDC6NjJ34meiTVAaZTiEGEUkHLDtXtf5VNWlcJqnm6kw/exec';
    const SUBMITTED_KEY = 'bloo_email_submitted';

    function isEmailSubmitted() {
        return localStorage.getItem(SUBMITTED_KEY) === '1';
    }

    function markEmailSubmitted() {
        localStorage.setItem(SUBMITTED_KEY, '1');
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function shakeElement(element) {
        element.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(function() { element.style.animation = ''; }, 500);
    }

    function showAlreadySubmitted(form) {
        form.style.display = 'none';
        var existing = form.parentNode.querySelector('.inline-success');
        if (existing) return;

        var msg = document.createElement('div');
        msg.className = 'inline-success inline-success-persistent';

        var iconSpan = document.createElement('span');
        iconSpan.className = 'success-icon';
        iconSpan.textContent = '\u2713';

        var textSpan = document.createElement('span');
        textSpan.className = 'success-text';
        textSpan.textContent = "You're in! We'll notify you when we launch.";

        msg.appendChild(iconSpan);
        msg.appendChild(textSpan);
        form.parentNode.insertBefore(msg, form.nextSibling);
    }

    function showInlineSuccess(form) {
        var existing = form.parentNode.querySelector('.inline-success');
        if (existing) existing.remove();

        var successMsg = document.createElement('div');
        successMsg.className = 'inline-success';

        var iconSpan = document.createElement('span');
        iconSpan.className = 'success-icon';
        iconSpan.textContent = '\u2713';

        var textSpan = document.createElement('span');
        textSpan.className = 'success-text';
        textSpan.textContent = "You're in! We'll notify you when we launch.";

        successMsg.appendChild(iconSpan);
        successMsg.appendChild(textSpan);
        form.parentNode.insertBefore(successMsg, form.nextSibling);

        setTimeout(function() {
            successMsg.classList.add('fade-out');
            setTimeout(function() { successMsg.remove(); }, 400);
        }, 6000);
    }

    function submitEmail(form) {
        var emailInput = form.querySelector('input[type="email"]');
        var submitBtn = form.querySelector('button[type="submit"]');
        var btnText = submitBtn ? submitBtn.querySelector('.btn-text') : null;
        var email = emailInput.value.trim();
        var location = form.getAttribute('data-location') || 'unknown';

        if (!email || !isValidEmail(email)) {
            shakeElement(form);
            return;
        }

        // TikTok Pixel — identify with hashed email, then fire events
        ttqIdentify(email);
        ttqAddToWishlist('bloo-grumpfin', 'Bloo Grumpfin - ' + location, 'plush_toy');
        ttqCompleteRegistration('email-signup-' + location, 'Email Signup - ' + location);
        if (window.ttq) {
            ttq.track('Lead', { description: 'email_signup_' + location });
        }
        // GA4
        if (window.gtag) {
            gtag('event', 'email_submit', { location: location });
        }

        // Mark as submitted & update all forms
        markEmailSubmitted();
        showInlineSuccess(form);
        emailInput.value = '';

        // Show "already submitted" on other forms
        document.querySelectorAll('.email-form').forEach(function(otherForm) {
            if (otherForm !== form) {
                showAlreadySubmitted(otherForm);
            }
        });

        // Button feedback
        if (submitBtn) submitBtn.disabled = true;
        if (btnText) btnText.textContent = 'Done!';

        // Send to Google Sheets
        fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email, source: 'Bloo Landing V2 - ' + location })
        }).catch(function(err) { console.warn('Background save failed:', err); });

        // Reset button
        setTimeout(function() {
            if (submitBtn) submitBtn.disabled = false;
            if (btnText) btnText.textContent = 'Notify Me';
        }, 2000);
    }

    // Bind all email forms
    var emailForms = document.querySelectorAll('.email-form');

    // If already submitted, show persistent state on non-hero forms
    if (isEmailSubmitted()) {
        emailForms.forEach(function(form) {
            if (form.id !== 'emailForm') {
                showAlreadySubmitted(form);
            }
        });
    }

    emailForms.forEach(function(form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            submitEmail(form);
        });
    });

    // Add styles for success message and animations
    const style = document.createElement('style');
    style.textContent = [
        '.inline-success {',
        '    margin-top: 16px;',
        '    padding: 14px 20px;',
        '    background: linear-gradient(135deg, rgba(94, 184, 217, 0.15) 0%, rgba(78, 205, 196, 0.1) 100%);',
        '    border: 1px solid rgba(94, 184, 217, 0.4);',
        '    border-radius: 12px;',
        '    display: flex;',
        '    align-items: center;',
        '    justify-content: center;',
        '    gap: 10px;',
        '    animation: successPop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);',
        '}',
        '.success-icon {',
        '    width: 24px;',
        '    height: 24px;',
        '    background: #5eb8d9;',
        '    color: #0a0d12;',
        '    border-radius: 50%;',
        '    display: flex;',
        '    align-items: center;',
        '    justify-content: center;',
        '    font-size: 12px;',
        '    font-weight: bold;',
        '}',
        '.success-text {',
        '    color: #e2e8f0;',
        '    font-size: 14px;',
        '    font-weight: 500;',
        '}',
        '.inline-success.fade-out {',
        '    opacity: 0;',
        '    transform: translateY(-10px);',
        '    transition: all 0.4s ease-out;',
        '}',
        '@keyframes successPop {',
        '    0% { opacity: 0; transform: translateY(10px) scale(0.95); }',
        '    100% { opacity: 1; transform: translateY(0) scale(1); }',
        '}',
        '@keyframes shake {',
        '    0%, 100% { transform: translateX(0); }',
        '    20% { transform: translateX(-8px); }',
        '    40% { transform: translateX(8px); }',
        '    60% { transform: translateX(-4px); }',
        '    80% { transform: translateX(4px); }',
        '}'
    ].join('\n');
    document.head.appendChild(style);

    // ============================================
    // NAVIGATION SCROLL EFFECT
    // ============================================
    const nav = document.querySelector('.nav');

    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            nav.style.background = 'rgba(10, 13, 18, 0.95)';
            nav.style.backdropFilter = 'blur(10px)';
        } else {
            nav.style.background = 'linear-gradient(to bottom, rgba(10, 13, 18, 1) 0%, transparent 100%)';
            nav.style.backdropFilter = 'none';
        }
    });

    // ============================================
    // SMOOTH SCROLL
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = 80;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }
        });
    });

    // ============================================
    // SECTION VIEW TRACKING (TikTok + GA4)
    // ============================================
    var trackSections = [
        { id: 'hero', name: 'hero' },
        { id: 'timeline', name: 'timeline' },
        { id: 'reality', name: 'reality_check' },
        { id: 'craft', name: 'the_craft' },
        { id: 'origin', name: 'the_origin' },
        { id: 'rewards', name: 'rewards' },
        { id: 'future', name: 'the_future' }
    ];

    if ('IntersectionObserver' in window) {
        var sectionObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (!entry.isIntersecting) return;
                var sectionName = entry.target.getAttribute('data-track');
                if (!sectionName) return;

                ttqViewContent('section-' + sectionName, sectionName, 'product_group');
                if (window.gtag) {
                    gtag('event', 'section_view', { section: sectionName });
                }

                sectionObserver.unobserve(entry.target);
            });
        }, { threshold: 0.3 });

        trackSections.forEach(function(s) {
            var el = document.getElementById(s.id);
            if (el) {
                el.setAttribute('data-track', s.name);
                sectionObserver.observe(el);
            }
        });
    }

    // ============================================
    // REWARD CARD CLICK TRACKING (TikTok AddToCart)
    // ============================================
    var rewardTiers = [
        { price: 5, name: 'Digital Disappointment', id: 'reward-5' },
        { price: 15, name: 'Adhesive Anxiety', id: 'reward-15' },
        { price: 35, name: 'The Fake Listener Tee', id: 'reward-35' },
        { price: 39, name: 'The Standard Grump', id: 'reward-39' },
        { price: 75, name: 'Double Trouble', id: 'reward-75' },
        { price: 89, name: 'The Complete Crisis', id: 'reward-89' }
    ];

    document.querySelectorAll('.reward-card').forEach(function(card, index) {
        card.addEventListener('click', function() {
            var tier = rewardTiers[index];
            if (!tier) return;
            ttqAddToCart(tier.id, tier.name, tier.price);
            if (window.gtag) {
                gtag('event', 'reward_click', { reward: tier.name, value: tier.price });
            }
        });
    });

    // ============================================
    // SOCIAL LINK TRACKING (GA4)
    // ============================================
    document.querySelectorAll('.footer-social a').forEach(function(link) {
        link.addEventListener('click', function() {
            if (!window.gtag) return;
            var platform = 'unknown';
            if (link.classList.contains('social-instagram')) platform = 'instagram';
            else if (link.classList.contains('social-tiktok')) platform = 'tiktok';
            else if (link.classList.contains('social-youtube')) platform = 'youtube';
            gtag('event', 'social_click', { platform: platform });
        });
    });

    // ============================================
    // CONSOLE EASTER EGG
    // ============================================
    console.log('%c BLOO GRUMPFIN ', 'background: #5eb8d9; color: #0a0d12; padding: 10px; font-weight: bold;');
    console.log('%c"I have legs, but nowhere to go."', 'color: #9aa1ad; font-style: italic;');
});
