(() => {
  const figure = document.querySelector(".figure");
  const viewer = document.querySelector(".viewer");
  if (!viewer.showModal) return;

  const pan = viewer.querySelector(".pan");
  const image = figure.querySelector("img").cloneNode();
  const smaller = viewer.querySelector(".zoom-out");
  const larger = viewer.querySelector(".zoom-in");
  const scales = [1, 1.5, 2, 2.5, 3, 4, 5];
  let level = 0;

  // Keep the visible part of the figure centered as the zoom level changes.
  function zoom(index, reset = false) {
    const x = (pan.scrollLeft + pan.clientWidth / 2) / pan.scrollWidth;
    const y = (pan.scrollTop + pan.clientHeight / 2) / pan.scrollHeight;
    level = index;
    image.style.width = scales[index] * 100 + "%";
    smaller.disabled = level === 0;
    larger.disabled = level === scales.length - 1;
    if (reset) pan.scrollTo(0, 0);
    else pan.scrollTo(x * pan.scrollWidth - pan.clientWidth / 2, y * pan.scrollHeight - pan.clientHeight / 2);
  }

  smaller.addEventListener("click", () => zoom(level - 1));
  larger.addEventListener("click", () => zoom(level + 1));
  figure.setAttribute("aria-haspopup", "dialog");
  figure.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!image.isConnected) pan.append(image);
    viewer.showModal();
    // Start with the first panel on phones and the complete overview on larger screens.
    zoom(pan.clientWidth < 600 ? 3 : 0, true);
  });

  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
})();
