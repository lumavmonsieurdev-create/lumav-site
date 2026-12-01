/* eslint-disable @typescript-eslint/explicit-function-return-type */
const MANIFEST_URL =
  'https://raw.githubusercontent.com/lumavmonsieurdev-create/lumav-version-app/main/app_version.json'

const downloadButton = document.getElementById('download')
const status = document.getElementById('status')
const versionEl = document.getElementById('version')
const notesBox = document.getElementById('notes-box')
const notesEl = document.getElementById('notes')

let downloadUrl = ''

function isHttps(value) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

function renderFormattedNotes(container, rawText) {
  container.innerHTML = ''
  const blocks = rawText.trim().split(/\n\s*\n/)

  blocks.forEach((block, index) => {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
    if (lines.length === 0) return

    // Liste à puces (lignes commençant par •)
    if (lines.every((l) => l.startsWith('•'))) {
      const ul = document.createElement('ul')
      ul.className = 'notes-list'

      lines.forEach((line) => {
        const li = document.createElement('li')
        const cleanText = line.replace(/^•\s*/, '')
        const colonIdx = cleanText.indexOf(':')

        if (colonIdx > 0 && colonIdx < 45) {
          const strong = document.createElement('strong')
          strong.textContent = cleanText.slice(0, colonIdx + 1)
          li.appendChild(strong)
          li.appendChild(document.createTextNode(cleanText.slice(colonIdx + 1)))
        } else {
          li.textContent = cleanText
        }
        ul.appendChild(li)
      })
      container.appendChild(ul)
      return
    }

    // Titre principal ou sous-titre (bloc d'une seule ligne courte sans point final)
    if (lines.length === 1 && lines[0].length < 65 && !lines[0].endsWith('.')) {
      const heading = document.createElement(index === 0 ? 'h3' : 'h4')
      heading.className = index === 0 ? 'notes-title' : 'notes-subtitle'
      heading.textContent = lines[0]
      container.appendChild(heading)
      return
    }

    // Paragraphe classique
    const p = document.createElement('p')
    p.className = 'notes-paragraph'
    lines.forEach((line, i) => {
      if (i > 0) p.appendChild(document.createElement('br'))
      p.appendChild(document.createTextNode(line))
    })
    container.appendChild(p)
  })
}

async function loadRelease() {
  const response = await fetch(`${MANIFEST_URL}?t=${Date.now()}`, {
    cache: 'no-store',
    headers: { accept: 'application/json' }
  })
  if (!response.ok) throw new Error(`Manifeste indisponible (${response.status})`)

  const data = await response.json()
  const version = typeof data.version === 'string' ? data.version : ''
  const notes = typeof data.notes === 'string' ? data.notes : ''
  const source = typeof data.source === 'string' ? data.source : ''

  if (versionEl) versionEl.textContent = version ? `Windows · version ${version}` : 'Windows'
  if (notesEl && notesBox) {
    renderFormattedNotes(notesEl, notes)
    notesBox.hidden = notes.trim().length === 0
  }

  downloadUrl = isHttps(source) ? source : ''
  if (downloadButton instanceof HTMLButtonElement) downloadButton.disabled = !downloadUrl
}

if (downloadButton instanceof HTMLButtonElement && status instanceof HTMLElement) {
  downloadButton.addEventListener('click', () => {
    if (!downloadUrl) {
      status.textContent = 'Téléchargement indisponible pour le moment.'
      status.setAttribute('data-error', 'true')
      return
    }
    status.textContent = 'Téléchargement lancé.'
    status.removeAttribute('data-error')
    window.location.href = downloadUrl
  })
}

loadRelease().catch((error) => {
  if (status instanceof HTMLElement) {
    status.textContent =
      error instanceof Error ? error.message : 'Version indisponible pour le moment.'
    status.setAttribute('data-error', 'true')
  }
  if (downloadButton instanceof HTMLButtonElement) downloadButton.disabled = true
})
