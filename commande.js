// commande.js
document.addEventListener('DOMContentLoaded', function() {
    initCheckoutSteps();
    updateOrderSummary();
    initPaymentOptions();
    initFinalPayment();
    
    const copyrightYear = document.querySelector('[data-copyright-year]');
    if (copyrightYear) {
        copyrightYear.textContent = new Date().getFullYear();
    }
    
    updateCartCount();
});

function initCheckoutSteps() {
    const nextButtons = document.querySelectorAll('.btn-next-step');
    const prevButtons = document.querySelectorAll('.btn-prev-step');
    const steps = document.querySelectorAll('.checkout-step');
    const progressFill = document.querySelector('.progress-bar-fill');
    
    if (!progressFill) return;
    
    function goToStep(stepIndex) {
        steps.forEach(step => step.classList.remove('active'));
        steps[stepIndex].classList.add('active');
        
        const progressWidth = ((stepIndex + 1) / steps.length) * 100;
        progressFill.style.width = `${progressWidth}%`;
        
        const progressSteps = document.querySelectorAll('.progress-step');
        progressSteps.forEach((step, index) => {
            if (index <= stepIndex) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    nextButtons.forEach(button => {
        button.addEventListener('click', function() {
            const currentStep = parseInt(this.getAttribute('data-step'));
            const isValid = validateStep(currentStep);
            
            if (isValid) {
                goToStep(currentStep);
            }
        });
    });
    
    prevButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetStep = parseInt(this.getAttribute('data-step'));
            goToStep(targetStep);
        });
    });
}

function validateStep(stepIndex) {
    const steps = document.querySelectorAll('.checkout-step');
    const currentStep = steps[stepIndex - 1];
    
    if (!currentStep) return true;
    
    const inputs = currentStep.querySelectorAll('input[required], select[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        const errorMessage = input.nextElementSibling;
        
        if (!input.value.trim()) {
            input.classList.add('error');
            if (errorMessage) errorMessage.style.display = 'block';
            isValid = false;
        } else {
            input.classList.remove('error');
            if (errorMessage) errorMessage.style.display = 'none';
            
            if (input.type === 'email') {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(input.value)) {
                    input.classList.add('error');
                    if (errorMessage) {
                        errorMessage.textContent = 'Adresse email invalide';
                        errorMessage.style.display = 'block';
                    }
                    isValid = false;
                }
            }
            
            if (input.type === 'tel' || input.id === 'phone') {
                const phoneRegex = /^(00228|\+228)?[0-9]{8}$/;
                const cleanPhone = input.value.replace(/\s/g, '');
                if (!phoneRegex.test(cleanPhone)) {
                    input.classList.add('error');
                    if (errorMessage) {
                        errorMessage.textContent = 'Format: +228 72 23 90 76';
                        errorMessage.style.display = 'block';
                    }
                    isValid = false;
                }
            }
        }
    });
    
    return isValid;
}

function updateOrderSummary() {
    const orderItems = document.getElementById('orderItems');
    const orderSubtotal = document.getElementById('orderSubtotal');
    const orderShipping = document.getElementById('orderShipping');
    const orderTotal = document.getElementById('orderTotal');
    
    if (!orderItems) return;
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        orderItems.innerHTML = `
            <div class="empty-summary">
                <i class="fas fa-shopping-bag"></i>
                <p>Votre panier est vide</p>
                <a href="boutique.html" class="btn-secondary">Voir nos produits</a>
            </div>
        `;
        
        if (orderSubtotal) orderSubtotal.textContent = '0,00 FCFA';
        if (orderShipping) orderShipping.textContent = '0,00 FCFA';
        if (orderTotal) orderTotal.textContent = '0,00 FCFA';
        
        return;
    }
    
    let html = '';
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        html += `
            <div class="summary-item">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p>Quantité: ${item.quantity} × ${item.price.toFixed(0)} FCFA</p>
                </div>
                <div class="item-price">
                    ${itemTotal.toFixed(0)} FCFA
                </div>
            </div>
        `;
    });
    
    // Frais de livraison
    const selectedShipping = document.querySelector('input[name="shipping"]:checked');
    let shippingCost = 0;
    let shippingMethod = '';
    
    if (selectedShipping) {
        if (selectedShipping.value === 'gozem') {
            shippingCost = 1500;
            shippingMethod = 'Gozem';
        } else if (selectedShipping.value === 'bus') {
            shippingCost = 1000;
            shippingMethod = 'Bus';
        }
    }
    
    // Livraison gratuite à partir de 15000 FCFA
    if (subtotal >= 15000) {
        shippingCost = 0;
    }
    
    const total = subtotal + shippingCost;
    
    orderItems.innerHTML = html;
    
    if (orderSubtotal) orderSubtotal.textContent = `${subtotal.toFixed(0)} FCFA`;
    if (orderShipping) {
        if (shippingCost === 0 && subtotal >= 15000) {
            orderShipping.textContent = 'Gratuite (≥15000 FCFA)';
        } else if (shippingCost === 0) {
            orderShipping.textContent = 'Gratuite';
        } else {
            orderShipping.textContent = `${shippingCost.toFixed(0)} FCFA`;
        }
    }
    if (orderTotal) orderTotal.textContent = `${total.toFixed(0)} FCFA`;
    
    localStorage.setItem('shippingCost', shippingCost);
    localStorage.setItem('shippingMethod', shippingMethod);
}

