const API_BASE = "http://localhost:8001";

export interface StreamCallbacks {
  onChunk: (content: string) => void;
  onSessionId: (id: string) => void;
  onToolCall: (toolName: string) => void;
  onToolDone: () => void;
}

export async function streamMessage(
  message: string,
  sessionId: string | null,
  callbacks: StreamCallbacks
): Promise<void> {
  const res = await fetch(`${API_BASE}/api/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      session_id: sessionId,
    }),
  });

  if (!res.ok) {
    throw new Error(`Chat request failed: ${res.status}`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") return;

      try {
        const parsed = JSON.parse(data);
        if (parsed.session_id) callbacks.onSessionId(parsed.session_id);
        if (parsed.tool_call) callbacks.onToolCall(parsed.tool_call);
        if (parsed.tool_done) callbacks.onToolDone();
        if (parsed.content) callbacks.onChunk(parsed.content);
      } catch {
        // skip malformed chunks
      }
    }
  }
}
