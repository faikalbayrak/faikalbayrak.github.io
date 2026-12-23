/*
 * Screenshot slider for the ajax portfolio popups (single-work-*.html).
 * Each popup page calls initProjectSlider() from an inline script once its
 * markup has been injected into .popup-content.
 *
 * Markup:
 *   <div class="ps-wrap ps-landscape|ps-portrait">
 *       <div class="slider-container" style="--ps-ratio: 16 / 9">
 *           <div class="slider"><img src="..." alt="Caption"> ...</div>
 *       </div>
 *   </div>
 * Arrows, caption/counter bar, thumbnails and the hint are generated here.
 */
function initProjectSlider(container) {
    if (!container) return;
    const slider = container.querySelector('.slider');
    const images = [...slider.querySelectorAll('img')];
    if (images.length === 0) return;

    const prev = document.createElement('button');
    prev.className = 'prev';
    prev.setAttribute('aria-label', 'Previous screenshot');
    prev.innerHTML = '&#10094;';
    const next = document.createElement('button');
    next.className = 'next';
    next.setAttribute('aria-label', 'Next screenshot');
    next.innerHTML = '&#10095;';

    const bar = document.createElement('div');
    bar.className = 'ps-bar';
    const caption = document.createElement('span');
    caption.className = 'ps-caption';
    const counter = document.createElement('span');
    counter.className = 'ps-counter';
    bar.append(caption, counter);
    container.append(prev, next, bar);

    // One thumbnail per slide, so it is obvious there is more than one image.
    const thumbs = document.createElement('div');
    thumbs.className = 'ps-thumbs';
    images.forEach((img, i) => {
        const thumb = document.createElement('img');
        thumb.src = img.src;
        thumb.alt = img.alt;
        thumb.title = img.alt;
        thumb.addEventListener('click', () => goTo(i));
        thumbs.appendChild(thumb);
    });
    const hint = document.createElement('p');
    hint.className = 'ps-hint';
    hint.innerHTML = 'Use the arrows, thumbnails or your keyboard &larr; &rarr; to browse.' +
        (container.dataset.hint ? ' ' + container.dataset.hint : '');
    container.after(thumbs, hint);

    let currentIndex = 0;

    function goTo(i) {
        // Wrap around at both ends.
        currentIndex = (i + images.length) % images.length;
        slider.style.transform = `translateX(-${currentIndex * 100}%)`;
        caption.textContent = images[currentIndex].alt;
        counter.textContent = `${currentIndex + 1} / ${images.length}`;
        [...thumbs.children].forEach((t, j) => t.classList.toggle('active', j === currentIndex));
    }

    prev.addEventListener('click', () => goTo(currentIndex - 1));
    next.addEventListener('click', () => goTo(currentIndex + 1));

    // Keyboard arrows; the listener removes itself once the popup content is replaced.
    function onKey(e) {
        if (!document.body.contains(container)) {
            document.removeEventListener('keydown', onKey);
            return;
        }
        if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
        if (e.key === 'ArrowRight') goTo(currentIndex + 1);
    }
    document.addEventListener('keydown', onKey);

    // Touch swipe.
    let touchX = null;
    container.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    container.addEventListener('touchend', (e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 40) goTo(currentIndex + (dx < 0 ? 1 : -1));
        touchX = null;
    });

    goTo(0);
}
