
import { useState } from "react";
import {
  analyzeImage as analyzeMaterialImage,
  createListing,
} from "../api";

const questions = [
  {
    id: "damage",
    title: "Any visible cracks, chips or breakage?",
    options: [
      { label: "None", points: 2 },
      { label: "Minor", points: 1 },
      { label: "Major", points: 0 },
    ],
  },
  {
    id: "moisture",
    title: "Any moisture damage, rot or rust?",
    options: [
      { label: "None", points: 2 },
      { label: "Minor", points: 1 },
      { label: "Major", points: 0 },
    ],
  },
  {
    id: "residue",
    title: "Any residue (mortar, paint, adhesive) still attached?",
    options: [
      { label: "None", points: 2 },
      { label: "Some", points: 1 },
      { label: "Heavy", points: 0 },
    ],
  },
  {
    id: "age",
    title: "Approximate age of the material?",
    options: [
      { label: "Under 5 years", points: 2 },
      { label: "5–20 years", points: 1 },
      { label: "Over 20 years", points: 0 },
    ],
  },
];

const categories = [
  "Bricks",
  "Wood / Timber",
  "Tiles",
  "Glass",
  "Metal / Steel",
  "Concrete",
  "Doors and Windows",
  "Other construction materials",
];

const areas = [
  "Jayanagar",
  "Banashankari",
  "Indiranagar",
  "Hebbal",
  "Electronic City",
  "Yelahanka",
  "Rajajinagar",
  "Marathahalli",
];

function getChecklistValue(questionId, answer) {
  const mappings = {
    damage: {
      None: "none",
      Minor: "minor",
      Major: "major",
    },
    moisture: {
      None: "none",
      Minor: "minor",
      Major: "major",
    },
    residue: {
      None: "none",
      Some: "some",
      Heavy: "heavy",
    },
    age: {
      "Under 5 years": "under5",
      "5–20 years": "5to20",
      "Over 20 years": "over20",
    },
  };

  return mappings[questionId]?.[answer] || answer;
}

