/* =========================================================
   Portfolio — Alassane Ndiaye
   - Les 4 projets de base sont dans index.html
   - Les projets ajoutés viennent de projets.json (visibles par tous)
   - Le mode admin prépare un nouveau projets.json à publier sur GitHub
   ========================================================= */

/* ---------- Utilitaires ---------- */
const $ = (id) => document.getElementById(id);

/* ---------- Menu mobile ---------- */
const menuBtn = $("menu-btn");
const nav = $("nav");

function setMenuState(isOpen) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle("active", isOpen);
    menuBtn.classList.toggle("is-open", isOpen);
    menuBtn.setAttribute("aria-expanded", String(isOpen));
}

if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => setMenuState(!nav.classList.contains("active")));
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenuState(false)));
}

/* ---------- Apparition au défilement ---------- */
const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 })
    : null;

function observeReveal(element) {
    element.classList.add("reveal");
    if (revealObserver) {
        revealObserver.observe(element);
    } else {
        element.classList.add("visible");
    }
}

document.querySelectorAll(".section, .skill-card, .project-card, .contact-section").forEach(observeReveal);

/* ---------- Projets : filtres ---------- */
const projectsGrid = document.querySelector(".projects-grid");
const filterButtons = document.querySelectorAll(".filter-btn");

function getActiveFilter() {
    const activeBtn = document.querySelector(".filter-btn.active");
    return activeBtn ? activeBtn.dataset.filter : "all";
}

function applyCurrentFilter() {
    const filter = getActiveFilter();
    document.querySelectorAll(".project-card").forEach(card => {
        const show = filter === "all" ||
            (filter === "recent" ? card.dataset.recent === "true" : card.dataset.category === filter);
        card.classList.toggle("hidden", !show);
        if (show) card.classList.add("visible");
    });
}

filterButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(button.classList.contains("active")));
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        });
        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");
        applyCurrentFilter();
    });
});

/* ---------- Fenêtre de détails (accessible) ---------- */
const modal = $("project-modal");
const closeModalBtn = $("modal-close");
const modalImage = $("modal-image");
const modalTitle = $("modal-title");
const modalRole = $("modal-role");
const modalYear = $("modal-year");
const modalDescription = $("modal-description");
const modalTools = $("modal-tools");
const modalActionLink = $("modal-action-link");
let lastFocusedCard = null;

function openProjectModal(card) {
    if (!modal) return;
    lastFocusedCard = card;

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
    if (modalTools) modalTools.textContent = card.dataset.tools ? `Outils : ${card.dataset.tools}` : "";
    if (modalActionLink) {
        modalActionLink.href = card.dataset.actionUrl || "#contact";
        modalActionLink.textContent = card.dataset.actionLabel || "Discuter d'un projet similaire ↗";
        modalActionLink.onclick = () => closeProjectModal(false);
    }

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeModalBtn?.focus();
}

function closeProjectModal(restoreFocus = true) {
    if (!modal || !modal.classList.contains("active")) return;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (restoreFocus && lastFocusedCard) lastFocusedCard.focus();
}

closeModalBtn?.addEventListener("click", () => closeProjectModal());
modal?.addEventListener("click", event => {
    if (event.target === modal) closeProjectModal();
});

// Garde le focus dans la fenêtre ouverte
modal?.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;
    const focusables = modal.querySelectorAll("a[href], button:not([disabled])");
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
});

