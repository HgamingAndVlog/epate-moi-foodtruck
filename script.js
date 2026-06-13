// Mobile Burger Menu
const burgerBtn = document.getElementById('burger-btn');
const navLinks = document.getElementById('nav-links');

if (burgerBtn && navLinks) {
    burgerBtn.addEventListener('click', () => {
        burgerBtn.classList.toggle('active');
        navLinks.classList.toggle('open');
    });

    // Close menu when clicking a nav link
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            burgerBtn.classList.remove('active');
            navLinks.classList.remove('open');
        });
    });
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if(targetId === '#') return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Simple Scroll Reveal Animation for Pizza Cards
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Apply initial styles and observe
document.querySelectorAll('.pizza-card, .schedule-card, .artisan-container, .avis-card, .galerie-item, .histoire-container').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    observer.observe(el);
});

// Animated counters
const countersStarted = { value: false };
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !countersStarted.value) {
            countersStarted.value = true;
            document.querySelectorAll('.counter-number').forEach(counter => {
                const target = parseInt(counter.getAttribute('data-target'));
                const duration = 1500;
                const step = target / (duration / 16);
                let current = 0;
                const timer = setInterval(() => {
                    current += step;
                    if (current >= target) {
                        counter.textContent = target;
                        clearInterval(timer);
                    } else {
                        counter.textContent = Math.floor(current);
                    }
                }, 16);
            });
        }
    });
}, { threshold: 0.5 });

const countersGrid = document.querySelector('.counters-grid');
if (countersGrid) counterObserver.observe(countersGrid);

// Simple Lightbox for Gallery
const galleryItems = document.querySelectorAll('.galerie-item');
galleryItems.forEach(item => {
    item.addEventListener('click', () => {
        const imgSrc = item.querySelector('img').src;
        const overlay = document.createElement('div');
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100%';
        overlay.style.height = '100%';
        overlay.style.backgroundColor = 'rgba(0,0,0,0.9)';
        overlay.style.display = 'flex';
        overlay.style.alignItems = 'center';
        overlay.style.justifyContent = 'center';
        overlay.style.zIndex = '10000';
        overlay.style.cursor = 'zoom-out';
        
        const img = document.createElement('img');
        img.src = imgSrc;
        img.style.maxHeight = '90%';
        img.style.maxWidth = '90%';
        img.style.border = '5px solid white';
        img.style.borderRadius = '10px';
        img.style.boxShadow = '0 0 20px rgba(0,0,0,0.5)';
        
        overlay.appendChild(img);
        document.body.appendChild(overlay);
        
        overlay.addEventListener('click', () => {
            overlay.remove();
        });
    });
});

// Navbar shrink effect on scroll
const navbar = document.querySelector('.navbar');
const btnBackToTop = document.getElementById('btn-back-to-top');

window.addEventListener('scroll', () => {
    // Navbar - Ajout d'une zone tampon (hystérésis) pour éviter le tremblement
    const scrollThreshold = 100;
    const scrollReset = 30;

    if (window.scrollY > scrollThreshold) {
        navbar.classList.add('scrolled');
    } else if (window.scrollY < scrollReset) {
        navbar.classList.remove('scrolled');
    }

    // Back to top button
    if (window.scrollY > 500) {
        btnBackToTop.classList.add('visible');
    } else {
        btnBackToTop.classList.remove('visible');
    }

    // Active Navigation Links
    let current = '';
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    const navLinksList = document.querySelectorAll('.nav-links a');
    navLinksList.forEach(a => {
        a.classList.remove('active');
        if (a.getAttribute('href') === `#${current}`) {
            a.classList.add('active');
        }
    });
});

if (btnBackToTop) {
    btnBackToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

/* =========================================
   CART & E-COMMERCE LOGIC
========================================= */
let cart = JSON.parse(localStorage.getItem('epateMoiCart') || '[]');

const floatingCartBtn = document.getElementById('floating-cart');
const cartOverlay = document.getElementById('cart-overlay');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items');
const cartCountEl = document.getElementById('cart-count');
const cartTotalPriceEl = document.getElementById('cart-total-price');

// Open/Close Cart
if(floatingCartBtn) {
    floatingCartBtn.addEventListener('click', () => {
        cartOverlay.classList.add('active');
    });
}
if(closeCartBtn) {
    closeCartBtn.addEventListener('click', () => {
        cartOverlay.classList.remove('active');
    });
}
if(cartOverlay) {
    cartOverlay.addEventListener('click', (e) => {
        if (e.target === cartOverlay) cartOverlay.classList.remove('active');
    });
}

// Add or Update Quantity in Cart (Relative change)
function addOrUpdateCart(name, price, change, image = '') {
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += change;
        if(image && !existingItem.image) existingItem.image = image;
        if(existingItem.quantity <= 0) {
            cart = cart.filter(item => item.name !== name);
        }
    } else if (change > 0) {
        cart.push({ id: Date.now(), name, price, quantity: 1, image });
    }
    
    updateCartUI();
}
window.addOrUpdateCart = addOrUpdateCart;

