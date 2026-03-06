// ================= PAGE DE CONFIRMATION =================
document.addEventListener("DOMContentLoaded", function () {
  // Récupérer le numéro de commande depuis l'URL
  const urlParams = new URLSearchParams(window.location.search);
  const orderNumber = urlParams.get("order");

  if (orderNumber) {
    // Afficher les détails de la commande
    displayOrderDetails(orderNumber);

    // Envoyer l'email de confirmation (simulation)
    sendConfirmationEmail(orderNumber);

    // Mettre à jour le compteur du panier (le vider)
    updateCartToEmpty();
  } else {
    // Redirection si pas de numéro de commande
    window.location.href = "boutique.html";
  }

  // Initialiser le téléchargement de facture
  initInvoiceDownload();

  // Initialiser le suivi de commande
  initOrderTracking();

  // Initialiser les recommandations
  initRecommendations();
});

// ================= AFFICHER LES DÉTAILS DE COMMANDE =================
function displayOrderDetails(orderNumber) {
  // Récupérer les détails depuis le localStorage
  const orderHistory =
    JSON.parse(localStorage.getItem("saveurAuthentiqueOrderHistory")) || [];
  const order = orderHistory.find((o) => o.number === orderNumber);

  if (!order) {
    // Commande non trouvée
    document.querySelector(".order-confirmation").innerHTML = `
            <div class="confirmation-error">
                <i class="fas fa-exclamation-triangle"></i>
                <h2>Commande non trouvée</h2>
                <p>Désolé, nous n'avons pas pu trouver les détails de votre commande.</p>
                <a href="boutique.html" class="btn-primary">Retour à la boutique</a>
            </div>
        `;
    return;
  }

  // Mettre à jour les éléments de la page
  const orderNumberElement = document.getElementById("orderNumber");
  const orderDateElement = document.getElementById("orderDate");
  const orderTotalElement = document.getElementById("orderTotal");
  const orderItemsElement = document.getElementById("orderItems");

  if (orderNumberElement) orderNumberElement.textContent = orderNumber;
  if (orderDateElement) orderDateElement.textContent = formatDate(order.date);
  if (orderTotalElement) orderTotalElement.textContent = order.total + " €";

  // Afficher les articles commandés
  if (orderItemsElement && order.items) {
    let html = "";

    order.items.forEach((item) => {
      const itemTotal = item.price * item.quantity;
      html += `
                <div class="order-item">
                    <div class="order-item-image">
                        <img src="${item.image}" alt="${item.name}" loading="lazy">
                    </div>
                    <div class="order-item-info">
                        <h5>${item.name}</h5>
                        <p>Quantité : ${item.quantity}</p>
                    </div>
                    <div class="order-item-price">
                        ${itemTotal.toFixed(2)} €
                    </div>
                </div>
            `;
    });

    orderItemsElement.innerHTML = html;
  }

  // Afficher l'état de la commande
  updateOrderStatus(order);

  // Afficher les informations de livraison
  displayShippingInfo(order);
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function updateOrderStatus(order) {
  const statusElement = document.getElementById("orderStatus");
  const progressElement = document.getElementById("orderProgress");

  if (!statusElement || !progressElement) return;

  // Simuler la progression de la commande
  const statuses = [
    { status: "confirmed", label: "Confirmée", progress: 25 },
    { status: "processing", label: "En préparation", progress: 50 },
    { status: "shipped", label: "Expédiée", progress: 75 },
    { status: "delivered", label: "Livrée", progress: 100 },
  ];

  // Pour la démo, on simule une progression aléatoire
  const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];

  statusElement.textContent = randomStatus.label;
  statusElement.className = `order-status status-${randomStatus.status}`;

  // Mettre à jour la barre de progression
  const progressBar = progressElement.querySelector(".progress-bar-fill");
  if (progressBar) {
    progressBar.style.width = `${randomStatus.progress}%`;
  }

  // Mettre à jour les étapes
  const steps = progressElement.querySelectorAll(".progress-step");
  steps.forEach((step, index) => {
    step.classList.remove("active", "completed");

    if (index * 25 < randomStatus.progress) {
      step.classList.add("completed");
    } else if (index * 25 === randomStatus.progress) {
      step.classList.add("active");
    }
  });

  // Afficher le message de statut
  displayStatusMessage(randomStatus.status);
}

function displayStatusMessage(status) {
  const messageElement = document.getElementById("statusMessage");
  if (!messageElement) return;

  const messages = {
    confirmed:
      "Votre commande a été confirmée. Notre équipe la prépare avec soin.",
    processing:
      "Vos produits sont en cours de préparation. Nous les emballons avec soin.",
    shipped:
      "Votre commande a été expédiée. Vous recevrez bientôt un email de suivi.",
    delivered: "Votre commande a été livrée. Bon appétit !",
  };

  messageElement.textContent = messages[status] || messages.confirmed;
}

