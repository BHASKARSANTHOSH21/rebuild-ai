
from matching import calculate_scores, haversine_distance


def test_matching():
    buyer = {
        "category": "Bricks",
        "quantity": 400,
        "area": "Jayanagar",
        "max_distance_km": 10,
        "max_price": 5
    }

    # Exactly 4 km away, for testing the plan's worked example.
    listing = {
        "category": "Bricks",
        "quantity": 500,
        "lat": 12.9308,
        "lng": 77.5838,
        "price_per_unit": 3,
        "condition_label": "Good"
    }

    result = calculate_scores(listing, buyer)

    print("Same-area distance score:", result["breakdown"]["distance"])
    print("Worked example score:", result["score"])

    assert result["breakdown"]["distance"] == 100
    assert result["score"] == 100

    # Half the required quantity gives Q = 50.
    listing["quantity"] = 200
    result = calculate_scores(listing, buyer)
    assert result["breakdown"]["quantity"] == 50

    # Double the budget gives B = 0.
    listing["quantity"] = 500
    listing["price_per_unit"] = 10
    result = calculate_scores(listing, buyer)
    assert result["breakdown"]["budget"] == 0

    # Wrong category must be rejected.
    listing["category"] = "Tiles"
    assert calculate_scores(listing, buyer) is None

    # A listing beyond the radius must be rejected.
    far_listing = {
        "category": "Bricks",
        "quantity": 500,
        "lat": 13.1007,
        "lng": 77.5963,
        "price_per_unit": 3,
        "condition_label": "Good"
    }
    assert calculate_scores(far_listing, buyer) is None

    print("All matching tests passed!")


if __name__ == "__main__":
    test_matching()
