// ===== 1. Home (hero) background slideshow: changes every 5 seconds =====
// Photos are loaded one at a time (current + next), so the page stays light.
const heroSlides = document.querySelectorAll(".hero-slide");
let heroCurrent = 0;

function loadHero(i) {
    const slide = heroSlides[i % heroSlides.length];
    const lazyImages = slide.matches("img[data-src]") ? [slide] : slide.querySelectorAll("img[data-src]");
    lazyImages.forEach(img => {
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
    });
}

function showHero(n) {
    heroCurrent = n % heroSlides.length;
    loadHero(heroCurrent);
    loadHero(heroCurrent + 1); // preload the next one
    heroSlides.forEach(s => s.classList.remove("active"));
    heroSlides[heroCurrent].classList.add("active");
}

if (heroSlides.length > 0) {
    showHero(0);
    setInterval(() => showHero(heroCurrent + 1), 5000);
}

// ===== 2. Pictures (gallery) slider: changes every 4 seconds =====
const slides = document.querySelectorAll(".slide");
const dotsBox = document.getElementById("dots");
let current = 0;
let timer;

// create one dot per slide
slides.forEach((_, i) => {
    const dot = document.createElement("span");
    dot.addEventListener("click", () => {
        showSlide(i);
        restart();
    });
    dotsBox.appendChild(dot);
});

const dots = dotsBox.querySelectorAll("span");

function showSlide(n) {
    current = (n + slides.length) % slides.length;
    slides.forEach(s => s.classList.remove("active"));
    dots.forEach(d => d.classList.remove("active"));
    slides[current].classList.add("active");
    dots[current].classList.add("active");
}

function restart() {
    clearInterval(timer);
    timer = setInterval(() => showSlide(current + 1), 4000);
}

document.getElementById("next").addEventListener("click", () => {
    showSlide(current + 1);
    restart();
});

document.getElementById("prev").addEventListener("click", () => {
    showSlide(current - 1);
    restart();
});

showSlide(0);
restart();

// ===== 3. Show one page at a time (Home, About Us, Leaders, Contact, Support, Pictures) =====
const pages = document.querySelectorAll(".page");
const menuLinks = document.querySelectorAll("nav a");

function showPage(id) {
    // if the name is unknown, fall back to Home
    if (!document.querySelector('.page[data-page="' + id + '"]')) {
        id = "home";
    }

    pages.forEach(p => p.classList.toggle("active", p.dataset.page === id));
    menuLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
    window.scrollTo({ top: 0, behavior: "auto" });
}

window.addEventListener("hashchange", () => showPage(location.hash.slice(1)));
showPage(location.hash.slice(1) || "home");

// ===== 4. Support form: notification at the top (message sent / problem) =====
(function () {
    const form = document.getElementById("supportForm");
    const toast = document.getElementById("toast");
    const toastText = document.getElementById("toastText");
    const toastClose = document.getElementById("toastClose");
    if (!form || !toast) return;

    let hideTimer;

    function hideToast() {
        toast.classList.remove("show");
    }

    function showToast(type, text) {
        clearTimeout(hideTimer);
        toast.className = "toast " + type;
        toastText.textContent = text;
        void toast.offsetWidth; // restart the slide-down animation
        toast.classList.add("show");
        hideTimer = setTimeout(hideToast, 7000);
    }

    toastClose.addEventListener("click", hideToast);

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        hideToast();

        fetch(form.action, {
            method: "POST",
            body: new FormData(form),
            headers: { Accept: "application/json" }
        })
            .then(res => res.json().then(data => res.ok && (data.success === true || data.success === "true")))
            .then(ok => {
                if (ok) {
                    form.reset();
                    showToast("success", "✅ Message sent successfully to SUASO. Thank you!");
                } else {
                    showToast("error", "❌ Sorry, your message was not sent. Please try again.");
                }
            })
            .catch(() => {
                showToast("error", "❌ Your message was not sent. Please check your internet connection and try again.");
            });
    });
})();
