from __future__ import annotations

from app.schemas.capture import CaptureQuestion, CaptureTemplate


CAPTURE_TEMPLATES = [
    CaptureTemplate(
        id="standard-operating-procedure",
        name="Standard Operating Procedure",
        category="SOP",
        description="Capture a repeatable operating procedure with scope, steps, owners, and exceptions.",
        questions=[
            CaptureQuestion(id="purpose", label="What is the purpose of this procedure?", help_text="Explain the business outcome this SOP supports."),
            CaptureQuestion(id="scope", label="When should this procedure be used?", help_text="Describe the trigger, team, customer type, or situation."),
            CaptureQuestion(id="owner", label="Who owns or performs this procedure?", help_text="List roles or departments, not just names."),
            CaptureQuestion(id="steps", label="What are the exact steps?", help_text="Write the process in order. Include handoffs and systems used."),
            CaptureQuestion(id="exceptions", label="What exceptions or edge cases matter?", help_text="Mark unknowns clearly if the process is incomplete.", required=False),
        ],
    ),
    CaptureTemplate(
        id="department-process",
        name="Department Process",
        category="Process",
        description="Document how a department handles recurring work.",
        questions=[
            CaptureQuestion(id="department_goal", label="What department goal does this process support?", help_text="Describe why this process exists."),
            CaptureQuestion(id="inputs", label="What inputs start the process?", help_text="Examples: request, form, customer email, internal ticket."),
            CaptureQuestion(id="workflow", label="How does work move from start to finish?", help_text="List major stages and owners."),
            CaptureQuestion(id="systems", label="Which tools or systems are used?", help_text="Include software, folders, forms, or shared inboxes.", required=False),
            CaptureQuestion(id="success", label="How do you know the process is complete?", help_text="Describe the final output or success signal."),
        ],
    ),
    CaptureTemplate(
        id="faq",
        name="FAQ",
        category="FAQ",
        description="Capture frequently asked questions and approved answers.",
        questions=[
            CaptureQuestion(id="audience", label="Who is this FAQ for?", help_text="Examples: employees, customers, managers, onboarding staff."),
            CaptureQuestion(id="questions", label="What questions come up often?", help_text="List questions in plain language."),
            CaptureQuestion(id="answers", label="What are the approved answers?", help_text="Provide only known answers. Mark missing answers as Requires review."),
            CaptureQuestion(id="escalation", label="When should someone escalate?", help_text="Describe who to contact or what conditions require review.", required=False),
        ],
    ),
    CaptureTemplate(
        id="policy",
        name="Policy",
        category="Policy",
        description="Capture a business rule, policy, or operating standard.",
        questions=[
            CaptureQuestion(id="policy_statement", label="What is the policy?", help_text="State the rule in simple language."),
            CaptureQuestion(id="applies_to", label="Who or what does it apply to?", help_text="Describe teams, roles, customers, or situations."),
            CaptureQuestion(id="requirements", label="What must people do to comply?", help_text="List concrete requirements."),
            CaptureQuestion(id="exceptions", label="Are there exceptions?", help_text="If unknown, write Requires review.", required=False),
            CaptureQuestion(id="review_owner", label="Who should review or maintain this policy?", help_text="Name a role or department."),
        ],
    ),
    CaptureTemplate(
        id="checklist",
        name="Checklist",
        category="Checklist",
        description="Capture a repeatable checklist for quality control or completion.",
        questions=[
            CaptureQuestion(id="checklist_goal", label="What should this checklist accomplish?", help_text="Describe the task or outcome."),
            CaptureQuestion(id="when_used", label="When should it be used?", help_text="Describe timing or trigger."),
            CaptureQuestion(id="items", label="What items must be checked?", help_text="List each check in order."),
            CaptureQuestion(id="completion", label="What confirms the checklist is complete?", help_text="Describe the final evidence or approval.", required=False),
        ],
    ),
]


def list_capture_templates() -> list[CaptureTemplate]:
    return CAPTURE_TEMPLATES


def get_capture_template(template_id: str) -> CaptureTemplate | None:
    return next((template for template in CAPTURE_TEMPLATES if template.id == template_id), None)
