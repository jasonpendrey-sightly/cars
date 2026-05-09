import { useState, useCallback } from "react";
import { streamMessage } from "@/lib/api";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface UseChatReturn {
  messages: Message[];
  isLoading: boolean;
  isStreaming: boolean;
  activeToolCall: string | null;
  error: string | null;
  send: (content: string) => Promise<void>;
  clearMessages: () => void;
}

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeToolCall, setActiveToolCall] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (content: string) => {
      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);
      setIsStreaming(false);
      setActiveToolCall(null);
      setError(null);

      const assistantId = crypto.randomUUID();
      let started = false;

      try {
        await streamMessage(content, sessionId, {
          onSessionId: (id) => setSessionId(id),
          onToolCall: (toolName) => setActiveToolCall(toolName),
          onToolDone: () => setActiveToolCall(null),
          onChunk: (chunk) => {
            if (!started) {
              started = true;
              setIsStreaming(true);
              setActiveToolCall(null);
              const msg: Message = {
                id: assistantId,
                role: "assistant",
                content: chunk,
                timestamp: new Date(),
              };
              setMessages((prev) => [...prev, msg]);
            } else {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: m.content + chunk }
                    : m
                )
              );
            }
          },
        });
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Something went wrong";
        setError(errorMsg);
      } finally {
        setIsLoading(false);
        setIsStreaming(false);
        setActiveToolCall(null);
      }
    },
    [sessionId]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setSessionId(null);
    setError(null);
    setActiveToolCall(null);
    setIsStreaming(false);
  }, []);

  return { messages, isLoading, isStreaming, activeToolCall, error, send, clearMessages };
}
