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

async function loadRelease() {
  const response = await fetch(MANIFEST_URL, {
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
    notesEl.textContent = notes
    notesBox.hidden = notes.length === 0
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
