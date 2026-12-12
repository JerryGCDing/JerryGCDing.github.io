/* The stage clips. ES5 only, so the site's minifier can parse it. */
(function () {
  "use strict";

  /* ---------------------------------------------------------------- stage clips */

  function stages() {
    var video = document.getElementById("stage-video");
    var note = document.getElementById("stage-note");
    var buttons = Array.prototype.slice.call(document.querySelectorAll("#stages button"));
    if (!video || !buttons.length) return;
    var at = 0;

    function load(i, play) {
      at = i;
      buttons.forEach(function (b, j) { b.setAttribute("aria-current", j === i ? "true" : "false"); });
      video.src = "static/videos/" + buttons[i].getAttribute("data-clip") + ".mp4";
      note.textContent = buttons[i].getAttribute("data-note");
      if (play) {
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      }
    }

    buttons.forEach(function (b, i) {
      b.addEventListener("click", function () { load(i, true); });
    });
    video.addEventListener("ended", function () {
      if (at + 1 < buttons.length) load(at + 1, true);
    });
    load(0, false);
  }

  stages();
})();
