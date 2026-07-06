const AMOUNT_RE = /(?:AR\$|US\$|EUR|\$)?\s*\$?\s*([\d]{1,10}(?:[.,][\d]{1,3})*(?:[.,]\d{1,2})?)/i

function cleanPriceStr(raw) {
  let s = raw.trim()
  const hasCommaDecimal = /,\d{2}$/.test(s) || /,\d{1}$/.test(s)
  const hasDotDecimal = /\.\d{2}$/.test(s) || /\.\d{1}$/.test(s)

  if (hasCommaDecimal) {
    s = s.replace(/\./g, '').replace(',', '.')
  } else if (hasDotDecimal) {
    s = s.replace(/,/g, '')
  } else {
    s = s.replace(/[.,]/g, '')
  }

  const n = parseFloat(s)
  return isNaN(n) ? null : n
}

function extractAmount(text) {
  const match = text.match(AMOUNT_RE)
  if (!match) return null
  return cleanPriceStr(match[1])
}

function extractDescription(text, amountStr) {
  let desc = text
    .replace(amountStr, '')
    .replace(/AR\$|US\$|\$|EUR|\u20AC|\u20B9/g, '')
    .replace(/[\s,;]+/g, ' ')
    .replace(/^(transferiste|pagaste|cobraste|recibiste|enviaste|compraste|gastaste|abonaste|acreditaste|debitaste)\s+/i, '')
    .replace(/^(a|de|por|en|para|con)\s+/i, '')
    .trim()

  if (!desc) {
    const urlMatch = text.match(/https?:\/\/[^\s]+/)
    if (urlMatch) desc = 'Comprobante online'
    else desc = 'Gasto compartido'
  }

  return desc.charAt(0).toUpperCase() + desc.slice(1)
}

export default function parseSharedText(text) {
  if (!text || typeof text !== 'string') return null

  const amount = extractAmount(text)
  if (amount === null) return null

  const match = text.match(AMOUNT_RE)
  const amountStr = match ? match[0] : ''
  const description = extractDescription(text, amountStr)

  return { description, amount }
}