function initPaymentOptions() {
    const paymentOptions = document.querySelectorAll('.payment-option input[type="radio"]');
    const shippingOptions = document.querySelectorAll('.shipping-option input[type="radio"]');
    
    paymentOptions.forEach(option => {
        option.addEventListener('change', function() {
            const paymentMethod = this.value;
            localStorage.setItem('selectedPayment', paymentMethod);
            
            document.querySelectorAll('.option-details').forEach(details => {
                details.style.display = 'none';
            });
            
            const detailsId = `${this.id}Details`;
            const detailsElement = document.getElementById(detailsId);
            if (detailsElement) {
                detailsElement.style.display = 'block';
            }
            
            document.querySelectorAll('.payment-option').forEach(optionElement => {
                optionElement.classList.remove('selected');
            });
            
            this.closest('.payment-option').classList.add('selected');
            
            updatePaymentDetails(paymentMethod);
        });
    });
    
    shippingOptions.forEach(option => {
        option.addEventListener('change', function() {
            document.querySelectorAll('.shipping-option').forEach(optionElement => {
                optionElement.classList.remove('selected');
            });
            
            this.closest('.shipping-option').classList.add('selected');
            
            updateOrderSummary();
        });
    });
    
    const defaultPayment = document.querySelector('.payment-option input[type="radio"]:checked');
    if (defaultPayment) {
        const detailsId = `${defaultPayment.id}Details`;
        const detailsElement = document.getElementById(detailsId);
        if (detailsElement) {
            detailsElement.style.display = 'block';
            updatePaymentDetails(defaultPayment.value);
        }
    }
}

