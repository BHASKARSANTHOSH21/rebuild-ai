
from PIL import Image
from ai import classify
image = Image.open("test_other.jpg")

result = classify(image)

print("\nAI CLASSIFICATION RESULT")
print("------------------------")
print("Category:", result["category"])
print("Confidence:", result["score"])
print("Low confidence:", result["low_confidence"])
print("Top 3:", result["top3"])
