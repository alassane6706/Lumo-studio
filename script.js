const menuBtn = document.getElementById("menu-btn");
const nav = document.getElementById("nav");

function setMenuState(isOpen) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle("active", isOpen);
    menuBtn.classList.toggle("is-open", isOpen);
    menuBtn.setAttribute("aria-expanded", String(isOpen));
}

// Menu mobile
if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
        const isOpen = !nav.classList.contains("active");
        setMenuState(isOpen);
    });

    nav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            setMenuState(false);
        });
    });
}

// Apparition des éléments au défilement
const revealElements = document.querySelectorAll(
    ".section, .skill-card, .project-card, .contact-section"
);

revealElements.forEach(element => {
    element.classList.add("reveal");
});

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12
});

revealElements.forEach(element => observer.observe(element));

// Filtrage des projets
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        const filter = button.dataset.filter;

        projectCards.forEach(card => {
            const shouldShow = filter === "all" || card.dataset.category === filter;
            card.classList.toggle("hidden", !shouldShow);

            if (shouldShow) {
                card.classList.add("visible");
                observer.unobserve(card);
            }
        });
    });
});

// Fenêtre détails projet
const modal = document.getElementById("project-modal");
const closeModal = document.getElementById("modal-close");
const modalImage = document.getElementById("modal-image");
const modalTitle = document.getElementById("modal-title");
const modalRole = document.getElementById("modal-role");
const modalYear = document.getElementById("modal-year");
const modalDescription = document.getElementById("modal-description");
const modalTools = document.getElementById("modal-tools");
const modalActionLink = document.getElementById("modal-action-link");

function openProjectModal(card) {
    if (!modal) return;
    if (modalImage) {
        modalImage.src = card.dataset.image || "";
        modalImage.alt = card.dataset.title || "Présentation du projet";
    }
    if (modalTitle) modalTitle.textContent = card.dataset.title || "";
    if (modalRole) {
        modalRole.textContent = card.dataset.role ? `Rôle : ${card.dataset.role}` : "";
        modalRole.style.display = card.dataset.role ? "" : "none";
    }
    if (modalYear) {
        modalYear.textContent = card.dataset.year ? `Année : ${card.dataset.year}` : "";
        modalYear.style.display = card.dataset.year ? "" : "none";
    }
    if (modalDescription) modalDescription.textContent = card.dataset.description || "";
    if (modalTools) {
        modalTools.textContent = card.dataset.tools ? "Outils : " + card.dataset.tools : "";
    }
    if (modalActionLink) {
        modalActionLink.href = card.dataset.actionUrl || "#contact";
        modalActionLink.textContent = card.dataset.actionLabel || "Discuter d'un projet similaire ↗";
        modalActionLink.onclick = () => {
            closeProjectModal();
        };
    }
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove("active");
    document.body.style.overflow = "";
}

projectCards.forEach(card => {
    card.addEventListener("click", () => openProjectModal(card));
});

if (closeModal) {
    closeModal.addEventListener("click", closeProjectModal);
}

if (modal) {
    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closeProjectModal();
        }
    });
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeProjectModal();
        setMenuState(false);
        setAdminPanelState(false);
    }
    if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "a") {
        event.preventDefault();
        setAdminPanelState(Boolean(adminPanel?.hidden));
    }
});

// Copie rapide de l'adresse e-mail
const copyEmailBtn = document.getElementById("copy-email-btn");
const emailText = document.getElementById("email-text");

if (copyEmailBtn && emailText) {
    let copyTimeout;

    copyEmailBtn.addEventListener("click", async () => {
        const emailValue = emailText.textContent.trim();

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(emailValue);
            } else {
                const tempInput = document.createElement("input");
                tempInput.value = emailValue;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand("copy");
                document.body.removeChild(tempInput);
            }

            copyEmailBtn.textContent = "Copié !";
            copyEmailBtn.classList.add("is-copied");

            clearTimeout(copyTimeout);
            copyTimeout = setTimeout(() => {
                copyEmailBtn.textContent = "Copier";
                copyEmailBtn.classList.remove("is-copied");
            }, 2000);
        } catch (err) {
            copyEmailBtn.textContent = "Erreur";
            clearTimeout(copyTimeout);
            copyTimeout = setTimeout(() => {
                copyEmailBtn.textContent = "Copier";
            }, 2000);
        }
    });
}

// Envoi du message vers WhatsApp
const contactForm = document.getElementById("contact-form");

