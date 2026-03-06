// ================= VARIABLES GLOBALES =================
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// ================= PANIER =================
function initCart() {
    updateCartCount();
    
    // Écouteurs pour les boutons "Ajouter"
    document.addEventListener('click', function(e) {
        if (e.target.closest('.btn-add-cart') || e.target.closest('.btn-add-to-cart')) {
            e.preventDefault();
            const button = e.target.closest('.btn-add-cart') || e.target.closest('.btn-add-to-cart');
            const productId = button.getAttribute('data-id');
            
            // Récupérer les détails du produit depuis le DOM
            const productCard = button.closest('.product-card');
            if (productCard) {
                const productName = productCard.querySelector('.product-title').textContent;
                const productPrice = parseFloat(productCard.getAttribute('data-price')) || 
                                   parseFloat(productCard.querySelector('.product-price .price').textContent.replace(' €', '').replace(',', '.'));
                const productImage = productCard.querySelector('img').src;
                
                addToCart({
                    id: productId,
                    name: productName,
                    price: productPrice,
                    image: productImage,
                    quantity: 1
                });
            }
        }
    });
    
    // Gérer la modal du panier
    const cartIcon = document.getElementById('cartIcon');
    const cartModal = document.getElementById('cartModal');
    const cartClose = document.getElementById('cartClose');
    
    if (cartIcon && cartModal) {
        cartIcon.addEventListener('click', function(e) {
            e.preventDefault();
            updateCartModal();
            cartModal.style.display = 'flex';
        });
    }
    
    if (cartClose) {
        cartClose.addEventListener('click', function() {
            cartModal.style.display = 'none';
        });
    }
    
    // Fermer la modal en cliquant à l'extérieur
    if (cartModal) {
        window.addEventListener('click', function(e) {
            if (e.target === cartModal) {
                cartModal.style.display = 'none';
            }
        });
    }
}

// Ajouter un produit au panier
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += product.quantity || 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: product.quantity || 1
        });
    }
    
    saveCart();
    updateCartCount();
    updateCartModal();
    
    // Afficher une notification
    showToast(`${product.name} ajouté au panier`, 'success');
    
    // Si le modal du panier est ouvert, le mettre à jour
    const cartModal = document.getElementById('cartModal');
    if (cartModal && cartModal.style.display === 'flex') {
        updateCartModal();
    }
}

// Sauvegarder le panier dans localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Mettre à jour le compteur du panier
function updateCartCount() {
    const cartCountElements = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    cartCountElements.forEach(element => {
        element.textContent = totalItems;
    });
}

// Mettre à jour la modal du panier
function updateCartModal() {
    const cartItems = document.getElementById('cartItems');
    const totalPrice = document.querySelector('.total-price');
    
    if (!cartItems || !totalPrice) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-bag"></i>
                <p>Votre panier est vide</p>
                <a href="boutique.html" class="btn-secondary">Voir nos produits</a>
            </div>
        `;
        totalPrice.textContent = '0,00 €';
        return;
    }
    
    let html = '';
    let total = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        html += `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.price.toFixed(2)} €</p>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn minus" data-index="${index}">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn plus" data-index="${index}">+</button>
                </div>
                <div class="cart-item-total">
                    ${itemTotal.toFixed(2)} €
                </div>
                <button class="cart-item-remove" data-index="${index}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    });
    
    cartItems.innerHTML = html;
    totalPrice.textContent = `${total.toFixed(2).replace('.', ',')} €`;
    
    // Ajouter les événements pour les boutons
    document.querySelectorAll('.quantity-btn').forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            if (this.classList.contains('minus')) {
                updateQuantity(index, -1);
            } else {
                updateQuantity(index, 1);
            }
        });
    });
    
    document.querySelectorAll('.cart-item-remove').forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            removeFromCart(index);
        });
    });
}

// Mettre à jour la quantité d'un produit
function updateQuantity(index, change) {
    if (index >= 0 && index < cart.length) {
        cart[index].quantity += change;
        
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        
        saveCart();
        updateCartCount();
        updateCartModal();
    }
}

// Retirer un produit du panier
function removeFromCart(index) {
    if (index >= 0 && index < cart.length) {
        const itemName = cart[index].name;
        cart.splice(index, 1);
        saveCart();
        updateCartCount();
        updateCartModal();
        showToast(`${itemName} retiré du panier`, 'info');
    }
}

