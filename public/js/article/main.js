// article.js

document.addEventListener("DOMContentLoaded", () => {
  // Toggle mobile menu
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-menu ul");

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      nav.classList.toggle("active");
    });
  }

  // Smooth scroll to top
  const scrollBtn = document.createElement("button");
  scrollBtn.textContent = "↑";
  scrollBtn.className = "scroll-top";
  document.body.appendChild(scrollBtn);

  window.addEventListener("scroll", () => {
    if (window.scrollY > 200) {
      scrollBtn.style.display = "block";
    } else {
      scrollBtn.style.display = "none";
    }
  });

  scrollBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});
