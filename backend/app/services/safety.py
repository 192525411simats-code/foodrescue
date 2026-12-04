from datetime import datetime, timezone


DANGEROUS_CONDITION_TERMS = ("spoiled", "contaminated", "bad smell", "rotten", "unsafe")


def validate_food_safety(
    preparation_time: datetime,
    safe_consumption_deadline: datetime,
    quantity: float,
    storage_details: str,
    condition_description: str,
) -> tuple[bool, str]:
    now = datetime.now(timezone.utc).replace(tzinfo=None)

    preparation = preparation_time.replace(tzinfo=None) if preparation_time.tzinfo else preparation_time
    deadline = safe_consumption_deadline.replace(tzinfo=None) if safe_consumption_deadline.tzinfo else safe_consumption_deadline

    if quantity <= 0:
        return False, "Food quantity must be greater than zero"
    if preparation > now:
        return False, "Preparation time cannot be in the future"
    if deadline <= preparation:
        return False, "Safe consumption deadline must be after preparation time"
    if deadline <= now:
        return False, "The donation is already past its safe consumption deadline"
    if len(storage_details.strip()) < 3:
        return False, "Storage details are insufficient"

    normalized_condition = condition_description.lower()
    if any(term in normalized_condition for term in DANGEROUS_CONDITION_TERMS):
        return False, "Human verification rejected the described food condition"

    return True, "Passed automated safety checks and requires human verification"
