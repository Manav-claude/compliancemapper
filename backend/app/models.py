from pydantic import BaseModel
from typing import List, Optional
from enum import Enum

class Framework(str, Enum):
    ISO_27001 = "ISO/IEC 27001"
    NIST_800_53 = "NIST 800-53"
    CIS_CONTROLS = "CIS Controls"
    SOC2 = "SOC 2"
    PCI_DSS = "PCI DSS"
    GDPR = "GDPR"

class ComplianceControlRequest(BaseModel):
    control_description: str
    reference_framework: Optional[Framework] = None
    reference_control_id: Optional[str] = None
    target_frameworks: Optional[List[Framework]] = None

class ComplianceControl(BaseModel):
    framework: str
    control_id: str
    title: str
    description: str
    category: Optional[str] = None

class MappedControl(BaseModel):
    target_framework: str
    control_id: str
    title: str
    description: str
    similarity_score: float
    compliance_todo_list: List[str]

class ComplianceMappingResponse(BaseModel):
    mapped_controls: List[MappedControl]
    total_matches: int
