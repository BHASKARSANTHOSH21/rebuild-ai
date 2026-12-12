
import math

from locations import get_coordinates


EARTH_RADIUS_KM = 6371


def haversine_distance(lat1, lon1, lat2, lon2):
    """Calculate distance between two coordinates in kilometres."""

    lat1 = math.radians(lat1)
    lon1 = math.radians(lon1)
    lat2 = math.radians(lat2)
    lon2 = math.radians(lon2)

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1) * math.cos(lat2)
        * math.sin(dlon / 2) ** 2
    )

    return 2 * EARTH_RADIUS_KM * math.asin(math.sqrt(a))


def calculate_scores(listing, buyer):
    """Calculate the five matching scores and final weighted score."""

    # T: Material type
    if listing["category"] != buyer["category"]:
        return None

    type_score = 100

    # Q: Quantity
    required_quantity = float(buyer["quantity"])
    listed_quantity = float(listing["quantity"])

    if required_quantity <= 0:
        raise ValueError("Required quantity must be greater than zero.")

    quantity_score = min(
        100,
        100 * listed_quantity / required_quantity
    )

    # D: Distance
    buyer_location = get_coordinates(buyer["area"])

    distance = haversine_distance(
        listing["lat"],
        listing["lng"],
        buyer_location["lat"],
        buyer_location["lng"]
    )

    max_distance = float(buyer["max_distance_km"])

    if max_distance <= 0:
        raise ValueError("Maximum distance must be greater than zero.")

    if distance > max_distance:
        return None

    distance_score = 100 * (1 - distance / max_distance)

    # C: Condition
    condition_scores = {
        "Good": 100,
        "Fair": 60,
        "Needs inspection": 20
    }

    condition_score = condition_scores.get(
        listing["condition_label"], 20
    )

    # B: Budget
    budget = float(buyer["max_price"])
    price = float(listing["price_per_unit"])

    if budget <= 0:
        raise ValueError("Maximum budget must be greater than zero.")

    if price <= budget:
        budget_score = 100
    else:
        budget_score = max(
            0,
            100 * (1 - (price - budget) / budget)
        )

    # Final weighted matching score
    final_score = (
        0.35 * type_score
        + 0.25 * quantity_score
        + 0.20 * distance_score
        + 0.10 * condition_score
        + 0.10 * budget_score
    )

    return {
        "score": round(final_score, 1),
        "distance_km": round(distance, 1),
        "breakdown": {
            "type": round(type_score, 1),
            "quantity": round(quantity_score, 1),
            "distance": round(distance_score, 1),
            "condition": round(condition_score, 1),
            "budget": round(budget_score, 1)
        }
    }


def find_matches(listings, buyer):
    """Filter, score and rank suitable available listings."""

    matches = []

    for listing in listings:

        # Only available listings with remaining quantity.
        if listing["status"] != "available":
            continue

        if float(listing["quantity"]) <= 0:
            continue

        result = calculate_scores(listing, buyer)

        if result is None:
            continue

        matches.append({
            "listing": listing,
            "score": result["score"],
            "distance_km": result["distance_km"],
            "breakdown": result["breakdown"]
        })

    # Highest score first, then lower price, then newer listing.
    matches.sort(
        key=lambda item: (
            -item["score"],
            float(item["listing"]["price_per_unit"]),
            item["listing"].get("created_at", "")
        ),
        reverse=False
    )

    return matches[:10]


if __name__ == "__main__":
    print("REBUILD AI matching engine loaded successfully!")
