/** Best-effort redaction of recognizable credential shapes. Not a complete DLP system. */
export function redactText(text:string):string{
 return text
  .replace(/-----BEGIN [^-\n]*PRIVATE KEY-----[\s\S]*?-----END [^-\n]*PRIVATE KEY-----/g,'[redacted private key]')
  .replace(/\b(Bearer\s+)[A-Za-z0-9._~+\/-]+/gi,'$1[redacted]')
  .replace(/\b((?:[A-Z0-9_]*(?:API[_-]?KEY|ACCESS[_-]?TOKEN|SECRET[_-]?KEY)|password|passwd|client[_-]?secret)\s*[:=]\s*)(?:"[^"\n]*"|'[^'\n]*'|[^\s,;]+)/gi,'$1[redacted]')
  .replace(/\b(?:sk-(?:proj-|ant-)?[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,})\b/g,'[redacted token]');
}
