from pydantic import BaseModel
from typing import Optional


class SecurityEvent(BaseModel):
    source_ip: Optional[str] = None
    username: Optional[str] = None
    event_type: Optional[str] = None
    severity: Optional[str] = None
    message: Optional[str] = None