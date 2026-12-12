(() => {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const currentLabel = document.getElementById("current-slide");
  const progress = document.getElementById("slide-progress");
  const journeyProgress = document.getElementById("journey-progress");
  const journeyPulse = document.getElementById("journey-pulse");
  const journeyLabel = document.getElementById("journey-label");
  const previous = document.getElementById("prev");
  const next = document.getElementById("next");
  const checklistProgress = document.getElementById("checklist-progress");
  const readyCount = document.getElementById("ready-count");
  const journeyNames = ["Problem", "Solution", "Capture", "Conversation", "Checklist", "Test & learn", "Impact"];
  let activeIndex = 0;
  let countAnimation = 0;
  let countDelay = 0;

  function animateChecklistProgress() {
    window.clearTimeout(countDelay);
    cancelAnimationFrame(countAnimation);
    readyCount.textContent = "0";
    checklistProgress.setAttribute("aria-label", "0 of 20 example fields ready");
    checklistProgress.classList.remove("is-counting");
    void checklistProgress.offsetWidth;

    countDelay = window.setTimeout(() => {
      checklistProgress.classList.add("is-counting");
      const duration = 1600;
      let startedAt;
      function updateCount(timestamp) {
        if (startedAt === undefined) startedAt = timestamp;
        const progress = Math.min((timestamp - startedAt) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(18 * eased);
        readyCount.textContent = String(value);
        checklistProgress.setAttribute("aria-label", `${value} of 20 example fields ready`);
        if (progress < 1) countAnimation = requestAnimationFrame(updateCount);
      }
      countAnimation = requestAnimationFrame(updateCount);
    }, 500);
  }

  function showSlide(index, updateHash) {
    activeIndex = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, i) => {
      const active = i === activeIndex;
      slide.classList.toggle("active", active);
      slide.setAttribute("aria-hidden", String(!active));
      if ("inert" in slide) slide.inert = !active;
    });
    const fraction = activeIndex / (slides.length - 1);
    currentLabel.textContent = String(activeIndex + 1).padStart(2, "0");
    progress.style.width = `${((activeIndex + 1) / slides.length) * 100}%`;
    journeyProgress.style.width = `${fraction * 100}%`;
    journeyPulse.style.left = `${fraction * 100}%`;
    journeyLabel.textContent = journeyNames[activeIndex];
    previous.disabled = activeIndex === 0;
    next.disabled = activeIndex === slides.length - 1;
    if (activeIndex === 4) {
      animateChecklistProgress();
    } else {
      window.clearTimeout(countDelay);
      cancelAnimationFrame(countAnimation);
    }
    if (updateHash) history.replaceState(null, "", `#slide-${activeIndex + 1}`);
  }

  previous.addEventListener("click", () => showSlide(activeIndex - 1, true));
  next.addEventListener("click", () => showSlide(activeIndex + 1, true));
  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (["ArrowRight", "PageDown", " "].includes(event.key)) {
      event.preventDefault();
      showSlide(activeIndex + 1, true);
    } else if (["ArrowLeft", "PageUp"].includes(event.key)) {
      event.preventDefault();
      showSlide(activeIndex - 1, true);
    } else if (event.key === "Home") {
      showSlide(0, true);
    } else if (event.key === "End") {
      showSlide(slides.length - 1, true);
    }
  });
  window.addEventListener("hashchange", () => {
    const match = location.hash.match(/^#slide-(\d+)$/);
    if (match) showSlide(Number(match[1]) - 1, false);
  });
  const initial = location.hash.match(/^#slide-(\d+)$/);
  showSlide(initial ? Number(initial[1]) - 1 : 0, false);
})();
