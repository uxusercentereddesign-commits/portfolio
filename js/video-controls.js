/* Video controls: play/pause, timeline and time for every [data-video-controls] bar
   (case study hero and the home page's hover preview). Styles: css/video-controls.css */
(() => {
  document.querySelectorAll("[data-video-controls]").forEach((controls) => {
    const video = controls.closest("[data-video-player]").querySelector("video");
    const play = controls.querySelector(".video-controls__play");
    const timeline = controls.querySelector(".video-controls__timeline");
    const time = controls.querySelector(".video-controls__time");

    const format = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

    function syncState() {
      controls.dataset.state = video.paused ? "paused" : "playing";
      play.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
    }

    function syncTime() {
      const duration = video.duration || 0;
      const ratio = duration ? video.currentTime / duration : 0;
      timeline.value = ratio * 1000;
      timeline.style.setProperty("--progress", `${ratio * 100}%`);
      timeline.setAttribute("aria-valuetext", `${format(video.currentTime)} of ${format(duration)}`);
      time.textContent = `${format(video.currentTime)} / ${format(duration)}`;
    }

    const toggle = () => (video.paused ? video.play() : video.pause());
    play.addEventListener("click", toggle);
    video.addEventListener("click", toggle);

    timeline.addEventListener("input", () => {
      if (video.duration) video.currentTime = (timeline.value / 1000) * video.duration;
      syncTime();
    });

    video.addEventListener("play", syncState);
    video.addEventListener("pause", syncState);
    video.addEventListener("timeupdate", syncTime);
    video.addEventListener("loadedmetadata", syncTime);

    // people who ask for reduced motion get the video paused; they can still press play
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { video.removeAttribute("autoplay"); video.pause(); }

    syncState();
    syncTime();
  });
})();
