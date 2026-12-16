/**
 * Grobe Agentenklasse aus dem User-Agent (Seitenzähler). Der User-Agent selbst
 * wird nie gespeichert, nur diese Klasse. Übernommen vom Trinkwassermonitor.
 */
export function agentClass(ua: string | undefined): string {
  const u = ua ?? "";
  const known: Array<[RegExp, string]> = [
    [/ChatGPT-User/i, "chatgpt-user"],
    [/OAI-SearchBot/i, "oai-searchbot"],
    [/GPTBot/i, "gptbot"],
    [/Claude-User/i, "claude-user"],
    [/Claude-SearchBot/i, "claude-searchbot"],
    [/ClaudeBot/i, "claudebot"],
    [/Perplexity-User/i, "perplexity-user"],
    [/PerplexityBot/i, "perplexitybot"],
    [/Google-Extended|GoogleOther/i, "google-ai"],
    [/Googlebot/i, "googlebot"],
    [/bingbot/i, "bingbot"],
    // PageSpeed/Lighthouse-Läufe und gesteuerte Browser sind keine Leser
    [/Chrome-Lighthouse|HeadlessChrome|PhantomJS/i, "headless"],
    [/bot|crawl|spider|slurp|fetch/i, "other-bot"],
  ];
  for (const [re, name] of known) if (re.test(u)) return name;
  return u ? "browser" : "unknown";
}
