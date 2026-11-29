// Logins inside the NeedsMe tabs need cookies that work inside another page (SameSite=None; Secure).
const D = ["anthropic.com", "apple.com", "baidu.com", "bolt.new", "character.ai", "chatgpt.com", "claude.ai", "cohere.com", "cursor.com", "deepseek.com", "devin.ai", "doubao.com", "duck.ai", "elevenlabs.io", "facebook.com", "gamma.app", "genspark.ai", "github.com", "google.com", "grok.com", "huggingface.co", "ideogram.ai", "instagram.com", "kimi.com", "live.com", "lovable.dev", "manus.im", "meta.ai", "meta.com", "microsoft.com", "midjourney.com", "mistral.ai", "openai.com", "opencode.ai", "perplexity.ai", "phind.com", "pi.ai", "poe.com", "polarbrowser.com", "qwen.ai", "replit.com", "runwayml.com", "suno.com", "tencent.com", "v0.dev", "x.ai", "you.com", "z.ai"];
chrome.cookies.onChanged.addListener(({ removed, cookie }) => {
  if (removed || cookie.sameSite === 'no_restriction' || !D.some((d) => cookie.domain.replace(/^\./, '').endsWith(d))) return;
  const host = cookie.domain.replace(/^\./, '');
  const c = { url: 'https://' + host + cookie.path, name: cookie.name, value: cookie.value, path: cookie.path, secure: true, httpOnly: cookie.httpOnly, sameSite: 'no_restriction', storeId: cookie.storeId };
  if (!cookie.hostOnly) c.domain = cookie.domain;
  if (cookie.expirationDate) c.expirationDate = cookie.expirationDate;
  chrome.cookies.set(c).catch(() => {});
});