// Set Absolute Quantity in Cart
function setCartQuantity(name, price, newQuantity, image = '') {
    let qty = parseInt(newQuantity);
    if(isNaN(qty) || qty < 0) qty = 0;
    
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity = qty;
        if(image && !existingItem.image) existingItem.image = image;
        if(existingItem.quantity <= 0) {
            cart = cart.filter(item => item.name !== name);
        }
    } else if (qty > 0) {
        cart.push({ id: Date.now(), name, price, quantity: qty, image });
    }
    
    updateCartUI();
}
window.setCartQuantity = setCartQuantity;

// Remove from Cart directly from modal
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    updateCartUI();
}
window.removeFromCart = removeFromCart;

// Update UI
function updateCartUI() {
    renderCardActions();
    
    if(!cartCountEl) return;
    
    // Update badge count (number of distinct items or total items, usually total quantity is better for a cart)
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountEl.innerText = totalItems;
    
    // Update Items Side Panel
    cartItemsContainer.innerHTML = '';
    let total = 0;
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align:center; margin-top:20px;">Votre panier est vide.</p>';
        if(cartTotalPriceEl) cartTotalPriceEl.innerText = '0.00';
    } else {
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            const imgSrc = item.image ? item.image : "assets/logo_officiel.jpg";
            const escapedItemName = item.name.replace(/'/g, "\\'");
            cartItemsContainer.innerHTML += `
                <div class="cart-item">
                    <img src="${imgSrc}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-info">
                        <span class="cart-item-name">${item.name}</span>
                        <span class="cart-item-qty">Quantité : ${item.quantity}</span>
                    </div>
                    <div class="cart-item-right" style="margin-left: auto;">
                        <span class="cart-item-price">${itemTotal.toFixed(2)} €</span>
                        <button class="btn-remove" onclick="removeFromCart('${escapedItemName}')" title="Retirer">✕</button>
                    </div>
                </div>
            `;
        });
        if(cartTotalPriceEl) cartTotalPriceEl.innerText = total.toFixed(2);
    }
    
    // Save to LocalStorage
    localStorage.setItem('epateMoiCart', JSON.stringify(cart));
}

