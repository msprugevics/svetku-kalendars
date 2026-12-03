let tuvakie_svetki = document.getElementById('tuvakiesv')
let otrie_svetki = document.getElementById('otriesv')
let tuvaka_varda_diena = document.getElementById('tuvakavar')
let otra_varda_diena = document.getElementById('otrievar')
let visu_svetku_saraksts = document.getElementById('visi-svetki')
async function svetki(){
    const response = await fetch('data.csv')
    if (!response.ok) {
      throw new Error(`Failed to load data.csv: ${response.status}`)
    }
    const data = await response.text()
    const parsedData = parseCSV(data)
    const today = new Date()
    const events = parsedData.flatMap(person => [
      getNextEvent(person['Kad ir jūsu dzimšanas diena?'], person['Kāds ir jūsu vārds?'], 'Dzimšanas diena', today),
      getNextEvent(person['Kad ir jūsu vārda diena? (Ja ir 2 tad izvēlaties vienu)'], person['Kāds ir jūsu vārds?'], 'Vārda diena', today)
    ]).filter(Boolean)

    events.sort((first, second) => first.date - second.date)
    displayEvent(events[0], tuvakie_svetki, tuvaka_varda_diena)
    displayEvent(events[1], otrie_svetki, otra_varda_diena)
    displayAllEvents(events)
}
function parseCSV(csvText) {
  const rows = []
  let row = []
  let field = ''
  let insideQuotes = false

  for (let index = 0; index < csvText.length; index++) {
    const character = csvText[index]

    if (character === '"') {
      if (insideQuotes && csvText[index + 1] === '"') {
        field += '"'
        index++
      } else {
        insideQuotes = !insideQuotes
      }
    } else if (character === ',' && !insideQuotes) {
      row.push(field.trim())
      field = ''
    } else if ((character === '\n' || character === '\r') && !insideQuotes) {
      if (character === '\r' && csvText[index + 1] === '\n') index++
      row.push(field.trim())
      if (row.some(value => value !== '')) rows.push(row)
      row = []
      field = ''
    } else {
      field += character
    }
  }

  row.push(field.trim())
  if (row.some(value => value !== '')) rows.push(row)

  const [headers, ...records] = rows
  if (!headers) return []

  return records.map(record => Object.fromEntries(
    headers.map((header, index) => [header, record[index] ?? ''])
  ))
}

function getNextEvent(dateValue, name, type, today) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue ?? '')
  if (!match || !name) return null

  const month = Number(match[2]) - 1
  const day = Number(match[3])
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate())

  for (let year = today.getFullYear(); year <= today.getFullYear() + 8; year++) {
    const date = new Date(year, month, day)
    if (date.getMonth() === month && date.getDate() === day && date >= startOfToday) {
      return { date, name: name.trim(), type }
    }
  }

  return null
}

function displayEvent(event, typeElement, personElement) {
  if (!event) {
    typeElement.textContent = 'Nav atrasts'
    personElement.textContent = ''
    return
  }

  typeElement.textContent = `${event.type}: ${new Intl.DateTimeFormat('lv-LV', {
    day: 'numeric',
    month: 'long'
  }).format(event.date)}`
  personElement.textContent = event.name
}

function displayAllEvents(events) {
  const dateFormatter = new Intl.DateTimeFormat('lv-LV', {
    day: 'numeric',
    month: 'short'
  })

  visu_svetku_saraksts.replaceChildren()
  for (const event of events) {
    const item = document.createElement('li')
    item.textContent = `${dateFormatter.format(event.date)} — ${event.name}, ${event.type.toLowerCase()}`
    visu_svetku_saraksts.append(item)
  }
}