
import { useState } from "react";
import {
  Activity,
  BrainCircuit,
  HeartPulse,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { ML_API_BASE_URL } from "@/lib/config";

const categoricalOptions = {
  gender: ["Female", "Male"],
  ethnicity: [
    "African American",
    "Asian",
    "Caucasian",
    "Hispanic",
    "Native American",
    "Other/Unknown",
  ],
  unittype: [
    "CCU-CTICU",
    "CSICU",
    "CTICU",
    "Cardiac ICU",
    "MICU",
    "Med-Surg ICU",
    "Neuro ICU",
    "SICU",
  ],
  unitadmitsource: [
    "Acute Care/Floor",
    "Chest Pain Center",
    "Direct Admit",
    "Emergency Department",
    "Floor",
    "ICU",
    "Operating Room",
    "Other Hospital",
    "Other ICU",
    "PACU",
    "Recovery Room",
    "Step-Down Unit (SDU)",
  ],
};

type PatientInput = {
  gender: string;
  age: number;
  ethnicity: string;
  unittype: string;
  unitadmitsource: string;
  heartrate_mean: number;
  heartrate_min: number;
  heartrate_max: number;
  sao2_mean: number;
  sao2_min: number;
  sao2_max: number;
  respiration_mean: number;
  respiration_min: number;
  respiration_max: number;
};

type PredictionResult = {
  predicted_category: string;
  class_probabilities: Record<string, number>;
  model: string;
  disclaimer: string;
};

const initialValues: PatientInput = {
  gender: "Female",
  age: 45,
  ethnicity: "Other/Unknown",
  unittype: "MICU",
  unitadmitsource: "Emergency Department",
  heartrate_mean: 85,
  heartrate_min: 75,
  heartrate_max: 100,
  sao2_mean: 97,
  sao2_min: 95,
  sao2_max: 99,
  respiration_mean: 18,
  respiration_min: 15,
  respiration_max: 22,
};

const vitalGroups = [
  {
    title: "Heart rate",
    unit: "bpm",
    icon: HeartPulse,
    fields: [
      ["heartrate_mean", "Mean"],
      ["heartrate_min", "Minimum"],
      ["heartrate_max", "Maximum"],
    ],
  },
  {
    title: "Oxygen saturation",
    unit: "%",
    icon: Activity,
    fields: [
      ["sao2_mean", "Mean"],
      ["sao2_min", "Minimum"],
      ["sao2_max", "Maximum"],
    ],
  },
  {
    title: "Respiratory rate",
    unit: "breaths/min",
    icon: Activity,
    fields: [
      ["respiration_mean", "Mean"],
      ["respiration_min", "Minimum"],
      ["respiration_max", "Maximum"],
    ],
  },
] as const;

export default function SeverityPredictionPage() {
  const [form, setForm] = useState<PatientInput>(initialValues);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (key: keyof PatientInput, value: string) => {
    setForm((previous) => ({
      ...previous,
      [key]:
        key === "gender" ||
        key === "ethnicity" ||
        key === "unittype" ||
        key === "unitadmitsource"
          ? value
          : Number(value),
    }));
  };

  const handlePredict = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${ML_API_BASE_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Prediction request failed.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the ML service."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm(initialValues);
    setResult(null);
    setError("");
  };

  const severityColor =
    result?.predicted_category === "High"
      ? "text-red-600 bg-red-50 border-red-200"
      : result?.predicted_category === "Moderate"
        ? "text-amber-600 bg-amber-50 border-amber-200"
        : "text-emerald-600 bg-emerald-50 border-emerald-200";

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-teal-950 to-emerald-900 p-7 text-white shadow-xl sm:p-9">
        <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="relative">
          <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">
            <Sparkles className="h-4 w-4" />
            Jeevika AI Research Lab
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Severity Prediction
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            Explore machine learning-based severity classification using
            patient demographics and vital sign measurements.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span className="rounded-full border border-teal-300/20 bg-teal-300/10 px-3 py-1.5 text-xs text-teal-100">
              Random Forest
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-200">
              3-class classification
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-200">
              eICU research data
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
        <form onSubmit={handlePredict} className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-teal-500/10 p-2.5 text-teal-600">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold">Patient demographics</h2>
                <p className="text-xs text-muted-foreground">
                  Enter the demographic features used by the model.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium">
                  Age (years)
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  required
                  value={form.age}
                  onChange={(e) => updateField("age", e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
                />
              </div>

              {(
                Object.keys(categoricalOptions) as Array<
                  keyof typeof categoricalOptions
                >
              ).map((key) => (
                <div key={key}>
                  <label className="mb-1.5 block text-xs font-medium capitalize">
                    {key === "unittype"
                      ? "ICU unit type"
                      : key === "unitadmitsource"
                        ? "Admission source"
                        : key}
                  </label>
                  <select
                    value={form[key]}
                    onChange={(e) => updateField(key, e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
                  >
                    {categoricalOptions[key].map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </section>

          {vitalGroups.map((group) => (
            <section
              key={group.title}
              className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-teal-500/10 p-2.5 text-teal-600">
                    <group.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-semibold">{group.title}</h2>
                    <p className="text-xs text-muted-foreground">
                      Measurements from the first six hours
                    </p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">
                  {group.unit}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {group.fields.map(([key, label]) => (
                  <div key={key}>
                    <label className="mb-1.5 block text-xs font-medium">
                      {label}
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={form[key]}
                      onChange={(e) =>
                        updateField(key, e.target.value)
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <strong>Prediction failed:</strong> {error}
              <p className="mt-1 text-xs">
                Check that the FastAPI service is running on port 8000.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white shadow-lg shadow-teal-900/10 transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <BrainCircuit className="h-4 w-4" />
              )}
              {loading ? "Analysing..." : "Run severity prediction"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="flex items-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium hover:bg-muted"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </form>

        <div className="space-y-5">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-teal-600" />
              <h2 className="font-semibold">Prediction results</h2>
            </div>

            {!result ? (
              <div className="flex min-h-64 flex-col items-center justify-center text-center">
                <div className="mb-4 rounded-2xl bg-teal-500/10 p-5 text-teal-600">
                  <Activity className="h-9 w-9" />
                </div>
                <p className="font-medium">Awaiting patient data</p>
                <p className="mt-2 max-w-xs text-xs leading-5 text-muted-foreground">
                  Complete the input form and run the model to view its
                  severity classification.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className={`rounded-2xl border p-5 ${severityColor}`}>
                  <p className="text-xs font-semibold uppercase tracking-wider">
                    Predicted category
                  </p>
                  <p className="mt-2 text-3xl font-bold">
                    {result.predicted_category}
                  </p>
                  <p className="mt-1 text-xs opacity-80">
                    Output from the Random Forest model
                  </p>
                </div>

                <div>
                  <h3 className="mb-4 text-sm font-semibold">
                    Class probability scores
                  </h3>
                  <div className="space-y-4">
                    {["Low", "Moderate", "High"].map((category) => {
                      const value =
                        result.class_probabilities[category] ?? 0;
                      const barColor =
                        category === "High"
                          ? "bg-red-500"
                          : category === "Moderate"
                            ? "bg-amber-500"
                            : "bg-emerald-500";

                      return (
                        <div key={category}>
                          <div className="mb-1.5 flex justify-between text-sm">
                            <span className="font-medium">{category}</span>
                            <span className="tabular-nums text-muted-foreground">
                              {value.toFixed(2)}%
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                              style={{
                                width: `${Math.max(0, Math.min(100, value))}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
                  <p className="font-semibold text-foreground">
                    Model information
                  </p>
                  <p className="mt-1">{result.model}</p>
                  <p className="mt-1">
                    These are model probability scores, not calibrated
                    clinical probabilities.
                  </p>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/20">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
              <div>
                <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                  Research demonstration only
                </h3>
                <p className="mt-2 text-xs leading-5 text-amber-900/80 dark:text-amber-200/80">
                  This model uses ICU data from the eICU Collaborative
                  Research Database. Its severity labels are derived from
                  APACHE IVa score bands. It has not been validated for
                  community healthcare, ASHA workflows, diagnosis or
                  treatment decisions.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
