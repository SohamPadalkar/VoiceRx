import { Mic } from 'lucide-react'

function App() {
  return (
      <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="p-5 rounded-2xl bg-teal-600 text-white">
          <Mic size={36} />
        </div>

        <h1 className="mt-5 text-4xl font-bold text-slate-900">
          Voice<span className="text-teal-600">Rx</span>
        </h1>

        <p className="mt-3 text-slate-500 text-center">
          From spoken consultations to understood prescriptions.
        </p>

        <div className="mt-8 rounded-full bg-teal-100 px-4 py-2 text-sm text-teal-700">
          System initialized
        </div>
      </main>
  )
}

export default App