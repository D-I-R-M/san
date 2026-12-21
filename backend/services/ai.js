// Shared Claude client for every AI feature (chat, eligibility, request smart-fill, admin insights).
//
// Credentials: the SDK reads ANTHROPIC_API_KEY (set it in Render's Environment tab for the live site).
// For local development, `ant auth login` also works and needs no key.
// When no credentials are available, or a call fails, callers fall back to their built-in offline answers,
// so the site keeps working without AI.
const Anthropic = require("@anthropic-ai/sdk").default;
const { betaJSONSchemaOutputFormat } = require("@anthropic-ai/sdk/helpers/beta/json-schema");

const MODEL = process.env.CLAUDE_MODEL || process.env.CHAT_MODEL || "claude-opus-5-5";

// Models that accept server-side refusal fallbacks (`fallbacks: "default"`)
const FALLBACK_MODELS = ["claude-fable-5-2", "claude-fable-5-1", "claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5"];

let client = null;
const getClient = () => {
  // Short timeout: these calls sit behind a web request, so fail over to the offline answer quickly.
  if (!client) client = new Anthropic({ timeout: 45 * 1000, maxRetries: 1 });
  return client;
};

const baseParams = (effort) => {
  const params = { model: MODEL, output_config: { effort } };
  if (FALLBACK_MODELS.includes(MODEL)) {
    // If the model declines on a safety classifier, the API retries on a fallback model in the same call.
    params.betas = ["server-side-fallback-2026-07-01"];
    params.fallbacks = "default";
  }
  return params;
};

const checkStop = (msg) => {
  if (msg.stop_reason === "refusal") throw new Error("Model declined the request");
  if (msg.stop_reason === "max_tokens") throw new Error("Response was cut off (max_tokens)");
};

/** One-line reason for logs, using the SDK's typed errors. */
const describeError = (err) => {
  if (err instanceof Anthropic.AuthenticationError) return "no valid Anthropic credentials";
  if (err instanceof Anthropic.RateLimitError) return "rate limited by the Anthropic API";
  if (err instanceof Anthropic.APIConnectionTimeoutError) return "Anthropic API timed out";
  if (err instanceof Anthropic.APIConnectionError) return "could not reach the Anthropic API";
  if (err instanceof Anthropic.APIError) return `Anthropic API error ${err.status}: ${err.message}`;
  return err.message;
};

/** Ask for a reply in a fixed JSON shape. Returns the parsed object or throws. */
const askJSON = async ({ system, prompt, schema, effort = "low", maxTokens = 16000 }) => {
  const params = baseParams(effort);
  params.output_config.format = betaJSONSchemaOutputFormat(schema);
  const msg = await getClient().beta.messages.parse({
    ...params,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: prompt }],
  });
  checkStop(msg);
  if (!msg.parsed_output) throw new Error("Model reply did not match the expected format");
  return msg.parsed_output;
};

/** Plain-text reply for a conversation (used by the chatbot). Returns the text or throws. */
const askText = async ({ system, messages, effort = "low", maxTokens = 16000 }) => {
  const msg = await getClient().beta.messages.create({
    ...baseParams(effort),
    max_tokens: maxTokens,
    system,
    messages,
  });
  checkStop(msg);
  const text = msg.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
  if (!text) throw new Error("Empty reply from model");
  return text;
};

module.exports = { askJSON, askText, describeError, MODEL };
