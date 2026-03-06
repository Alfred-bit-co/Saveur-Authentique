// ================= FILTRES AVANCÉS BOUTIQUE =================
document.addEventListener("DOMContentLoaded", function () {
  // Initialiser les filtres
  initAdvancedFilters();

  // Initialiser la pagination
  initPagination();

  // Initialiser la vue rapide des produits
  initQuickView();

  // Initialiser les favoris
  initFavorites();

  // Initialiser le tri avancé
  initAdvancedSorting();

  // Initialiser les boutons Ajouter au panier
  initAddToCartButtons();
});

// ================= INITIALISER LES BOUTONS AJOUTER AU PANIER =================
function initAddToCartButtons() {
  // Attacher les événements aux boutons existants
  attachAddToCartEvents();

  // Observateur de mutations pour les nouveaux boutons
  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.addedNodes.length) {
        attachAddToCartEvents();
      }
    });
  });

  // Observer tout le document
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function attachAddToCartEvents() {
  document.querySelectorAll(".btn-add-cart").forEach((button) => {
    if (!button.hasAttribute('data-cart-initialized')) {
      button.addEventListener("click", function (e) {
        e.preventDefault();
        const productId = this.getAttribute("data-id");
        addProductToCart(productId, this);
      });
      button.setAttribute('data-cart-initialized', 'true');
    }
  });
}

// ================= AJOUTER AU PANIER =================
function addProductToCart(productId, button) {
  // Trouver la carte produit correspondante
  const productCard = button.closest(".product-card");
  
  if (!productCard) {
    console.error("Carte produit non trouvée");
    return;
  }

  // Récupérer les informations du produit
  const productName = productCard.querySelector(".product-title").textContent.trim();
  
  let productPrice = parseFloat(productCard.getAttribute("data-price"));
  if (isNaN(productPrice)) {
    const priceText = productCard.querySelector(".product-price .price")?.textContent || 
                      productCard.querySelector(".product-price")?.textContent;
    if (priceText) {
      productPrice = parseFloat(priceText.replace(/[^\d,]/g, "").replace(",", "."));
    }
  }
  
  const productImage = productCard.querySelector("img")?.src || "images/produit-default.jpg";

  // Créer l'objet produit
  const product = {
    id: productId,
    name: productName,
    price: productPrice,
    image: productImage,
    quantity: 1
  };

  // Ajouter au panier en utilisant la fonction du main.js
  if (typeof addToCart === "function") {
    addToCart(product);
  } else {
    // Fallback si la fonction n'est pas disponible
    console.warn("Fonction addToCart non disponible, utilisation du fallback");
    
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
      existingItem.quantity++;
    } else {
      cart.push(product);
    }
    
    localStorage.setItem("cart", JSON.stringify(cart));
    
    // Mettre à jour le compteur
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    document.querySelectorAll(".cart-count").forEach(el => {
      el.textContent = totalItems;
    });
    
    // Afficher une notification
    showToastFallback(`${productName} ajouté au panier`, "success");
  }
}

