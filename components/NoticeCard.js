import Link from "next/link";

const CATEGORY_STYLES = {
  Exam: "bg-exam/10 text-exam border-exam/30",
  Event: "bg-event/10 text-event border-event/30",
  General: "bg-general/10 text-general border-general/30",
};

function formatDate(dateString) {
  const d = new Date(dateString);
  return d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function NoticeCard({ notice, onDelete, tilt = 0 }) {
  const isUrgent = notice.priority === "Urgent";

  return (
    <article
      className="notice-card-enter relative rounded-sm border border-paperEdge bg-paper shadow-card p-5 pt-6 flex flex-col gap-3"
      style={{ "--tilt": `${tilt}deg`, transform: `rotate(${tilt}deg)` }}
    >
      <span className={`notice-pin ${isUrgent ? "urgent" : ""}`} aria-hidden="true" />

      {isUrgent && (
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-sm bg-urgent px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white shadow">
          Urgent
        </span>
      )}

      {notice.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={notice.image}
          alt=""
          className="h-36 w-full rounded-sm object-cover border border-paperEdge"
        />
      )}

      <div className="flex items-start justify-between gap-2">
        <h2 className="font-display text-lg font-semibold leading-snug text-ink pr-16">
          {notice.title}
        </h2>
      </div>

      <p className="text-sm text-ink/80 leading-relaxed whitespace-pre-wrap line-clamp-5">
        {notice.body}
      </p>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-paperEdge">
        <div className="flex items-center gap-2">
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-sm border ${CATEGORY_STYLES[notice.category]}`}
          >
            {notice.category}
          </span>
          <span className="text-xs text-ink/50">{formatDate(notice.publishDate)}</span>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <Link
            href={`/notices/${notice.id}/edit`}
            className="text-ink/70 hover:text-ink underline underline-offset-2"
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={() => onDelete(notice)}
            className="text-urgent hover:text-urgentDark underline underline-offset-2"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
