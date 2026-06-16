const SPREADSHEET_ID = '1N3az74y4USYi3O8etAl-giRxVm3QL0YXKqIfFE7P3Gg'
const SHEETS_BASE = 'https://sheets.googleapis.com/v4/spreadsheets'

async function importPrivateKey(pem) {
  const contents = pem
    .replace('-----BEGIN PRIVATE KEY-----', '')
    .replace('-----END PRIVATE KEY-----', '')
    .replace(/\s/g, '')
  const binary = Uint8Array.from(atob(contents), c => c.charCodeAt(0))
  return crypto.subtle.importKey(
    'pkcs8',
    binary.buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  )
}

function b64url(input) {
  const str = input instanceof ArrayBuffer
    ? String.fromCharCode(...new Uint8Array(input))
    : input
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function makeJWT(clientEmail, privateKeyPem) {
  const key = await importPrivateKey(privateKeyPem)
  const now = Math.floor(Date.now() / 1000)
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const payload = b64url(JSON.stringify({
    iss: clientEmail,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now,
  }))
  const data = `${header}.${payload}`
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(data))
  return `${data}.${b64url(sig)}`
}

export async function getAccessToken(env) {
  const privateKey = env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n')
  const jwt = await makeJWT(env.GOOGLE_CLIENT_EMAIL, privateKey)
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  })
  const { access_token, error } = await res.json()
  if (error) throw new Error(`Google auth: ${error}`)
  return access_token
}

export async function readSheet(token, range) {
  const res = await fetch(`${SHEETS_BASE}/${SPREADSHEET_ID}/values/${range}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  if (data.error) throw new Error(`Sheets read error: ${data.error.message}`)
  return data.values || []
}

export async function appendRow(token, range, values) {
  const res = await fetch(
    `${SHEETS_BASE}/${SPREADSHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: [values] }),
    }
  )
  const data = await res.json()
  if (data.error) throw new Error(`Sheets append error: ${data.error.message}`)
  return data
}

export async function updateCell(token, range, value) {
  const res = await fetch(
    `${SHEETS_BASE}/${SPREADSHEET_ID}/values/${range}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: [[value]] }),
    }
  )
  return res.json()
}
