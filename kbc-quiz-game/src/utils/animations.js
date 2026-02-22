import gsap from 'gsap';

// Fade In Animation
export const fadeIn = (element, duration = 0.5) => {
    return gsap.fromTo(
        element, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration, ease: 'power2.out' }
    );
};

// Fade Out Animation
export const fadeOut = (element, duration = 0.5) => {
    return gsap.to(element, {
        opacity: 0,
        y: -20,
        duration,
        ease: 'power2.in'
    });
};

// Zoom In Animation
export const zoomIn = (element, duration = 0.5) => {
    return gsap.fromTo(
        element, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration, ease: 'back.out(1.7)' }
    );
};

// Zoom Out Animation
export const zoomOut = (element, duration = 0.5) => {
    return gsap.to(element, {
        scale: 0.5,
        opacity: 0,
        duration,
        ease: 'back.in(1.7)'
    });
};

// Slide In From Left
export const slideInLeft = (element, duration = 0.5) => {
    return gsap.fromTo(
        element, { x: -100, opacity: 0 }, { x: 0, opacity: 1, duration, ease: 'power2.out' }
    );
};

// Slide In From Right
export const slideInRight = (element, duration = 0.5) => {
    return gsap.fromTo(
        element, { x: 100, opacity: 0 }, { x: 0, opacity: 1, duration, ease: 'power2.out' }
    );
};

// Pulse Animation
export const pulse = (element, duration = 0.5) => {
    return gsap.to(element, {
        scale: 1.1,
        duration: duration / 2,
        yoyo: true,
        repeat: 1,
        ease: 'power2.inOut'
    });
};

// Shake Animation
export const shake = (element, duration = 0.5) => {
    return gsap.to(element, {
        x: -10,
        duration: duration / 8,
        yoyo: true,
        repeat: 7,
        ease: 'power2.inOut'
    });
};

// Confetti Explosion (simulated with particles)
export const confettiExplosion = () => {
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];
    const particleCount = 50;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.width = '10px';
        particle.style.height = '10px';
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.borderRadius = '50%';
        particle.style.left = '50%';
        particle.style.top = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '9999';
        document.body.appendChild(particle);

        const angle = (Math.PI * 2 * i) / particleCount;
        const velocity = 200 + Math.random() * 200;
        const xVel = Math.cos(angle) * velocity;
        const yVel = Math.sin(angle) * velocity;

        gsap.to(particle, {
            x: xVel,
            y: yVel,
            opacity: 0,
            duration: 1 + Math.random(),
            ease: 'power2.out',
            onComplete: () => {
                particle.remove();
            }
        });
    }
};

// Glow Effect
export const glow = (element, color = '#FFD700') => {
    return gsap.to(element, {
        boxShadow: `0 0 20px ${color}, 0 0 40px ${color}`,
        duration: 0.5,
        yoyo: true,
        repeat: -1,
        ease: 'power2.inOut'
    });
};

// Rotate Animation
export const rotate = (element, duration = 0.5) => {
    return gsap.to(element, {
        rotation: 360,
        duration,
        ease: 'power2.inOut'
    });
};

// Bounce Animation
export const bounce = (element, duration = 0.5) => {
    return gsap.to(element, {
        y: -20,
        duration: duration / 2,
        yoyo: true,
        repeat: 1,
        ease: 'bounce.out'
    });
};