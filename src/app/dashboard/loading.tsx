export default function DashboardLoading() {
  return (
    <div className="flex h-screen items-center justify-center bg-[#131318]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 rounded-full border-2 border-amber-500/20 border-t-amber-500 animate-spin" />
        <p className="text-sm text-[#D8C3AD] animate-pulse">Loading dashboard...</p>
      </div>
    </div>
  );
}
