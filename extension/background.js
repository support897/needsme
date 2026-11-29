// Logins inside the NeedsMe tabs need cookies that work inside another page (SameSite=None; Secure).
const D = ['chatgpt.com','openai.com','claude.ai','anthropic.com','google.com','microsoft.com','live.com','grok.com','x.ai','perplexity.ai','mistral.ai','github.com','devin.ai','cursor.com','opencode.ai','polarbrowser.com'];
chrome.cookies.onChanged.addListener(({ removed, cookie }) => {
  if (removed || cookie.sameSite === 'no_restriction' || !D.some((d) => cookie.domain.replace(/^\./, '').endsWith(d))) return;
  const host = cookie.domain.replace(/^\./, '');
  const c = { url: 'https://' + host + cookie.path, name: cookie.name, value: cookie.value, path: cookie.path, secure: true, httpOnly: cookie.httpOnly, sameSite: 'no_restriction', storeId: cookie.storeId };
  if (!cookie.hostOnly) c.domain = cookie.domain;
  if (cookie.expirationDate) c.expirationDate = cookie.expirationDate;
  chrome.cookies.set(c).catch(() => {});
});