function displayShippingInfo(order) {
  // Récupérer les informations de livraison sauvegardées
  const savedData = JSON.parse(
    localStorage.getItem("saveurAuthentiqueCheckoutData"),
  );
  if (!savedData) return;

  const shippingInfoElement = document.getElementById("shippingInfo");
  if (!shippingInfoElement) return;

  const html = `
        <div class="shipping-details">
            <h4>Adresse de livraison</h4>
            <p>
                <strong>${savedData.firstName || ""} ${savedData.lastName || ""}</strong><br>
                ${savedData.address || ""}<br>
                ${savedData.zipCode || ""} ${savedData.city || ""}<br>
                ${savedData.country || ""}
            </p>
            <p>
                <strong>Email :</strong> ${savedData.email || ""}<br>
                <strong>Téléphone :</strong> ${savedData.phone || ""}
            </p>
        </div>
    `;

  shippingInfoElement.innerHTML = html;
}

// ================= ENVOYER L'EMAIL DE CONFIRMATION =================
function sendConfirmationEmail(orderNumber) {
  // Simuler l'envoi d'email
  console.log(`Email de confirmation envoyé pour la commande ${orderNumber}`);

  // Stocker l'information que l'email a été envoyé
  const emailSent = localStorage.getItem("saveurAuthentiqueEmailSent") || "{}";
  const sentEmails = JSON.parse(emailSent);
  sentEmails[orderNumber] = new Date().toISOString();
  localStorage.setItem(
    "saveurAuthentiqueEmailSent",
    JSON.stringify(sentEmails),
  );
}