// Fonction de fallback pour les notifications
function showToastFallback(message, type = "info") {
  // Créer un toast simple
  const toast = document.createElement("div");
  toast.className = `simple-toast ${type}`;
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
    color: white;
    padding: 15px 20px;
    border-radius: 5px;
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  `;
  
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
  
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 3000);
}

// Les autres fonctions restent les mêmes...
// ================= FILTRES AVANCÉS =================
function initAdvancedFilters() {
  const filterForm = document.getElementById("filterForm");
  const clearFiltersBtn = document.getElementById("clearFilters");
  const filterToggle = document.getElementById("filterToggle");
  const filterSidebar = document.getElementById("filterSidebar");

  // Toggle sidebar filtres sur mobile
  if (filterToggle && filterSidebar) {
    filterToggle.addEventListener("click", function () {
      filterSidebar.classList.toggle("active");
      document.body.style.overflow = filterSidebar.classList.contains("active")
        ? "hidden"
        : "";
    });

    // Fermer en cliquant à l'extérieur
    document.addEventListener("click", function (e) {
      if (
        filterSidebar.classList.contains("active") &&
        !filterSidebar.contains(e.target) &&
        !filterToggle.contains(e.target)
      ) {
        filterSidebar.classList.remove("active");
        document.body.style.overflow = "";
      }
    });
  }

  // Écouter les changements de filtres
  const filterInputs = document.querySelectorAll(
    ".filter-group input, .filter-group select",
  );
  filterInputs.forEach((input) => {
    input.addEventListener("change", function () {
      applyAdvancedFilters();
    });
  });

  // Écouter les sliders de prix
  const priceSliders = document.querySelectorAll(".price-slider");
  priceSliders.forEach((slider) => {
    const minPrice = document.getElementById("minPrice");
    const maxPrice = document.getElementById("maxPrice");
    const priceRange = document.getElementById("priceRange");

    if (slider && priceRange) {
      noUiSlider.create(slider, {
        start: [0, 100],
        connect: true,
        range: {
          min: 0,
          max: 100,
        },
      });

      slider.noUiSlider.on("update", function (values) {
        const min = Math.round(values[0]);
        const max = Math.round(values[1]);

        if (minPrice) minPrice.textContent = min + " €";
        if (maxPrice) maxPrice.textContent = max + " €";
        priceRange.value = `${min}-${max}`;

        // Déclencher le filtrage avec un délai
        clearTimeout(window.priceFilterTimeout);
        window.priceFilterTimeout = setTimeout(applyAdvancedFilters, 500);
      });
    }
  });

  // Effacer tous les filtres
  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", function () {
      // Réinitialiser tous les inputs
      filterInputs.forEach((input) => {
        if (input.type === "checkbox" || input.type === "radio") {
          input.checked = false;
        } else if (input.type === "select-one") {
          input.selectedIndex = 0;
        } else if (input.type !== "button") {
          input.value = "";
        }
      });

      // Réinitialiser le slider de prix
      if (priceSliders[0] && priceSliders[0].noUiSlider) {
        priceSliders[0].noUiSlider.set([0, 100]);
      }

      applyAdvancedFilters();
      showToastFallback(
        "Filtres réinitialisés",
        "Tous les filtres ont été effacés",
        "info",
      );
    });
  }

  // Appliquer les filtres
  function applyAdvancedFilters() {
    const filters = {};

    // Collecter les valeurs des filtres
    document
      .querySelectorAll(".filter-group input:checked")
      .forEach((input) => {
        const filterName = input.name;
        const filterValue = input.value;

        if (!filters[filterName]) {
          filters[filterName] = [];
        }

        filters[filterName].push(filterValue);
      });

    // Ajouter le prix
    const priceRange = document.getElementById("priceRange");
    if (priceRange && priceRange.value) {
      filters.price = priceRange.value;
    }

    // Ajouter le tri
    const sortBy = document.getElementById("sortBy");
    if (sortBy) {
      filters.sort = sortBy.value;
    }

    // Simuler l'application des filtres
    console.log("Filtres appliqués:", filters);

    // Mettre à jour le nombre de résultats
    updateResultsCount(filters);

    // Dans une version réelle, on ferait une requête AJAX ici
    simulateFilteredProducts(filters);
  }
}

// Mettre à jour le compteur de résultats
function updateResultsCount(filters) {
  const resultsCount = document.getElementById("resultsCount");
  if (resultsCount) {
    // Simulation : nombre aléatoire entre 5 et 25
    const randomCount = Math.floor(Math.random() * 20) + 5;
    resultsCount.textContent = randomCount + " produits trouvés";
  }
}

// Simuler des produits filtrés
function simulateFilteredProducts(filters) {
  const productsGrid = document.querySelector(".produits-grid");
  if (!productsGrid) return;

  // Afficher un indicateur de chargement
  productsGrid.innerHTML = `
        <div class="loading-indicator">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Chargement des produits...</p>
        </div>
    `;

  // Simuler un délai de chargement
  setTimeout(() => {
    // Remplacer par les produits filtrés (simulation)
    const filteredProducts = generateMockProducts(12);
    displayProducts(filteredProducts);

    // Masquer l'indicateur de chargement
    const loadingIndicator = productsGrid.querySelector(".loading-indicator");
    if (loadingIndicator) {
      loadingIndicator.style.opacity = "0";
      setTimeout(() => {
        if (loadingIndicator.parentNode) {
          loadingIndicator.parentNode.removeChild(loadingIndicator);
        }
      }, 300);
    }
  }, 800);
}

// Générer des produits mock pour la démo
function generateMockProducts(count) {
  const products = [];
  const categories = [
    "Fromages",
    "Épices",
    "Huiles",
    "Chocolats",
    "Fruits secs",
  ];
  const names = [
    "Brie de Meaux AOP",
    "Safran d'Iran",
    "Huile d'Olive Vierge Extra",
    "Truffes au Chocolat Noir",
    "Amandes de Californie",
    "Roquefort AOP",
    "Cannelle de Ceylan",
    "Vinaigre Balsamique",
    "Figues Séchées",
    "Comté 24 mois",
    "Curcuma Bio",
    "Miel de Lavande",
  ];

  for (let i = 0; i < count; i++) {
    products.push({
      id: `prod-${i + 1}`,
      name: names[i % names.length],
      category: categories[i % categories.length],
      price: (Math.random() * 50 + 5).toFixed(2),
      rating: (Math.random() * 2 + 3).toFixed(1),
      image: `images/produits/produit-${(i % 6) + 1}.jpg`,
      isNew: Math.random() > 0.7,
      isBestSeller: Math.random() > 0.8,
    });
  }

  return products;
}

// Afficher les produits
function displayProducts(products) {
  const productsGrid = document.querySelector(".produits-grid");
  if (!productsGrid) return;

  let html = "";

  products.forEach((product) => {
    html += `
            <div class="produit-card" data-category="${product.category}" data-price="${product.price}">
                <div class="produit-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                    ${product.isNew ? '<span class="produit-badge new">Nouveau</span>' : ""}
                    ${product.isBestSeller ? '<span class="produit-badge bestseller">Best-seller</span>' : ""}
                    <button class="produit-quick-view" data-product="${product.id}">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="produit-favorite" data-product="${product.id}">
                        <i class="far fa-heart"></i>
                    </button>
                </div>
                <div class="produit-info">
                    <span class="produit-category">${product.category}</span>
                    <h3 class="produit-name">${product.name}</h3>
                    <div class="produit-rating">
                        <i class="fas fa-star"></i>
                        <span>${product.rating}</span>
                    </div>
                    <p class="produit-desc">Produit d'exception sélectionné avec soin pour sa qualité premium.</p>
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

  productsGrid.innerHTML = html;

  // Réattacher les événements
  attachAddToCartEvents();
}