function updatePaymentDetails(paymentMethod) {
    const tmoneyNumber = "90 18 05 08";
    const floozNumber = "91 23 45 67";
    
    const detailsElement = document.getElementById(`${paymentMethod}Details`);
    if (!detailsElement) return;
    
    const orderTotal = document.getElementById('orderTotal');
    const total = orderTotal ? orderTotal.textContent.replace(' FCFA', '').replace(/\s/g, '') : '0';
    
    if (paymentMethod === 'Tmoney') {
        detailsElement.innerHTML = `
            <div class="payment-instructions">
                <p class="payment-title"><i class="fas fa-phone-alt"></i> Paiement par T-money</p>
                <div class="instructions-steps">
                    <div class="instruction-step">
                        <div class="step-number">1</div>
                        <div class="step-content">
                            <p><strong>Composez *844#</strong> sur votre téléphone Togocom</p>
                        </div>
                    </div>
                    <div class="instruction-step">
                        <div class="step-number">2</div>
                        <div class="step-content">
                            <p><strong>Transférez au numéro :</strong></p>
                            <p class="phone-number">${tmoneyNumber}</p>
                        </div>
                    </div>
                    <div class="instruction-step">
                        <div class="step-number">3</div>
                        <div class="step-content">
                            <p><strong>Montant exact :</strong></p>
                            <p class="payment-amount">${parseInt(total).toLocaleString('fr-FR')} FCFA</p>
                        </div>
                    </div>
                    <div class="instruction-step">
                        <div class="step-number">4</div>
                        <div class="step-content">
                            <p><strong>Ajoutez la référence :</strong></p>
                            <p class="reference-code">SA${Date.now().toString().slice(-6)}</p>
                        </div>
                    </div>
                </div>
                <div class="payment-note">
                    <i class="fas fa-info-circle"></i>
                    <p>Après confirmation du paiement, votre commande sera traitée immédiatement. Vous recevrez un SMS de confirmation.</p>
                </div>
            </div>
        `;
    } else if (paymentMethod === 'flooz') {
        detailsElement.innerHTML = `
            <div class="payment-instructions">
                <p class="payment-title"><i class="fas fa-mobile-alt"></i> Paiement par Flooz</p>
                <div class="instructions-steps">
                    <div class="instruction-step">
                        <div class="step-number">1</div>
                        <div class="step-content">
                            <p><strong>Composez *150#</strong> sur votre téléphone Moov</p>
                        </div>
                    </div>
                    <div class="instruction-step">
                        <div class="step-number">2</div>
                        <div class="step-content">
                            <p><strong>Transférez au numéro :</strong></p>
                            <p class="phone-number">${floozNumber}</p>
                        </div>
                    </div>
                    <div class="instruction-step">
                        <div class="step-number">3</div>
                        <div class="step-content">
                            <p><strong>Montant exact :</strong></p>
                            <p class="payment-amount">${parseInt(total).toLocaleString('fr-FR')} FCFA</p>
                        </div>
                    </div>
                    <div class="instruction-step">
                        <div class="step-number">4</div>
                        <div class="step-content">
                            <p><strong>Ajoutez la référence :</strong></p>
                            <p class="reference-code">SA${Date.now().toString().slice(-6)}</p>
                        </div>
                    </div>
                </div>
                <div class="payment-note">
                    <i class="fas fa-info-circle"></i>
                    <p>Après confirmation du paiement, votre commande sera traitée immédiatement. Vous recevrez un SMS de confirmation.</p>
                </div>
            </div>
        `;
    }
}

function initFinalPayment() {
    const payButton = document.getElementById('payButton');
    
    if (payButton) {
        payButton.addEventListener('click', function(e) {
            e.preventDefault();
            
            if (!validateStep(4)) {
                alert('Veuillez remplir tous les champs requis correctement.');
                return;
            }
            
            const termsCheckbox = document.getElementById('terms');
            if (!termsCheckbox || !termsCheckbox.checked) {
                alert('Veuillez accepter les conditions générales de vente.');
                return;
            }
            
            const selectedPayment = document.querySelector('input[name="paymentMethod"]:checked');
            if (!selectedPayment) {
                alert('Veuillez sélectionner un moyen de paiement.');
                return;
            }
            
            const selectedShipping = document.querySelector('input[name="shipping"]:checked');
            if (!selectedShipping) {
                alert('Veuillez sélectionner un mode de livraison.');
                return;
            }
            
            // Récupérer toutes les informations
            const firstName = document.getElementById('firstName')?.value || '';
            const lastName = document.getElementById('lastName')?.value || '';
            const email = document.getElementById('email')?.value || '';
            const phone = document.getElementById('phone')?.value || '';
            const address = document.getElementById('address')?.value || '';
            const city = document.getElementById('city')?.value || '';
            const deliveryInstructions = document.getElementById('deliveryInstructions')?.value || '';
            
            const shippingMethod = localStorage.getItem('shippingMethod') || '';
            const shippingCost = localStorage.getItem('shippingCost') || '0';
            const paymentMethod = selectedPayment.value;
            
            const cart = JSON.parse(localStorage.getItem('cart')) || [];
            if (cart.length === 0) {
                alert('Votre panier est vide. Veuillez ajouter des produits avant de commander.');
                window.location.href = 'boutique.html';
                return;
            }
            
            // Envoyer le message WhatsApp
            sendWhatsAppOrder({
                firstName,
                lastName,
                email,
                phone,
                address,
                city,
                deliveryInstructions,
                shippingMethod,
                shippingCost,
                paymentMethod
            });
            
            // Réinitialiser le panier
            localStorage.removeItem('cart');
            localStorage.removeItem('selectedPayment');
            localStorage.removeItem('shippingCost');
            localStorage.removeItem('shippingMethod');
            
            updateCartCount();
        });
    }
}