// Clic / clavier sur les cartes (délégation : marche aussi pour les cartes ajoutées)
function makeCardAccessible(card) {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Voir le projet : ${card.dataset.title || ""}`);
}

document.querySelectorAll(".project-card").forEach(makeCardAccessible);

projectsGrid?.addEventListener("click", event => {
    const card = event.target.closest(".project-card");
    if (card) openProjectModal(card);
});

projectsGrid?.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const card = event.target.closest(".project-card");
    if (card && event.target === card) {
        event.preventDefault();
        openProjectModal(card);
    }
});

/* ---------- Clavier global ---------- */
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

/* ---------- Copie de l'e-mail ---------- */
const copyEmailBtn = $("copy-email-btn");
const emailText = $("email-text");

if (copyEmailBtn && emailText) {
    let copyTimeout;

    const flash = (label, copied) => {
        copyEmailBtn.textContent = label;
        copyEmailBtn.classList.toggle("is-copied", copied);
        clearTimeout(copyTimeout);
        copyTimeout = setTimeout(() => {
            copyEmailBtn.textContent = "Copier";
            copyEmailBtn.classList.remove("is-copied");
        }, 2000);
    };

    copyEmailBtn.addEventListener("click", async () => {
        const value = emailText.textContent.trim();
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(value);
            } else {
                const temp = document.createElement("input");
                temp.value = value;
                document.body.appendChild(temp);
                temp.select();
                document.execCommand("copy");
                temp.remove();
            }
            flash("Copié !", true);
        } catch {
            flash("Erreur", false);
        }
    });
}

/* ---------- Formulaire de contact → WhatsApp ---------- */
const WHATSAPP_NUMBER = "221784339910";
const contactForm = $("contact-form");

if (contactForm) {
    let statusMessage = contactForm.querySelector(".form-status");
    if (!statusMessage) {
        statusMessage = document.createElement("p");
        statusMessage.className = "form-status";
        statusMessage.setAttribute("role", "status");
        statusMessage.setAttribute("aria-live", "polite");
        contactForm.appendChild(statusMessage);
    }

    const showStatus = (text, type) => {
        statusMessage.textContent = text;
        statusMessage.className = `form-status is-${type} is-visible`;
    };

    contactForm.addEventListener("submit", event => {
        event.preventDefault();

        const nom = $("nom")?.value.trim() || "";
        const email = $("email")?.value.trim() || "";
        const sujet = $("sujet")?.value.trim() || "";
        const message = $("message")?.value.trim() || "";

        if (!nom || !email || !sujet || !message) {
            showStatus("Merci de remplir tous les champs avant d'envoyer.", "error");
            return;
        }

        const texte = [
            "Bonjour !", "",
            `Nom : ${nom}`,
            `Email : ${email}`,
            `Sujet : ${sujet}`, "",
            "Message :", message
        ].join("\n");

        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texte)}`, "_blank", "noopener,noreferrer");
        showStatus("Ton message WhatsApp est prêt ! Si l'onglet ne s'est pas ouvert, vérifie ton bloqueur de pop-up.", "success");
        contactForm.reset();
    });
}

/* =========================================================
   PROJETS AJOUTÉS (projets.json) + MODE ADMIN
   ========================================================= */
const DRAFT_KEY = "portfolio_projects_draft_v2";
// SHA-256 du mot de passe (le mot de passe lui-même n'est plus dans le code).
// Pour le changer : voir le fichier LISEZMOI.txt
const ADMIN_PASSWORD_HASH = "8f9123984dc7d83c75cb0de47bd0820b501e297cde9f31e9b808ff9b2fc7ae32";

const CATEGORY_LABELS = {
    web: "DÉVELOPPEMENT WEB",
    design: "GRAPHISME",
    identite: "IDENTITÉ VISUELLE · BRANDING",
    communication: "COMMUNICATION DIGITALE",
    audiovisuel: "AUDIOVISUEL · MONTAGE",
    publicite: "PUBLICITÉ · SUPPORTS",
    experimental: "PROJET PERSONNEL · EXPÉRIMENTAL"
};

let isAdminUnlocked = false;
let selectedImageDataUrl = "";
let publishedProjects = [];   // contenu de projets.json (public)
let customProjects = [];      // liste affichée (= brouillon admin s'il existe, sinon public)

const openAdminBtn = $("open-admin-btn");
const closeAdminBtn = $("close-admin-btn");
const adminPanel = $("admin-panel");
const adminLockBox = $("admin-lock-box");
const adminUnlockedContent = $("admin-unlocked-content");
const adminAuthForm = $("admin-auth-form");
const adminPasswordInput = $("admin-password-input");
const adminAuthError = $("admin-auth-error");
const lockAdminBtn = $("lock-admin-btn");
const exportJsonBtn = $("export-json-btn");
const adminForm = $("admin-project-form");
const adminImageFileInput = $("admin-image-file");
const adminChooseFileBtn = $("admin-choose-file-btn");
const adminImagePreview = $("admin-image-preview");
const adminFileName = $("admin-file-name");
const adminProjectsList = $("admin-projects-list");
const resetProjectsBtn = $("reset-projects-btn");
const adminStatus = $("admin-status");

const TRASH_ICON_SVG = `
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
    </svg>`;

function setAdminStatus(text, type = "info") {
    if (!adminStatus) return;
    adminStatus.textContent = text;
    adminStatus.dataset.type = type;
    adminStatus.hidden = !text;
}

/* Données ------------------------------------------------ */
function isSafeImageSrc(src) {
    return typeof src === "string" && (/^data:image\/(png|jpe?g|webp|gif);base64,/.test(src) || /^(images\/|https:\/\/)/.test(src));
}

