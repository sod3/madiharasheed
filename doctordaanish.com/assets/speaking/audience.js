  function createDraggableMarquee(stripSelector, trackSelector, speed) {
    var strip = document.querySelector(stripSelector);
    var track = document.querySelector(trackSelector);
    if (!strip || !track) return;

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Duplicate the cards once so translating by half the track width loops seamlessly
    var originalCards = Array.prototype.slice.call(track.children);
    originalCards.forEach(function (card) {
      var clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });

    if (reduceMotion) {
      strip.style.overflowX = 'auto';
      strip.style.cursor = 'auto';
      return;
    }

    var position = 0;
    var paused = false;
    var dragging = false;
    var startX = 0;
    var startPosition = 0;
    var halfWidth = 0;

    function measure() {
      halfWidth = track.scrollWidth / 2;
    }
    measure();
    window.addEventListener('resize', measure);

    function wrap() {
      if (halfWidth <= 0) return;
      while (position <= -halfWidth) position += halfWidth;
      while (position > 0) position -= halfWidth;
    }

    function frame() {
      if (!paused && !dragging) {
        position -= speed;
        wrap();
        track.style.transform = 'translateX(' + position + 'px)';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    strip.addEventListener('mouseenter', function () { paused = true; });
    strip.addEventListener('mouseleave', function () { if (!dragging) paused = false; });

    function onPointerDown(clientX) {
      dragging = true;
      paused = true;
      startX = clientX;
      startPosition = position;
      strip.classList.add('dragging');
    }
    function onPointerMove(clientX) {
      if (!dragging) return;
      position = startPosition + (clientX - startX);
      wrap();
      track.style.transform = 'translateX(' + position + 'px)';
    }
    function onPointerUp() {
      if (!dragging) return;
      dragging = false;
      strip.classList.remove('dragging');
      // gently resume automatic movement shortly after release
      setTimeout(function () { paused = false; }, 400);
    }

    strip.addEventListener('mousedown', function (e) { onPointerDown(e.clientX); e.preventDefault(); });
    window.addEventListener('mousemove', function (e) { onPointerMove(e.clientX); });
    window.addEventListener('mouseup', onPointerUp);

    strip.addEventListener('touchstart', function (e) { onPointerDown(e.touches[0].clientX); }, { passive: true });
    strip.addEventListener('touchmove', function (e) { onPointerMove(e.touches[0].clientX); }, { passive: true });
    strip.addEventListener('touchend', onPointerUp);
  }


createDraggableMarquee('.feedback-strip', '.feedback-track', 0.4);
