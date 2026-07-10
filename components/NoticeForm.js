import { useState } from "react";
import { useRouter } from "next/router";

const CATEGORIES = ["Exam", "Event", "General"];
const PRIORITIES = ["Normal", "Urgent"];

function toDateInputValue(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function NoticeForm({ mode, noticeId, initialValues }) {
  const router = useRouter();
  const [values, setValues] = useState({
    title: initialValues?.title ?? "",
    body: initialValues?.body ?? "",
    category: initialValues?.category ?? "General",
    priority: initialValues?.priority ?? "Normal",
    publishDate: toDateInputValue(initialValues?.publishDate) || toDateInputValue(new Date()),
    image: initialValues?.image ?? "",
  });
  const [clientErrors, setClientErrors] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }));
  }

  function validateClientSide() {
    const errors = {};
    if (!values.title.trim()) errors.title = "Title is required.";
    if (!values.body.trim()) errors.body = "Body is required.";
    if (!values.publishDate || Number.isNaN(new Date(values.publishDate).getTime())) {
      errors.publishDate = "A valid publish date is required.";
    }
    return errors;
  }

  async function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setClientErrors((prev) => ({ ...prev, image: "Please choose an image file." }));
      return;
    }
    if (file.size > 3.5 * 1024 * 1024) {
      setClientErrors((prev) => ({ ...prev, image: "Image must be under ~3.5MB." }));
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    update("image", dataUrl);
    setClientErrors((prev) => ({ ...prev, image: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError("");

    const errors = validateClientSide();
    setClientErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    setServerErrors({});

    try {
      const url = mode === "edit" ? `/api/notices/${noticeId}` : "/api/notices";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (res.status === 400) {
        const payload = await res.json();
        setServerErrors(payload.errors ?? {});
        setSubmitting(false);
        return;
      }

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        setSubmitError(payload.error || "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      router.push("/");
    } catch (err) {
      setSubmitError("Could not reach the server. Please check your connection.");
      setSubmitting(false);
    }
  }

  const errorFor = (field) => clientErrors[field] || serverErrors[field];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-ink/80">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={values.title}
          onChange={(e) => update("title", e.target.value)}
          className="mt-1 w-full rounded-sm border border-paperEdge bg-paper px-3 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-ink/30"
          placeholder="e.g. Mid-semester exam schedule released"
        />
        {errorFor("title") && <p className="mt-1 text-sm text-urgent">{errorFor("title")}</p>}
      </div>

      <div>
        <label htmlFor="body" className="block text-sm font-medium text-ink/80">
          Body
        </label>
        <textarea
          id="body"
          rows={5}
          value={values.body}
          onChange={(e) => update("body", e.target.value)}
          className="mt-1 w-full rounded-sm border border-paperEdge bg-paper px-3 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-ink/30"
          placeholder="Full details of the notice"
        />
        {errorFor("body") && <p className="mt-1 text-sm text-urgent">{errorFor("body")}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-ink/80">
            Category
          </label>
          <select
            id="category"
            value={values.category}
            onChange={(e) => update("category", e.target.value)}
            className="mt-1 w-full rounded-sm border border-paperEdge bg-paper px-3 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-ink/30"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-sm font-medium text-ink/80">Priority</span>
          <div className="mt-1 flex gap-4 pt-2">
            {PRIORITIES.map((p) => (
              <label key={p} className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="radio"
                  name="priority"
                  value={p}
                  checked={values.priority === p}
                  onChange={(e) => update("priority", e.target.value)}
                  className="accent-urgent"
                />
                {p}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="publishDate" className="block text-sm font-medium text-ink/80">
            Publish date
          </label>
          <input
            id="publishDate"
            type="date"
            value={values.publishDate}
            onChange={(e) => update("publishDate", e.target.value)}
            className="mt-1 w-full rounded-sm border border-paperEdge bg-paper px-3 py-2 text-ink focus:outline-none focus:ring-2 focus:ring-ink/30"
          />
          {errorFor("publishDate") && (
            <p className="mt-1 text-sm text-urgent">{errorFor("publishDate")}</p>
          )}
        </div>

        <div>
          <label htmlFor="image" className="block text-sm font-medium text-ink/80">
            Image <span className="text-ink/40 font-normal">(optional)</span>
          </label>
          <input
            id="image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="mt-1 w-full text-sm text-ink/70 file:mr-3 file:rounded-sm file:border-0 file:bg-ink/10 file:px-3 file:py-2 file:text-sm file:font-medium file:text-ink hover:file:bg-ink/20"
          />
          {errorFor("image") && <p className="mt-1 text-sm text-urgent">{errorFor("image")}</p>}
          {values.image && (
            <div className="mt-2 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={values.image} alt="Preview" className="h-16 w-16 rounded-sm object-cover border border-paperEdge" />
              <button
                type="button"
                onClick={() => update("image", "")}
                className="text-xs text-ink/60 underline"
              >
                Remove image
              </button>
            </div>
          )}
        </div>
      </div>

      {submitError && <p className="text-sm text-urgent">{submitError}</p>}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-sm bg-ink px-5 py-2 text-sm font-semibold text-paper hover:bg-ink/90 disabled:opacity-50"
        >
          {submitting
            ? mode === "edit"
              ? "Saving…"
              : "Posting…"
            : mode === "edit"
            ? "Save changes"
            : "Post notice"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="rounded-sm px-5 py-2 text-sm font-medium text-ink/60 hover:bg-ink/5"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
