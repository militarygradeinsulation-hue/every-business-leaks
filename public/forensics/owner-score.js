// Owner Dependency Score: runs in the browser only. Nothing is sent anywhere.
const form = document.getElementById('owner-form')
const result = document.getElementById('owner-result')
const fixes = JSON.parse(document.getElementById('owner-fixes').textContent)
const money = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const bands = [
  [70, 'Built to run without you.', 'Your company can carry weight without you in the room. The next gains come from tightening the gaps your reports do not show.'],
  [40, 'Part asset, part job.', 'Some of the company runs on its own. The rest still waits on you. That is the part a buyer or lender will price against you.'],
  [0, 'You own a job, not an asset.', 'Most decisions, customers and knowledge sit with you. If you step away, revenue is at risk. That is the first thing to fix.'],
]
form.addEventListener('submit', e => {
  e.preventDefault()
  const items = [...form.querySelectorAll('.oq li')]
  const missing = items.find(li => !li.querySelector('input:checked'))
  if (missing) {
    missing.classList.add('oqmiss')
    missing.scrollIntoView({ behavior: 'smooth', block: 'center' })
    missing.querySelector('input').focus({ preventScroll: true })
    return
  }
  let total = 0
  const gaps = {}
  for (const li of items) {
    li.classList.remove('oqmiss')
    const v = Number(li.querySelector('input:checked').value)
    total += v
    gaps[li.dataset.area] = (gaps[li.dataset.area] || 0) + (2 - v)
  }
  const score = Math.round(total / (items.length * 2) * 100)
  const [, band, text] = bands.find(([min]) => score >= min)
  const worst = Object.entries(gaps).sort((a, b) => b[1] - a[1])[0][0]
  const fix = fixes[worst]
  const hours = Math.max(0, Number(form.hours.value) || 0)
  const rate = Math.max(0, Number(form.rate.value) || 0)
  document.getElementById('owner-score-value').value = score
  document.getElementById('owner-band').textContent = band
  document.getElementById('owner-band-text').textContent = text
  document.getElementById('owner-cost').textContent = hours && rate
    ? `Your time on work someone else could do: ${hours} hours a week × ${money(rate)} × 52 weeks = ${money(hours * rate * 52)} a year.`
    : ''
  const box = document.getElementById('owner-fix')
  box.innerHTML = ''
  const h = document.createElement('h3'); h.textContent = `Biggest gap: ${fix.problem}`
  const p = document.createElement('p'); p.textContent = `${fix.headline} First fix: ${fix.fix}, ${fix.price}, no contract.`
  const a = document.createElement('a'); a.className = 'guideLink'; a.href = `/#${worst}`; a.textContent = `See ${fix.problem.toLowerCase()} fixes`
  box.append(h, p, a)
  result.hidden = false
  result.focus({ preventScroll: true })
  result.scrollIntoView({ behavior: 'smooth', block: 'start' })
})
form.addEventListener('change', e => e.target.closest('li')?.classList.remove('oqmiss'))