// ================= VIDER LE PANIER =================
function updateCartToEmpty() {
  // Mettre à jour le compteur du panier
  const cartCountElements = document.querySelectorAll(".cart-count");
  cartCountElements.forEach((element) => {
    element.textContent = "0";
    element.style.display = "none";
  });

  // Mettre à jour l'affichage du panier
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");

  if (cartItems) {
    cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-bag"></i>
                <p>Votre panier est vide</p>
                <a href="boutique.html" class="btn-secondary">Découvrir nos produits</a>
            </div>
        `;
  }

  if (cartTotal) {
    cartTotal.textContent = "0,00 €";
  }
}

// ================= TÉLÉCHARGEMENT DE FACTURE =================
function initInvoiceDownload() {
  const downloadBtn = document.getElementById("downloadInvoice");
  if (!downloadBtn) return;

  downloadBtn.addEventListener("click", function () {
    // Simuler la génération de la facture
    showToast("Facture", "Génération de votre facture en cours...", "info");

    setTimeout(() => {
      // Créer une facture PDF simulée
      generateInvoicePDF();

      showToast("Facture", "Votre facture a été téléchargée", "success");
    }, 1500);
  });
}

function generateInvoicePDF() {
  // Dans une vraie application, on générerait un PDF ici
  // Pour la démo, on simule avec un fichier texte
  const orderNumber = new URLSearchParams(window.location.search).get("order");
  const orderHistory =
    JSON.parse(localStorage.getItem("saveurAuthentiqueOrderHistory")) || [];
  const order = orderHistory.find((o) => o.number === orderNumber);

  if (!order) return;

  const invoiceContent = `
        FACTURE SAVEUR AUTHENTIQUE
        ===========================
        
        Numéro de commande: ${order.number}
        Date: ${formatDate(order.date)}
        
        ARTICLES COMMANDÉS
        ------------------
        ${order.items.map((item) => `${item.quantity}x ${item.name} - ${(item.price * item.quantity).toFixed(2)} €`).join("\n")}
        
        TOTAL: ${order.total} €
        
        Merci pour votre commande !
        www.saveurauthentique.com
    `;
}
// ================= SUIVI DE COMMANDE =================
function initOrderTracking() {
  const trackBtn = document.getElementById("trackOrder");
  if (!trackBtn) return;

  trackBtn.addEventListener("click", function () {
    const orderNumber = new URLSearchParams(window.location.search).get(
      "order",
    );

    // Ouvrir une fenêtre de suivi simulée
    openTrackingWindow(orderNumber);
  });
}

function openTrackingWindow(orderNumber) {
  // Créer un modal de suivi
  const trackingModal = document.createElement("div");
  trackingModal.className = "tracking-modal";
  trackingModal.innerHTML = `
        <div class="tracking-modal-content">
            <div class="tracking-modal-header">
                <h4><i class="fas fa-truck"></i> Suivi de commande #${orderNumber}</h4>
                <button class="tracking-modal-close"><i class="fas fa-times"></i></button>
            </div>
            <div class="tracking-modal-body">
                <div class="tracking-timeline">
                    <div class="tracking-step active">
                        <div class="tracking-step-icon">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <div class="tracking-step-content">
                            <h5>Commande confirmée</h5>
                            <span class="tracking-step-date">Aujourd'hui, 10:30</span>
                            <p>Votre commande a été confirmée et est en préparation.</p>
                        </div>
                    </div>
                    <div class="tracking-step">
                        <div class="tracking-step-icon">
                            <i class="fas fa-box"></i>
                        </div>
                        <div class="tracking-step-content">
                            <h5>En préparation</h5>
                            <span class="tracking-step-date">Aujourd'hui, 11:45</span>
                            <p>Nos artisans préparent vos produits avec soin.</p>
                        </div>
                    </div>
                    <div class="tracking-step">
                        <div class="tracking-step-icon">
                            <i class="fas fa-shipping-fast"></i>
                        </div>
                        <div class="tracking-step-content">
                            <h5>Expédiée</h5>
                            <span class="tracking-step-date">Demain, 09:00 (estimé)</span>
                            <p>Votre colis sera pris en charge par notre transporteur.</p>
                        </div>
                    </div>
                    <div class="tracking-step">
                        <div class="tracking-step-icon">
                            <i class="fas fa-home"></i>
                        </div>
                        <div class="tracking-step-content">
                            <h5>Livrée</h5>
                            <span class="tracking-step-date">Après-demain, 14:00 (estimé)</span>
                            <p>Livraison prévue à votre adresse.</p>
                        </div>
                    </div>
                </div>
                <div class="tracking-info">
                    <p><i class="fas fa-info-circle"></i> Vous recevrez un email à chaque étape du suivi.</p>
                </div>
            </div>
            <div class="tracking-modal-footer">
                <button class="btn-secondary" id="getTrackingNumber">
                    <i class="fas fa-barcode"></i> Obtenir le numéro de suivi
                </button>
            </div>
        </div>
    `;

  document.body.appendChild(trackingModal);
  document.body.style.overflow = "hidden";

  // Numéro de suivi
  const getTrackingBtn = trackingModal.querySelector("#getTrackingNumber");
  getTrackingBtn.addEventListener("click", function () {
    const trackingNumber = "SA" + Date.now().toString().substr(-10);
    showToast(
      "Numéro de suivi",
      `Votre numéro de suivi : ${trackingNumber}`,
      "success",
    );
  });

  // Fermer le modal
  const closeBtn = trackingModal.querySelector(".tracking-modal-close");
  closeBtn.addEventListener("click", function () {
    document.body.removeChild(trackingModal);
    document.body.style.overflow = "";
  });

  // Fermer en cliquant à l'extérieur
  trackingModal.addEventListener("click", function (e) {
    if (e.target === trackingModal) {
      document.body.removeChild(trackingModal);
      document.body.style.overflow = "";
    }
  });

  // Fermer avec Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.querySelector(".tracking-modal")) {
      document.body.removeChild(trackingModal);
      document.body.style.overflow = "";
    }
  });
}

// ================= RECOMMANDATIONS =================
function initRecommendations() {
  // Afficher des produits recommandés basés sur la commande
  displayRecommendations();
}

function displayRecommendations() {
  const recommendationsElement = document.getElementById("recommendations");
  if (!recommendationsElement) return;

  // Simuler des recommandations
  const recommendedProducts = [
    {
      id: "rec-1",
      name: "Mélange d'Épices Maison",
      category: "Épices",
      price: "18.50",
      image: "images/produits/recommandation-1.jpg",
      description: "Notre mélange signature pour sublimer tous vos plats.",
    },
    {
      id: "rec-2",
      name: "Huile d'Olive Vierge Extra",
      category: "Huiles",
      price: "24.90",
      image: "images/produits/recommandation-2.jpg",
      description: "Première pression à froid, arômes fruités intenses.",
    },
    {
      id: "rec-3",
      name: "Truffes au Chocolat Noir",
      category: "Chocolats",
      price: "16.90",
      image: "images/produits/recommandation-3.jpg",
      description: "Chocolat noir 70% avec cœur fondant au cacao pur.",
    },
  ];

  let html = '<div class="recommendations-grid">';

  recommendedProducts.forEach((product) => {
    html += `
            <div class="produit-card">
                <div class="produit-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                    <span class="produit-badge">Recommandé</span>
                </div>
                <div class="produit-info">
                    <span class="produit-category">${product.category}</span>
                    <h3 class="produit-name">${product.name}</h3>
                    <p class="produit-desc">${product.description}</p>
                    <div class="produit-footer">
                        <span class="produit-price">${product.price} €</span>
                        <button class="btn-add-to-cart" data-product="${product.id}">
                            <i class="fas fa-shopping-bag"></i> Ajouter
                        </button>
                    </div>
                </div>
            </div>
        `;
  });

  html += "</div>";
  recommendationsElement.innerHTML = html;

  // Attacher les événements d'ajout au panier
  recommendationsElement
    .querySelectorAll(".btn-add-to-cart")
    .forEach((button) => {
      button.addEventListener("click", function () {
        const productId = this.getAttribute("data-product");
        const productCard = this.closest(".produit-card");
        const productName =
          productCard.querySelector(".produit-name").textContent;
        const productPrice = parseFloat(
          productCard.querySelector(".produit-price").textContent,
        );
        const productImage = productCard.querySelector("img").src;

        // Utiliser la fonction addToCart du fichier principal
        if (typeof addToCart === "function") {
          addToCart({
            id: productId,
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1,
          });
        } else {
          showToast(
            "Produit ajouté",
            `${productName} ajouté au panier`,
            "success",
          );
        }
      });
    });
}
