import { chatGPTSignOutPath, getChatGPTUser } from "@/app/chatgpt-auth";
import { assertDeveloper } from "@/src/server/developer-policy";

export default async function DeveloperPage() {
  const user = await getChatGPTUser();
  assertDeveloper(user?.userId, process.env.MONESUITE_DEVELOPER_USER_ID ?? process.env.MONESUITE_ADMIN_USER_ID);
  return <main className="min-h-screen bg-slate-50 p-6 text-slate-950"><header className="mx-auto flex max-w-5xl items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-blue-700">MoneSuite Developer</p><h1 className="text-2xl font-semibold">Plattformverwaltung</h1></div><div className="flex gap-3"><a className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold" href="/">Zurück zu Nemeda</a><a className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white" href={chatGPTSignOutPath("/")}>Abmelden</a></div></header><section className="mx-auto mt-8 max-w-5xl rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-semibold">Developer-Bereich</h2><p className="mt-2 text-slate-600">Mandanten, Pakete, Benutzer und Support-Sitzungen werden hier nach Abschluss der Mandantenmigration verwaltet.</p></section></main>;
}
