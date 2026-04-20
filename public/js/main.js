// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// --- LENIS SMOOTH SCROLL ---
const lenis = new Lenis();

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// --- ACCESSIBILITY ---
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- CONFIGURATION ---
const PRODUCTS = {
    shoe: { id: 'shoe', name: 'ELITE GOLD SHOE', price: 1299, img: 'assets/images/shoe.png' },
    jersey: { id: 'jersey', name: 'PURPLE REIGN JERSEY', price: 549, img: 'assets/images/jersey.png' }
};

let cart = [];

// --- PRELOADER ---
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    const progressBar = document.getElementById('progress-bar');
    
    gsap.to(progressBar, {
        width: '100%',
        duration: 0.8,
        ease: 'power2.inOut',
        onComplete: () => {
            gsap.to(preloader, {
                opacity: 0,
                duration: 1,
                ease: 'power2.inOut',
                onComplete: () => {
                    preloader.style.display = 'none';
                    initAnimations();
                }
            });
        }
    });
});

// --- HERO CANVAS ---
// Simulating frame scrubbing with a high-res image transform since we don't have a full 200-frame sequence
function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
        resizeCanvas();
        drawFrame(0);
    };
    img.src = 'assets/images/athlete.png'; // Using the athlete dunk as the hero canvas base

    function resizeCanvas() {
        canvas.width = window.innerWidth * window.devicePixelRatio;
        canvas.height = window.innerHeight * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    function drawFrame(progress) {
        if (!img.complete) return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Scale and opacity logic based on scroll progress
        // Image stays fully visible for first 60%, then fades in last 40%
        const scale = 1 + progress * 0.3;
        const fadeStart = 0.6;
        const opacity = progress < fadeStart ? 1 : 1 - ((progress - fadeStart) / (1 - fadeStart));
        
        const w = window.innerWidth;
        const h = window.innerHeight;
        
        ctx.globalAlpha = opacity;
        
        // Draw image cover-style
        const imgRatio = img.width / img.height;
        const canvasRatio = w / h;
        let drawW, drawH, drawX, drawY;
        
        if (imgRatio > canvasRatio) {
            drawH = h * scale;
            drawW = drawH * imgRatio;
        } else {
            drawW = w * scale;
            drawH = drawW / imgRatio;
        }
        
        drawX = (w - drawW) / 2;
        drawY = (h - drawH) / 2;
        
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
    }

    window.addEventListener('resize', resizeCanvas);

    // Hero Text Animations
    gsap.to('.hero-word-left', {
        x: '-50%',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1
        }
    });

    gsap.to('.hero-word-right', {
        x: '50%',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1
        }
    });

    // Canvas Logic Scroll
    ScrollTrigger.create({
        trigger: '.hero',
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
            drawFrame(self.progress);
        }
    });
}

// --- CORE ANIMATIONS ---
function initAnimations() {
    Splitting();
    initHeroCanvas();

    if (prefersReducedMotion) return;

    // Navbar scroll effect
    ScrollTrigger.create({
        start: 'top -100',
        onUpdate: (self) => {
            if (self.direction === 1) {
                gsap.to('#navbar', { y: -150, duration: 0.4 });
            } else {
                gsap.to('#navbar', { y: 0, background: 'rgba(255,255,255,0.9)', color: '#000', duration: 0.4 });
                document.getElementById('navbar').classList.add('scrolled');
            }
            
            if (self.progress === 0) {
                gsap.to('#navbar', { background: 'rgba(10,10,10,0.4)', color: '#fff', duration: 0.4 });
                document.getElementById('navbar').classList.remove('scrolled');
            }
        }
    });

    // Reveal animations for sections
    gsap.utils.toArray('.section-padding').forEach(section => {
        gsap.from(section.querySelectorAll('h2, p, img'), {
            y: 50,
            opacity: 0,
            duration: 1,
            stagger: 0.2,
            scrollTrigger: {
                trigger: section,
                start: 'top 80%',
            }
        });
    });
}

// --- CART LOGIC ---
function toggleCart() {
    document.getElementById('cart-drawer').classList.toggle('active');
    document.getElementById('cart-overlay').classList.toggle('active');
}

function addToCart(id, name, price) {
    cart.push({ id, name, price });
    updateCartUI();
    toggleCart();
    
    // Animation for feedback
    gsap.fromTo('#cart-count', 
        { scale: 1.5, background: '#fff' }, 
        { scale: 1, background: '#FDB927', duration: 0.4 }
    );
}

function updateCartUI() {
    const itemsContainer = document.getElementById('cart-items');
    const emptyMsg = document.getElementById('empty-cart-msg');
    const cartCount = document.getElementById('cart-count');
    const cartFooter = document.getElementById('cart-footer');
    const cartTotal = document.getElementById('cart-total');
    
    if (cart.length > 0) {
        emptyMsg.style.display = 'none';
        cartFooter.style.display = 'block';
        cartCount.style.display = 'flex';
        cartCount.textContent = cart.length;
        
        itemsContainer.innerHTML = cart.map((item, index) => `
            <div style="display: flex; gap: 1rem; margin-bottom: 2rem; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 1rem;">
                <div style="width: 60px; height: 60px; background: #111; display: flex; align-items: center; justify-content: center; border-radius: 4px;">
                    <img src="${PRODUCTS[item.id].img}" style="width: 100%; height: auto;">
                </div>
                <div style="flex-grow: 1;">
                    <h4 style="font-size: 1rem; margin-bottom: 0.2rem;">${item.name}</h4>
                    <span class="text-muted" style="font-size: 0.9rem;">R$ ${item.price},00</span>
                </div>
                <button onclick="removeFromCart(${index})" style="background: none; border: none; color: #ff4444; cursor: pointer;">Remover</button>
            </div>
        `).join('');
        
        const total = cart.reduce((sum, item) => sum + item.price, 0);
        cartTotal.textContent = `R$ ${total},00`;
    } else {
        emptyMsg.style.display = 'block';
        cartFooter.style.display = 'none';
        cartCount.style.display = 'none';
        itemsContainer.innerHTML = '';
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

// Global Escape Key Listener
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.getElementById('cart-drawer').classList.remove('active');
        document.getElementById('cart-overlay').classList.remove('active');
    }
});