if (contactForm) {
    let statusMessage = contactForm.querySelector(".form-status");

    if (!statusMessage) {
        statusMessage = document.createElement("p");
        statusMessage.className = "form-status";
        statusMessage.setAttribute("role", "status");
        statusMessage.setAttribute("aria-live", "polite");
        contactForm.appendChild(statusMessage);
    }

    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const nom = document.getElementById("nom")?.value.trim() || "";
        const email = document.getElementById("email")?.value.trim() || "";
        const sujet = document.getElementById("sujet")?.value.trim() || "";
        const message = document.getElementById("message")?.value.trim() || "";

        if (!nom || !email || !sujet || !message) {
            statusMessage.textContent = "Merci de remplir tous les champs avant d'envoyer.";
            statusMessage.className = "form-status is-error is-visible";
            return;
        }

        const telephone = "221784339910";

        const texte = [
            "Bonjour !",
            "",
            `Nom : ${nom}`,
            `Email : ${email}`,
            `Sujet : ${sujet}`,
            "",
            "Message :",
            message
        ].join("\n");

        const url = `https://wa.me/${telephone}?text=${encodeURIComponent(texte)}`;
        window.open(url, "_blank", "noopener,noreferrer");

        statusMessage.textContent =
            "Ton message WhatsApp est prêt ! Si l'onglet ne s'est pas ouvert, vérifie ton bloqueur de fenêtres pop-up.";
        statusMessage.className = "form-status is-success is-visible";

        contactForm.reset();
    });
}

// ===== MENU ADMINISTRATEUR (MOT DE PASSE + EXPLORATEUR FICHIER + AJOUT / SUPPRESSION + EXPORT JSON) =====
const STORAGE_KEY = "portfolio_custom_projects_v1";
const DELETED_IDS_KEY = "portfolio_deleted_default_ids_v1";
const ADMIN_PASSWORD = "lumo2026"; // Change ce mot de passe selon ton choix

const CATEGORY_LABELS = {
    web: "DÉVELOPPEMENT WEB",
    design: "GRAPHISME · IDENTITÉ VISUELLE",
    communication: "COMMUNICATION DIGITALE",
    audiovisuel: "AUDIOVISUEL · MONTAGE"
};

let isAdminUnlocked = false;
let selectedProjectImageDataUrl = "";

const openAdminBtn = document.getElementById("open-admin-btn");
const closeAdminBtn = document.getElementById("close-admin-btn");
const adminPanel = document.getElementById("admin-panel");
const adminLockBox = document.getElementById("admin-lock-box");
const adminUnlockedContent = document.getElementById("admin-unlocked-content");
const adminAuthForm = document.getElementById("admin-auth-form");
const adminPasswordInput = document.getElementById("admin-password-input");
const adminAuthError = document.getElementById("admin-auth-error");
const lockAdminBtn = document.getElementById("lock-admin-btn");
const exportJsonBtn = document.getElementById("export-json-btn");
const adminForm = document.getElementById("admin-project-form");
const adminImageFileInput = document.getElementById("admin-image-file");
const adminChooseFileBtn = document.getElementById("admin-choose-file-btn");
const adminImagePreview = document.getElementById("admin-image-preview");
const adminFileName = document.getElementById("admin-file-name");
const adminProjectsList = document.getElementById("admin-projects-list");
const resetProjectsBtn = document.getElementById("reset-projects-btn");
const projectsGrid = document.querySelector(".projects-grid");

const TRASH_ICON_SVG = `
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 6h18"/>
        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
    </svg>
`;

if (adminChooseFileBtn && adminImageFileInput) {
    adminChooseFileBtn.addEventListener("click", () => {
        adminImageFileInput.click();
    });
}

if (adminImageFileInput) {
    adminImageFileInput.addEventListener("change", () => {
        const file = adminImageFileInput.files?.[0];
        if (!file) {
            selectedProjectImageDataUrl = "";
            if (adminFileName) adminFileName.textContent = "Aucun fichier sélectionné";
            if (adminImagePreview) {
                adminImagePreview.src = "";
                adminImagePreview.hidden = true;
            }
            return;
        }

        if (adminFileName) {
            adminFileName.textContent = file.name;
        }

        const reader = new FileReader();
        reader.onload = () => {
            selectedProjectImageDataUrl = typeof reader.result === "string" ? reader.result : "";
            if (adminImagePreview && selectedProjectImageDataUrl) {
                adminImagePreview.src = selectedProjectImageDataUrl;
                adminImagePreview.hidden = false;
            }
        };
        reader.readAsDataURL(file);
    });
}

