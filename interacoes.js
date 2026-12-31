(() => {
  "use strict"
  const $ = (selector, root = document) => root.querySelector(selector)
  const all = (selector, root = document) => [...root.querySelectorAll(selector)]
  const menuButton = $(".menu-btn")
  const menu = $("#menu")
  function toggleMenu(open) {
    menuButton.setAttribute("aria-expanded", String(open))
    menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu")
    menu.classList.toggle("open", open)
  }
  menuButton.addEventListener("click", () => toggleMenu(!menu.classList.contains("open")))
  document.addEventListener("click", e => {
    if (!e.target.closest(".menu-btn")) toggleMenu(false)
  })
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      toggleMenu(false)
      menuButton.focus()
    }
  })
  document.addEventListener("focusin", e => {
    if (!e.target.closest(".top")) toggleMenu(false)
  })
  matchMedia("(min-width:1001px)").addEventListener("change", () => toggleMenu(false))

  // Uma só janela aberta de cada vez. Ao fechar, devolva o foco à origem.
  let trigger
  function openDialog(id, origin) {
    const old = $("dialog[open]")
    if (old) old.close()
    else trigger = origin.closest("#menu.open") ? menuButton : origin
    const dialog = $(id)
    dialog.showModal()
    dialog.scrollTop = 0
  }
  all("dialog").forEach(dialog => {
    dialog.addEventListener("close", () => {
      if (!$("dialog[open]") && trigger) trigger.focus({ preventScroll: true })
    })
    dialog.addEventListener("click", e => {
      if (e.target === dialog || e.target.closest("[data-close]")) dialog.close()
    })
  })

  const status = $("#copy-status")
  const copyButton = $("[data-copy]")
  if (copyButton && status) {
    all("[data-test]").forEach(el => el.addEventListener("click", () => {
      status.textContent = "Você pode revisar a mensagem antes de enviar."
      $("span", copyButton).textContent = "Copiar"
      openDialog("#access", el)
    }))
    copyButton.addEventListener("click", async () => {
      const email = $("#email")
      let copied = false
      try {
        await navigator.clipboard.writeText(email.textContent)
        copied = true
      } catch {
        const range = document.createRange()
        range.selectNodeContents(email)
        const sel = window.getSelection()
        sel.removeAllRanges()
        sel.addRange(range)
        try { copied = document.execCommand("copy") } catch {}
        if (copied) sel.removeAllRanges()
      }
      $("span", copyButton).textContent = copied ? "Copiado" : "Copiar"
      status.textContent = copied ? "Endereço copiado. Cole no seu app de e-mail." : "O endereço está selecionado. Use a opção Copiar no seu dispositivo."
    })
  }

  // As seções interativas e a galeria usam as mesmas 10 capturas da versão 0.26.0. O último valor marca as telas novas.
  const shots = [
    ["Comparar embalagens", "Compare duas embalagens de pesos, volumes ou quantidades diferentes e veja na hora qual compensa e quanto você economiza.", "Comparação entre pacotes de café de 250 g e 500 g no PPK mostrando economia na Opção B"],
    ["Promoções e atacado", "Digite 3 em Levando e 2 em Pago. Confira a opção unid. para comparar o leve 3, pague 2 com o pacote maior.", "Comparador do PPK com promoção Leve 3, pague 2 ativada na Opção A"],
    ["Modo supermercado", "Defina um orçamento em reais antes de começar. O PPK soma só o que entra no carrinho e avisa aos 80%, 90% e 100% do limite.", "Lista de compras no Modo supermercado com orçamento de R$ 80,00 e barra de progresso"],
    ["Importar do WhatsApp ou IA", "Copie a lista no WhatsApp, numa nota ou na resposta da IA e volte para o PPK. Ele separa os itens para você conferir.", "Tela Importar lista do PPK com o passo a passo para copiar a mensagem e o botão Abrir o WhatsApp"],
    ["Calculadora e tendência", "Descubra quanto sai 1 kg, 500 g, 1 litro ou a unidade e veja se o preço subiu ou caiu em relação à última compra.", "Calculadora com café de 500 g por R$ 31,90, 1 kg por R$ 63,80 e aviso de que ficou 6,7% mais caro"],
    ["Histórico e economia", "Acompanhe os preços pagos em cada mercado e veja a economia estimada nas compras confirmadas do mês, do ano e desde o início.", "Painel de economia estimada e histórico de compras salvas no PPK"],
    ["Tela inicial", "Acesso rápido à comparação, à foto da etiqueta, ao leitor de código de barras, ao resumo da sua lista e aos últimos preços registrados.", "Tela inicial do PPK com a economia do mês e os botões Comparar e Ler etiqueta de preço"],
    ["Cartão mensal", "Acompanhe sua meta na tela inicial. Toque em Compartilhar para enviar a economia estimada do mês sem revelar produtos ou mercados.", "Cartão mensal do PPK com R$ 8,60 de economia estimada"],
    ["Etiqueta de preço", "Tire uma foto da etiqueta do mercado. O PPK mostra o produto, o preço e quanto sai o quilo, e pergunta se você vai levar.", "Etiqueta de café de 500 g por R$ 27,90 lida pelo PPK, com 1 kg por R$ 55,80 e a pergunta Vai levar?", true],
    ["Quantidade na lista", "Vai levar mais de um? Toque no + ao lado do item. O total da lista acompanha.", "Lista do PPK com 2 pacotes de arroz por R$ 13,80 e 3 de feijão por R$ 25,47", true]
  ]
  const sources = all("#captures img").map(img => img.dataset.src)
  const photo = $("#step-photo")
  const stage = $(".walk-stage")
  const steps = all(".step button")
  steps.forEach(button => button.addEventListener("click", () => {
    const wasOpen = button.getAttribute("aria-expanded") === "true"
    steps.forEach(other => {
      const on = !wasOpen && button === other
      other.setAttribute("aria-expanded", String(on))
      other.closest(".step").classList.toggle("active", on)
      document.getElementById(other.getAttribute("aria-controls")).hidden = !on
    })
    const i = Number(button.dataset.step)
    stage.dataset.step = String(i)
    photo.dataset.gallery = String(i)
    photo.setAttribute("aria-label", "Ampliar tela de " + shots[i][0].toLowerCase())
    $("img", photo).src = sources[i]
    $("img", photo).alt = shots[i][2]
  }))

  const reportButtons = all("[data-report]")
  reportButtons.forEach(button => button.addEventListener("click", () => {
    const i = Number(button.dataset.report)
    const view = $(".report-view")
    for (const tab of reportButtons) tab.setAttribute("aria-pressed", String(tab === button))
    view.dataset.gallery = String(i)
    view.setAttribute("aria-label", "Ampliar captura de " + shots[i][0].toLowerCase())
    $("img", view).src = sources[i]
    $("img", view).alt = shots[i][2]
    $(".report-footer [data-gallery]").dataset.gallery = String(i)
  }))

  const gallery = $("#gallery")
  const zoom = $("#zoom-shot")
  const allShots = shots.map((_, index) => index)
  const tour = [6, 0, 1, 4, 8, 3, 9, 2, 5, 7]
  let sequence = allShots
  let current = 0
  function setZoom(active) {
    gallery.classList.toggle("zoomed", active)
    zoom.setAttribute("aria-pressed", String(active))
    zoom.setAttribute("aria-label", active ? "Reduzir captura" : "Ampliar captura")
    $(".caption-end", gallery).textContent = "Telas do PPK com dados de exemplo. Toque na imagem para " + (active ? "reduzir." : "ampliar.")
    gallery.scrollTop = 0
  }
  zoom.addEventListener("click", () => setZoom(!gallery.classList.contains("zoomed")))
  function showSlide(n) {
    setZoom(false)
    current = (n + sequence.length) % sequence.length
    const i = sequence[current]
    const [title, copy, alt, nova] = shots[i]
    $("#full-screen").src = sources[i]
    $("#full-screen").alt = alt
    $("#gallery-tag").textContent = sequence === tour ? "Como funciona" : nova ? "PPK · Novo na 0.26.0" : "PPK · Grátis"
    $("#gallery-title").textContent = title
    $("#caption").textContent = copy
    $("#counter").textContent = [current + 1, sequence.length].map(n => String(n).padStart(2, "0")).join(" / ")
  }
  all("[data-gallery],[data-tour]").forEach(el => el.addEventListener("click", () => {
    sequence = el.hasAttribute("data-tour") ? tour : allShots
    showSlide(Number(el.dataset.gallery || 0))
    openDialog("#gallery", el)
  }))
  $("#forward").addEventListener("click", () => showSlide(current + 1))
  $("#back").addEventListener("click", () => showSlide(current - 1))
  gallery.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") showSlide(current - 1)
    if (e.key === "ArrowRight") showSlide(current + 1)
  })
  let gesture
  gallery.addEventListener("touchstart", e => { gesture = e.touches.length === 1 ? e.touches[0] : null }, { passive: true })
  gallery.addEventListener("touchend", e => {
    if (!gesture || gallery.classList.contains("zoomed")) return
    const dx = e.changedTouches[0].clientX - gesture.clientX
    const dy = e.changedTouches[0].clientY - gesture.clientY
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) showSlide(current + (dx < 0 ? 1 : -1))
    gesture = null
  }, { passive: true })
})()
