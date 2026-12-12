
# REBUILD AI - Location Module
# Member 2: Adithya

# Fixed Bengaluru area coordinates
# Coordinates are approximate and intended for demo use.

LOCATIONS = {

    "Jayanagar": {
        "lat": 12.9308,
        "lng": 77.5838
    },

    "Banashankari": {
        "lat": 12.9255,
        "lng": 77.5468
    },

    "Rajajinagar": {
        "lat": 12.9916,
        "lng": 77.5520
    },

    "Peenya": {
        "lat": 13.0285,
        "lng": 77.5197
    },

    "Hebbal": {
        "lat": 13.0358,
        "lng": 77.5970
    },

    "Yelahanka": {
        "lat": 13.1007,
        "lng": 77.5963
    },

    "Indiranagar": {
        "lat": 12.9784,
        "lng": 77.6408
    },

    "Marathahalli": {
        "lat": 12.9569,
        "lng": 77.7011
    },

    "Whitefield": {
        "lat": 12.9698,
        "lng": 77.7500
    },

    "Electronic City": {
        "lat": 12.8452,
        "lng": 77.6602
    },

    "Kengeri": {
        "lat": 12.9177,
        "lng": 77.4833
    }

}


# Get coordinates of a particular area
def get_coordinates(area):

    if area not in LOCATIONS:
        raise ValueError(f"Unknown Bengaluru area: {area}")

    return LOCATIONS[area]


# Get all available area names
def get_all_locations():

    return list(LOCATIONS.keys())


# Convert locations into a list for API responses
def get_locations_list():

    result = []

    for area, coordinates in LOCATIONS.items():

        result.append({
            "area": area,
            "lat": coordinates["lat"],
            "lng": coordinates["lng"]
        })

    return result


# Test this module directly
if __name__ == "__main__":

    print("REBUILD AI - Bengaluru Locations")
    print("--------------------------------")

    print("Total locations:", len(LOCATIONS))

    print("\nAll available areas:")

    for area in LOCATIONS:
        print(area, ":", LOCATIONS[area])

    print("\nTesting Jayanagar coordinates:")

    print(get_coordinates("Jayanagar"))

    print("\nLocation module working successfully!")
