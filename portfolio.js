const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const contours = document.querySelector('.contours');

function drawContours() {
    const context = contours.getContext('2d');
    if (!context) return;

    const { width, height } = contours;
    context.clearRect(0, 0, width, height);
    context.strokeStyle = getComputedStyle(root).getPropertyValue('--contour').trim();
    context.lineWidth = 1.1;

    const peaks = [
        { x: width * 0.85, y: height * 0.12, phase: 0.9, spacing: 48 },
        { x: width * 0.2, y: height * 0.96, phase: 2.3, spacing: 49 },
    ];

    for (const peak of peaks) {
        for (let ring = 0; ring < 12; ring++) {
            const radius = 70 + ring * peak.spacing;
            context.beginPath();
            for (let step = 0; step <= 96; step++) {
                const angle = (step / 96) * Math.PI * 2;
                const change = Math.sin(3 * angle + peak.phase) * 0.14
                    + Math.cos(5 * angle - ring * 0.09) * 0.072;
                const contour = radius * (1 + change);
                const x = peak.x + Math.cos(angle) * contour * 1.5;
                const y = peak.y + Math.sin(angle) * contour * 0.79 + (x - peak.x) * 0.24;
                if (step === 0) context.moveTo(x, y);
                else context.lineTo(x, y);
            }
            context.closePath();
            context.stroke();
        }
    }
}

function getSavedTheme() {
    try {
        return localStorage.getItem('mattheus-portfolio-theme');
    } catch {
        return null;
    }
}

function applyTheme(theme) {
    root.dataset.theme = theme;
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const action = `Switch to ${nextTheme} mode`;
    themeButton.setAttribute('aria-label', action);
    themeButton.title = action;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#101725' : '#f4f3ec';
    drawContours();
}

applyTheme(getSavedTheme() === 'dark' ? 'dark' : 'light');
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    try {
        localStorage.setItem('mattheus-portfolio-theme', theme);
    } catch {
        // The theme still works for this visit when browser storage is unavailable.
    }
});

const pages = Array.from(document.querySelectorAll('[data-view]'));
const navLinks = Array.from(document.querySelectorAll('[data-route]'));
let currentRoute = null;

function applyRoute(focusHeading) {
    const anchor = location.hash.slice(1);
    if (anchor === 'main' && currentRoute) return;
    const route = document.getElementById(anchor)?.closest('[data-view]')?.id || 'top';

    for (const page of pages) {
        page.hidden = page.id !== route;
    }
    for (const link of navLinks) {
        if (link.dataset.route === route) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    }

    const previousRoute = currentRoute;
    currentRoute = route;
    window.scrollTo(0, 0);
    if (focusHeading && route !== previousRoute) {
        const heading = document.getElementById(route).querySelector('.page-heading :is(h1, h2)');
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
    }
}

for (const link of navLinks) {
    link.addEventListener('click', event => {
        if (!event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && link.hash === location.hash) {
            event.preventDefault();
            window.scrollTo(0, 0);
        }
    });
}

root.classList.add('enhanced');
applyRoute(false);
window.addEventListener('hashchange', () => applyRoute(true));
