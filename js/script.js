document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('theme-toggle');
    const applyTheme = (theme) => {
        document.documentElement.dataset.theme = theme;
        themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
    };

    applyTheme(localStorage.getItem('portfolio_theme') === 'dark' ? 'dark' : 'light');
    themeToggle.hidden = false;
    themeToggle.addEventListener('click', () => {
        const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        applyTheme(theme);
        localStorage.setItem('portfolio_theme', theme);
    });

    const visitorElement = document.getElementById('visitor-counter');
    if (visitorElement) {
        const productionHost = 'codefaisalkhan.vercel.app';
        const visitSessionKey = 'portfolio_visited_session';
        const previousVisitCount = 94;
        let isLoadingCount = false;

        const refreshVisitorCount = async () => {
            if (isLoadingCount || document.hidden) return;
            isLoadingCount = true;

            try {
                const isNewVisit = window.location.hostname === productionHost
                    && !sessionStorage.getItem(visitSessionKey);
                if (isNewVisit) {
                    // Record the attempt before sending because a timeout can occur after a hit is counted.
                    sessionStorage.setItem(visitSessionKey, 'true');
                }

                const action = isNewVisit ? 'hit' : 'get';
                const response = await fetch(`https://abacus.jasoncameron.dev/${action}/${productionHost}/portfolio-visits`, {
                    cache: 'no-store',
                    referrerPolicy: 'no-referrer',
                    signal: AbortSignal.timeout(8000)
                });
                if (!response.ok) throw new Error(`Counter request failed (${response.status})`);

                const { value } = await response.json();
                const total = previousVisitCount + value;
                if (!Number.isSafeInteger(value) || value < 0 || !Number.isSafeInteger(total)) {
                    throw new Error('Invalid visitor count');
                }

                visitorElement.textContent = `${total.toLocaleString()} site visits`;
            } catch {
                visitorElement.textContent = 'Visitor count unavailable';
            } finally {
                isLoadingCount = false;
            }
        };

        refreshVisitorCount();
        setInterval(refreshVisitorCount, 30_000);
        document.addEventListener('visibilitychange', refreshVisitorCount);
    }
});
