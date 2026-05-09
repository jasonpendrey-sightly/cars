import { useRef, useEffect } from "react";
import { Car, Loader2, RotateCcw, AlertCircle, Search, GitCompareArrows, DollarSign, ShieldCheck, Globe } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { SuggestedQueries } from "@/components/SuggestedQueries";
import { useChat } from "@/hooks/useChat";

const TOOL_LABELS: Record<string, { label: string; icon: typeof Search }> = {
  search_car_reviews: { label: "Searching car reviews", icon: Search },
  compare_cars: { label: "Comparing cars", icon: GitCompareArrows },
  search_car_pricing: { label: "Looking up pricing", icon: DollarSign },
  search_car_reliability: { label: "Checking reliability", icon: ShieldCheck },
  search_carvana_listings: { label: "Searching Carvana listings", icon: Car },
};

const ChatPanel = () => {
  const { messages, isLoading, isStreaming, activeToolCall, error, send, clearMessages } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, activeToolCall]);

  const isEmpty = messages.length === 0;

  const toolInfo = activeToolCall ? TOOL_LABELS[activeToolCall] : null;
  const ToolIcon = toolInfo?.icon ?? Globe;
  const toolLabel = toolInfo?.label ?? `Running ${activeToolCall}`;

  return (
    <div className="flex flex-col h-screen max-w-3xl mx-auto w-full">
      <header className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <Car className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-semibold">AutoResearch</h1>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            AI-powered
          </span>
        </div>
        {!isEmpty && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearMessages}
            className="text-muted-foreground"
          >
            <RotateCcw className="h-4 w-4 mr-1" />
            New chat
          </Button>
        )}
      </header>

      <ScrollArea className="flex-1">
        <div className="py-4">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center gap-6 pt-20 px-4">
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary/10">
                <Car className="h-8 w-8 text-primary" />
              </div>
              <div className="text-center space-y-2">
                <h2 className="text-xl font-semibold">
                  Car Research Assistant
                </h2>
                <p className="text-sm text-muted-foreground max-w-md">
                  Search reviews, compare models, check pricing, and find
                  reliability data for any car. Powered by real-time web search.
                </p>
              </div>
              <Separator className="max-w-xs" />
              <SuggestedQueries onSelect={send} />
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              {isLoading && !isStreaming && (
                <div className="flex gap-3 px-4 py-3">
                  <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <Car className="h-4 w-4 text-secondary-foreground" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {activeToolCall ? (
                      <div className="bg-secondary rounded-xl rounded-bl-sm px-4 py-3 flex items-center gap-2 text-sm text-muted-foreground">
                        <ToolIcon className="h-4 w-4 animate-pulse" />
                        {toolLabel}...
                      </div>
                    ) : (
                      <div className="bg-secondary rounded-xl rounded-bl-sm px-4 py-3 flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Thinking...
                      </div>
                    )}
                  </div>
                </div>
              )}
              {error && (
                <div className="flex items-center gap-2 mx-4 px-3 py-2 rounded-lg bg-destructive/10 text-destructive text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}
            </>
          )}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <ChatInput onSend={send} isLoading={isLoading} />
    </div>
  );
};

export { ChatPanel };
