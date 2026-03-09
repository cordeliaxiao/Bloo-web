/**
 * Bloo Landing Page V2 - Interactions
 * Carousel & Comparison Slider
 */

document.addEventListener('DOMContentLoaded', () => {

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
    // 初始：AI概念图全覆盖，handle在左边
    // 向右滑动揭示实物图
    // ============================================
    const comparisonSlider = document.getElementById('comparisonSlider');
    if (comparisonSlider) {
        const wrapper = comparisonSlider.querySelector('.comparison-wrapper');
        const overlay = comparisonSlider.querySelector('.comparison-overlay');
        const handle = comparisonSlider.querySelector('.slider-handle');
        const hint = comparisonSlider.querySelector('.slide-hint');
        const realityTag = comparisonSlider.querySelector('.tag-reality');
        const visionTag = overlay.querySelector('.tag-vision');

        let isDragging = false;
        let currentPosition = 2; // 初始2%，handle在最左边

        function getPositionX(e) {
            return e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
        }

        function updateSlider(x) {
            const rect = wrapper.getBoundingClientRect();
            // 计算位置百分比 (0-100)
            let position = ((x - rect.left) / rect.width) * 100;

            // 限制范围 2% - 98%
            position = Math.max(2, Math.min(98, position));
            currentPosition = position;

            // handle在左边(0%) = AI图全覆盖
            // handle在右边(100%) = Reality图全显示
            // overlay从右边开始裁剪，宽度 = 100 - position
            overlay.style.width = (100 - position) + '%';
            overlay.style.left = 'auto';
            overlay.style.right = '0';

            // handle位置
            handle.style.left = position + '%';

            // 显示/隐藏标签
            if (realityTag) {
                realityTag.style.opacity = position > 10 ? '1' : '0';
            }
            if (visionTag) {
                visionTag.style.opacity = position < 90 ? '1' : '0';
            }
        }

        function startDrag(e) {
            isDragging = true;
            wrapper.style.cursor = 'grabbing';

            // Hide hint after first interaction
            if (hint) {
                hint.style.opacity = '0';
                setTimeout(function() { hint.style.display = 'none'; }, 300);
            }
        }

        function endDrag() {
            isDragging = false;
            wrapper.style.cursor = 'ew-resize';
        }

        function drag(e) {
            if (!isDragging) return;
            e.preventDefault();
            updateSlider(getPositionX(e));
        }

        // Mouse events
        wrapper.addEventListener('mousedown', function(e) {
            startDrag(e);
            updateSlider(getPositionX(e));
        });

        document.addEventListener('mousemove', drag);
        document.addEventListener('mouseup', endDrag);

        // Touch events
        wrapper.addEventListener('touchstart', function(e) {
            startDrag(e);
            updateSlider(getPositionX(e));
        }, { passive: false });

        wrapper.addEventListener('touchmove', function(e) {
            if (isDragging) {
                e.preventDefault();
                updateSlider(getPositionX(e));
            }
        }, { passive: false });

        wrapper.addEventListener('touchend', endDrag);

        // Click to jump
        wrapper.addEventListener('click', function(e) {
            updateSlider(getPositionX(e));

            if (hint) {
                hint.style.opacity = '0';
                setTimeout(function() { hint.style.display = 'none'; }, 300);
            }
        });

        // Keyboard accessibility
        handle.setAttribute('tabindex', '0');
        handle.setAttribute('role', 'slider');
        handle.setAttribute('aria-valuemin', '0');
        handle.setAttribute('aria-valuemax', '100');
        handle.setAttribute('aria-valuenow', '2');

        handle.addEventListener('keydown', function(e) {
            let newPosition = currentPosition;

            if (e.key === 'ArrowLeft') {
                newPosition = Math.max(2, currentPosition - 5);
            } else if (e.key === 'ArrowRight') {
                newPosition = Math.min(98, currentPosition + 5);
            }

            if (newPosition !== currentPosition) {
                currentPosition = newPosition;
                overlay.style.width = (100 - newPosition) + '%';
                handle.style.left = newPosition + '%';
                handle.setAttribute('aria-valuenow', String(newPosition));

                if (realityTag) {
                    realityTag.style.opacity = newPosition > 10 ? '1' : '0';
                }
                if (visionTag) {
                    visionTag.style.opacity = newPosition < 90 ? '1' : '0';
                }
            }
        });

        // 设置overlay图片宽度为wrapper的实际宽度
        function setOverlayImageWidth() {
            const overlayImg = overlay.querySelector('img');
            if (overlayImg) {
                overlayImg.style.width = wrapper.offsetWidth + 'px';
            }
        }

        // 初始设置 + 窗口resize时更新
        setOverlayImageWidth();
        window.addEventListener('resize', setOverlayImageWidth);

        // 初始状态：handle在最左边(2%)，overlay全覆盖AI图(98%)
        overlay.style.width = '98%';
        overlay.style.left = 'auto';
        overlay.style.right = '0';
        handle.style.left = '2%';
        handle.style.transform = 'translateX(-50%)';
        currentPosition = 2;
    }

    // ============================================
    // EMAIL FORM HANDLING
    // ============================================
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwVNNJkwChQwgvB5II4AGY8hBgDC6NjJ34meiTVAaZTiEGEUkHLDtXtf5VNWlcJqnm6kw/exec';

    const emailForms = document.querySelectorAll('.email-form');

    emailForms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const emailInput = form.querySelector('input[type="email"]');
            const submitBtn = form.querySelector('button[type="submit"]');
            const btnText = submitBtn.querySelector('.btn-text');
            const email = emailInput.value.trim();

            if (!email || !isValidEmail(email)) {
                shakeElement(form);
                return;
            }

            // Optimistic update
            showInlineSuccess(form);
            emailInput.value = '';

            // Brief button feedback
            submitBtn.disabled = true;
            if (btnText) btnText.textContent = 'Done!';

            // Send to Google Sheets in background
            fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email, source: 'Bloo Landing V2' })
            }).catch(function(err) { console.warn('Background save failed:', err); });

            // Reset button
            setTimeout(() => {
                submitBtn.disabled = false;
                if (btnText) btnText.textContent = form.id === 'emailFormBottom' ? 'Count Me In' : 'Notify Me';
            }, 2000);
        });
    });

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function shakeElement(element) {
        element.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(function() { element.style.animation = ''; }, 500);
    }

    function showInlineSuccess(form) {
        const existing = form.parentNode.querySelector('.inline-success');
        if (existing) existing.remove();

        // Create success message using DOM methods (safer than innerHTML)
        const successMsg = document.createElement('div');
        successMsg.className = 'inline-success';

        const iconSpan = document.createElement('span');
        iconSpan.className = 'success-icon';
        iconSpan.textContent = '\u2713'; // checkmark

        const textSpan = document.createElement('span');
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
    // CONSOLE EASTER EGG
    // ============================================
    console.log('%c BLOO GRUMPFIN ', 'background: #5eb8d9; color: #0a0d12; padding: 10px; font-weight: bold;');
    console.log('%c"I have legs, but nowhere to go."', 'color: #9aa1ad; font-style: italic;');
});
