(() => {
  const tasks = [
    ["03", "Beat the drum"],
    ["04", "Wipe the tray"],
    ["05", "Cover the basket"],
    ["06", "Drag the block"],
    ["07", "Stir in the tray"],
    ["09", "Flip the carton"],
    ["10", "Put the hammer in the basket"],
    ["01", "Stack the blocks"]
  ];
  const views = [
    ["human", "Human"],
    ["simulation", "Simulation"],
    ["robosplat", "Real-world training"]
  ];
  const gallery = document.querySelector(".gallery");
  const track = gallery.querySelector(".gallery-track");
  const steps = gallery.querySelector(".gallery-steps");
  const toggle = gallery.querySelector(".gallery-toggle");
  const counter = gallery.querySelector(".gallery-count");
  const status = gallery.querySelector(".gallery-status");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const count = tasks.length;
  let selected = 0;
  let visible = false;
  let paused = reduced.matches;
  let players = [];
  let pendingAdvance;
  let playRequest = 0;

  const cards = tasks.map(([id, title], index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "task";
    card.setAttribute("aria-label", title);
    const heading = document.createElement("span");
    heading.className = "task-name";
    heading.textContent = title;
    card.append(heading);
    for (const [key, label] of views) {
      const clip = document.createElement("span");
      clip.className = "clip";
      clip.dataset.label = label;
      const image = new Image();
      image.alt = "";
      image.loading = "lazy";
      image.src = `assets/gallery/${id}-${key}.webp`;
      clip.append(image);
      card.append(clip);
    }
    card.addEventListener("click", () => {
      if (index === selected) toggle.click();
      else {
        paused = false;
        select(index);
      }
    });
    track.append(card);

    const step = document.createElement("button");
    step.type = "button";
    step.title = title;
    step.setAttribute("aria-label", title);
    step.addEventListener("click", () => select(index));
    steps.append(step);
    return card;
  });

  function updateControls() {
    toggle.classList.toggle("paused", paused);
    toggle.title = paused ? "Play gallery" : "Pause gallery";
    toggle.setAttribute("aria-label", toggle.title);
    cards[selected].title = toggle.title;
  }

  // Posters stay in the other columns. Only the active task owns video decoders.
  function loadVideos() {
    const id = tasks[selected][0];
    players = [...cards[selected].querySelectorAll(".clip")].map((clip, i) => {
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.setAttribute("aria-hidden", "true");
      video.src = `assets/gallery/${id}-${views[i][0]}.mp4`;
      video.addEventListener("playing", () => video.classList.add("ready"), { once: true });
      clip.append(video);
      return video;
    });
    const master = players[0];
    master.addEventListener("timeupdate", () => {
      if (players[0] !== master || master.paused || master.seeking) return;
      for (const other of players.slice(1)) {
        if (!other.seeking && other.readyState >= 2 && Math.abs(other.currentTime - master.currentTime) > .1) {
          other.currentTime = master.currentTime;
        }
      }
    });
    master.addEventListener("ended", () => {
      if (master === players[0] && !paused && visible) {
        pendingAdvance = setTimeout(() => select(selected + 1), 650);
      }
    });
  }

  function syncPlayback() {
    const request = ++playRequest;
    clearTimeout(pendingAdvance);
    updateControls();
    if (!visible || paused || document.hidden) {
      players.forEach(video => video.pause());
      return;
    }
    if (!players.length) loadVideos();
    if (players[0].ended) players.forEach(video => { video.currentTime = 0; });
    status.textContent = "";
    Promise.all(players.map(video => video.play())).catch(error => {
      if (request !== playRequest) return;
      players.forEach(video => video.pause());
      paused = true;
      updateControls();
      if (error.name !== "NotAllowedError") status.textContent = "Video unavailable. Select another task or try playing again.";
    });
  }

  function select(index) {
    const next = (index + count) % count;
    if (selected !== next) {
      for (const video of players) {
        video.pause();
        video.removeAttribute("src");
        video.load();
        video.remove();
      }
      players = [];
      selected = next;
      status.textContent = "";
    }
    // Position each task by its shortest distance around the carousel.
    const half = Math.floor(count / 2);
    cards.forEach((card, i) => {
      const slot = (i - selected + count + half) % count - half;
      const active = i === selected;
      card.style.setProperty("--slot", slot);
      card.dataset.distance = Math.min(3, Math.abs(slot));
      card.setAttribute("aria-pressed", String(active));
      card.tabIndex = active ? 0 : -1;
      card.title = tasks[i][1];
      steps.children[i].setAttribute("aria-pressed", String(active));
    });
    counter.textContent = String(selected + 1).padStart(2, "0") + " / " + String(count).padStart(2, "0");
    syncPlayback();
  }

  gallery.querySelector(".previous").addEventListener("click", () => select(selected - 1));
  gallery.querySelector(".next").addEventListener("click", () => select(selected + 1));
  toggle.addEventListener("click", () => { paused = !paused; syncPlayback(); });
  gallery.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    select(selected + (event.key === "ArrowRight" ? 1 : -1));
    if (track.contains(event.target)) cards[selected].focus({ preventScroll: true });
    if (steps.contains(event.target)) steps.children[selected].focus({ preventScroll: true });
  });

  let start;
  track.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  track.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 38 && Math.abs(dx) > 1.3 * Math.abs(dy)) select(selected + (dx < 0 ? 1 : -1));
  }, { passive: true });

  select(0);
  reduced.addEventListener("change", () => { paused = reduced.matches; syncPlayback(); });
  document.addEventListener("visibilitychange", syncPlayback);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }, { threshold: 0.15 }).observe(track);
})();
