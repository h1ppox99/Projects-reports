
function placeSidenotes() {
  document.querySelectorAll(".sidenote").forEach((n) => n.remove())
  const article = document.querySelector(".center article")
  const center = article && article.closest(".center")
  if (!center || !window.matchMedia("(min-width: 1200px)").matches) return
  const base = center.getBoundingClientRect().top
  let lastBottom = -Infinity
  article.querySelectorAll("a[data-footnote-ref]").forEach((ref) => {
    const li = document.getElementById(decodeURIComponent(ref.getAttribute("href").slice(1)))
    if (!li) return
    const note = document.createElement("aside")
    note.className = "sidenote"
    note.innerHTML = '<span class="sidenote-num">' + ref.textContent.trim() + "</span>" + li.innerHTML
    note.querySelectorAll("a[data-footnote-backref]").forEach((a) => a.remove())
    center.appendChild(note)
    // Only keep notes the margin styles actually place (e.g. not with a stale cached stylesheet);
    // otherwise they would just repeat the footnotes below the article.
    if (getComputedStyle(note).position !== "absolute") {
      document.querySelectorAll(".sidenote").forEach((n) => n.remove())
      lastBottom = Infinity
      return
    }
    if (lastBottom === Infinity) return
    const top = Math.max(ref.getBoundingClientRect().top - base, lastBottom + 14)
    note.style.top = top + "px"
    lastBottom = top + note.offsetHeight
  })
}
document.addEventListener("nav", () => {
  let frame = 0
  const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(placeSidenotes) }
  schedule()
  // images and fonts load after the first pass and shift the text down
  const article = document.querySelector(".center article")
  const observer = new ResizeObserver(schedule)
  if (article) observer.observe(article)
  window.addEventListener("resize", schedule)
  window.addCleanup?.(() => { observer.disconnect(); window.removeEventListener("resize", schedule) })
})
