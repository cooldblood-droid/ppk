(() => {
  "use strict"
  const one = selector => document.querySelector(selector)
  const many = selector => [...document.querySelectorAll(selector)]
  const toc = one("#policy-links")
  const tocToggle = one(".toc-toggle")
  const compact = window.matchMedia("(max-width: 860px)")
  const search = one("#help-query")

  if (location.protocol === "file:") {
    many('a[href^="./#"]').forEach(a => a.setAttribute("href", "index.html" + a.hash))
  }
  many(".step button").forEach(button => {
    const text = document.getElementById(button.getAttribute("aria-controls"))
    if (text) text.hidden = button.getAttribute("aria-expanded") !== "true"
  })

  // Índice de leitura da política de privacidade
  function showIndex(show) {
    if (!toc) return
    toc.hidden = !show
    tocToggle.setAttribute("aria-expanded", String(show))
  }
  let active = -1
  const headings = many(".policy-section")
  const links = many("#policy-links a")
  function updateIndex() {
    if (!toc) return
    let index = 0
    const at = Math.min(innerHeight * .32, 200)
    headings.forEach((el, i) => { if (el.getBoundingClientRect().top <= at) index = i })
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 12) index = links.length - 1
    if (active === index) return
    active = index
    links.forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current", "location")
      else link.removeAttribute("aria-current")
    })
    if (!compact.matches && links[active]) {
      const current = links[active]
      const frame = toc.getBoundingClientRect()
      const rect = current.getBoundingClientRect()
      if (rect.top < frame.top) toc.scrollTop -= frame.top - rect.top
      if (rect.bottom > frame.bottom) toc.scrollTop += rect.bottom - frame.bottom
    }
  }
  if (toc) {
    showIndex(!compact.matches)
    compact.addEventListener("change", () => showIndex(!compact.matches))
    tocToggle.addEventListener("click", () => showIndex(toc.hidden))
    toc.addEventListener("click", e => { if (compact.matches && e.target.closest("a")) showIndex(false) })
    let frame
    window.addEventListener("scroll", () => {
      if (frame) return
      frame = requestAnimationFrame(() => { frame = 0; updateIndex() })
    }, { passive: true })
    updateIndex()
  }

  // Busca local sem depender de acentos
  if (search) {
    const filters = many(".help-filters button")
    const questions = many(".help-list details")
    const count = one(".result-count")
    const clear = one("#reset-query")
    const normalize = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    const text = questions.map(q => normalize(q.textContent + " " + (q.dataset.terms || "")))
    let category = "0"
    function filterQuestions() {
      const value = normalize(search.value.trim())
      const words = value.split(/\s+/).filter(Boolean)
      let n = 0
      filters.forEach(el => el.setAttribute("aria-pressed", String(el.dataset.filter === category)))
      questions.forEach((q, i) => {
        const found = words.every(word => text[i].includes(word))
        const show = found && (category === "0" || category === q.dataset.group)
        q.hidden = !show
        if (!show) q.open = false
        else n++
      })
      clear.hidden = !search.value
      one(".no-results").hidden = !!n
      one(".help-list").hidden = !n
      count.textContent = !value && category === "0" ? "" : n === 1 ? "1 pergunta encontrada" : n + " perguntas encontradas"
    }
    search.addEventListener("input", filterQuestions)
    search.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault()
        const first = one(".help-list details:not([hidden]) summary")
        if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ block: "center" }) }
      }
    })
    clear.addEventListener("click", () => { search.value = ""; filterQuestions(); search.focus() })
    filters.forEach(btn => btn.addEventListener("click", () => { category = btn.dataset.filter; filterQuestions() }))
    one("#clear-filters").addEventListener("click", () => {
      category = "0"; search.value = ""; filterQuestions(); search.focus()
    })
    filterQuestions()
  }

  function revealQuestion() {
    const question = document.getElementById(location.hash.slice(1))
    if (!question || !question.matches("details[id]")) return
    if (question.hidden && search) one("#clear-filters").click()
    question.open = true
    question.scrollIntoView({ block: "start", behavior: "instant" })
  }
  window.addEventListener("hashchange", revealQuestion)
  revealQuestion()
})()
