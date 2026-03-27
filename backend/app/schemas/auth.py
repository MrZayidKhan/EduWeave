from pydantic import BaseModel, EmailStr


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserSummary(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    department_id: int | None = None
    section_id: int | None = None
    semester: int | None = None

    model_config = {"from_attributes": True}
