import Link from "next/link";
import NoticeForm from "@/components/NoticeForm";

export default function NewNoticePage() {
  return (
    <div className="min-h-screen bg-board">
      <header className="border-b border-white/10">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 py-8">
          <Link href="/" className="text-xs text-white/50 hover:text-white/80">
            ← Back to notice board
          </Link>
          <h1 className="font-display text-2xl font-bold text-white mt-2">New notice</h1>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-8">
        <div className="rounded-sm border border-paperEdge bg-paper p-6 shadow-card">
          <NoticeForm mode="create" />
        </div>
      </main>
    </div>
  );
}