// ================= PAGINATION =================
function initPagination() {
  const paginationContainer = document.querySelector(".pagination");
  if (!paginationContainer) return;

  const pageItems = paginationContainer.querySelectorAll(
    ".page-item:not(.disabled):not(.active)",
  );

  pageItems.forEach((item) => {
    item.addEventListener("click", function (e) {
      e.preventDefault();

      // Retirer la classe active de tous les items
      paginationContainer.querySelectorAll(".page-item").forEach((el) => {
        el.classList.remove("active");
      });

      // Ajouter la classe active à l'item cliqué
      this.classList.add("active");

      // Simuler le chargement de la page
      const pageNum = this.textContent;
      if (pageNum && !isNaN(pageNum)) {
        showToastFallback(`Page ${pageNum}`, "Chargement des produits...", "info");

        // Simuler un délai
        setTimeout(() => {
          // Dans une version réelle, on chargerait les produits de cette page
          const products = generateMockProducts(12);
          displayProducts(products);
        }, 800);
      }
    });
  });

  // Boutons précédent/suivant
  const prevBtn = paginationContainer.querySelector(".page-prev");
  const nextBtn = paginationContainer.querySelector(".page-next");

  if (prevBtn) {
    prevBtn.addEventListener("click", function (e) {
      if (!this.classList.contains("disabled")) {
        e.preventDefault();
        navigatePage(-1);
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function (e) {
      if (!this.classList.contains("disabled")) {
        e.preventDefault();
        navigatePage(1);
      }
    });
  }
}

function navigatePage(direction) {
  const currentPage = document.querySelector(".pagination .page-item.active");
  if (!currentPage) return;

  const currentPageNum = parseInt(currentPage.textContent);
  const newPageNum = currentPageNum + direction;

  if (newPageNum >= 1 && newPageNum <= 5) {
    // 5 pages max pour la démo
    // Simuler le changement de page
    showToastFallback(`Page ${newPageNum}`, "Chargement des produits...", "info");

    // Mettre à jour la pagination
    document.querySelectorAll(".pagination .page-item").forEach((el) => {
      el.classList.remove("active");
      if (el.textContent == newPageNum) {
        el.classList.add("active");
      }
    });

    // Désactiver les boutons si nécessaire
    const prevBtn = document.querySelector(".page-prev");
    const nextBtn = document.querySelector(".page-next");

    if (prevBtn) {
      prevBtn.classList.toggle("disabled", newPageNum === 1);
    }

    if (nextBtn) {
      nextBtn.classList.toggle("disabled", newPageNum === 5);
    }

    // Simuler le chargement
    setTimeout(() => {
      const products = generateMockProducts(12);
      displayProducts(products);
    }, 800);
  }
}

// ================= VUE RAPIDE DES PRODUITS =================
function initQuickView() {
  // Cette fonction est appelée après chaque mise à jour du DOM
  reattachProductEvents();
}

function reattachProductEvents() {
  // Vue rapide
  document.querySelectorAll(".produit-quick-view").forEach((button) => {
    button.addEventListener("click", function () {
      const productId = this.getAttribute("data-product");
      showQuickView(productId);
    });
  });

  // Favoris
  document.querySelectorAll(".produit-favorite").forEach((button) => {
    button.addEventListener("click", function () {
      const productId = this.getAttribute("data-product");
      toggleFavorite(productId, this);
    });
  });
}

function showQuickView(productId) {
  // Simuler les données du produit
  const mockProduct = {
    id: productId,
    name: "Produit Premium",
    category: "Fromages",
    price: "24.90",
    description:
      "Un produit d'exception sélectionné pour sa qualité premium et son authenticité.",
    details:
      "Produit 100% naturel, sans conservateurs ni additifs. Conditionné artisanalement.",
    ingredients: "Ingrédients de première qualité",
    usage: "À consommer de préférence avant...",
    image: "images/produits/produit-detail.jpg",
  };

  // Créer le modal de vue rapide
  const quickViewModal = document.createElement("div");
  quickViewModal.className = "quick-view-modal";
  quickViewModal.innerHTML = `
        <div class="quick-view-content">
            <button class="quick-view-close"><i class="fas fa-times"></i></button>
            <div class="quick-view-grid">
                <div class="quick-view-image">
                    <img src="${mockProduct.image}" alt="${mockProduct.name}">
                </div>
                <div class="quick-view-info">
                    <span class="product-category">${mockProduct.category}</span>
                    <h3>${mockProduct.name}</h3>
                    <div class="product-rating">
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star-half-alt"></i>
                        <span>(24 avis)</span>
                    </div>
                    <p class="product-price">${mockProduct.price} €</p>
                    <p class="product-description">${mockProduct.description}</p>
                    
                    <div class="product-details">
                        <h4>Détails</h4>
                        <p>${mockProduct.details}</p>
                        <p><strong>Ingrédients :</strong> ${mockProduct.ingredients}</p>
                        <p><strong>Utilisation :</strong> ${mockProduct.usage}</p>
                    </div>
                    
                    <div class="product-actions">
                        <div class="quantity-selector">
                            <button class="quantity-minus">-</button>
                            <input type="number" value="1" min="1" max="99" class="quantity-input">
                            <button class="quantity-plus">+</button>
                        </div>
                        <button class="btn-primary btn-add-to-cart-quick" data-product="${mockProduct.id}">
                            <i class="fas fa-shopping-bag"></i> Ajouter au panier
                        </button>
                    </div>
                    
                    <div class="product-meta">
                        <p><i class="fas fa-truck"></i> Livraison gratuite dès 50€</p>
                        <p><i class="fas fa-shield-alt"></i> Paiement 100% sécurisé</p>
                    </div>
                </div>
            </div>
        </div>
    `;

  document.body.appendChild(quickViewModal);
  document.body.style.overflow = "hidden";

  // Initialiser le sélecteur de quantité
  const quantityInput = quickViewModal.querySelector(".quantity-input");
  const minusBtn = quickViewModal.querySelector(".quantity-minus");
  const plusBtn = quickViewModal.querySelector(".quantity-plus");

  minusBtn.addEventListener("click", function () {
    let value = parseInt(quantityInput.value) || 1;
    if (value > 1) {
      quantityInput.value = value - 1;
    }
  });

  plusBtn.addEventListener("click", function () {
    let value = parseInt(quantityInput.value) || 1;
    if (value < 99) {
      quantityInput.value = value + 1;
    }
  });

  // Ajouter au panier depuis le modal
  const addToCartBtn = quickViewModal.querySelector(".btn-add-to-cart-quick");
  addToCartBtn.addEventListener("click", function () {
    const quantity = parseInt(quantityInput.value) || 1;
    addProductToCart(mockProduct.id, this);
  });

  // Fermer le modal
  const closeBtn = quickViewModal.querySelector(".quick-view-close");
  closeBtn.addEventListener("click", function () {
    document.body.removeChild(quickViewModal);
    document.body.style.overflow = "";
  });

  // Fermer en cliquant à l'extérieur
  quickViewModal.addEventListener("click", function (e) {
    if (e.target === quickViewModal) {
      document.body.removeChild(quickViewModal);
      document.body.style.overflow = "";
    }
  });

  // Fermer avec Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.querySelector(".quick-view-modal")) {
      document.body.removeChild(quickViewModal);
      document.body.style.overflow = "";
    }
  });
}

