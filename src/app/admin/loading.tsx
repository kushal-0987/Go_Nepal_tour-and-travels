export default function AdminLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f7f9] text-[#0f1c2e]">
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0f766e] border-t-transparent" />
        <span className="text-sm font-semibold text-[#0f766e]">
          Loading Admin Portal...
        </span>
      </div>
    </div>
  );
}
