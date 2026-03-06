// ================= FONCTIONNALITÉS BLOG =================
document.addEventListener("DOMContentLoaded", function () {
  // Initialiser la recherche blog
  initBlogSearch();

  // Initialiser les filtres catégories
  initBlogFilters();

  // Initialiser le chargement infini
  initInfiniteScroll();

  // Initialiser les partages
  initSocialSharing();

  // Initialiser les commentaires
  initComments();
});

// ================= RECHERCHE BLOG =================
function initBlogSearch() {
  const searchForm = document.getElementById("blogSearchForm");
  const searchInput = document.getElementById("blogSearchInput");
  const searchResults = document.getElementById("searchResults");

  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      performBlogSearch(searchInput.value.trim());
    });

    // Recherche en temps réel
    searchInput.addEventListener("input", function () {
      const query = this.value.trim();
      if (query.length >= 2) {
        performBlogSearch(query);
      } else {
        hideSearchResults();
      }
    });

    // Fermer les résultats en cliquant à l'extérieur
    document.addEventListener("click", function (e) {
      if (!searchForm.contains(e.target) && searchResults) {
        hideSearchResults();
      }
    });
  }
}

function performBlogSearch(query) {
  const searchResults = document.getElementById("searchResults");
  if (!searchResults || !query) return;

  // Simulation de résultats
  const mockResults = [
    {
      title: "Comment conserver vos épices",
      category: "Astuces",
      url: "blog-article-1.html",
    },
    {
      title: "Les bienfaits des épices sur la santé",
      category: "Santé",
      url: "blog-article-2.html",
    },
    {
      title: "Recette : Poulet aux épices douces",
      category: "Recettes",
      url: "blog-article-3.html",
    },
    {
      title: "Guide des huiles essentielles",
      category: "Guides",
      url: "blog-article-4.html",
    },
  ];

  // Filtrer les résultats mockés (simulation)
  const filteredResults = mockResults.filter(
    (result) =>
      result.title.toLowerCase().includes(query.toLowerCase()) ||
      result.category.toLowerCase().includes(query.toLowerCase()),
  );

  displaySearchResults(filteredResults, query);
}

function displaySearchResults(results, query) {
  const searchResults = document.getElementById("searchResults");
  if (!searchResults) return;

  if (results.length === 0) {
    searchResults.innerHTML = `
            <div class="search-result-empty">
                <i class="fas fa-search"></i>
                <p>Aucun résultat trouvé pour "<strong>${query}</strong>"</p>
            </div>
        `;
  } else {
    let html = "";
    results.forEach((result) => {
      html += `
                <a href="${result.url}" class="search-result-item">
                    <div class="search-result-content">
                        <h4>${result.title}</h4>
                        <span class="search-result-category">${result.category}</span>
                    </div>
                    <i class="fas fa-chevron-right"></i>
                </a>
            `;
    });

    html += `
            <div class="search-result-footer">
                <a href="blog.html?search=${encodeURIComponent(query)}" class="btn-secondary">
                    Voir tous les résultats (${results.length})
                </a>
            </div>
        `;

    searchResults.innerHTML = html;
  }

  searchResults.classList.add("active");
}

function hideSearchResults() {
  const searchResults = document.getElementById("searchResults");
  if (searchResults) {
    searchResults.classList.remove("active");
  }
}

// ================= FILTRES BLOG =================
function initBlogFilters() {
  const categoryFilters = document.querySelectorAll(".blog-category-filter");
  const tagFilters = document.querySelectorAll(".blog-tag-filter");
  const clearFiltersBtn = document.getElementById("clearBlogFilters");

  // Filtres par catégorie
  categoryFilters.forEach((filter) => {
    filter.addEventListener("click", function (e) {
      e.preventDefault();
      const category = this.getAttribute("data-category");
      filterBlogByCategory(category);

      // Mettre à jour l'état actif
      categoryFilters.forEach((f) => f.classList.remove("active"));
      this.classList.add("active");
    });
  });

  // Filtres par tag
  tagFilters.forEach((filter) => {
    filter.addEventListener("click", function (e) {
      e.preventDefault();
      const tag = this.textContent.trim();
      filterBlogByTag(tag);

      // Mettre à jour l'état actif
      tagFilters.forEach((f) => f.classList.remove("active"));
      this.classList.add("active");
    });
  });

  // Effacer les filtres
  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", function () {
      categoryFilters.forEach((f) => f.classList.remove("active"));
      tagFilters.forEach((f) => f.classList.remove("active"));
      resetBlogFilters();
    });
  }
}

