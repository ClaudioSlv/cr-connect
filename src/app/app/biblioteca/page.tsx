import { AppShell } from "@/components/app-shell";
import { DiagnosticAssistant } from "@/components/diagnostic-assistant";
import { DiagnosticLibrary } from "@/components/diagnostic-library";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function TechnicalLibraryPage() {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await db.from("workshop_users").select("workshop_id,workshops(name)").eq("user_id", user.id).limit(1).maybeSingle();
  if (!data) redirect("/app");
  const workshop = data.workshops as unknown as { name: string };

  return <AppShell workshop={workshop.name}>
    <p className="text-xs font-bold tracking-[.2em] text-[#FFC107]">PROCEDIMENTOS DE OFICINA</p>
    <h1 className="mt-2 text-3xl font-bold">Biblioteca Técnica</h1>
    <p className="mt-2 text-zinc-400">Consulte e registre procedimentos, ferramentas, especificações e cuidados por veículo.</p>
    <section aria-labelledby="empenamento-heading" className="mt-7 rounded-2xl border border-[#4a3818] bg-black/40 p-4 sm:p-6">
      <p className="text-sm font-bold tracking-widest text-[#FFC107]">CONSULTA RÁPIDA</p>
      <h2 id="empenamento-heading" className="mt-2 text-2xl font-bold">Tabela de decisão: empenamento de cabeçote e bloco</h2>
      <p className="mt-3 text-base text-zinc-300">Referência fornecida pela oficina. Confirme os limites de empenamento, a altura mínima, o acabamento da face e a possibilidade de retífica no manual do fabricante do motor. As especificações do fabricante prevalecem sobre esta tabela.</p>
      <p className="mt-3 text-sm text-zinc-400">Medidas em milímetros: 0,03 mm = 3 centésimos; 0,04 mm = 4 centésimos; 0,05 mm = 5 centésimos.</p>
      <div role="region" aria-label="Tabela de empenamento, deslize para consultar todas as colunas" tabIndex={0} className="mt-5 overflow-x-auto rounded-xl border border-zinc-700">
        <table className="w-full min-w-[640px] border-collapse text-left text-base">
          <caption className="sr-only">Decisão conforme medida da lâmina, tipo de junta e região de medição</caption>
          <thead className="bg-zinc-800 text-[#FFC107]"><tr><th scope="col" className="p-4">Medida da lâmina</th><th scope="col" className="p-4">Tipo de junta</th><th scope="col" className="p-4">Região onde entrou</th><th scope="col" className="p-4">Decisão</th></tr></thead>
          <tbody><tr className="border-t border-zinc-700 align-top"><th scope="row" className="p-4 font-semibold">Até 0,03 mm</th><td className="p-4">Fibra ou aço (MLS)</td><td className="p-4">Qualquer ponto da face</td><td className="p-4"><strong className="text-emerald-300">PODE MONTAR</strong></td></tr>
<tr className="border-t border-zinc-700 align-top"><th scope="row" className="p-4 font-semibold">0,04 mm a 0,05 mm</th><td className="p-4">Aço (MLS)</td><td className="p-4">Qualquer ponto da face</td><td className="p-4"><strong className="text-red-300">NÃO MONTAR</strong><span className="mt-1 block text-sm text-zinc-300">Mandar plainar</span></td></tr>
<tr className="border-t border-zinc-700 align-top"><th scope="row" className="p-4 font-semibold">0,04 mm a 0,05 mm</th><td className="p-4">Fibra</td><td className="p-4">Entre cilindros (corta-fogo) ou galeria de água/óleo</td><td className="p-4"><strong className="text-red-300">NÃO MONTAR</strong><span className="mt-1 block text-sm text-zinc-300">Mandar plainar</span></td></tr>
<tr className="border-t border-zinc-700 align-top"><th scope="row" className="p-4 font-semibold">0,04 mm a 0,05 mm</th><td className="p-4">Fibra</td><td className="p-4">Área ampla da face, longe de cilindros e galerias</td><td className="p-4"><strong className="text-emerald-300">PODE MONTAR</strong><span className="mt-1 block text-sm text-zinc-300">Face lisa</span></td></tr>
<tr className="border-t border-zinc-700 align-top"><th scope="row" className="p-4 font-semibold">Acima de 0,05 mm</th><td className="p-4">Fibra ou aço (MLS)</td><td className="p-4">Qualquer ponto da face</td><td className="p-4"><strong className="text-red-300">NÃO MONTAR</strong><span className="mt-1 block text-sm text-zinc-300">Plaina obrigatória</span></td></tr></tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-zinc-400 sm:hidden">Deslize a tabela para os lados para ver todas as colunas.</p>
      <h3 className="mt-6 text-xl font-bold text-[#FFC107]">Checklist antes de fechar o motor</h3>
      <div className="mt-4 space-y-3"><label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-800 p-3"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#FFC107]" /><span className="text-base">Face do bloco conferida com régua e lâmina (atenção em bloco de alumínio)</span></label>
<label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-800 p-3"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#FFC107]" /><span className="text-base">Zero corrosão ou cavitação perto dos cilindros e galerias de água</span></label>
<label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-800 p-3"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#FFC107]" /><span className="text-base">Superfície limpa: sem cola, junta antiga, óleo ou rebarbas</span></label>
<label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-800 p-3"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#FFC107]" /><span className="text-base">Altura mínima do cabeçote dentro do limite do fabricante</span></label>
<label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-800 p-3"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#FFC107]" /><span className="text-base">Furos das roscas limpos (sem óleo/água) e parafusos conferidos</span></label></div>
      <p className="mt-3 text-sm text-zinc-400">Marcações para conferência nesta tela; não são salvas ao sair ou recarregar.</p>
    </section>
    <div className="mt-7"><DiagnosticLibrary workshopId={data.workshop_id} mode="tech" /></div>
    <section className="mt-10 border-t border-zinc-800 pt-8">
      <p className="text-xs font-bold tracking-[.18em] text-[#FFC107]">ASSISTENTE IA</p>
      <h2 className="mt-2 text-2xl font-bold">Consultar um procedimento</h2>
      <p className="mt-1 text-sm text-zinc-400">Quando o procedimento ainda não estiver salvo, use a IA como apoio e confirme especificações no manual do fabricante.</p>
      <div className="mt-6"><DiagnosticAssistant mode="technical" /></div>
    </section>
  </AppShell>;
}