function syncAdminLockUI() {
    if (!adminLockBox || !adminUnlockedContent) return;
    adminLockBox.hidden = isAdminUnlocked;
    adminUnlockedContent.hidden = !isAdminUnlocked;
    if (!isAdminUnlocked && adminAuthError) {
        adminAuthError.hidden = true;
    }
}

function getCustomProjects() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
        return [];
    }
}

function saveCustomProjects(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function getDeletedDefaultIds() {
    try {
        return JSON.parse(localStorage.getItem(DELETED_IDS_KEY) || "[]");
    } catch {
        return [];
    }
}

function saveDeletedDefaultIds(ids) {
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(ids));
}

function getActiveFilter() {
    const activeBtn = document.querySelector(".filter-btn.active");
    return activeBtn ? activeBtn.dataset.filter : "all";
}

function createProjectCardElement(project, isCustom = false) {
    const article = document.createElement("article");
    article.className = "project-card reveal visible";
    article.dataset.category = project.category || "design";
    article.dataset.title = project.title || "";
    article.dataset.role = project.role || "";
    article.dataset.year = project.year || "";
    article.dataset.description = project.description || "";
    article.dataset.image = project.image || "";
    article.dataset.tools = project.tools || "";
    article.dataset.actionLabel = "Discuter d'un projet similaire ↗";
    article.dataset.actionUrl = "#contact";
    if (isCustom) {
        article.dataset.customId = project.id;
    }

    const imageDiv = document.createElement("div");
    imageDiv.className = "project-image";

    const img = document.createElement("img");
    img.src = project.image || "";
    img.alt = project.title || "Aperçu du projet";

    const overlay = document.createElement("span");
    overlay.className = "project-overlay";
    overlay.textContent = "Voir le projet ↗";

    imageDiv.appendChild(img);
    imageDiv.appendChild(overlay);

    const infoDiv = document.createElement("div");
    infoDiv.className = "project-info";

    const badge = document.createElement("span");
    badge.textContent =
        project.badge ||
        CATEGORY_LABELS[project.category] ||
        "CRÉATION DIGITALE";

    const titleEl = document.createElement("h3");
    titleEl.textContent = `${project.title || "Projet"} ↗`;

    infoDiv.appendChild(badge);
    infoDiv.appendChild(titleEl);

    article.appendChild(imageDiv);
    article.appendChild(infoDiv);

    article.addEventListener("click", () => openProjectModal(article));

    return article;
}

function applyCurrentFilter() {
    const filter = getActiveFilter();
    document.querySelectorAll(".project-card").forEach(card => {
        const shouldShow = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !shouldShow);
        if (shouldShow) {
            card.classList.add("visible");
        }
    });
}

function collectCurrentProjectsData() {
    if (!projectsGrid) return [];
    const visibleCards = Array.from(projectsGrid.querySelectorAll(".project-card")).filter(
        card => card.style.display !== "none"
    );

    return visibleCards.map((card, idx) => ({
        id: card.dataset.customId || `project-${idx + 1}`,
        title: card.dataset.title || "",
        category: card.dataset.category || "",
        role: card.dataset.role || "",
        year: card.dataset.year || "",
        image: card.dataset.image || "",
        tools: card.dataset.tools || "",
        description: card.dataset.description || ""
    }));
}

function rpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63() {
    if (!projectsGrid) return;

    projectsGrid.querySelectorAll('.project-card[data-custom-id]').forEach(el => el.remove());

    const deletedDefaultIds = getDeletedDefaultIds();
    const defaultCards = Array.from(projectsGrid.querySelectorAll(".project-card:not([data-custom-id])"));

    defaultCards.forEach((card, index) => {
        const defaultId = `default-${index}`;
        card.dataset.defaultId = defaultId;
        const isDeleted = deletedDefaultIds.includes(defaultId);
        card.style.display = isDeleted ? "none" : "";
    });

    const customProjects = getCustomProjects();
    customProjects.forEach(project => {
        const cardEl = createProjectCardElement(project, true);
        projectsGrid.appendChild(cardEl);
    });

    applyCurrentFilter();

    if (!adminProjectsList) return;
    adminProjectsList.innerHTML = "";

    defaultCards.forEach(card => {
        const defaultId = card.dataset.defaultId;
        if (deletedDefaultIds.includes(defaultId)) return;

        const row = document.createElement("div");
        row.className = "admin-project-item";

        const meta = document.createElement("div");
        meta.className = "admin-project-meta";
        meta.innerHTML = `<strong>${card.dataset.title || "Projet"}</strong><span>${card.dataset.category || ""}</span>`;

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "admin-delete-btn";
        delBtn.innerHTML = `${TRASH_ICON_SVG}<span>Supprimer</span>`;
        delBtn.addEventListener("click", () => {
            const updated = [...getDeletedDefaultIds(), defaultId];
            saveDeletedDefaultIds(updated);
            rpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63();
        });

        row.appendChild(meta);
        row.appendChild(delBtn);
        adminProjectsList.appendChild(row);
    });

    customProjects.forEach(project => {
        const row = document.createElement("div");
        row.className = "admin-project-item";

        const meta = document.createElement("div");
        meta.className = "admin-project-meta";
        meta.innerHTML = `<strong>${project.title}</strong><span>${project.category} · ajouté</span>`;

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "admin-delete-btn";
        delBtn.innerHTML = `${TRASH_ICON_SVG}<span>Supprimer</span>`;
        delBtn.addEventListener("click", () => {
            const remaining = getCustomProjects().filter(item => item.id !== project.id);
            saveCustomProjects(remaining);
            rpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63();
        });

        row.appendChild(meta);
        row.appendChild(delBtn);
        adminProjectsList.appendChild(row);
    });
}

function setAdminPanelState(isOpen) {
    if (!adminPanel) return;
    adminPanel.hidden = !isOpen;
    syncAdminLockUI();
    if (isOpen) {
        if (isAdminUnlocked) {
            rpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63();
        } else {
            adminPasswordInput?.focus();
        }
    }
}

if (adminAuthForm) {
    adminAuthForm.addEventListener("submit", event => {
        event.preventDefault();
        const entered = adminPasswordInput?.value || "";
        if (entered === ADMIN_PASSWORD) {
            isAdminUnlocked = true;
            if (adminPasswordInput) adminPasswordInput.value = "";
            if (adminAuthError) adminAuthError.hidden = true;
            syncAdminLockUI();
            rpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63();
        } else if (adminAuthError) {
            adminAuthError.hidden = false;
            adminPasswordInput?.select();
        }
    });
}

if (lockAdminBtn) {
    lockAdminBtn.addEventListener("click", () => {
        isAdminUnlocked = false;
        syncAdminLockUI();
        adminPasswordInput?.focus();
    });
}

if (exportJsonBtn) {
    exportJsonBtn.addEventListener("click", () => {
        const data = collectCurrentProjectsData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "projets-portfolio.json";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    });
}

if (openAdminBtn) {
    openAdminBtn.addEventListener("click", () => setAdminPanelState(true));
}

if (closeAdminBtn) {
    closeAdminBtn.addEventListener("click", () => setAdminPanelState(false));
}

if (adminForm) {
    adminForm.addEventListener("submit", event => {
        event.preventDefault();
        if (!isAdminUnlocked) return;

        const title = document.getElementById("admin-title")?.value.trim() || "";
        const category = document.getElementById("admin-category")?.value || "web";
        const badge = document.getElementById("admin-badge")?.value.trim() || "";
        const role = document.getElementById("admin-role")?.value.trim() || "";
        const year = document.getElementById("admin-year")?.value.trim() || "2026";
        const image = selectedProjectImageDataUrl;
        const tools = document.getElementById("admin-tools")?.value.trim() || "";
        const description = document.getElementById("admin-description")?.value.trim() || "";

        if (!title || !image || !description) return;

        const newProject = {
            id: `custom-${Date.now()}`,
            title,
            category,
            badge,
            role,
            year,
            image,
            tools,
            description
        };

        const updated = [...getCustomProjects(), newProject];
        saveCustomProjects(updated);
        rpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63();

        adminForm.reset();
        selectedProjectImageDataUrl = "";
        if (adminFileName) adminFileName.textContent = "Aucun fichier sélectionné";
        if (adminImagePreview) {
            adminImagePreview.src = "";
            adminImagePreview.hidden = true;
        }
        const yearInput = document.getElementById("admin-year");
        if (yearInput) yearInput.value = "2026";
    });
}

if (resetProjectsBtn) {
    resetProjectsBtn.addEventListener("click", () => {
        if (!isAdminUnlocked) return;
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(DELETED_IDS_KEY);
        rpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63();
    });
}

rpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63();
