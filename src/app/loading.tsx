export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-shell">
      <div className="flex flex-col items-center gap-6">
        <div className="w-12 h-12 rounded-full border border-gold-100/30 border-t-gold-100 animate-spin" />
        <p className="sagar-eyebrow text-wine-800 tracking-[0.3em] animate-pulse">
          SAGAR777
        </p>
      </div>
    </div>
  );
}
