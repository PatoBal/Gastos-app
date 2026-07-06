const AMOUNT_RE = /(?:AR\$|\$|US\$)?\s*\$?\s*([\d]{1,6}(?:[.,][\d]{2,3})*)/i
const DECIMAL_COMMA_RE = /\.(\d{3})/g

function cleanPriceStr(raw) {
  const normalized = raw
    .replace(/\./g, '')
    .replace(',', '.')
  const n = parseFloat(normalized)
  return isNaN(n) ? null : n
}

function extractAmount(text) {
  const match = text.match(AMOUNT_RE)
  if (!match) return null
  const amount = cleanPriceStr(match[1])
  return amount
}

function extractDescription(text, amountStr) {
  let desc = text
    .replace(amountStr, '')
    .replace(/AR\$|US\$|\$/g, '')
    .replace(/[\s,;]+/g, ' ')
    .replace(/^(transferiste|pagaste|cobraste|recibiste|enviaste|compraste|gastaste|abonaste)\s+/i, '')
    .replace(/^(a|de|por|en|para)\s+/i, '')
    .trim()

  if (!desc) desc = 'Gasto compartido'

  return desc.charAt(0).toUpperCase() + desc.slice(1)
}

export default function parseSharedText(text) {
  if (!text || typeof text !== 'string') return null

  const amount = extractAmount(text)
  if (!amount) return null

  const amountStr = text.match(AMOUNT_RE)[0]
  const description = extractDescription(text, amountStr)

  return { description, amount }
}
