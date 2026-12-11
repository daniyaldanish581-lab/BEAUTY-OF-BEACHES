document.addEventListener("DOMContentLoaded", function () {
  var counters = document.querySelectorAll(".ab-num");
  var reducedMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  function showFinalValue(counter) {
    var target = Number(counter.dataset.target);
    if (Number.isFinite(target)) {
      counter.textContent = target.toLocaleString();
    }
  }

  function animateCounter(counter) {
    var target = Number(counter.dataset.target);
    if (!Number.isFinite(target)) {
      return;
    }

    if (reducedMotion) {
      showFinalValue(counter);
      return;
    }

    var startTime;
    var duration = 1400;

    function update(timestamp) {
      if (startTime === undefined) {
        startTime = timestamp;
      }

      var progress = Math.min((timestamp - startTime) / duration, 1);
      var easedProgress = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.floor(target * easedProgress).toLocaleString();

      if (progress < 1) {
        window.requestAnimationFrame(update);
      } else {
        showFinalValue(counter);
      }
    }

    window.requestAnimationFrame(update);
  }

  if (!("IntersectionObserver" in window)) {
    counters.forEach(showFinalValue);
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  counters.forEach(function (counter) {
    observer.observe(counter);
  });
});
