
# REBUILD AI - Environmental and Cost Impact
# Member 2: Backend

# Fixed demo assumptions from the execution plan.
# These values are estimates, not verified measurements.

IMPACT_ASSUMPTIONS = {
    "Bricks": {
        "unit": "pieces",
        "weight_per_unit_kg": 2.5,
        "new_price_per_unit": 8
    },
    "Wood / Timber": {
        "unit": "kg",
        "weight_per_unit_kg": 1,
        "new_price_per_unit": 60
    },
    "Tiles": {
        "unit": "sq ft",
        "weight_per_unit_kg": 1.5,
        "new_price_per_unit": 45
    },
    "Glass": {
        "unit": "sq ft",
        "weight_per_unit_kg": 2,
        "new_price_per_unit": 70
    },
    "Metal / Steel": {
        "unit": "kg",
        "weight_per_unit_kg": 1,
        "new_price_per_unit": 70
    },
    "Concrete": {
        "unit": "kg",
        "weight_per_unit_kg": 1,
        "new_price_per_unit": 6
    },
    "Doors and Windows": {
        "unit": "pieces",
        "weight_per_unit_kg": 20,
        "new_price_per_unit": 3500
    },
    "Other construction materials": {
        "unit": "kg",
        "weight_per_unit_kg": 1,
        "new_price_per_unit": 20
    }
}


def calculate_transaction_impact(
    category,
    quantity,
    transaction_price
):
    """
    Calculate estimated waste diverted and cost savings.

    transaction_price is the used-material price per unit.
    Returns None when category or unit assumptions are unavailable.
    """

    if category not in IMPACT_ASSUMPTIONS:
        return None

    quantity = float(quantity)
    transaction_price = float(transaction_price)

    if quantity < 0 or transaction_price < 0:
        raise ValueError("Quantity and price cannot be negative.")

    assumptions = IMPACT_ASSUMPTIONS[category]

    waste_diverted_kg = (
        quantity * assumptions["weight_per_unit_kg"]
    )

    estimated_savings = quantity * max(
        0,
        assumptions["new_price_per_unit"] - transaction_price
    )

    return {
        "waste_diverted_kg": round(waste_diverted_kg, 2),
        "estimated_savings_inr": round(estimated_savings, 2),
        "unit": assumptions["unit"],
        "is_estimated": True
    }


if __name__ == "__main__":

    result = calculate_transaction_impact(
        category="Bricks",
        quantity=400,
        transaction_price=3
    )

    print("REBUILD AI - Impact Test")
    print("------------------------")
    print("Estimated waste diverted:", result["waste_diverted_kg"], "kg")
    print("Estimated savings: Rs.", result["estimated_savings_inr"])
