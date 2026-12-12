
# REBUILD AI - Reuse Readiness Assessment
# Member 2: Backend

CHECKLIST_POINTS = {
    "cracks": {
        "none": 2,
        "minor": 1,
        "major": 0
    },
    "moisture": {
        "none": 2,
        "minor": 1,
        "major": 0
    },
    "residue": {
        "none": 2,
        "some": 1,
        "heavy": 0
    },
    "age": {
        "under5": 2,
        "5to20": 1,
        "over20": 0
    }
}

CONDITION_LABELS = {
    "Good": (7, 8),
    "Fair": (4, 6),
    "Needs inspection": (0, 3)
}

DISCLAIMER = (
    "This is a preliminary seller-reported assessment, "
    "not a structural safety certification. "
    "Professional inspection may be required before reuse."
)


def assess_condition(checklist):
    """
    Calculate reuse-readiness points and condition label.

    Expected checklist:
    {
        "cracks": "none",
        "moisture": "none",
        "residue": "some",
        "age": "under5"
    }
    """

    if not isinstance(checklist, dict):
        raise ValueError("Checklist must be a dictionary.")

    total_points = 0

    for question, answer_options in CHECKLIST_POINTS.items():

        if question not in checklist:
            raise ValueError(f"Missing checklist answer: {question}")

        answer = str(checklist[question]).strip().lower()

        if answer not in answer_options:
            raise ValueError(
                f"Invalid answer '{answer}' for {question}"
            )

        total_points += answer_options[answer]

    if total_points >= 7:
        label = "Good"
    elif total_points >= 4:
        label = "Fair"
    else:
        label = "Needs inspection"

    return {
        "checklist_points": total_points,
        "condition_label": label,
        "disclaimer": DISCLAIMER
    }


if __name__ == "__main__":

    sample_checklist = {
        "cracks": "none",
        "moisture": "none",
        "residue": "some",
        "age": "under5"
    }

    result = assess_condition(sample_checklist)

    print("REBUILD AI - Assessment Test")
    print("----------------------------")
    print("Checklist:", sample_checklist)
    print("Points:", result["checklist_points"])
    print("Condition:", result["condition_label"])
    print("Disclaimer:", result["disclaimer"])