function filterBlogByCategory(category) {
  const articles = document.querySelectorAll(".blog-article-card");
  let visibleCount = 0;

  articles.forEach((article) => {
    const articleCategory = article.getAttribute("data-category");

    if (category === "all" || articleCategory === category) {
      article.style.display = "block";
      visibleCount++;

      // Animation d'apparition
      setTimeout(() => {
        article.style.opacity = "1";
        article.style.transform = "translateY(0)";
      }, 100);
    } else {
      article.style.opacity = "0";
      article.style.transform = "translateY(20px)";
      setTimeout(() => {
        article.style.display = "none";
      }, 300);
    }
  });

  // Mettre à jour le compteur
  updateArticleCount(visibleCount);
  showToast(
    "Filtre appliqué",
    `Articles de la catégorie "${category}"`,
    "info",
  );
}

function filterBlogByTag(tag) {
  const articles = document.querySelectorAll(".blog-article-card");
  let visibleCount = 0;

  articles.forEach((article) => {
    const articleTags = article.getAttribute("data-tags");
    const tagsArray = articleTags ? articleTags.split(",") : [];

    if (tagsArray.includes(tag.trim())) {
      article.style.display = "block";
      visibleCount++;

      setTimeout(() => {
        article.style.opacity = "1";
        article.style.transform = "translateY(0)";
      }, 100);
    } else {
      article.style.opacity = "0";
      article.style.transform = "translateY(20px)";
      setTimeout(() => {
        article.style.display = "none";
      }, 300);
    }
  });

  updateArticleCount(visibleCount);
  showToast("Filtre appliqué", `Articles avec le tag "${tag}"`, "info");
}

function resetBlogFilters() {
  const articles = document.querySelectorAll(".blog-article-card");

  articles.forEach((article) => {
    article.style.display = "block";

    setTimeout(() => {
      article.style.opacity = "1";
      article.style.transform = "translateY(0)";
    }, 100);
  });

  updateArticleCount(articles.length);
  showToast("Filtres réinitialisés", "Tous les articles sont visibles", "info");
}

function updateArticleCount(count) {
  const articleCount = document.getElementById("articleCount");
  if (articleCount) {
    articleCount.textContent = count + " articles";
  }
}

