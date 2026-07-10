import { useState } from "react";
import Link from "next/link";
import prisma from "@/lib/prisma";
import NoticeCard from "@/components/NoticeCard";
import ConfirmDialog from "@/components/ConfirmDialog";

export async function getServerSideProps() {
  // Urgent-first ordering happens here, in the Prisma query - see the
  // matching comment in pages/api/notices/index.js for why this works.
  const notices = await prisma.notice.findMany({
    orderBy: [{ priority: "asc" }, { publishDate: "desc" }],
  });

  return {
    props: {
      notices: JSON.parse(JSON.stringify(notices)),
    },
  };
}

// Small deterministic "tilt" per card so the board doesn't look like a
// rigid grid of identical rectangles - purely decorative, seeded by id.
function tiltFor(id) {
  const seq = [-1.1, 0.8, -0.5, 1.2, 0, -0.9, 0.6];
  return seq[id % seq.length];
}

export default function Home({ notices }) {
  const [items, setItems] = useState(notices);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/notices/${pendingDelete.id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 204) {
        throw new Error("Delete failed");
      }
      setItems((prev) => prev.filter((n) => n.id !== pendingDelete.id));
      setPendingDelete(null);
    } catch (err) {
      setError("Could not delete that notice. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="min-h-screen bg-board">
      <header className="border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
              Welcome To Notice Board
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              Notice Board
            </h1>
          </div>
          <Link
            href="/notices/new"
            className="shrink-0 rounded-sm bg-paper px-4 py-2 text-sm font-semibold text-ink hover:bg-white transition-colors"
          >
            + New notice
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        {error && (
          <p className="mb-4 rounded-sm bg-urgent/10 border border-urgent/30 px-4 py-2 text-sm text-urgent">
            {error}
          </p>
        )}

        {items.length === 0 ? (
          <div className="rounded-sm border border-dashed border-white/20 py-16 text-center">
            <p className="text-white/60">No notices yet.</p>
            <Link href="/notices/new" className="mt-2 inline-block text-paper underline">
              Post the first one
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((notice) => (
              <NoticeCard
                key={notice.id}
                notice={notice}
                tilt={tiltFor(notice.id)}
                onDelete={setPendingDelete}
              />
            ))}
          </div>
        )}
      </main>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this notice?"
        message={
          pendingDelete
            ? `"${pendingDelete.title}" will be permanently removed. This can't be undone.`
            : ""
        }
        busy={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
