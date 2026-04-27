import Anthropic from '@anthropic-ai/sdk';
import { AGENT_PROMPT } from '@/lib/agent-prompt';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}

export async function POST(request) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return Response.json({ error: 'messages requis' }, { status: 400 });
    }

    // Streaming SSE vers le client
    const stream = new ReadableStream({
      async start(controller) {
        const enc = new TextEncoder();

        try {
          const anthropicStream = client.messages.stream({
            model:      'claude-sonnet-4-6',
            max_tokens: 512,
            system:     AGENT_PROMPT,
            messages,
          });

          for await (const event of anthropicStream) {
            if (
              event.type === 'content_block_delta' &&
              event.delta?.type === 'text_delta'
            ) {
              const data = JSON.stringify({ text: event.delta.text });
              controller.enqueue(enc.encode(`data: ${data}\n\n`));
            }
          }

          controller.enqueue(enc.encode('data: [DONE]\n\n'));
        } catch (err) {
          const errData = JSON.stringify({ error: err.message });
          controller.enqueue(enc.encode(`data: ${errData}\n\n`));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type':                'text/event-stream',
        'Cache-Control':               'no-cache',
        'Connection':                  'keep-alive',
        'Access-Control-Allow-Origin': '*',
      },
    });

  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