export default function Scan() {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [analysis, setAnalysis] = useState(null);
  const [imagePath, setImagePath] = useState("");

  const [category, setCategory] = useState("Bricks");
  const [answers, setAnswers] = useState({});

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(null);

  const [form, setForm] = useState({
    title: "",
    quantity: "",
    unit: "pieces",
    price_per_unit: "",
    area: "Banashankari",
    contact_name: "",
    phone: "",
  });

  const totalScore = questions.reduce((total, question) => {
    const selected = answers[question.id];

    const option = question.options.find(
      (item) => item.label === selected
    );

    return total + (option ? option.points : 0);
  }, 0);

  const allAnswered = questions.every(
    (question) => answers[question.id]
  );

  const readiness = !allAnswered
    ? "Complete all four questions"
    : totalScore >= 7
      ? "Good"
      : totalScore >= 4
        ? "Fair"
        : "Needs inspection";

  function handleImage(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Please upload a JPG or PNG image.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setError("Image must be smaller than 8 MB.");
      return;
    }

    setImage(file);
    setImagePreview(URL.createObjectURL(file));

    // Reset previous analysis when a new image is selected.
    setAnalysis(null);
    setImagePath("");
    setSubmitted(null);
    setError("");
  }

  // REAL API: Analyze uploaded image
  async function handleAnalyze() {
    if (!image) {
      setError("Please upload a material image first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await analyzeMaterialImage(image);

      setAnalysis(result);
      setImagePath(result.image_path);
      setCategory(result.category);

      setForm((previous) => ({
        ...previous,
        title: `${result.category} - Reusable Material`,
      }));

    } catch (err) {
      console.error("Image analysis failed:", err);
      setError(
        err.message ||
        "Image analysis failed. Please check whether the AI endpoint is running."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateAnswer(questionId, value) {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: value,
    }));

    setSubmitted(null);
  }

  function updateForm(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSubmitted(null);
  }

  function changeCategory(value) {
    setCategory(value);

    setForm((previous) => ({
      ...previous,
      title: `${value} - Reusable Material`,
    }));

    setSubmitted(null);
  }

  // REAL API: Create listing
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSubmitted(null);

    if (!image || !analysis || !imagePath) {
      setError("Please upload and successfully analyze the material image.");
      return;
    }

    if (!allAnswered) {
      setError("Please complete all four condition questions.");
      return;
    }

    if (
      !form.title.trim() ||
      !form.quantity ||
      !form.price_per_unit ||
      !form.contact_name.trim() ||
      !form.phone.trim()
    ) {
      setError("Please complete all listing details.");
      return;
    }

    if (Number(form.quantity) <= 0 || Number(form.price_per_unit) < 0) {
      setError("Please enter a valid quantity and price.");
      return;
    }

    const checklist = {
      cracks: getChecklistValue("damage", answers.damage),
      moisture: getChecklistValue("moisture", answers.moisture),
      residue: getChecklistValue("residue", answers.residue),
      age: getChecklistValue("age", answers.age),
    };

    const listingData = {
      seller: {
        name: form.contact_name.trim(),
        phone: form.phone.trim(),
      },

      title: form.title.trim(),
      category: category,

      quantity: Number(form.quantity),
      unit: form.unit,
      price_per_unit: Number(form.price_per_unit),

      area: form.area,
      image_path: imagePath,

      ai: {
        category: analysis.category,
        score: analysis.score,
        overridden: category !== analysis.category,
        top3: analysis.top3 || [],
      },

      checklist: checklist,
    };

    setSubmitting(true);

    try {
      const result = await createListing(listingData);

      setSubmitted(result);

    } catch (err) {
      console.error("Listing creation failed:", err);

      setError(
        err.message ||
        "Could not create listing. Please try again."
      );

    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Seller workspace
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Material Scanner
          </h1>

          <p className="mt-2 text-gray-600">
            Upload leftover construction materials and give them
            a second life.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {/* IMAGE UPLOAD */}
        <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            1. Upload material photo
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Upload a clear JPG or PNG image (maximum 8 MB).
          </p>

          <label className="mt-5 flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-green-300 bg-green-50 p-5 text-center hover:bg-green-100">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Material preview"
                className="max-h-64 rounded-lg object-contain"
              />
            ) : (
              <>
                <span className="text-4xl">📷</span>

                <span className="mt-3 font-semibold text-gray-800">
                  Click to upload a material photo
                </span>

                <span className="mt-1 text-sm text-gray-500">
                  JPG or PNG
                </span>
              </>
            )}

            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleImage}
              className="hidden"
            />
          </label>

          {image && (
            <p className="mt-3 text-sm text-green-700">
              Selected: {image.name}
            </p>
          )}

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!image || loading}
            className="mt-5 rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {loading ? "Analyzing image..." : "Analyze Material"}
          </button>
        </section>

        {/* REAL AI RESULT */}
        {analysis && (
          <section className="mb-6 rounded-2xl border border-green-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-gray-900">
                2. AI Identification
              </h2>

              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                Live API result
              </span>
            </div>

            <div className="mt-5 rounded-xl bg-green-50 p-5">
              <p className="text-sm text-gray-600">
                Predicted material
              </p>

              <h3 className="mt-1 text-2xl font-bold text-green-800">
                {analysis.category}
              </h3>

              <p className="mt-4 text-sm font-medium text-gray-700">
                Similarity score: {Math.round(analysis.score * 100)}%
              </p>

              <div className="mt-2 h-3 overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-green-600"
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(100, analysis.score * 100)
                    )}%`,
                  }}
                />
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Similarity score, not a calibrated probability.
              </p>

              {analysis.low_confidence && (
                <p className="mt-3 rounded-lg bg-yellow-100 p-3 text-sm text-yellow-800">
                  Low confidence prediction. Please verify the
                  material category carefully.
                </p>
              )}
            </div>

            <h3 className="mt-5 font-semibold text-gray-800">
              Top three predictions
            </h3>

            <div className="mt-3 space-y-3">
              {(analysis.top3 || []).map((result, index) => (
                <div key={`${result.category}-${index}`}>
                  <div className="flex justify-between text-sm">
                    <span>{result.category}</span>
                    <span>
                      {Math.round(result.score * 100)}%
                    </span>
                  </div>

                  <div className="mt-1 h-2 rounded-full bg-gray-200">
                    <div
                      className="h-2 rounded-full bg-green-600"
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(100, result.score * 100)
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <label className="block text-sm font-semibold text-gray-700">
                Confirm or change material category
              </label>

              <select
                value={category}
                onChange={(event) => changeCategory(event.target.value)}
                className="mt-2 w-full rounded-lg border border-gray-300 p-3"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </section>
        )}

        {/* CONDITION CHECKLIST */}
        <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            3. Condition assessment
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Answer all four questions to assess reuse readiness.
          </p>

          <div className="mt-5 space-y-6">
            {questions.map((question, index) => (
              <div
                key={question.id}
                className="border-b border-gray-100 pb-5"
              >
                <p className="font-semibold text-gray-800">
                  {index + 1}. {question.title}
                </p>

                <div className="mt-3 flex flex-wrap gap-3">
                  {question.options.map((option) => (
                    <label
                      key={option.label}
                      className={`cursor-pointer rounded-lg border px-4 py-2 text-sm ${
                        answers[question.id] === option.label
                          ? "border-green-600 bg-green-50 text-green-800"
                          : "border-gray-300 text-gray-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option.label}
                        checked={answers[question.id] === option.label}
                        onChange={() =>
                          updateAnswer(question.id, option.label)
                        }
                        className="mr-2 accent-green-700"
                      />

                      {option.label}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl bg-gray-50 p-5">
            <p className="text-sm font-medium text-gray-600">
              Checklist score
            </p>

            <p className="mt-1 text-2xl font-bold text-gray-900">
              {allAnswered ? `${totalScore} / 8` : "Pending"}
            </p>

            <p className="mt-3 text-sm font-semibold text-green-800">
              Reuse readiness: {readiness}
            </p>

            {allAnswered && (
              <p className="mt-2 text-sm text-gray-600">
                Suggested use: Suitable for non-structural reuse,
                subject to inspection.
              </p>
            )}

            <p className="mt-3 text-xs text-gray-500">
              This seller checklist is a screening aid, not a
              structural safety certificate. Inspection is required
              before structural use.
            </p>
          </div>
        </section>

        {/* LISTING FORM */}
        <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            4. Create material listing
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Enter the details buyers will see.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-700">
                Listing title
              </label>

              <input
                name="title"
                value={form.title}
                onChange={updateForm}
                placeholder="Reusable bricks"
                required
                className="mt-1 w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Quantity
                </label>

                <input
                  type="number"
                  min="0.01"
                  step="any"
                  name="quantity"
                  value={form.quantity}
                  onChange={updateForm}
                  placeholder="500"
                  required
                  className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Unit
                </label>

                <select
                  name="unit"
                  value={form.unit}
                  onChange={updateForm}
                  className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                >
                  <option value="pieces">Pieces</option>
                  <option value="kg">Kg</option>
                  <option value="sq ft">Sq ft</option>
                  <option value="metres">Metres</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Price per unit (₹)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="price_per_unit"
                  value={form.price_per_unit}
                  onChange={updateForm}
                  placeholder="3"
                  required
                  className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Bengaluru area
                </label>

                <select
                  name="area"
                  value={form.area}
                  onChange={updateForm}
                  className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                >
                  {areas.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Contact name
                </label>

                <input
                  name="contact_name"
                  value={form.contact_name}
                  onChange={updateForm}
                  placeholder="Your name"
                  required
                  className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Phone number
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={updateForm}
                  placeholder="Contact number"
                  required
                  className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !analysis}
              className="w-full rounded-lg bg-green-700 px-6 py-3 font-bold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {submitting ? "Creating listing..." : "List Material"}
            </button>
          </form>

          {submitted && (
            <div className="mt-5 rounded-lg border border-green-300 bg-green-50 p-4 text-green-800">
              <p className="font-bold">
                Listing created successfully!
              </p>

              <p className="mt-2 text-sm">
                Listing ID: {submitted.id}
              </p>

              <p className="mt-1 text-sm">
                Condition: {submitted.condition_label}
              </p>

              <p className="mt-1 text-sm">
                Checklist points: {submitted.checklist_points}
              </p>

              <p className="mt-1 text-sm">
                Status: {submitted.status}
              </p>

              <p className="mt-2 text-sm">
                Suggested use: {submitted.suggested_use}
              </p>
            </div>
          )}
        </section>

        <p className="pb-5 text-center text-xs text-gray-500">
          REBUILD AI · Give construction materials a second life.
        </p>
      </div>
    </div>
  );
}
