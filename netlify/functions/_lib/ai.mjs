import OpenAI from "openai";

// Netlify AI Gateway injects OPENAI_API_KEY / OPENAI_BASE_URL at runtime, so the default constructor works.
// OpenAI is used for the interactive features because it streams token by token through the gateway
// (first words after ~1 s) and supports live web search with source citations.
const openai = new OpenAI();
export const AI_MODEL = process.env.TEACHER_MODEL || "gpt-5.5";

/**
 * Streams an answer. Yields {type:"text",text} events, then {type:"done",sources,grounded,model,updatedAt}.
 * `messages` is an array of {role:"user"|"assistant", content}.
 */
export async function* streamAI({system, messages, search=false, maxOutputTokens=1800, effort="low", signal}) {
  const sources = [];
  let gotText = false, searched = false;
  try {
    const stream = await openai.responses.create({
      model: AI_MODEL,
      instructions: system,
      input: messages,
      reasoning: {effort},
      max_output_tokens: maxOutputTokens + 1200,
      ...(search ? {tools:[{type:"web_search"}]} : {}),
      stream: true
    }, {signal, timeout: 58000, maxRetries: 1});

    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta" && ev.delta) { gotText = true; yield {type:"text", text:ev.delta}; }
      else if (ev.type === "response.web_search_call.searching") { searched = true; yield {type:"status", status:"searching"}; }
      else if (ev.type === "response.output_text.annotation.added" && ev.annotation?.type === "url_citation") {
        const url = String(ev.annotation.url || "").replace(/[?&]utm_source=openai$/, "");
        if (url && !sources.some(s => s.url === url)) sources.push({title: ev.annotation.title || url, url});
      }
      else if (ev.type === "response.failed" || ev.type === "error") {
        throw new Error(ev.response?.error?.message || ev.message || "Die KI-Anfrage ist fehlgeschlagen.");
      }
    }
  } catch (e) {
    if (e?.name === "AbortError" || e?.constructor?.name === "APIUserAbortError") throw new Error("Anfrage abgebrochen.");
    if (e?.status === 429) throw new Error("Die KI ist gerade stark ausgelastet. Bitte in einer Minute erneut versuchen.");
    if (e?.constructor?.name === "APIConnectionTimeoutError") throw new Error("Die KI hat nicht rechtzeitig geantwortet. Bitte erneut versuchen.");
    throw e;
  }
  if (!gotText) throw new Error("Die KI hat keine Textantwort geliefert.");
  yield {type:"done", sources:sources.slice(0,12), grounded:searched || sources.length>0, model:AI_MODEL, updatedAt:new Date().toISOString()};
}
