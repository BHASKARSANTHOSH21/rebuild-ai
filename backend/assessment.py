
def assess_condition(cracks, damage, residue, age):
    """
    Assess the condition of a reusable construction material.
    Each answer contributes 0, 1, or 2 points.
    """

    scores = {
        "cracks": {
            "None": 2,
            "Minor": 1,
            "Major": 0
        },
        "damage": {
            "None": 2,
            "Minor": 1,
            "Major": 0
        },
        "residue": {
            "None": 2,
            "Some": 1,
            "Heavy": 0
        },
        "age": {
            "Under 5 years": 2,
            "5–20 years": 1,
            "Over 20 years": 0
        }
    }

    answers = {
        "cracks": cracks,
        "damage": damage,
        "residue": residue,
        "age": age
    }

    total = 0

    for question, answer in answers.items():
        if answer not in scores[question]:
            raise ValueError(f"Invalid answer for {question}: {answer}")

        total += scores[question][answer]

    if total >= 7:
        condition = "Good"
        matching_score = 100
    elif total >= 4:
        condition = "Fair"
        matching_score = 60
    else:
        condition = "Needs inspection"
        matching_score = 20

    return {
        "total_score": total,
        "condition": condition,
        "matching_score": matching_score,
        "disclaimer": (
            "This is not a structural safety certificate. "
            "Inspection is required before structural use."
        )
    }
