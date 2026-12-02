let backToTopUpdateScheduled = false;

function updateMobileBackToTopButton() {
    const button = document.getElementById('mobile-back-to-top');
    if (!button) return;
    button.classList.toggle('is-visible', window.scrollY > 520);
}

function handleBackToTopScroll() {
    if (backToTopUpdateScheduled) return;
    backToTopUpdateScheduled = true;

    window.requestAnimationFrame(() => {
        updateMobileBackToTopButton();
        backToTopUpdateScheduled = false;
    });
}

function scrollToPageTop() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
        top: 0,
        behavior: reduceMotion ? 'auto' : 'smooth'
    });
}

document.addEventListener('DOMContentLoaded',()=>{updateMobileBackToTopButton();window.addEventListener('scroll',handleBackToTopScroll,{passive:true});});
