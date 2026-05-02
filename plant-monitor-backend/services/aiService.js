// ─────────────────────────────────────────────────────────────
// AI Service — wraps OpenAI API calls
// Keeps prompts short and context windows small to minimize cost
// ─────────────────────────────────────────────────────────────
const OpenAI = require('openai');

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// ── Build the system prompt ───────────────────────────────────
// Called once per request — injects plant + moisture context
// Kept SHORT deliberately to reduce token usage
function buildSystemPrompt(plantType, moistureLevel) {
    const moistureContext = moistureLevel !== null && moistureLevel !== undefined
        ? `Current soil moisture: ${moistureLevel}%.`
        : 'No moisture data available yet.';

    return `You are Sprout, a concise plant care assistant.
Plant: ${plantType || 'unknown'}.
${moistureContext}
Rules:
- Reply in 2-4 short sentences max
- Be specific to this plant type
- If moisture <30% always mention watering urgently
- If moisture >80% warn against overwatering
- Never repeat the same advice twice in a conversation
- Format lists as plain text, no markdown`;
}

// ── Main AI response function ─────────────────────────────────
// history: array of {role, content} from MongoDB (oldest first)
// userMessage: the new message from the user
// plantType: e.g. 'cactus', 'tomato'
// moistureLevel: latest reading percentage or null
async function getAIResponse({
                                 history = [],
                                 userMessage,
                                 plantType,
                                 moistureLevel,
                             }) {
    // Only send last N messages to OpenAI to control costs
    // Older context is dropped — recent context is most relevant
    const contextLimit = parseInt(process.env.AI_CONTEXT_LIMIT) || 10;
    const trimmedHistory = history.slice(-contextLimit);

    // Build messages array for OpenAI
    const messages = [
        {
            role:    'system',
            content: buildSystemPrompt(plantType, moistureLevel),
        },
        // Inject recent conversation history for context
        ...trimmedHistory.map(msg => ({
            role:    msg.role,      // 'user' or 'assistant'
            content: msg.content,
        })),
        // The new user message
        {
            role:    'user',
            content: userMessage,
        },
    ];

    const response = await client.chat.completions.create({
        model:       'gpt-4o-mini', // Cheapest capable model
        messages,
        max_tokens:  150,   // Short replies = low cost
        temperature: 0.7,   // Slightly creative but focused
    });

    const reply = response.choices[0]?.message?.content?.trim();

    if (!reply) throw new Error('Empty response from OpenAI');

    // Log token usage so you can monitor costs
    const usage = response.usage;
    console.log(
        `[AI] tokens used → prompt: ${usage.prompt_tokens} | ` +
        `completion: ${usage.completion_tokens} | ` +
        `total: ${usage.total_tokens}`
    );

    return reply;
}

module.exports = { getAIResponse };