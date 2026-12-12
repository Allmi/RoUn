const atlas = document.querySelector("#map");

if (atlas) {
  const labels = atlas.querySelector(".map-labels");
  const viewport = atlas.querySelector(".map-viewport");
  const labelButton = atlas.querySelector("#toggle-labels");
  const zoomButton = atlas.querySelector("#toggle-zoom");
  const placeIndex = atlas.querySelector("#places");

  labelButton.hidden = false;
  zoomButton.hidden = false;

  labelButton.addEventListener("click", () => {
    labels.hidden = !labels.hidden;
    labelButton.setAttribute("aria-pressed", String(!labels.hidden));
  });

  zoomButton.addEventListener("click", () => {
    const zoomed = viewport.classList.toggle("is-zoomed");
    zoomButton.setAttribute("aria-pressed", String(zoomed));
    if (!zoomed) {
      viewport.scrollLeft = 0;
      viewport.scrollTop = 0;
    }
  });

  labels.addEventListener("click", (event) => {
    if (event.target.closest(".map-label")) placeIndex.open = true;
  });

  const revealLocation = () => {
    if (!location.hash.startsWith("#place-")) return;
    const place = document.getElementById(location.hash.slice(1));
    if (!place || !placeIndex.contains(place)) return;
    placeIndex.open = true;
    place.scrollIntoView({ block: "nearest" });
  };
  window.addEventListener("hashchange", revealLocation);
  revealLocation();
}
