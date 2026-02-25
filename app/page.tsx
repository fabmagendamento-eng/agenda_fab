import { supabase } from "../lib/supabase"
import Link from "next/link"

export default async function Home() {
  const { data: spaces, error } = await supabase
    .from("spaces")
    .select("*")

  if (error) {
    console.error(error)
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
      <div className="bg-white shadow-lg rounded-2xl p-10 w-full max-w-xl">
        
        <h1 className="text-4xl font-bold text-black text-center mb-8">
          Sistema de Agendamento
        </h1>

        <p className="text-center text-gray-600 mb-6">
          Escolha o espaço que deseja agendar:
        </p>

        <div className="flex flex-col gap-4">
          {spaces?.map((space) => (
            <Link
              key={space.id}
              href={`/agendar/${space.id}`}
              className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl text-center transition"
            >
              {space.name}
            </Link>
          ))}
        </div>

        {/* Botão para ir para a página da agenda completa */}
        <div className="flex flex-col gap-4 mt-6">
          <Link
            href="/agenda"
            className="bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl text-center transition"
          >
            Agenda Completa
          </Link>
        </div>

      </div>
    </main>
  )
}