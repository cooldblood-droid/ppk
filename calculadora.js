(() => {
  const root = document.querySelector('#calculadora')
  const cards = [...root.querySelectorAll('fieldset')]
  const status = root.querySelector('[role=status]')
  const initial = status.textContent
  const units = {g:['kg',1000], kg:['kg',1], ml:['L',1000], L:['L',1], un:['un',1]}
  const money = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL', maximumFractionDigits:6})
  function read(card) {
    const [price, qty] = [...card.querySelectorAll('input')].map(input => input.value.trim())
    const [unit, scale] = units[card.querySelector('select').value]
    const out = card.querySelector('output')
    out.textContent = ''
    card.classList.remove('best')
    if (!price && !qty) return null
    const p = Number(price.replace(',','.'))
    const q = Number(qty.replace(',','.'))
    if (price && (!/^\d+([.,]\d{1,2})?$/.test(price) || !p)) out.textContent = 'Use um preço positivo, como 9,50.'
    else if (qty && (!/^\d+([.,]\d{1,3})?$/.test(qty) || !q || (unit === 'un' && !Number.isInteger(q)))) {
      out.textContent = unit === 'un' ? 'Informe unidades inteiras acima de zero.' : 'Use uma quantidade positiva com até 3 casas decimais.'
    } else if (!price || !qty) out.textContent = price ? 'Falta a quantidade.' : 'Falta o preço.'
    else {
      const rate = p * scale / q
      out.textContent = (rate < 0.000001 ? 'Menos de R$ 0,000001' : money.format(rate)) + '/' + unit
      return {unit, rate}
    }
    return null
  }
  function update() {
    const [a,b] = cards.map(read)
    if (!a || !b) status.textContent = a || b ? 'Complete a outra embalagem para comparar.' : initial
    else if (a.unit !== b.unit) status.textContent = 'Compare peso com peso, volume com volume ou unidades com unidades.'
    else {
      const difference = 100 * (1 - Math.min(a.rate,b.rate) / Math.max(a.rate,b.rate))
      if (difference < 1e-10) status.textContent = 'As duas têm o mesmo preço por ' + a.unit + '.'
      else {
        const winner = a.rate < b.rate ? 0 : 1
        cards[winner].classList.add('best')
        const pct = difference < 0.1 ? 'menos de 0,1' : difference >= 99.95 ? 'mais de 99,9' : difference.toLocaleString('pt-BR',{maximumFractionDigits:1})
        status.textContent = 'A embalagem ' + 'AB'[winner] + ' custa ' + pct + '% menos por ' + a.unit + '.'
      }
    }
  }
  root.addEventListener('input', update)
  root.addEventListener('change', update)
  root.querySelector('button').onclick = () => {
    root.querySelectorAll('input').forEach(input => input.value = '')
    root.querySelectorAll('select').forEach(select => select.selectedIndex = 0)
    update()
    root.querySelector('input').focus()
  }
  update()
})()
