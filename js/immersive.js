/**
 * Bloo Grumpfin - Immersive Experience Module
 * Custom cursor, magnetic effects, card interactions, parallax
 */

(function() {
    'use strict';

    // ============================================
    // CUSTOM CURSOR SYSTEM
    // ============================================
    class CustomCursor {
        constructor() {
            this.cursor = null;
            this.cursorDot = null;
            this.cursorRing = null;
            this.cursorText = null;
            this.mouseX = 0;
            this.mouseY = 0;
            this.cursorX = 0;
            this.cursorY = 0;
            this.dotX = 0;
            this.dotY = 0;
            this.isHovering = false;
            this.isExpanded = false;
            this.currentText = '';

            this.init();
        }

        init() {
            // Create cursor elements
            this.cursor = document.createElement('div');
            this.cursor.className = 'custom-cursor';

            this.cursorDot = document.createElement('div');
            this.cursorDot.className = 'cursor-dot';

            this.cursorRing = document.createElement('div');
            this.cursorRing.className = 'cursor-ring';

            this.cursorText = document.createElement('span');
            this.cursorText.className = 'cursor-text';
            this.cursorRing.appendChild(this.cursorText);

            this.cursor.appendChild(this.cursorDot);
            this.cursor.appendChild(this.cursorRing);
            document.body.appendChild(this.cursor);

            // Add styles
            this.addStyles();

            // Event listeners
            document.addEventListener('mousemove', (e) => this.onMouseMove(e));
            document.addEventListener('mouseenter', () => this.show());
            document.addEventListener('mouseleave', () => this.hide());

            // Interactive elements
            this.setupInteractiveElements();

            // Animation loop
            this.animate();
        }

        addStyles() {
            const style = document.createElement('style');
            style.textContent = `
                .custom-cursor {
                    position: fixed;
                    top: 0;
                    left: 0;
                    pointer-events: none;
                    z-index: 10000;
                    mix-blend-mode: difference;
                }

                .cursor-dot {
                    position: absolute;
                    width: 8px;
                    height: 8px;
                    background: #fff;
                    border-radius: 50%;
                    transform: translate(-50%, -50%);
                    transition: transform 0.15s ease-out, opacity 0.15s ease-out;
                }

                .cursor-ring {
                    position: absolute;
                    width: 40px;
                    height: 40px;
                    border: 1px solid rgba(255, 255, 255, 0.5);
                    border-radius: 50%;
                    transform: translate(-50%, -50%);
                    transition: width 0.3s ease-out, height 0.3s ease-out,
                                border-color 0.3s ease-out, background 0.3s ease-out;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .cursor-text {
                    font-family: 'JetBrains Mono', monospace;
                    font-size: 10px;
                    color: #0a0d12;
                    opacity: 0;
                    transition: opacity 0.2s ease-out;
                    white-space: nowrap;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                }

                .custom-cursor.hovering .cursor-dot {
                    transform: translate(-50%, -50%) scale(0);
                    opacity: 0;
                }

                .custom-cursor.hovering .cursor-ring {
                    width: 80px;
                    height: 80px;
                    background: rgba(94, 184, 217, 0.9);
                    border-color: transparent;
                }

                .custom-cursor.hovering .cursor-text {
                    opacity: 1;
                }

                .custom-cursor.expanded .cursor-ring {
                    width: 120px;
                    height: 120px;
                }

                .custom-cursor.hidden {
                    opacity: 0;
                }

                @media (hover: none) {
                    .custom-cursor {
                        display: none;
                    }
                }

                @media (max-width: 768px) {
                    .custom-cursor {
                        display: none;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        setupInteractiveElements() {
            // Links and buttons
            const interactiveElements = document.querySelectorAll('a, button, .reward-card, .feature-card');

            interactiveElements.forEach(el => {
                el.addEventListener('mouseenter', () => {
                    this.isHovering = true;
                    this.cursor.classList.add('hovering');

                    // Set cursor text based on element type
                    if (el.classList.contains('reward-card')) {
                        this.setCursorText('View');
                    } else if (el.classList.contains('feature-card')) {
                        this.setCursorText('Explore');
                    } else if (el.tagName === 'BUTTON') {
                        this.setCursorText('Click');
                    } else if (el.tagName === 'A') {
                        this.setCursorText('Go');
                    }
                });

                el.addEventListener('mouseleave', () => {
                    this.isHovering = false;
                    this.cursor.classList.remove('hovering');
                    this.setCursorText('');
                });
            });

            // Images - expand cursor
            const images = document.querySelectorAll('img');
            images.forEach(img => {
                img.addEventListener('mouseenter', () => {
                    this.isExpanded = true;
                    this.cursor.classList.add('expanded');
                });
                img.addEventListener('mouseleave', () => {
                    this.isExpanded = false;
                    this.cursor.classList.remove('expanded');
                });
            });
        }

        setCursorText(text) {
            this.currentText = text;
            this.cursorText.textContent = text;
        }

        onMouseMove(e) {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        }

        animate() {
            // Smooth follow for ring (lag effect)
            this.cursorX += (this.mouseX - this.cursorX) * 0.15;
            this.cursorY += (this.mouseY - this.cursorY) * 0.15;

            // Faster follow for dot
            this.dotX += (this.mouseX - this.dotX) * 0.35;
            this.dotY += (this.mouseY - this.dotY) * 0.35;

            this.cursorDot.style.left = this.dotX + 'px';
            this.cursorDot.style.top = this.dotY + 'px';
            this.cursorRing.style.left = this.cursorX + 'px';
            this.cursorRing.style.top = this.cursorY + 'px';

            requestAnimationFrame(() => this.animate());
        }

        show() {
            this.cursor.classList.remove('hidden');
        }

        hide() {
            this.cursor.classList.add('hidden');
        }
    }

    // ============================================
    // MAGNETIC BUTTON EFFECT
    // ============================================
    class MagneticElement {
        constructor(element, strength = 0.3) {
            this.element = element;
            this.strength = strength;
            this.boundingRect = null;

            this.init();
        }

        init() {
            this.element.style.transition = 'transform 0.3s cubic-bezier(0.23, 1, 0.32, 1)';

            this.element.addEventListener('mouseenter', () => this.updateRect());
            this.element.addEventListener('mousemove', (e) => this.onMouseMove(e));
            this.element.addEventListener('mouseleave', () => this.reset());
        }

        updateRect() {
            this.boundingRect = this.element.getBoundingClientRect();
        }

        onMouseMove(e) {
            if (!this.boundingRect) return;

            const centerX = this.boundingRect.left + this.boundingRect.width / 2;
            const centerY = this.boundingRect.top + this.boundingRect.height / 2;

            const deltaX = (e.clientX - centerX) * this.strength;
            const deltaY = (e.clientY - centerY) * this.strength;

            this.element.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
        }

        reset() {
            this.element.style.transform = 'translate(0, 0)';
        }
    }

    // ============================================
    // 3D TILT CARD EFFECT
    // ============================================
    class TiltCard {
        constructor(element, options = {}) {
            this.element = element;
            this.options = {
                maxTilt: 15,
                perspective: 1000,
                scale: 1.02,
                speed: 400,
                glare: true,
                glareOpacity: 0.2,
                ...options
            };

            this.glareElement = null;
            this.boundingRect = null;

            this.init();
        }

        init() {
            this.element.style.transformStyle = 'preserve-3d';
            this.element.style.transition = `transform ${this.options.speed}ms cubic-bezier(0.03, 0.98, 0.52, 0.99)`;

            if (this.options.glare) {
                this.createGlare();
            }

            this.element.addEventListener('mouseenter', () => this.onEnter());
            this.element.addEventListener('mousemove', (e) => this.onMove(e));
            this.element.addEventListener('mouseleave', () => this.onLeave());
        }

        createGlare() {
            this.glareElement = document.createElement('div');
            this.glareElement.className = 'tilt-glare';
            this.glareElement.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: linear-gradient(
                    135deg,
                    rgba(255, 255, 255, ${this.options.glareOpacity}) 0%,
                    rgba(255, 255, 255, 0) 60%
                );
                pointer-events: none;
                opacity: 0;
                transition: opacity 0.3s ease-out;
                border-radius: inherit;
            `;

            if (getComputedStyle(this.element).position === 'static') {
                this.element.style.position = 'relative';
            }
            this.element.style.overflow = 'hidden';
            this.element.appendChild(this.glareElement);
        }

        onEnter() {
            this.boundingRect = this.element.getBoundingClientRect();
            if (this.glareElement) {
                this.glareElement.style.opacity = '1';
            }
        }

        onMove(e) {
            if (!this.boundingRect) return;

            const x = e.clientX - this.boundingRect.left;
            const y = e.clientY - this.boundingRect.top;

            const centerX = this.boundingRect.width / 2;
            const centerY = this.boundingRect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -this.options.maxTilt;
            const rotateY = ((x - centerX) / centerX) * this.options.maxTilt;

            this.element.style.transform = `
                perspective(${this.options.perspective}px)
                rotateX(${rotateX}deg)
                rotateY(${rotateY}deg)
                scale3d(${this.options.scale}, ${this.options.scale}, ${this.options.scale})
            `;

            // Update glare position
            if (this.glareElement) {
                const glareX = (x / this.boundingRect.width) * 100;
                const glareY = (y / this.boundingRect.height) * 100;
                this.glareElement.style.background = `
                    radial-gradient(
                        circle at ${glareX}% ${glareY}%,
                        rgba(255, 255, 255, ${this.options.glareOpacity}) 0%,
                        rgba(255, 255, 255, 0) 60%
                    )
                `;
            }
        }

        onLeave() {
            this.element.style.transform = `
                perspective(${this.options.perspective}px)
                rotateX(0deg)
                rotateY(0deg)
                scale3d(1, 1, 1)
            `;
            if (this.glareElement) {
                this.glareElement.style.opacity = '0';
            }
        }
    }

    // ============================================
    // SCROLL-DRIVEN PARALLAX
    // ============================================
    class ScrollParallax {
        constructor() {
            this.elements = [];
            this.init();
        }

        init() {
            // Find parallax elements
            document.querySelectorAll('[data-parallax]').forEach(el => {
                this.elements.push({
                    element: el,
                    speed: parseFloat(el.dataset.parallax) || 0.5,
                    direction: el.dataset.parallaxDirection || 'y'
                });
            });

            // Add parallax to specific elements
            this.addParallaxToElements();

            window.addEventListener('scroll', () => this.onScroll(), { passive: true });
            this.onScroll();
        }

        addParallaxToElements() {
            // Hero image
            const heroImage = document.querySelector('.hero-image');
            if (heroImage) {
                this.elements.push({
                    element: heroImage,
                    speed: 0.3,
                    direction: 'y'
                });
            }

            // Floating elements with different speeds
            document.querySelectorAll('.float-element').forEach((el, i) => {
                this.elements.push({
                    element: el,
                    speed: 0.1 + (i * 0.1),
                    direction: 'y'
                });
            });

            // Story visual
            const storyVisual = document.querySelector('.story-visual img');
            if (storyVisual) {
                this.elements.push({
                    element: storyVisual,
                    speed: 0.2,
                    direction: 'y'
                });
            }
        }

        onScroll() {
            const scrollY = window.pageYOffset;

            this.elements.forEach(item => {
                const rect = item.element.getBoundingClientRect();
                const elementCenter = rect.top + rect.height / 2;
                const windowCenter = window.innerHeight / 2;
                const offset = (elementCenter - windowCenter) * item.speed;

                if (item.direction === 'y') {
                    item.element.style.transform = `translateY(${offset}px)`;
                } else if (item.direction === 'x') {
                    item.element.style.transform = `translateX(${offset}px)`;
                }
            });
        }
    }

    // ============================================
    // CARD EXPAND/REVEAL ANIMATION
    // ============================================
    class CardReveal {
        constructor() {
            this.init();
        }

        init() {
            const style = document.createElement('style');
            style.textContent = `
                .reward-card {
                    cursor: pointer;
                    transform-origin: center center;
                }

                .reward-card .reward-detail {
                    max-height: 0;
                    overflow: hidden;
                    opacity: 0;
                    transition: max-height 0.5s cubic-bezier(0.4, 0, 0.2, 1),
                                opacity 0.3s ease-out,
                                padding 0.3s ease-out;
                    padding: 0;
                }

                .reward-card.expanded .reward-detail {
                    max-height: 200px;
                    opacity: 1;
                    padding-top: var(--space-lg);
                    margin-top: var(--space-lg);
                    border-top: 1px solid var(--color-border);
                }

                .reward-expand-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 100%;
                    padding: var(--space-md) 0;
                    margin-top: var(--space-md);
                    background: transparent;
                    border: 1px dashed var(--color-border);
                    border-radius: var(--radius-md);
                    color: var(--color-text-muted);
                    font-size: 12px;
                    font-family: var(--font-mono);
                    transition: all 0.2s ease-out;
                    cursor: pointer;
                }

                .reward-expand-btn:hover {
                    border-color: var(--color-bloo-primary);
                    color: var(--color-bloo-primary);
                }

                .reward-expand-btn .expand-icon {
                    margin-left: 8px;
                    transition: transform 0.3s ease-out;
                }

                .reward-card.expanded .reward-expand-btn .expand-icon {
                    transform: rotate(180deg);
                }
            `;
            document.head.appendChild(style);

            this.setupCards();
        }

        setupCards() {
            const rewardCards = document.querySelectorAll('.reward-card');

            rewardCards.forEach(card => {
                // Add expand button
                const expandBtn = document.createElement('button');
                expandBtn.className = 'reward-expand-btn';
                expandBtn.textContent = 'More details';

                const expandIcon = document.createElement('span');
                expandIcon.className = 'expand-icon';
                expandIcon.textContent = '↓';
                expandBtn.appendChild(expandIcon);

                // Add detail section
                const detailSection = document.createElement('div');
                detailSection.className = 'reward-detail';
                detailSection.textContent = 'Ships worldwide. Early bird pricing available for first 48 hours. Estimated delivery: Q3 2026.';

                card.appendChild(expandBtn);
                card.appendChild(detailSection);

                expandBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    card.classList.toggle('expanded');
                    expandBtn.textContent = card.classList.contains('expanded') ? 'Less details' : 'More details';
                    expandBtn.appendChild(expandIcon);
                });
            });
        }
    }

    // ============================================
    // SMOOTH SCROLL REVEAL
    // ============================================
    class SmoothReveal {
        constructor() {
            this.init();
        }

        init() {
            const style = document.createElement('style');
            style.textContent = `
                .reveal-item {
                    opacity: 0;
                    transform: translateY(40px);
                    transition: opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1),
                                transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .reveal-item.revealed {
                    opacity: 1;
                    transform: translateY(0);
                }

                .reveal-stagger-1 { transition-delay: 0.1s; }
                .reveal-stagger-2 { transition-delay: 0.2s; }
                .reveal-stagger-3 { transition-delay: 0.3s; }
                .reveal-stagger-4 { transition-delay: 0.4s; }
                .reveal-stagger-5 { transition-delay: 0.5s; }
                .reveal-stagger-6 { transition-delay: 0.6s; }
            `;
            document.head.appendChild(style);

            // Add reveal class to elements
            const revealElements = document.querySelectorAll(
                '.section-header, .feature-card, .reward-card, .story-content, .about-content, .size-reference'
            );

            revealElements.forEach((el, i) => {
                el.classList.add('reveal-item');

                // Add stagger class within groups
                const parent = el.parentElement;
                const siblings = parent.querySelectorAll('.reveal-item');
                const index = Array.from(siblings).indexOf(el);
                if (index < 6) {
                    el.classList.add(`reveal-stagger-${index + 1}`);
                }
            });

            // Observer
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });

            document.querySelectorAll('.reveal-item').forEach(el => {
                observer.observe(el);
            });
        }
    }

    // ============================================
    // LIQUID BUTTON EFFECT
    // ============================================
    class LiquidButton {
        constructor(element) {
            this.element = element;
            this.init();
        }

        init() {
            // Add liquid background
            const liquid = document.createElement('span');
            liquid.className = 'btn-liquid';
            liquid.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
                transform: translateX(-100%);
                transition: transform 0.6s ease-out;
                pointer-events: none;
            `;

            if (getComputedStyle(this.element).position === 'static') {
                this.element.style.position = 'relative';
            }
            this.element.style.overflow = 'hidden';
            this.element.insertBefore(liquid, this.element.firstChild);

            this.element.addEventListener('mouseenter', () => {
                liquid.style.transform = 'translateX(100%)';
            });

            this.element.addEventListener('mouseleave', () => {
                liquid.style.transform = 'translateX(-100%)';
            });
        }
    }

    // ============================================
    // INITIALIZE ALL EFFECTS
    // ============================================
    function init() {
        // Check for reduced motion preference
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReducedMotion) {
            console.log('Reduced motion preference detected. Disabling animations.');
            return;
        }

        // Custom cursor
        new CustomCursor();

        // Magnetic buttons
        document.querySelectorAll('.btn-primary').forEach(btn => {
            new MagneticElement(btn, 0.4);
        });

        // 3D tilt cards
        document.querySelectorAll('.feature-card').forEach(card => {
            new TiltCard(card, { maxTilt: 10, glare: true, glareOpacity: 0.1 });
        });

        document.querySelectorAll('.reward-card').forEach(card => {
            new TiltCard(card, { maxTilt: 8, glare: true, glareOpacity: 0.08 });
        });

        // Scroll parallax
        new ScrollParallax();

        // Card reveal
        new CardReveal();

        // Smooth reveal
        new SmoothReveal();

        // Liquid buttons
        document.querySelectorAll('.btn-primary').forEach(btn => {
            new LiquidButton(btn);
        });

        // Hide default cursor
        document.body.style.cursor = 'none';
        document.querySelectorAll('a, button').forEach(el => {
            el.style.cursor = 'none';
        });

        console.log('%c[Immersive Mode] Activated', 'color: #5eb8d9; font-weight: bold;');
    }

    // Wait for DOM and main.js to load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