// ================= CHARGEMENT INFINI =================
function initInfiniteScroll() {
  const loadMoreBtn = document.getElementById("loadMoreArticles");
  let currentPage = 1;
  const articlesPerPage = 3;
  let isLoading = false;

  if (!loadMoreBtn) return;

  loadMoreBtn.addEventListener("click", function () {
    if (isLoading) return;

    loadMoreArticles();
  });

  // Chargement automatique au scroll
  window.addEventListener("scroll", function () {
    if (isLoading) return;

    const scrollPosition = window.innerHeight + window.scrollY;
    const pageHeight = document.documentElement.scrollHeight - 100;

    if (scrollPosition >= pageHeight) {
      loadMoreArticles();
    }
  });

  async function loadMoreArticles() {
    isLoading = true;
    loadMoreBtn.classList.add("loading");
    loadMoreBtn.innerHTML =
      '<i class="fas fa-spinner fa-spin"></i> Chargement...';

    try {
      // Simuler un délai d'API
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Générer de nouveaux articles mockés
      const newArticles = generateMockArticles(articlesPerPage, currentPage);
      currentPage++;

      // Ajouter les nouveaux articles
      appendArticles(newArticles);

      // Vérifier s'il reste des articles à charger
      if (currentPage >= 3) {
        // Limite de 3 pages pour la démo
        loadMoreBtn.style.display = "none";
        showToast(
          "Fin des articles",
          "Tous les articles ont été chargés",
          "info",
        );
      }
    } catch (error) {
      console.error("Erreur de chargement:", error);
      showToast("Erreur", "Impossible de charger plus d'articles", "error");
    } finally {
      isLoading = false;
      loadMoreBtn.classList.remove("loading");
      loadMoreBtn.innerHTML =
        '<i class="fas fa-plus"></i> Charger plus d\'articles';
    }
  }

  function generateMockArticles(count, page) {
    const articles = [];
    const categories = ["Astuces", "Recettes", "Santé", "Guides"];
    const titles = [
      "Les secrets des épices rares",
      "Comment créer vos propres mélanges",
      "Les épices dans la cuisine méditerranéenne",
      "Conservation optimale des produits secs",
      "Découvrez les épices oubliées",
      "Recette exclusive : curry maison",
    ];

    for (let i = 0; i < count; i++) {
      const index = (page - 1) * count + i;
      articles.push({
        id: `article-${index + 1}`,
        title: titles[index % titles.length],
        excerpt:
          "Découvrez nos astuces et conseils pour sublimer vos plats avec des produits d'exception.",
        category: categories[index % categories.length],
        date: `1${page} Mars 2024`,
        readTime: `${Math.floor(Math.random() * 5) + 3} min`,
        image: `images/blog/blog-${(index % 4) + 1}.jpg`,
        url: `blog-article-${index + 1}.html`,
      });
    }

    return articles;
  }

  function appendArticles(articles) {
    const articlesGrid = document.querySelector(".blog-articles-grid");
    if (!articlesGrid) return;

    articles.forEach((article) => {
      const articleElement = document.createElement("article");
      articleElement.className = "blog-article-card";
      articleElement.setAttribute("data-category", article.category);
      articleElement.setAttribute("data-tags", article.category.toLowerCase());
      articleElement.style.opacity = "0";
      articleElement.style.transform = "translateY(20px)";

      articleElement.innerHTML = `
                <div class="blog-article-image">
                    <img src="${article.image}" alt="${article.title}" loading="lazy">
                    <span class="blog-article-category">${article.category}</span>
                </div>
                <div class="blog-article-content">
                    <div class="blog-article-meta">
                        <span class="blog-article-date"><i class="far fa-calendar"></i> ${article.date}</span>
                        <span class="blog-article-read-time"><i class="far fa-clock"></i> ${article.readTime} de lecture</span>
                    </div>
                    <h3 class="blog-article-title">
                        <a href="${article.url}">${article.title}</a>
                    </h3>
                    <p class="blog-article-excerpt">${article.excerpt}</p>
                    <div class="blog-article-footer">
                        <a href="${article.url}" class="btn-read-more">
                            Lire l'article <i class="fas fa-arrow-right"></i>
                        </a>
                        <div class="blog-article-share">
                            <button class="share-btn" data-url="${article.url}" data-title="${article.title}">
                                <i class="fas fa-share-alt"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;

      articlesGrid.appendChild(articleElement);

      // Animation d'apparition
      setTimeout(() => {
        articleElement.style.opacity = "1";
        articleElement.style.transform = "translateY(0)";
      }, 100);

      // Attacher l'événement de partage
      const shareBtn = articleElement.querySelector(".share-btn");
      if (shareBtn) {
        shareBtn.addEventListener("click", function () {
          shareArticle(
            this.getAttribute("data-title"),
            this.getAttribute("data-url"),
          );
        });
      }
    });

    // Mettre à jour le compteur
    const totalArticles =
      articlesGrid.querySelectorAll(".blog-article-card").length;
    updateArticleCount(totalArticles);
  }
}

// ================= PARTAGE SOCIAL =================
function initSocialSharing() {
  // Partage sur les pages d'article
  document.querySelectorAll(".share-article-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      const title = document.title;
      const url = window.location.href;
      shareArticle(title, url);
    });
  });

  // Partage spécifique par plateforme
  document.querySelectorAll(".share-facebook").forEach((btn) => {
    btn.addEventListener("click", function () {
      shareOnFacebook();
    });
  });

  document.querySelectorAll(".share-twitter").forEach((btn) => {
    btn.addEventListener("click", function () {
      shareOnTwitter();
    });
  });

  document.querySelectorAll(".share-pinterest").forEach((btn) => {
    btn.addEventListener("click", function () {
      shareOnPinterest();
    });
  });

  document.querySelectorAll(".share-email").forEach((btn) => {
    btn.addEventListener("click", function () {
      shareByEmail();
    });
  });
}

function shareArticle(title, url) {
  // Créer un modal de partage
  const shareModal = document.createElement("div");
  shareModal.className = "share-modal";
  shareModal.innerHTML = `
        <div class="share-modal-content">
            <div class="share-modal-header">
                <h4>Partager cet article</h4>
                <button class="share-modal-close"><i class="fas fa-times"></i></button>
            </div>
            <div class="share-modal-body">
                <p>Partagez "<strong>${title}</strong>" avec vos amis :</p>
                <div class="share-buttons">
                    <button class="share-btn facebook" data-platform="facebook">
                        <i class="fab fa-facebook-f"></i> Facebook
                    </button>
                    <button class="share-btn twitter" data-platform="twitter">
                        <i class="fab fa-twitter"></i> Twitter
                    </button>
                    <button class="share-btn pinterest" data-platform="pinterest">
                        <i class="fab fa-pinterest-p"></i> Pinterest
                    </button>
                    <button class="share-btn linkedin" data-platform="linkedin">
                        <i class="fab fa-linkedin-in"></i> LinkedIn
                    </button>
                    <button class="share-btn whatsapp" data-platform="whatsapp">
                        <i class="fab fa-whatsapp"></i> WhatsApp
                    </button>
                    <button class="share-btn email" data-platform="email">
                        <i class="far fa-envelope"></i> Email
                    </button>
                </div>
                <div class="share-link">
                    <input type="text" value="${url}" readonly id="shareLinkInput">
                    <button class="btn-copy-link" data-clipboard-target="#shareLinkInput">
                        <i class="far fa-copy"></i> Copier
                    </button>
                </div>
            </div>
        </div>
    `;

  document.body.appendChild(shareModal);
  document.body.style.overflow = "hidden";

  // Initialiser les boutons de partage
  const shareBtns = shareModal.querySelectorAll(".share-btn");
  shareBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      const platform = this.getAttribute("data-platform");
      shareOnPlatform(platform, title, url);
    });
  });

  // Copier le lien
  const copyBtn = shareModal.querySelector(".btn-copy-link");
  const linkInput = shareModal.querySelector("#shareLinkInput");

  copyBtn.addEventListener("click", function () {
    linkInput.select();
    linkInput.setSelectionRange(0, 99999); // Pour mobile

    try {
      navigator.clipboard.writeText(linkInput.value).then(() => {
        const originalHTML = this.innerHTML;
        this.innerHTML = '<i class="fas fa-check"></i> Copié !';
        this.classList.add("copied");

        setTimeout(() => {
          this.innerHTML = originalHTML;
          this.classList.remove("copied");
        }, 2000);

        showToast(
          "Lien copié",
          "Le lien a été copié dans le presse-papier",
          "success",
        );
      });
    } catch (err) {
      // Fallback pour les anciens navigateurs
      document.execCommand("copy");
      showToast(
        "Lien copié",
        "Le lien a été copié dans le presse-papier",
        "success",
      );
    }
  });

  // Fermer le modal
  const closeBtn = shareModal.querySelector(".share-modal-close");
  closeBtn.addEventListener("click", function () {
    document.body.removeChild(shareModal);
    document.body.style.overflow = "";
  });

  // Fermer en cliquant à l'extérieur
  shareModal.addEventListener("click", function (e) {
    if (e.target === shareModal) {
      document.body.removeChild(shareModal);
      document.body.style.overflow = "";
    }
  });

  // Fermer avec Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.querySelector(".share-modal")) {
      document.body.removeChild(shareModal);
      document.body.style.overflow = "";
    }
  });
}

function shareOnPlatform(platform, title, url) {
  const encodedTitle = encodeURIComponent(title);
  const encodedUrl = encodeURIComponent(url);
  const text = encodeURIComponent(
    `${title} - Découvrez cet article sur Saveur Authentique`,
  );

  let shareUrl = "";

  switch (platform) {
    case "facebook":
      shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
      break;
    case "twitter":
      shareUrl = `https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}`;
      break;
    case "pinterest":
      const image = encodeURIComponent(
        document.querySelector('meta[property="og:image"]')?.content || "",
      );
      shareUrl = `https://pinterest.com/pin/create/button/?url=${encodedUrl}&media=${image}&description=${text}`;
      break;
    case "linkedin":
      shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
      break;
    case "whatsapp":
      shareUrl = `https://wa.me/?text=${text}%20${encodedUrl}`;
      break;
    case "email":
      shareUrl = `mailto:?subject=${encodedTitle}&body=${text}%0A%0A${encodedUrl}`;
      break;
  }

  if (shareUrl) {
    if (platform === "email") {
      window.location.href = shareUrl;
    } else {
      window.open(shareUrl, "_blank", "width=600,height=400");
    }

    showToast("Partage", `Article partagé sur ${platform}`, "success");
  }
}

// ================= COMMENTAIRES =================
function initComments() {
  const commentForm = document.getElementById("commentForm");
  const commentsContainer = document.getElementById("commentsContainer");

  if (!commentForm || !commentsContainer) return;

  // Charger les commentaires existants
  loadComments();

  // Soumission du formulaire
  commentForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = this.querySelector("#commentName").value.trim();
    const email = this.querySelector("#commentEmail").value.trim();
    const content = this.querySelector("#commentContent").value.trim();

    if (!name || !email || !content) {
      showToast("Erreur", "Veuillez remplir tous les champs", "error");
      return;
    }

    if (!isValidEmail(email)) {
      showToast("Erreur", "Veuillez entrer un email valide", "error");
      return;
    }

    // Ajouter le commentaire
    addComment(name, email, content);

    // Réinitialiser le formulaire
    this.reset();
  });

  // Validation en temps réel
  const emailInput = commentForm.querySelector("#commentEmail");
  if (emailInput) {
    emailInput.addEventListener("blur", function () {
      if (this.value && !isValidEmail(this.value)) {
        this.classList.add("error");
        showToast("Format incorrect", "L'email n'est pas valide", "error");
      } else {
        this.classList.remove("error");
      }
    });
  }
}