// ================= FAVORIS =================
function initFavorites() {
  // Charger les favoris depuis le localStorage
  let favorites =
    JSON.parse(localStorage.getItem("saveurAuthentiqueFavorites")) || [];

  // Mettre à jour l'icône cœur sur les produits déjà favoris
  updateFavoriteIcons(favorites);
}

function toggleFavorite(productId, button) {
  let favorites =
    JSON.parse(localStorage.getItem("saveurAuthentiqueFavorites")) || [];
  const heartIcon = button.querySelector("i");

  if (favorites.includes(productId)) {
    // Retirer des favoris
    favorites = favorites.filter((id) => id !== productId);
    heartIcon.classList.remove("fas");
    heartIcon.classList.add("far");
    showToastFallback("Favoris", "Produit retiré de vos favoris", "info");
  } else {
    // Ajouter aux favoris
    favorites.push(productId);
    heartIcon.classList.remove("far");
    heartIcon.classList.add("fas");
    showToastFallback("Favoris", "Produit ajouté à vos favoris", "success");
  }

  localStorage.setItem("saveurAuthentiqueFavorites", JSON.stringify(favorites));
}

function updateFavoriteIcons(favorites) {
  document.querySelectorAll(".produit-favorite").forEach((button) => {
    const productId = button.getAttribute("data-product");
    const heartIcon = button.querySelector("i");

    if (favorites.includes(productId)) {
      heartIcon.classList.remove("far");
      heartIcon.classList.add("fas");
    }
  });
}