function sanitizeProject(raw) {
    if (!raw || typeof raw !== "object") return null;
    const project = {
        id: String(raw.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
        title: String(raw.title || "").slice(0, 120),
        category: CATEGORY_LABELS[raw.category] ? raw.category : "design",
        recent: raw.recent !== false,
        badge: String(raw.badge || "").slice(0, 80),
        role: String(raw.role || "").slice(0, 120),
        year: String(raw.year || "").slice(0, 10),
        image: isSafeImageSrc(raw.image) ? raw.image : "",
        tools: String(raw.tools || "").slice(0, 200),
        description: String(raw.description || "").slice(0, 1200)
    };
    return project.title && project.image ? project : null;
}

function readDraft() {
    try {
        const stored = localStorage.getItem(DRAFT_KEY);
        if (!stored) return null;
        return JSON.parse(stored).map(sanitizeProject).filter(Boolean);
    } catch {
        return null;
    }
}

function saveDraft(list) {
    try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(list));
        return true;
    } catch {
        setAdminStatus("Espace de stockage plein : exporte projets.json puis clique sur « Réinitialiser le brouillon ».", "error");
        return false;
    }
}

/* Rendu des cartes --------------------------------------- */
function createProjectCard(project) {
    const article = document.createElement("article");
    article.className = "project-card reveal visible";
    Object.assign(article.dataset, {
        custom: "true",
        customId: project.id,
        category: project.category,
        recent: String(project.recent !== false),
        title: project.title,
        role: project.role,
        year: project.year,
        description: project.description,
        image: project.image,
        tools: project.tools,
        actionLabel: "Discuter d'un projet similaire ↗",
        actionUrl: "#contact"
    });

    const imageDiv = document.createElement("div");
    imageDiv.className = "project-image";
    const img = document.createElement("img");
    img.src = project.image;
    img.alt = `Aperçu du projet ${project.title}`;
    img.loading = "lazy";
    img.decoding = "async";
    const overlay = document.createElement("span");
    overlay.className = "project-overlay";
    overlay.textContent = "Voir le projet ↗";
    imageDiv.append(img, overlay);

    const info = document.createElement("div");
    info.className = "project-info";
    const badge = document.createElement("span");
    badge.textContent = project.badge || CATEGORY_LABELS[project.category] || "CRÉATION DIGITALE";
    const title = document.createElement("h3");
    title.textContent = `${project.title} ↗`;
    info.append(badge, title);

    article.append(imageDiv, info);
    makeCardAccessible(article);
    return article;
}

function renderCustomProjects() {
    if (!projectsGrid) return;
    projectsGrid.querySelectorAll('.project-card[data-custom="true"]').forEach(el => el.remove());
    customProjects.forEach(project => projectsGrid.appendChild(createProjectCard(project)));
    applyCurrentFilter();
    renderAdminList();
}

function renderAdminList() {
    if (!adminProjectsList) return;
    adminProjectsList.textContent = "";

    // Projets de base (dans index.html) : lecture seule
    projectsGrid?.querySelectorAll('.project-card:not([data-custom="true"])').forEach(card => {
        adminProjectsList.appendChild(buildAdminRow(card.dataset.title, `${card.dataset.category} · dans index.html`, null));
    });

    customProjects.forEach(project => {
        adminProjectsList.appendChild(buildAdminRow(project.title, `${project.category} · projets.json`, () => {
            customProjects = customProjects.filter(item => item.id !== project.id);
            if (saveDraft(customProjects)) setAdminStatus("Projet supprimé du brouillon. Exporte projets.json pour publier.", "info");
            renderCustomProjects();
        }));
    });
}

function buildAdminRow(title, subtitle, onDelete) {
    const row = document.createElement("div");
    row.className = "admin-project-item";

    const meta = document.createElement("div");
    meta.className = "admin-project-meta";
    const strong = document.createElement("strong");
    strong.textContent = title || "Projet";
    const span = document.createElement("span");
    span.textContent = subtitle;
    meta.append(strong, span);
    row.appendChild(meta);

    if (onDelete) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "admin-delete-btn";
        del.innerHTML = `${TRASH_ICON_SVG}<span>Supprimer</span>`;
        del.addEventListener("click", onDelete);
        row.appendChild(del);
    }
    return row;
}

