const root = document.documentElement;
const themeBtn = document.getElementById("themeToggle");
const slides = Array.from(document.querySelectorAll(".slide"));
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const dotBtns = Array.from(document.querySelectorAll(".dot-btn"));
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const counterEl = document.getElementById("sectionCounter");

let currentIndex = 0;

// Tema Dark / Light
const savedTheme = localStorage.getItem("clean-slides-theme");
if (savedTheme === "light" || savedTheme === "dark") {
  root.setAttribute("data-theme", savedTheme);
}

themeBtn?.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("clean-slides-theme", next);
});

// Fungsi berpindah antar section tanpa scroll antar-section
function goToSection(index) {
  if (index < 0 || index >= slides.length || index === currentIndex) return;
  currentIndex = index;

  slides.forEach((slide, idx) => {
    const isActive = idx === currentIndex;
    slide.classList.toggle("active", isActive);
    if (isActive) {
      const scroller = slide.querySelector(".slide-scroll");
      if (scroller) scroller.scrollTop = 0;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", Number(link.dataset.goto) === currentIndex);
  });

  dotBtns.forEach((dot) => {
    dot.classList.toggle("active", Number(dot.dataset.goto) === currentIndex);
  });

  if (counterEl) {
    counterEl.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
  }

  if (prevBtn) prevBtn.disabled = currentIndex === 0;
  if (nextBtn) nextBtn.disabled = currentIndex === slides.length - 1;
}

// Event klik untuk semua tombol/tautan dengan atribut data-goto
document.querySelectorAll("[data-goto]").forEach((el) => {
  el.addEventListener("click", () => {
    const target = Number(el.getAttribute("data-goto"));
    if (!Number.isNaN(target)) goToSection(target);
  });
});

prevBtn?.addEventListener("click", () => goToSection(currentIndex - 1));
nextBtn?.addEventListener("click", () => goToSection(currentIndex + 1));

// Navigasi keyboard (PageUp / PageDown atau ArrowUp / ArrowDown jika section tidak sedang di-scroll)
document.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;

  const activeScroller = slides[currentIndex]?.querySelector(".slide-scroll");
  const canScroll = activeScroller && activeScroller.scrollHeight > activeScroller.clientHeight + 2;

  if (e.key === "PageDown" || (e.key === "ArrowDown" && !canScroll)) {
    e.preventDefault();
    goToSection(currentIndex + 1);
  } else if (e.key === "PageUp" || (e.key === "ArrowUp" && !canScroll)) {
    e.preventDefault();
    goToSection(currentIndex - 1);
  }
});

// Simulasi submit form kontak
document.getElementById("contactForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const feedback = document.getElementById("formFeedback");
  if (feedback) {
    feedback.textContent = "Terima kasih! Pesan Anda telah diterima.";
  }
  e.target.reset();
});
