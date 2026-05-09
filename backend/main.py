"""FastAPI server for the car research chat application."""

from __future__ import annotations

import uuid
from contextlib import asynccontextmanager
from typing import Dict, Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from agent import create_agent


sessions: Dict[str, object] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    sessions.clear()


app = FastAPI(title="Car Research Chat API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    """Incoming chat message from the frontend."""

    message: str
    session_id: Optional[str] = None


class ChatResponse(BaseModel):
    """Chat response returned to the frontend."""

    response: str
    session_id: str


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    """Send a message and receive a response from the car research agent."""
    session_id = request.session_id or str(uuid.uuid4())

    agent = create_agent()
    result = agent.run(request.message, session_id=session_id)

    return ChatResponse(
        response=result.content,
        session_id=session_id,
    )


@app.post("/api/chat/stream")
async def chat_stream(request: ChatRequest):
    """Send a message and receive a streamed response from the car research agent."""
    session_id = request.session_id or str(uuid.uuid4())
    agent = create_agent()

    def generate():
        import json

        session_data = json.dumps({"session_id": session_id})
        yield f"data: {session_data}\n\n"
        stream = agent.run(
            request.message,
            session_id=session_id,
            stream=True,
            stream_events=True,
        )
        for chunk in stream:
            event = getattr(chunk, "event", None)
            event_name = event.value if hasattr(event, "value") else str(event) if event else ""

            if event_name == "ToolCallStarted":
                tool_obj = getattr(chunk, "tool", None)
                if tool_obj:
                    tool_name = getattr(tool_obj, "tool_name", "")
                    if tool_name:
                        data = json.dumps({"tool_call": tool_name})
                        yield f"data: {data}\n\n"

            elif event_name == "ToolCallCompleted":
                data = json.dumps({"tool_done": True})
                yield f"data: {data}\n\n"

            elif event_name == "RunContent":
                content = getattr(chunk, "content", None)
                if content:
                    data = json.dumps({"content": content})
                    yield f"data: {data}\n\n"

        yield "data: [DONE]\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")


@app.get("/api/health")
async def health():
    """Health check endpoint."""
    return {"status": "ok"}