/* Chargement de projets.json ----------------------------- */
async function loadPublishedProjects() {
    try {
        // En ouvrant le fichier directement (file://), le navigateur bloque la lecture de projets.json.
        // On évite alors la requête : ouvre le site via Live Server ou http://localhost/ pour voir ces projets.
        if (location.protocol === "file:") throw new Error("file-protocol");
        const response = await fetch("projets.json", { cache: "no-cache" });
        if (!response.ok) throw new Error(response.status);
        const data = await response.json();
        publishedProjects = (Array.isArray(data) ? data : []).map(sanitizeProject).filter(Boolean);
    } catch {
        publishedProjects = []; // fichier absent ou ouvert en local : on ignore
    }
    customProjects = readDraft() ?? [...publishedProjects];
    renderCustomProjects();
}

/* Image : compression avant stockage --------------------- */
function compressImage(file, maxSize = 1000, quality = 0.82) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("lecture"));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error("image"));
            img.onload = () => {
                const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(img.width * ratio);
                canvas.height = Math.round(img.height * ratio);
                const ctx = canvas.getContext("2d");
                ctx.fillStyle = "#111113";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", quality));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function resetImagePicker() {
    selectedImageDataUrl = "";
    if (adminImageFileInput) adminImageFileInput.value = "";
    if (adminFileName) adminFileName.textContent = "Aucun fichier sélectionné";
    if (adminImagePreview) {
        adminImagePreview.src = "";
        adminImagePreview.hidden = true;
    }
}

adminChooseFileBtn?.addEventListener("click", () => adminImageFileInput?.click());

adminImageFileInput?.addEventListener("change", async () => {
    const file = adminImageFileInput.files?.[0];
    if (!file) return resetImagePicker();

    if (adminFileName) adminFileName.textContent = file.name;
    try {
        selectedImageDataUrl = await compressImage(file);
        if (adminImagePreview) {
            adminImagePreview.src = selectedImageDataUrl;
            adminImagePreview.hidden = false;
        }
    } catch {
        resetImagePicker();
        setAdminStatus("Impossible de lire cette image. Essaie un fichier JPG, PNG ou WebP.", "error");
    }
});

/* Panneau admin ------------------------------------------ */
function syncAdminLockUI() {
    if (!adminLockBox || !adminUnlockedContent) return;
    adminLockBox.hidden = isAdminUnlocked;
    adminUnlockedContent.hidden = !isAdminUnlocked;
    if (!isAdminUnlocked && adminAuthError) adminAuthError.hidden = true;
}

function setAdminPanelState(isOpen) {
    if (!adminPanel) return;
    adminPanel.hidden = !isOpen;
    syncAdminLockUI();
    if (isOpen) {
        if (isAdminUnlocked) renderAdminList();
        else adminPasswordInput?.focus();
    }
}

async function sha256(text) {
    if (!(window.crypto && crypto.subtle)) throw new Error("no-crypto");
    const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}

adminAuthForm?.addEventListener("submit", async event => {
    event.preventDefault();
    const entered = adminPasswordInput?.value || "";
    try {
        const ok = (await sha256(entered)) === ADMIN_PASSWORD_HASH;
        if (ok) {
            isAdminUnlocked = true;
            adminPasswordInput.value = "";
            syncAdminLockUI();
            renderAdminList();
        } else {
            if (adminAuthError) {
                adminAuthError.textContent = "Mot de passe incorrect.";
                adminAuthError.hidden = false;
            }
            adminPasswordInput?.select();
        }
    } catch {
        if (adminAuthError) {
            adminAuthError.textContent = "Ouvre le site en HTTPS (GitHub Pages) pour utiliser le mode admin.";
            adminAuthError.hidden = false;
        }
    }
});

lockAdminBtn?.addEventListener("click", () => {
    isAdminUnlocked = false;
    syncAdminLockUI();
    adminPasswordInput?.focus();
});

openAdminBtn?.addEventListener("click", () => setAdminPanelState(true));
closeAdminBtn?.addEventListener("click", () => setAdminPanelState(false));

exportJsonBtn?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(customProjects, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "projets.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setAdminStatus("projets.json téléchargé. Remplace le fichier du même nom dans ton dépôt GitHub pour publier.", "success");
});

adminForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (!isAdminUnlocked) return;

    const project = sanitizeProject({
        id: `custom-${Date.now()}`,
        title: $("admin-title")?.value.trim(),
        category: $("admin-category")?.value,
        recent: true,
        badge: $("admin-badge")?.value.trim(),
        role: $("admin-role")?.value.trim(),
        year: $("admin-year")?.value.trim() || "2026",
        image: selectedImageDataUrl,
        tools: $("admin-tools")?.value.trim(),
        description: $("admin-description")?.value.trim()
    });

    if (!project) {
        setAdminStatus("Titre, image et description sont obligatoires.", "error");
        return;
    }

    const updated = [...customProjects, project];
    if (!saveDraft(updated)) return;

    customProjects = updated;
    renderCustomProjects();
    adminForm.reset();
    resetImagePicker();
    if ($("admin-year")) $("admin-year").value = "2026";
    setAdminStatus("Projet ajouté sur ton navigateur. Clique sur « Exporter projets.json » pour le publier.", "success");
});

resetProjectsBtn?.addEventListener("click", () => {
    if (!isAdminUnlocked) return;
    localStorage.removeItem(DRAFT_KEY);
    customProjects = [...publishedProjects];
    renderCustomProjects();
    setAdminStatus("Brouillon effacé : retour à la version publiée.", "info");
});

loadPublishedProjects();

/* ---------- QR code du portfolio + logo au centre ---------- */
const qrContainer = $("contact-qrcode");
const downloadQrBtn = $("download-contact-qr");
const PORTFOLIO_URL = "https://alassane6706.github.io/Lumo-studio/#contact";
const QR_LOGO_PATH = "images/logo-qr.png";

function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) {
        ctx.roundRect(x, y, w, h, r);
    } else {
        ctx.rect(x, y, w, h);
    }
    ctx.fill();
}

if (qrContainer) {
    qrContainer.textContent = "";

    if (typeof window.QRCode === "function") {
        try {
            new QRCode(qrContainer, {
                text: PORTFOLIO_URL,
                width: 190,
                height: 190,
                colorDark: "#111113",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H   // niveau H : le logo peut masquer le centre
            });

            const qrCanvas = qrContainer.querySelector("canvas");

            // La bibliothèque AFFICHE une <img> copiée du canvas (le canvas est caché).
            // Il faut donc mettre à jour cette image après avoir dessiné le logo.
            const showCanvasResult = () => {
                try {
                    const dataUrl = qrCanvas.toDataURL("image/png");
                    let qrImg = qrContainer.querySelector("img");
                    if (!qrImg) {
                        qrImg = document.createElement("img");
                        qrImg.alt = "QR code du portfolio d'Alassane Ndiaye";
                        qrContainer.appendChild(qrImg);
                    }
                    qrImg.src = dataUrl;
                    qrImg.style.display = "block";
                    qrCanvas.style.display = "none";
                } catch {
                    // Page ouverte en file:// : le canvas ne peut pas être exporté, on l'affiche tel quel.
                    qrCanvas.style.display = "block";
                    const qrImg = qrContainer.querySelector("img");
                    if (qrImg) qrImg.style.display = "none";
                }
            };

            if (qrCanvas) {
                const logo = new Image();

                logo.onload = () => {
                    const ctx = qrCanvas.getContext("2d");
                    const size = Math.round(qrCanvas.width * 0.23);
                    const x = (qrCanvas.width - size) / 2;
                    const y = (qrCanvas.height - size) / 2;
                    const padding = size * 0.10;
                    const badgeSize = size + padding * 2;

                    ctx.fillStyle = "#ffffff";
                    drawRoundedRect(ctx, (qrCanvas.width - badgeSize) / 2, (qrCanvas.height - badgeSize) / 2, badgeSize, badgeSize, 8);
                    ctx.drawImage(logo, x, y, size, size);

                    showCanvasResult();
                    setTimeout(showCanvasResult, 400); // au cas où la bibliothèque rafraîchit l'image après nous
                };

                logo.onerror = () => console.error("Logo introuvable :", QR_LOGO_PATH, "(vérifie le nom et le dossier images/)");
                logo.src = QR_LOGO_PATH;
            }

            downloadQrBtn?.addEventListener("click", () => {
                const canvas = qrContainer.querySelector("canvas");
                if (!canvas) return alert("QR code non disponible.");
                try {
                    const link = document.createElement("a");
                    link.href = canvas.toDataURL("image/png");
                    link.download = "qr-portfolio-alassane.png";
                    link.click();
                } catch {
                    alert("Téléchargement impossible en ouvrant le fichier directement. Ouvre le site via http://localhost/ ou Live Server.");
                }
            });
        } catch (error) {
            console.error("Erreur QR code :", error);
            qrContainer.textContent = "QR code indisponible pour le moment.";
        }
    } else {
        qrContainer.textContent = "Le QR code sera disponible après le chargement de la bibliothèque.";
    }
}
