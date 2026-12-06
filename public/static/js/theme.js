// ==========================================
// SMARTTRAFFIC - GLOBAL THEME CONTROLLER
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const themeToggle = document.getElementById("themeToggle");

    // Load saved theme. Default is Light Mode.
    let currentTheme = localStorage.getItem("smartTrafficTheme") || "light";

    // Apply theme to the entire website.
    function applyTheme(theme) {

        currentTheme = theme;

        document.documentElement.setAttribute("data-theme", theme);

        localStorage.setItem("smartTrafficTheme", theme);

        updateThemeButton();
    }

    // Update toggle button appearance.
    function updateThemeButton() {

        if (!themeToggle) return;

        if (currentTheme === "dark") {
            themeToggle.innerHTML = "☀️ Light Mode";
            themeToggle.setAttribute("aria-label", "Switch to Light Mode");
        } else {
            themeToggle.innerHTML = "🌙 Dark Mode";
            themeToggle.setAttribute("aria-label", "Switch to Dark Mode");
        }
    }

    // Toggle between Light and Dark Mode.
    if (themeToggle) {

        themeToggle.addEventListener("click", () => {

            const newTheme =
                currentTheme === "light" ? "dark" : "light";

            applyTheme(newTheme);

        });

    }

    // Apply saved theme when the page loads.
    applyTheme(currentTheme);

});