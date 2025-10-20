document.addEventListener("DOMContentLoaded", () => {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  // Redirect to login if not authenticated or user is invalid
  if (!isLoggedIn || !currentUser) {
    localStorage.removeItem("isLoggedIn");
    window.location.href = "index.html";
    return;
  }

  const navButtons = document.querySelectorAll(".nav-btn");
  const sections = document.querySelectorAll(".section");
  const pageTitle = document.getElementById("pageTitle");
  const logoutBtn = document.getElementById("logoutBtn");
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = themeToggle?.querySelector(".theme-icon");

  const sectionTitles = {
    wallet: "Wallet",
    calling: "Make a Call",
    contacts: "Contacts",
    history: "Call History",
  };

  function switchSection(sectionName) {
    sections.forEach((section) => section.classList.remove("active"));
    navButtons.forEach((btn) => btn.classList.remove("active"));

    const activeSection = document.getElementById(`${sectionName}Section`);
    const activeBtn = document.querySelector(`[data-section="${sectionName}"]`);

    if (activeSection) activeSection.classList.add("active");
    if (activeBtn) activeBtn.classList.add("active");

    pageTitle.textContent = sectionTitles[sectionName] || "CallWallet";
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const section = btn.dataset.section;
      switchSection(section);
    });
  });
   //logout logic
  logoutBtn?.addEventListener("click", () => {
    document.getElementById("logoutModal").style.display = "flex";
  });

  // Modal buttons
  const confirmLogout = document.getElementById("confirmLogout");
  const cancelLogout = document.getElementById("cancelLogout");

  confirmLogout?.addEventListener("click", () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
  });

  cancelLogout?.addEventListener("click", () => {
    document.getElementById("logoutModal").style.display = "none";
  });

  if (localStorage.getItem("darkMode") === null) {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    localStorage.setItem("darkMode", prefersDark);
  }

  //nav display
  const bottomNav = document.querySelector(".bottom-nav");
  let hideTimeout;

  function showBottomNav() {
    bottomNav.classList.add("show");

    // Reset hide timeout
    clearTimeout(hideTimeout);
    hideTimeout = setTimeout(() => {
      bottomNav.classList.remove("show");
    }, 3000); // Hide after 3 seconds of inactivity
  }

  // Events to detect activity
  window.addEventListener("scroll", showBottomNav);
  window.addEventListener("touchstart", showBottomNav);
  window.addEventListener("mousemove", showBottomNav); // optional for desktop

  // Theme toggle logic
  const isDarkMode = localStorage.getItem("darkMode") === "true";
  if (isDarkMode) {
    document.body.classList.add("dark-mode");
    updateThemeIcon(true);
  }

  themeToggle?.addEventListener("click", () => {
    const isNowDark = document.body.classList.toggle("dark-mode");
    localStorage.setItem("darkMode", isNowDark);
    updateThemeIcon(isNowDark);
  });

  function updateThemeIcon(isDark) {
    if (!themeIcon) return;
    themeIcon.classList.remove("fa-sun", "fa-moon");
    themeIcon.classList.add(isDark ? "fa-sun" : "fa-moon");
  }

  // Set default section
  switchSection("wallet");
});
