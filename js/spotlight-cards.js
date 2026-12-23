(function () {
    'use strict';

    const SPOT_SIZE = 260;
    const reduceMotion = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;

    function createLayers(card) {
        if (card.querySelector('.spotlight-glow')) return;

        const glow = document.createElement('span');
        glow.className = 'spotlight-glow';
        glow.setAttribute('aria-hidden', 'true');

        const ring = document.createElement('span');
        ring.className = 'spotlight-ring';
        ring.setAttribute('aria-hidden', 'true');

        card.prepend(ring);
        card.prepend(glow);
    }

    function init() {
        const cards = Array.from(document.querySelectorAll('.project-card'));
        if (!cards.length) return;

        cards.forEach((card) => {
            createLayers(card);
            card.style.setProperty('--spot-size', SPOT_SIZE + 'px');
        });

        let active = null;
        let frame = 0;
        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;
        let presence = 0;

        const paint = () => {
            if (!active) return;
            active.style.setProperty('--spot-x', currentX.toFixed(1) + 'px');
            active.style.setProperty('--spot-y', currentY.toFixed(1) + 'px');
        };

        const tick = () => {
            frame = 0;
            if (!active) return;

            const ease = reduceMotion ? 1 : 0.18;
            currentX += (targetX - currentX) * ease;
            currentY += (targetY - currentY) * ease;
            presence += (1 - presence) * ease;
            paint();
            active.style.setProperty('--spot-opacity', presence.toFixed(3));

            if (
                Math.abs(targetX - currentX) > 0.4 ||
                Math.abs(targetY - currentY) > 0.4 ||
                presence < 0.995
            ) {
                frame = requestAnimationFrame(tick);
            }
        };

        const wake = () => {
            if (!frame) frame = requestAnimationFrame(tick);
        };

        const activate = (card) => {
            if (active === card) return;
            if (active) {
                active.classList.remove('is-spotlight');
                active.style.removeProperty('--spot-opacity');
            }
            active = card;
            presence = 0;
            if (!card) return;

            card.classList.add('is-spotlight');
            const rect = card.getBoundingClientRect();
            currentX = targetX = rect.width / 2;
            currentY = targetY = rect.height / 2;
            paint();
            wake();
        };

        const onMove = (event) => {
            if (event.pointerType === 'touch') return;
            const card = event.target instanceof Element ? event.target.closest('.project-card') : null;
            if (!card) {
                activate(null);
                return;
            }
            if (card !== active) activate(card);
            const rect = card.getBoundingClientRect();
            targetX = event.clientX - rect.left;
            targetY = event.clientY - rect.top;
            wake();
        };

        const onLeave = () => activate(null);

        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerleave', onLeave);
        window.addEventListener('scroll', onLeave, { passive: true });
        window.addEventListener('blur', onLeave);
    }

    if (document.querySelector('.project-card')) {
        init();
    } else if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        window.addEventListener('load', init, { once: true });
    }
})();
