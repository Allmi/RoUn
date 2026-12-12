// Marks the chapter on screen in the left rail and the contents list.
const chapters = [...document.querySelectorAll(".chapter")];
const marks = [...document.querySelectorAll(".rail-dots a, .contents a")];

if (chapters.length && "IntersectionObserver" in window) {
  const show = (id) => {
    for (const mark of marks) {
      mark.classList.toggle("is-current", decodeURIComponent(mark.hash.slice(1)) === id);
    }
  };
  const visible = new Map();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) visible.set(entry.target, entry.isIntersecting);
    const current = chapters.find((chapter) => visible.get(chapter));
    if (current) show(current.querySelector("h2").id);
  }, { rootMargin: "-35% 0px -55% 0px" });
  chapters.forEach((chapter) => observer.observe(chapter));
}

// On narrow screens the menu scrolls sideways: bring the current page into view.
const nav = document.querySelector(".main-nav");
const here = nav && nav.querySelector("[aria-current]");
if (here && nav.scrollWidth > nav.clientWidth) {
  nav.scrollLeft = here.offsetLeft - (nav.clientWidth - here.offsetWidth) / 2;
}
