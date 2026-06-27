from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Protocol
from urllib import error, parse, request

from app.core.config import settings


class ChatProviderError(Exception):
    def __init__(self, public_message: str = "AI answer generation failed.") -> None:
        super().__init__(public_message)
        self.public_message = public_message


class ChatProvider(Protocol):
    model: str

    def generate(self, *, system_instruction: str, prompt: str) -> str:
        ...


@dataclass(frozen=True)
class GeminiChatProvider:
    model: str = settings.gemini_chat_model

    def generate(self, *, system_instruction: str, prompt: str) -> str:
        if not settings.is_gemini_configured or not settings.gemini_api_key:
            raise ChatProviderError("AI provider is not configured.")

        payload = {
            "systemInstruction": {
                "parts": [
                    {
                        "text": system_instruction,
                    }
                ]
            },
            "contents": [
                {
                    "role": "user",
                    "parts": [
                        {
                            "text": prompt,
                        }
                    ],
                }
            ],
            "generationConfig": {
                "temperature": 0.2,
            },
        }

        response_body = self._post_interaction(payload)
        answer = self._extract_output_text(response_body)
        if not answer:
            raise ChatProviderError("AI provider returned an empty answer.")

        return answer

    def _post_interaction(self, payload: dict[str, object]) -> dict[str, object]:
        model_name = self.model.removeprefix("models/")
        model_path = parse.quote(model_name, safe="")
        req = request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model_path}:generateContent",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": settings.gemini_api_key.get_secret_value(),  # type: ignore[union-attr]
            },
            method="POST",
        )

        try:
            with request.urlopen(req, timeout=45) as response:
                return json.loads(response.read().decode("utf-8"))
        except error.HTTPError as exc:
            raise ChatProviderError("AI provider rejected the request.") from exc
        except (error.URLError, TimeoutError, json.JSONDecodeError) as exc:
            raise ChatProviderError("AI provider is unavailable.") from exc

    def _extract_output_text(self, response_body: dict[str, object]) -> str:
        output_text = response_body.get("output_text")
        if isinstance(output_text, str):
            return output_text.strip()

        candidates = response_body.get("candidates")
        if isinstance(candidates, list) and candidates:
            candidate = candidates[0]
            if isinstance(candidate, dict):
                content = candidate.get("content")
                if isinstance(content, dict):
                    parts = content.get("parts")
                    if isinstance(parts, list):
                        texts = [
                            str(part["text"])
                            for part in parts
                            if isinstance(part, dict) and isinstance(part.get("text"), str)
                        ]
                        return "\n".join(texts).strip()

        return ""


class OpenAIChatProvider:
    model = "not-configured"

    def generate(self, *, system_instruction: str, prompt: str) -> str:
        raise NotImplementedError("OpenAI chat provider is reserved for a future milestone.")
