(() => {
  // The two evaluation settings use the same tasks in the same order.
  const tasks = {
    seen: [
      ["beat_the_drum", "Beat the drum"],
      ["drag_shovel_to_cup", "Drag the shovel to the cup"],
      ["pick_shovel_and_place_in_basket", "Put the shovel in the basket"],
      ["pour_sauce_from_gray_bowl_to_another_bowl", "Pour sauce between bowls"],
      ["stir_the_bowl", "Stir in the bowl"],
      ["wipe_the_plate", "Wipe the plate"]
    ],
    unseen: [
      ["close_basket_with_lid", "Cover the basket"],
      ["flip_the_block", "Flip the block"],
      ["pick_car_and_place_it_in_basket", "Put the car in the basket"],
      ["pour_sauce_from_gray_bowl_to_plate", "Pour sauce onto the plate"],
      ["push_the_plastic_starfish_with_plastic_rack", "Push the starfish with the rake"],
      ["stack_block", "Stack the blocks"],
      ["stir_the_plate", "Stir on the plate"],
      ["wipe_the_storage_tray", "Wipe the tray"]
    ],
    lighting: [["1", "Low light"], ["2", "Colored lights"], ["3", "Warm light"]],
    background: [["4", "Floral print"], ["5", "Patchwork pattern"], ["6", "Green grid"]]
  };
  const icons = {
    previous: "M15 5l-7 7 7 7",
    next: "M9 5l7 7-7 7",
    play: "M6 4l13 8-13 8z",
    pause: "M8 5v14m8-14v14",
    expand: "M9 4H4v5M15 4h5v5M4 15v5h5m6 0h5v-5"
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const player = document.querySelector(".experiment-player");
  const largeVideo = player.querySelector("video");
  const rows = [];

  function asset(path) {
    return "assets/results/" + path;
  }

  function setIcon(button, icon, label) {
    button.title = label;
    button.setAttribute("aria-label", label);
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[icon]}"/></svg>`;
  }

  function sync(row) {
    for (const video of row.videos) {
      if (!row.visible.has(video) || row.paused || document.hidden || player.open) {
        video.pause();
      } else if (video.paused) {
        if (!video.hasAttribute("src")) video.src = asset(video.dataset.clip);
        // A browser may require an explicit click before starting an inline preview.
        video.play().catch(() => {});
      }
    }
  }

  function openVideo(preview, title) {
    player.querySelector("h3").textContent = title;
    largeVideo.poster = preview.poster;
    player.classList.toggle("square", !!preview.closest("#simulation"));
    largeVideo.src = asset(preview.dataset.clip);
    player.showModal();
    rows.forEach(sync);
    largeVideo.play().catch(() => {});
  }

  player.addEventListener("click", event => {
    if (event.target === player) player.close();
  });
  player.addEventListener("close", () => {
    largeVideo.pause();
    largeVideo.removeAttribute("src");
    largeVideo.load();
    rows.forEach(sync);
  });

  for (const section of document.querySelectorAll(".experiment-row")) {
    const heading = section.querySelector("h3");
    const group = section.dataset.set;
    const split = group.split("/").pop();
    const directory = group.includes("/") ? group : "experiment";
    const clips = tasks[split];
    const row = { videos: [], visible: new Set(), paused: reduced.matches };
    rows.push(row);

    const bar = document.createElement("div");
    bar.className = "row-bar";
    const number = document.createElement("span");
    number.className = "row-count";
    number.textContent = clips.length + " videos";
    const toggle = document.createElement("button");
    const previous = document.createElement("button");
    const next = document.createElement("button");
    setIcon(previous, "previous", "Previous videos");
    setIcon(next, "next", "Next videos");
    bar.append(heading, number, toggle, previous, next);
    const strip = document.createElement("div");
    strip.className = "video-strip";
    section.append(bar, strip);
    section.setAttribute("role", "group");
    section.setAttribute("aria-label", heading.textContent);

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= .4) row.visible.add(entry.target);
        else row.visible.delete(entry.target);
      }
      sync(row);
    }, { threshold: .4 });

    for (const [file, label] of clips) {
      const tile = document.createElement("button");
      tile.className = "experiment-clip";
      setIcon(tile, "expand", "Watch " + label);
      const video = document.createElement("video");
      video.dataset.clip = directory + "/" + file + ".mp4";
      video.poster = asset(directory + "/" + file + ".webp");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      video.setAttribute("aria-hidden", "true");
      const caption = document.createElement("span");
      caption.textContent = label;
      tile.prepend(video);
      tile.append(caption);
      tile.addEventListener("click", () => openVideo(video, label));
      strip.append(tile);
      row.videos.push(video);
      observer.observe(video);
    }

    function setPaused(paused) {
      row.paused = paused;
      setIcon(toggle, paused ? "play" : "pause", paused ? "Play previews" : "Pause previews");
      sync(row);
    }

    function updateArrows() {
      const end = strip.scrollWidth - strip.clientWidth;
      previous.hidden = next.hidden = end < 2;
      previous.disabled = strip.scrollLeft < 2;
      next.disabled = strip.scrollLeft >= end - 2;
    }

    function page(direction) {
      const pitch = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
      const step = Math.max(1, Math.round(strip.clientWidth / pitch));
      strip.scrollBy({ left: direction * pitch * step, behavior: reduced.matches ? "instant" : "smooth" });
    }

    previous.addEventListener("click", () => page(-1));
    next.addEventListener("click", () => page(1));
    strip.addEventListener("scroll", updateArrows, { passive: true });
    new ResizeObserver(updateArrows).observe(strip);
    toggle.addEventListener("click", () => setPaused(!row.paused));
    reduced.addEventListener("change", () => setPaused(reduced.matches));
    setPaused(row.paused);
  }
  document.addEventListener("visibilitychange", () => rows.forEach(sync));
})();
