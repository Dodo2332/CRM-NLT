import { getClientiPipeline } from "@/lib/actions/pipeline";
import { BoardKanban } from "@/components/pipeline/board-kanban";
import { NavBottom } from "@/components/layout/nav-bottom";

export default async function PipelinePage() {
  const clienti = await getClientiPipeline();

  return (
    <div className="flex h-svh flex-col bg-brand-50">
      {/* Header */}
      <header className="bg-white px-5 pb-4 pt-12 shadow-sm shrink-0">
        <h1 className="text-xl font-semibold text-brand-900">Pipeline</h1>
      </header>

      {/* Board — occupa tutto lo spazio rimanente */}
      <div className="flex-1 overflow-hidden pb-16">
        <BoardKanban clienti={clienti} />
      </div>

      <NavBottom />
    </div>
  );
}