// Render dynamic card buttons
function renderCardActions() {
    document.querySelectorAll('.card-action').forEach(container => {
        const name = container.getAttribute('data-name');
        const price = parseFloat(container.getAttribute('data-price'));
        const image = container.getAttribute('data-image') || '';
        const cartItem = cart.find(item => item.name === name);
        
        const escapedName = name.replace(/'/g, "\\'");
        const escapedImage = image.replace(/'/g, "\\'");
        
        if(cartItem && cartItem.quantity > 0) {
            // Le rendu avec le symbole "-" à gauche et "+" à droite, comme demandé par l'utilisateur
            container.innerHTML = `
                <div class="qty-control">
                    <button class="btn-qty" onclick="addOrUpdateCart('${escapedName}', ${price}, -1, '${escapedImage}')">-</button>
                    <input type="number" class="qty-display" value="${cartItem.quantity}" min="0" onchange="setCartQuantity('${escapedName}', ${price}, this.value, '${escapedImage}')" />
                    <button class="btn-qty" onclick="addOrUpdateCart('${escapedName}', ${price}, 1, '${escapedImage}')">+</button>
                </div>
            `;
        } else {
            container.innerHTML = `
                <button class="btn-add-to-cart" onclick="addOrUpdateCart('${escapedName}', ${price}, 1, '${escapedImage}')">Ajouter 🛒</button>
            `;
        }
    });
}

// Initial UI Setup
updateCartUI();

/* =========================================
   CHECKOUT FORM LOGIC
========================================= */
const cartViewItems = document.getElementById('cart-view-items');
const cartViewCheckout = document.getElementById('cart-view-checkout');
const cartTitle = document.getElementById('cart-title');
const btnGoCheckout = document.getElementById('btn-go-checkout');

// Show checkout form (Vue 2)
function showCheckoutForm() {
    if(cart.length === 0) {
        alert("Votre panier est vide !");
        return;
    }
    cartViewItems.style.display = 'none';
    cartViewCheckout.style.display = 'flex';
    cartTitle.textContent = 'Finaliser la commande 📋';

    // Update recap
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('checkout-recap-count').textContent = `${totalItems} article${totalItems > 1 ? 's' : ''}`;
    document.getElementById('checkout-recap-total').textContent = `${totalPrice.toFixed(2)} €`;
    document.getElementById('checkout-total-price').textContent = totalPrice.toFixed(2);
}
window.showCheckoutForm = showCheckoutForm;

// Back to cart view (Vue 1)
function showCartView() {
    cartViewCheckout.style.display = 'none';
    cartViewItems.style.display = '';
    cartTitle.textContent = 'Votre panier 🛒';
}
window.showCartView = showCartView;

// Reset to cart view when closing overlay
if(closeCartBtn) {
    // Override the close button to also reset to cart view
    closeCartBtn.addEventListener('click', () => {
        showCartView();
    });
}

// Payment with form validation
function processPayment(method) {
    if(cart.length === 0) {
        alert("Votre panier est vide !");
        return;
    }

    // Validate required fields
    const lastname = document.getElementById('checkout-lastname').value.trim();
    const firstname = document.getElementById('checkout-firstname').value.trim();
    const phone = document.getElementById('checkout-phone').value.trim();
    const email = document.getElementById('checkout-email').value.trim();
    const location = document.getElementById('checkout-location').value;
    const time = document.getElementById('checkout-time').value;
    const notes = document.getElementById('checkout-notes').value.trim();

    if(!lastname || !firstname || !phone || !location || !time) {
        alert("Veuillez remplir tous les champs obligatoires (marqués d'un *).");
        return;
    }

    // Phone number basic validation (French format)
    const phoneClean = phone.replace(/\s/g, '');
    if(!/^(0[1-9])\d{8}$/.test(phoneClean)) {
        alert("Le numéro de téléphone semble incorrect. Veuillez entrer un numéro français valide (ex: 06 12 34 56 78).");
        return;
    }

    // Email validation (if provided)
    if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("L'adresse email semble incorrecte.");
        return;
    }

    // Opening hours validation (11h30-14h00 et 17h30-23h00)
    const [pickupHours, pickupMinutes] = time.split(':').map(Number);
    const pickupTotalMinutes = pickupHours * 60 + pickupMinutes;
    const isOpenLunch = pickupTotalMinutes >= 11 * 60 + 30 && pickupTotalMinutes <= 14 * 60;
    const isOpenDinner = pickupTotalMinutes >= 17 * 60 + 30 && pickupTotalMinutes <= 23 * 60;
    if(!isOpenLunch && !isOpenDinner) {
        alert("Nos food trucks sont ouverts de 11h30 à 14h00 et de 17h30 à 23h00. Veuillez choisir une heure de retrait dans ces créneaux.");
        return;
    }

    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const orderSummary = cart.map(item => `  • ${item.quantity}x ${item.name}`).join('\n');

    // Populate success view
    document.getElementById('success-name').textContent = firstname;
    document.getElementById('success-summary').textContent = orderSummary;
    document.getElementById('success-total').textContent = totalPrice.toFixed(2);
    document.getElementById('success-location').textContent = location;
    document.getElementById('success-time').textContent = time;
    document.getElementById('success-phone').textContent = phone;
    
    // Switch views
    document.getElementById('cart-view-checkout').style.display = 'none';
    document.getElementById('cart-view-success').style.display = 'block';
    document.getElementById('cart-title').textContent = 'Succès 🎉';
}
window.processPayment = processPayment;

function closeSuccessView() {
    // Reset everything
    cart = [];
    updateCartUI();
    document.getElementById('checkout-form').reset();
    document.getElementById('cart-view-success').style.display = 'none';
    showCartView();
    cartOverlay.classList.remove('active');
}
window.closeSuccessView = closeSuccessView;


/* =========================================
   INTERACTIVE REVIEWS
========================================= */
const btnLeaveReview = document.getElementById('btn-leave-review');
const reviewFormContainer = document.getElementById('review-form-container');
const reviewForm = document.getElementById('review-form');
const avisGrid = document.getElementById('avis-grid');

let reviews = JSON.parse(localStorage.getItem('epateMoiReviews') || '[]');

if (btnLeaveReview && reviewFormContainer) {
    btnLeaveReview.addEventListener('click', () => {
        reviewFormContainer.style.display = reviewFormContainer.style.display === 'none' ? 'block' : 'none';
    });
}

function renderReviews() {
    if (!avisGrid) return;
    
    if(reviews.length === 0) {
        reviews = [
            { name: 'Sophie M., étudiante', stars: 5, comment: "La meilleure pizza que j'ai mangée depuis mon voyage à Naples ! La pâte est incroyable." },
            { name: 'Thomas L., habitué', stars: 5, comment: "On vient tous les vendredis soir. La Diavola est une tuerie, et le service est toujours au top !" },
            { name: 'Lucas D., étudiant', stars: 5, comment: "Une découverte au marché local... Maintenant je ne peux plus m'en passer. La formule étudiante est parfaite !" }
        ];
    }
    
    avisGrid.innerHTML = '';
    reviews.forEach(review => {
        const starString = '★'.repeat(review.stars) + '☆'.repeat(5 - review.stars);
        avisGrid.innerHTML += `
            <div class="avis-card">
                <div class="stars">${starString}</div>
                <p>"${review.comment}"</p>
                <div class="avis-author">— ${review.name}</div>
            </div>
        `;
    });
}

if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('review-name').value.trim();
        const stars = parseInt(document.getElementById('review-stars').value);
        const comment = document.getElementById('review-comment').value.trim();
        
        if (name && comment) {
            reviews.unshift({ name, stars, comment });
            localStorage.setItem('epateMoiReviews', JSON.stringify(reviews));
            renderReviews();
            reviewForm.reset();
            reviewFormContainer.style.display = 'none';
            alert('Merci pour votre avis !');
        }
    });
}

