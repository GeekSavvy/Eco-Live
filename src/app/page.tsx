import Link from "next/link";
import { Leaf, BarChart3, ScanLine } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-lime-50 dark:from-zinc-950 dark:to-zinc-900">
      <div className="mx-auto max-w-md p-6 pt-12 text-zinc-900 dark:text-zinc-100">
        <div className="flex items-center gap-2 mb-6">
          <Leaf className="text-emerald-600" />
          <h1 className="text-xl font-bold">Eco Lens</h1>
        </div>
        <h2 className="text-4xl font-extrabold leading-tight">See the carbon<br/>behind every <span className="text-emerald-600">product.</span></h2>
        <p className="text-zinc-600 dark:text-zinc-300 mt-3">Point your camera at any grocery barcode. Get an instant CO₂, water and packaging score.</p>
        <Link href="/scan" className="mt-8 inline-flex items-center justify-center w-full bg-emerald-600 text-white font-semibold rounded-2xl py-4 shadow-lg shadow-emerald-600/30">
          <ScanLine className="mr-2" /> Start scanning
        </Link>
        <div className="grid grid-cols-3 gap-3 mt-10 text-center">
          <div className="bg-white/60 dark:bg-zinc-900/60 rounded-2xl p-3"><BarChart3 className="mx-auto text-emerald-600 mb-1"/><p className="text-xs">Live data</p></div>
          <div className="bg-white/60 dark:bg-zinc-900/60 rounded-2xl p-3"><Leaf className="mx-auto text-emerald-600 mb-1"/><p className="text-xs">Eco scores</p></div>
          <div className="bg-white/60 dark:bg-zinc-900/60 rounded-2xl p-3"><ScanLine className="mx-auto text-emerald-600 mb-1"/><p className="text-xs">No signup</p></div>
        </div>
      </div>
    </main>
  );
}
