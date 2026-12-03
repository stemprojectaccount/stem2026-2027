"""Bộ điều phối prompt cho Qwen3.5 4B chạy local (đặc tả Dac_Ta_Toi_Uu_AI_Local_Qwen3_5_4B)."""
from .assistant import Answer, Session, ask
from .client import LocalAIError

__all__ = ["Answer", "Session", "ask", "LocalAIError"]