// ================= NOTIFICATIONS =================
function showToast(message, type = 'info') {
    // Créer le conteneur s'il n'existe pas
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    
    // Créer le toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
        <button class="toast-close"><i class="fas fa-times"></i></button>
    `;
    
    container.appendChild(toast);
    
    // Fermer le toast
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
        toast.classList.add('hiding');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    });
    
    // Fermer automatiquement après 3 secondes
    setTimeout(() => {
        if (toast.parentNode) {
            toast.classList.add('hiding');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }
    }, 3000);
}

// ================= NAVIGATION MOBILE =================
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileClose = document.getElementById('mobileClose');
    
    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', function() {
            mobileMenu.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    
    if (mobileClose) {
        mobileClose.addEventListener('click', function() {
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
}

// ================= RECHERCHE =================
function initSearch() {
    const searchBtn = document.getElementById('searchBtn');
    const searchOverlay = document.getElementById('searchOverlay');
    const searchClose = document.getElementById('searchClose');
    
    if (searchBtn && searchOverlay) {
        searchBtn.addEventListener('click', function() {
            searchOverlay.classList.add('active');
        });
    }
    
    if (searchClose) {
        searchClose.addEventListener('click', function() {
            searchOverlay.classList.remove('active');
        });
    }
}

// ================= SLIDER HERO =================
function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    const indicators = document.querySelectorAll('.indicator');
    const prevBtn = document.getElementById('heroPrev');
    const nextBtn = document.getElementById('heroNext');
    
    let currentSlide = 0;
    
    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === index);
        });
        
        indicators.forEach((indicator, i) => {
            indicator.classList.toggle('active', i === index);
        });
        
        currentSlide = index;
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            let newIndex = currentSlide - 1;
            if (newIndex < 0) newIndex = slides.length - 1;
            showSlide(newIndex);
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            let newIndex = currentSlide + 1;
            if (newIndex >= slides.length) newIndex = 0;
            showSlide(newIndex);
        });
    }
    
    // Auto-play du slider
    setInterval(() => {
        let newIndex = currentSlide + 1;
        if (newIndex >= slides.length) newIndex = 0;
        showSlide(newIndex);
    }, 5000);
}

// ================= WHATSAPP =================
function initWhatsApp() {
    // Fonction pour envoyer un message WhatsApp avec le contenu du panier
    function sendWhatsAppMessage() {
        const phoneNumber = "+22890180508".replace(/\s/g, "");
        let message = "Bonjour, j'aimerais commander ces produits :\n\n";
        
        if (cart.length === 0) {
            message = "Bonjour, j'aimerais avoir plus d'informations sur vos produits.";
        } else {
            cart.forEach((item, index) => {
                message += `${index + 1}. ${item.name} - ${item.quantity} × ${item.price.toFixed(2)} €\n`;
            });
            
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            message += `\nTotal : ${total.toFixed(2)} €`;
            message += "\n\nMerci !";
        }
        
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
        
        window.open(whatsappUrl, '_blank');
    }
    
    // Ajouter l'événement au bouton Commander de la navbar
    const commanderBtn = document.querySelector('.btn-commander');
    if (commanderBtn && !commanderBtn.classList.contains('whatsapp-initialized')) {
        commanderBtn.addEventListener('click', function(e) {
            e.preventDefault();
            sendWhatsAppMessage();
        });
        commanderBtn.classList.add('whatsapp-initialized');
    }
    
    // Fonction générique pour tous les boutons WhatsApp
    function setupWhatsAppButtons() {
        document.querySelectorAll('a[href*="whatsapp"], .whatsapp-btn').forEach(button => {
            if (!button.classList.contains('whatsapp-initialized')) {
                button.addEventListener('click', function(e) {
                    e.preventDefault();
                    sendWhatsAppMessage();
                });
                button.classList.add('whatsapp-initialized');
            }
        });
    }
    
    // Initialiser tous les boutons WhatsApp
    setupWhatsAppButtons();
    
    // Réinitialiser périodiquement pour les nouveaux boutons
    setInterval(setupWhatsAppButtons, 1000);
}

// ================= INITIALISATION =================
document.addEventListener('DOMContentLoaded', function() {
    initCart();
    initMobileMenu();
    initSearch();
    initHeroSlider();
    initWhatsApp();
    
    // Initialiser le compteur de panier
    updateCartCount();
    
    // Animation de la navbar au scroll
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // Newsletter
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            
            if (email) {
                showToast('Merci pour votre inscription à la newsletter !', 'success');
                this.reset();
            }
        });
    }
});

// ================= GESTION DU STOCKAGE =================
// Sauvegarder l'état du panier avant de quitter la page
window.addEventListener('beforeunload', function() {
    saveCart();
});

// Synchroniser le panier entre les onglets
window.addEventListener('storage', function(e) {
    if (e.key === 'cart') {
        cart = JSON.parse(e.newValue) || [];
        updateCartCount();
        
        // Mettre à jour la modal si elle est ouverte
        const cartModal = document.getElementById('cartModal');
        if (cartModal && cartModal.style.display === 'flex') {
            updateCartModal();
        }
    }
});