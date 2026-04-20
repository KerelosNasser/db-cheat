import { Sidebar } from "@/components/sidebar";
import { MainStage } from "@/components/main-stage";
import { AISidebar } from "@/components/ai-sidebar";

export default function Home() {
  return (
    <main className="flex-1 flex overflow-hidden px-8 lg:px-12 pb-8 gap-8 relative">
      <Sidebar />
      <MainStage />
      <AISidebar />
    </main>
  );
}