// ================= TRI AVANCÉ =================
function initAdvancedSorting() {
  const sortSelect = document.getElementById("sortBy");
  if (!sortSelect) return;

  sortSelect.addEventListener("change", function () {
    const sortValue = this.value;
    applySorting(sortValue);
  });
}

function applySorting(sortValue) {
  const productsGrid = document.querySelector(".produits-grid");
  if (!productsGrid) return;

  const productCards = Array.from(
    productsGrid.querySelectorAll(".produit-card"),
  );

  productCards.sort((a, b) => {
    const priceA = parseFloat(a.getAttribute("data-price"));
    const priceB = parseFloat(b.getAttribute("data-price"));
    const nameA = a.querySelector(".produit-name").textContent.toLowerCase();
    const nameB = b.querySelector(".produit-name").textContent.toLowerCase();

    switch (sortValue) {
      case "price-asc":
        return priceA - priceB;
      case "price-desc":
        return priceB - priceA;
      case "name-asc":
        return nameA.localeCompare(nameB);
      case "name-desc":
        return nameB.localeCompare(nameA);
      case "popular":
        // Simulation : trier par présence de badge "best-seller"
        const aIsBestSeller = a.querySelector(".produit-badge.bestseller");
        const bIsBestSeller = b.querySelector(".produit-badge.bestseller");
        return (bIsBestSeller ? 1 : 0) - (aIsBestSeller ? 1 : 0);
      default:
        return 0;
    }
  });

  // Réorganiser les cartes dans le DOM
  productCards.forEach((card) => {
    productsGrid.appendChild(card);
  });

  showToastFallback("Tri appliqué", "Les produits ont été triés", "info");
}