function loadComments() {
  const commentsContainer = document.getElementById("commentsContainer");
  if (!commentsContainer) return;

  // Simulation de commentaires
  const mockComments = [
    {
      id: 1,
      name: "Marie Laurent",
      date: "15 Mars 2024",
      content:
        "Article très intéressant ! J'ai appris beaucoup de choses sur la conservation des épices.",
      avatar: "MA",
    },
    {
      id: 2,
      name: "Thomas Dubois",
      date: "12 Mars 2024",
      content:
        "Merci pour ces conseils pratiques. Je vais les appliquer dès aujourd'hui.",
      avatar: "TD",
    },
    {
      id: 3,
      name: "Sophie Martin",
      date: "10 Mars 2024",
      content:
        "Je cherchais justement ce genre d'informations. Super article !",
      avatar: "SM",
    },
  ];

  // Charger depuis le localStorage
  const savedComments =
    JSON.parse(localStorage.getItem("saveurAuthentiqueComments")) || [];
  const allComments = [...mockComments, ...savedComments];

  // Trier par date (les plus récents d'abord)
  allComments.sort((a, b) => new Date(b.date) - new Date(a.date));

  displayComments(allComments);
}

function displayComments(comments) {
  const commentsContainer = document.getElementById("commentsContainer");
  if (!commentsContainer) return;

  if (comments.length === 0) {
    commentsContainer.innerHTML = `
            <div class="no-comments">
                <i class="far fa-comment"></i>
                <p>Soyez le premier à commenter cet article !</p>
            </div>
        `;
    return;
  }

  let html = `
        <div class="comments-count">
            <h4>${comments.length} commentaire${comments.length > 1 ? "s" : ""}</h4>
        </div>
    `;

  comments.forEach((comment) => {
    html += `
            <div class="comment" id="comment-${comment.id}">
                <div class="comment-avatar">
                    <span>${comment.avatar}</span>
                </div>
                <div class="comment-content">
                    <div class="comment-header">
                        <h5 class="comment-author">${comment.name}</h5>
                        <span class="comment-date">${comment.date}</span>
                    </div>
                    <p class="comment-text">${comment.content}</p>
                    <div class="comment-actions">
                        <button class="comment-reply" data-comment-id="${comment.id}">
                            <i class="fas fa-reply"></i> Répondre
                        </button>
                        <button class="comment-like" data-comment-id="${comment.id}">
                            <i class="far fa-thumbs-up"></i> <span class="like-count">0</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
  });

  commentsContainer.innerHTML = html;

  // Attacher les événements
  document.querySelectorAll(".comment-reply").forEach((btn) => {
    btn.addEventListener("click", function () {
      const commentId = this.getAttribute("data-comment-id");
      showReplyForm(commentId);
    });
  });

  document.querySelectorAll(".comment-like").forEach((btn) => {
    btn.addEventListener("click", function () {
      const commentId = this.getAttribute("data-comment-id");
      likeComment(commentId, this);
    });
  });
}

function addComment(name, email, content) {
  const newComment = {
    id: Date.now(),
    name: name,
    email: email,
    date: new Date().toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    content: content,
    avatar: name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase(),
  };

  // Sauvegarder dans le localStorage
  const savedComments =
    JSON.parse(localStorage.getItem("saveurAuthentiqueComments")) || [];
  savedComments.push(newComment);
  localStorage.setItem(
    "saveurAuthentiqueComments",
    JSON.stringify(savedComments),
  );

  // Recharger les commentaires
  loadComments();

  showToast(
    "Commentaire ajouté",
    "Votre commentaire a été publié avec succès",
    "success",
  );
}

function showReplyForm(commentId) {
  const commentElement = document.getElementById(`comment-${commentId}`);
  if (!commentElement) return;

  // Vérifier si un formulaire de réponse existe déjà
  let replyForm = commentElement.querySelector(".reply-form");

  if (replyForm) {
    replyForm.remove();
    return;
  }

  // Créer le formulaire de réponse
  replyForm = document.createElement("div");
  replyForm.className = "reply-form";
  replyForm.innerHTML = `
        <form class="comment-form">
            <div class="form-group">
                <input type="text" placeholder="Votre nom" required>
            </div>
            <div class="form-group">
                <input type="email" placeholder="Votre email" required>
            </div>
            <div class="form-group">
                <textarea placeholder="Votre réponse..." rows="3" required></textarea>
            </div>
            <div class="form-actions">
                <button type="submit" class="btn-primary">Publier la réponse</button>
                <button type="button" class="btn-secondary cancel-reply">Annuler</button>
            </div>
        </form>
    `;

  commentElement.appendChild(replyForm);

  // Focus sur le textarea
  const textarea = replyForm.querySelector("textarea");
  textarea.focus();

  // Annuler la réponse
  const cancelBtn = replyForm.querySelector(".cancel-reply");
  cancelBtn.addEventListener("click", function () {
    replyForm.remove();
  });

  // Soumission du formulaire
  const form = replyForm.querySelector(".comment-form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = this.querySelector('input[type="text"]').value.trim();
    const email = this.querySelector('input[type="email"]').value.trim();
    const content = this.querySelector("textarea").value.trim();

    if (!name || !email || !content) {
      showToast("Erreur", "Veuillez remplir tous les champs", "error");
      return;
    }

    // Ici, vous pourriez enregistrer la réponse dans une base de données
    showToast("Réponse publiée", "Votre réponse a été ajoutée", "success");
    replyForm.remove();
  });
}

function likeComment(commentId, button) {
  const likeCount = button.querySelector(".like-count");
  let count = parseInt(likeCount.textContent) || 0;

  // Vérifier si l'utilisateur a déjà liké
  const hasLiked = button.classList.contains("liked");

  if (hasLiked) {
    count--;
    button.classList.remove("liked");
    button.querySelector("i").classList.remove("fas");
    button.querySelector("i").classList.add("far");
  } else {
    count++;
    button.classList.add("liked");
    button.querySelector("i").classList.remove("far");
    button.querySelector("i").classList.add("fas");
  }

  likeCount.textContent = count;

  // Sauvegarder dans le localStorage
  const likes =
    JSON.parse(localStorage.getItem("saveurAuthentiqueCommentLikes")) || {};
  likes[commentId] = !hasLiked;
  localStorage.setItem("saveurAuthentiqueCommentLikes", JSON.stringify(likes));
}

function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}