function sendWhatsAppOrder(orderData) {
    const phoneNumber = "+22890180508";
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    let message = "🛒 *NOUVELLE COMMANDE - SAVEUR AUTHENTIQUE*\n\n";
    
    // Informations client
    message += "👤 *INFORMATIONS CLIENT*\n";
    message += `Nom : ${orderData.firstName} ${orderData.lastName}\n`;
    if (orderData.email) message += `Email : ${orderData.email}\n`;
    message += `Téléphone : ${orderData.phone}\n`;
    message += `Adresse : ${orderData.address}, ${orderData.city}\n`;
    if (orderData.deliveryInstructions) message += `Instructions : ${orderData.deliveryInstructions}\n`;
    message += "\n";
    
    // Produits
    message += "📦 *PRODUITS COMMANDÉS*\n";
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        message += `➤ ${item.name}\n`;
        message += `   Quantité : ${item.quantity} x ${item.price.toFixed(0)} FCFA\n`;
        message += `   Sous-total : ${itemTotal.toFixed(0)} FCFA\n\n`;
    });
    
    // Total
    const shippingCost = parseInt(orderData.shippingCost) || 0;
    const total = subtotal + shippingCost;
    
    message += "💰 *DÉTAIL DU PAIEMENT*\n";
    message += `Sous-total : ${subtotal.toLocaleString('fr-FR')} FCFA\n`;
    message += `Livraison (${orderData.shippingMethod}) : ${shippingCost === 0 ? 'Gratuite' : shippingCost.toLocaleString('fr-FR') + ' FCFA'}\n`;
    message += `*TOTAL À PAYER : ${total.toLocaleString('fr-FR')} FCFA*\n`;
    
    message += "\n";
    message += `📱 *Moyen de paiement :* ${orderData.paymentMethod.toUpperCase()}\n`;
    message += `🚚 *Mode de livraison :* ${orderData.shippingMethod}\n`;
    
    message += "\n---\n";
    message += "📅 *Date :* " + new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }) + "\n";
    message += "🆔 *Référence :* SA" + Date.now().toString().slice(-6) + "\n";
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    
    // Ouvrir WhatsApp dans un nouvel onglet
    window.open(whatsappUrl, '_blank');
    
    // Rediriger vers une page de confirmation après 2 secondes
    setTimeout(() => {
        window.location.href = 'confirmation.html';
    }, 2000);
}

// Code promo
const promoButton = document.querySelector('.btn-apply-promo');
if (promoButton) {
    promoButton.addEventListener('click', function() {
        const promoCodeInput = document.getElementById('promoCode');
        const promoMessage = document.getElementById('promoMessage');
        
        if (!promoCodeInput || !promoMessage) return;
        
        const promoCode = promoCodeInput.value.toUpperCase();
        
        if (promoCode === 'SAVEUR10') {
            promoMessage.innerHTML = '<span class="promo-success"><i class="fas fa-check-circle"></i> Code promo appliqué ! 10% de réduction.</span>';
            
            const orderTotal = document.getElementById('orderTotal');
            if (orderTotal) {
                let total = parseFloat(orderTotal.textContent.replace(' FCFA', '').replace(/\s/g, ''));
                const discount = total * 0.1;
                total = total - discount;
                
                orderTotal.textContent = `${total.toFixed(0)} FCFA`;
                
                const discountElement = document.querySelector('.discount');
                if (discountElement) {
                    discountElement.textContent = `-${discount.toFixed(0)} FCFA`;
                    discountElement.classList.add('has-discount');
                }
            }
            
        } else if (promoCode) {
            promoMessage.innerHTML = '<span class="promo-error"><i class="fas fa-times-circle"></i> Code promo invalide ou expiré.</span>';
        } else {
            promoMessage.innerHTML = '<span class="promo-info"><i class="fas fa-info-circle"></i> Entrez un code promo.</span>';
        }
    });
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    document.querySelectorAll('.cart-count').forEach(element => {
        element.textContent = totalItems;
        element.style.display = totalItems > 0 ? 'flex' : 'none';
    });
}

// Initialiser
updateOrderSummary();
updateCartCount();

// Rafraîchir quand le panier change
window.addEventListener('storage', function(e) {
    if (e.key === 'cart') {
        updateOrderSummary();
        updateCartCount();
    }
});

