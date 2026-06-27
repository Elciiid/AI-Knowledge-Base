from pydantic import BaseModel


class KnowledgeRequest(BaseModel):
    message: str


class KnowledgeResponse(BaseModel):
    message: str
