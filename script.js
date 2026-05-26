const body = document.body;
const themeToggle = document.getElementById("themeToggle");
const menuBtn = document.getElementById("menuBtn");
const mobileNav = document.getElementById("mobileNav");
const fadeSections = document.querySelectorAll(".fade");

function applyStoredTheme() {
    const storedTheme = localStorage.getItem("theme");

    if (storedTheme === "light") {
        body.classList.add("light");
    } else {
        body.classList.remove("light");
    }

    updateThemeButton();
}

function updateThemeButton() {
    if (!themeToggle) {
        return;
    }

    const lightModeEnabled = body.classList.contains("light");
    themeToggle.innerHTML = lightModeEnabled ? "&#9789;" : "&#9728;";
    themeToggle.setAttribute(
        "aria-label",
        lightModeEnabled ? "Dunkles Farbschema aktivieren" : "Helles Farbschema aktivieren"
    );
}

function closeMobileNav() {
    if (!menuBtn || !mobileNav) {
        return;
    }

    mobileNav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
}

function markActivePage() {
    if (!mobileNav) {
        return;
    }

    const currentFile = window.location.pathname.split("/").pop() || "index.html";

    mobileNav.querySelectorAll("a").forEach((link) => {
        const href = link.getAttribute("href");
        link.classList.toggle("active", href === currentFile);
    });
}

function setupFadeIn() {
    if (!("IntersectionObserver" in window)) {
        fadeSections.forEach((section) => section.classList.add("show"));
        return;
    }

    const observer = new IntersectionObserver(
        (entries, currentObserver) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                    currentObserver.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12,
        }
    );

    fadeSections.forEach((section) => observer.observe(section));
}

applyStoredTheme();
markActivePage();
setupFadeIn();

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        body.classList.toggle("light");
        localStorage.setItem("theme", body.classList.contains("light") ? "light" : "dark");
        updateThemeButton();
    });
}

if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMobileNav);
    });

    document.addEventListener("click", (event) => {
        if (!mobileNav.contains(event.target) && !menuBtn.contains(event.target)) {
            closeMobileNav();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 860) {
            closeMobileNav();
        }
    });
}
