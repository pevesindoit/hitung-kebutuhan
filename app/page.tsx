'use client';
import dynamic from 'next/dynamic';
import { usePlafonStore } from '@/app/function/usePlafonStore';
import { RefreshCcw, Box, ArrowDownToLine, Maximize, Layers } from 'lucide-react';

// Dynamically import Canvas (No SSR)
const CanvasEditor = dynamic(() => import('@/app/component/CanvasEditor'), {
  ssr: false,
  loading: () => <div className="h-[600px] bg-slate-100 animate-pulse rounded-lg">Loading Canvas...</div>
});

export default function PlafonCalculator() {
  const { calculateMaterials, reset, isClosed, dropDepth, setDropDepth, edgeOffset, setEdgeOffset, ceilingType, setCeilingType, secondEdgeOffset, setSecondEdgeOffset } = usePlafonStore();

  const results = calculateMaterials();

  return (
    <main className="min-h-screen bg-slate-50 p-8 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Aplikasi Hitung Pevesindo</h1>
          <p className="text-slate-500">Silahkan Gambar Dibawah</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column: Canvas */}
          <div className="lg:col-span-2">
            <CanvasEditor />
            <div className="mt-4 flex gap-4 text-sm text-slate-600">
              {/* <span>Skala: 50px = 1 Meter</span> */}
              <button
                onClick={reset}
                className="flex items-center gap-2 text-red-500 hover:text-red-700 font-medium ml-auto"
              >
                <RefreshCcw size={16} /> Reset Gambar
              </button>
            </div>
          </div>

          {/* Right Column: Controls & Results */}
          <div className="space-y-6">

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <ArrowDownToLine size={20} /> Pilihan Model
              </h3>

              {/* Ceiling Type Selector */}
              <div className="mb-6 p-1 bg-slate-100 rounded-lg flex gap-1">
                {(['flat', 'drop1', 'drop2'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setCeilingType(type)}
                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${ceilingType === type
                      ? 'bg-white shadow text-slate-800'
                      : 'text-slate-500 hover:text-slate-700'
                      }`}
                  >
                    {type === 'flat' && 'Flat'}
                    {type === 'drop1' && 'Drop 1'}
                    {type === 'drop2' && 'Drop 2'}
                  </button>
                ))}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Tinggi Trap (Meters)</label>
                <input
                  type="number"
                  step="0.01"
                  value={dropDepth}
                  onChange={(e) => setDropDepth(parseFloat(e.target.value))}
                  disabled={ceilingType === 'flat'}
                  className="w-full p-2 border rounded-md disabled:opacity-50"
                />
                <p className="text-xs text-slate-400 mt-1">tinggi trap (e.g. 0.15m)</p>
              </div>

              {ceilingType !== 'flat' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Tebal Trap 1 (Meters)</label>
                  <div className="flex items-center gap-2">
                    <Maximize size={16} className="text-slate-400" />
                    <input
                      type="number"
                      step="0.01"
                      value={edgeOffset}
                      onChange={(e) => setEdgeOffset(parseFloat(e.target.value))}
                      className="w-full p-2 border rounded-md"
                    />
                  </div>
                </div>
              )}

              {ceilingType === 'drop2' && (
                <div>
                  <label className="block text-sm font-medium mb-2">tebal Trap 2 (Middle) Width</label>
                  <div className="flex items-center gap-2">
                    <Maximize size={16} className="text-slate-400" />
                    <input
                      type="number"
                      step="0.01"
                      value={secondEdgeOffset}
                      onChange={(e) => setSecondEdgeOffset(parseFloat(e.target.value))}
                      className="w-full p-2 border rounded-md"
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Ukuran Trap 2</p>
                </div>
              )}
            </div>

            {/* Results Card */}
            <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Box /> Kebutuhan Material
              </h3>

              {!isClosed ? (
                <div className="text-slate-400 italic">Silahkan Gambar Dibawah...</div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between border-b border-slate-700 pb-2">
                    <span>Total Area</span>
                    <span className="font-mono">{results.area.toFixed(2)} m²</span>
                  </div>

                  {ceilingType !== 'flat' && (
                    <div className="pl-4 text-sm text-slate-400 space-y-1">
                      <div className="flex justify-between">
                        <span>• Level 1 (Border)</span>
                        <span className="font-mono">{results.level1Area.toFixed(2)} m²</span>
                      </div>
                      {ceilingType === 'drop2' && (
                        <div className="flex justify-between">
                          <span>• Level 2 (Middle)</span>
                          <span className="font-mono">{results.level2Area.toFixed(2)} m²</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>• {ceilingType === 'drop2' ? 'Level 3 (Center)' : 'Level 2 (Center)'}</span>
                        <span className="font-mono">{ceilingType === 'drop2' ? results.level3Area.toFixed(2) : results.level2Area.toFixed(2)} m²</span>
                      </div>
                    </div>
                  )}

                  {ceilingType !== 'flat' && (
                    <div className="flex justify-between border-b border-slate-700 pb-2">
                      <span>Vertical Drop Strip Area</span>
                      <span className="font-mono text-sky-400">{results.dropMaterialArea.toFixed(2)} m²</span>
                    </div>
                  )}

                  <div className="pt-4">
                    <h4 className="text-sky-400 font-semibold mb-2"> Jumlah Yang Disarankan:</h4>

                    <div className="flex justify-between items-center bg-slate-800 p-3 rounded mb-2">
                      <span>Papan 4 Meter</span>
                      <span className="text-2xl font-bold">{results.boards4m} <span className="text-sm font-normal text-slate-400">pcs</span></span>
                    </div>

                    <div className="flex justify-between items-center bg-slate-800 p-3 rounded">
                      <span>Papan 6 Meter</span>
                      <span className="text-2xl font-bold">{results.boards6m} <span className="text-sm font-normal text-slate-400">pcs</span></span>
                    </div>

                    <p className="text-xs text-slate-500 mt-4 text-center">
                      *Dihitung berdasarkan lebar 20cm. Termasuk estimasi material drop vertical.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}