// Initial render
renderReviews();

/* =========================================
   FILTRES & RECHERCHE DU MENU
========================================= */
const filterButtons = document.querySelectorAll('.filter-btn');
const menuSearchInput = document.getElementById('menu-search');
const menuNoResults = document.getElementById('menu-no-results');
const allPizzaCards = document.querySelectorAll('#le-menu .pizza-card');
const allMenuGrids = document.querySelectorAll('#le-menu .menu-grid');
const allCategoryTitles = document.querySelectorAll('#le-menu .menu-category[data-category]');
const allSubcategoryLabels = document.querySelectorAll('#le-menu .menu-subcategory-label');

let activeMenuFilter = 'all';

function normalizeText(text) {
    return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function applyMenuFilters() {
    const searchTerm = normalizeText(menuSearchInput ? menuSearchInput.value.trim() : '');
    let anyVisible = false;

    allPizzaCards.forEach(card => {
        const matchesCategory = activeMenuFilter === 'all' || card.dataset.category === activeMenuFilter;
        const cardText = normalizeText(card.querySelector('h3').textContent + ' ' + card.querySelector('.ingredients').textContent);
        const matchesSearch = searchTerm === '' || cardText.includes(searchTerm);
        const visible = matchesCategory && matchesSearch;
        card.style.display = visible ? '' : 'none';
        if (visible) anyVisible = true;
    });

    allMenuGrids.forEach(grid => {
        const hasVisibleCard = Array.from(grid.querySelectorAll('.pizza-card')).some(card => card.style.display !== 'none');
        grid.style.display = hasVisibleCard ? '' : 'none';
    });

    allSubcategoryLabels.forEach(label => {
        const grid = label.nextElementSibling;
        label.style.display = (grid && grid.style.display === 'none') ? 'none' : '';
    });

    allCategoryTitles.forEach(title => {
        const relatedGrids = document.querySelectorAll(`#le-menu .menu-grid[data-category="${title.dataset.category}"]`);
        const hasVisibleGrid = Array.from(relatedGrids).some(grid => grid.style.display !== 'none');
        title.style.display = hasVisibleGrid ? '' : 'none';
    });

    if (menuNoResults) {
        menuNoResults.style.display = anyVisible ? 'none' : 'block';
    }
}

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeMenuFilter = btn.dataset.filter;
        applyMenuFilters();
    });
});

if (menuSearchInput) {
    menuSearchInput.addEventListener('input', applyMenuFilters);
}

/* =========================================
   CARTE INTERACTIVE - SÉLECTION D'EMPLACEMENT
========================================= */
const scheduleCards = document.querySelectorAll('.schedule-card[data-address]');
const mapFrame = document.getElementById('map-frame');

function selectLocation(card) {
    scheduleCards.forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    if (mapFrame) {
        mapFrame.src = `https://www.google.com/maps?q=${encodeURIComponent(card.dataset.address)}&output=embed`;
    }
}

scheduleCards.forEach(card => {
    card.addEventListener('click', () => selectLocation(card));
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectLocation(card);
        }
    });
});
