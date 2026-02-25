"use client"

import { useEffect, useState } from "react"
import { supabase } from "../../../lib/supabase"

type Booking = {
  id: string
  booking_date: string
  period_id: string
  space_name: string
  turma: string
  disciplina: string
  professor: string
  observation?: string
}

export default function AdminReservas() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [filterDate, setFilterDate] = useState("")
  const [filterSpace, setFilterSpace] = useState("")

  const [spaces, setSpaces] = useState<string[]>([])
  const [periods, setPeriods] = useState<any[]>([])

  // --- Buscar espaços únicos para filtro
  useEffect(() => {
    async function fetchSpaces() {
      const { data } = await supabase.from("spaces").select("name")
      setSpaces(data?.map((s: any) => s.name) || [])
    }
    fetchSpaces()
  }, [])

  // --- Buscar períodos para mostrar horário
  useEffect(() => {
    async function fetchPeriods() {
      const { data } = await supabase.from("periods").select("*")
      setPeriods(data || [])
    }
    fetchPeriods()
  }, [])

  // --- Buscar reservas
  useEffect(() => {
    async function fetchBookings() {
      setLoading(true)

      let query = supabase.from("bookings").select("*").order("booking_date", { ascending: true })

      if (filterDate) query = query.eq("booking_date", filterDate)
      if (filterSpace) query = query.eq("space_name", filterSpace)

      const { data } = await query
      setBookings(data || [])
      setLoading(false)
    }

    fetchBookings()
  }, [filterDate, filterSpace])

  // --- Excluir reserva
  async function handleDeleteBooking(id: string) {
    const confirmed = confirm("Deseja realmente excluir esta reserva?")
    if (!confirmed) return

    const { error } = await supabase.from("bookings").delete().eq("id", id)

    if (error) {
      alert("Erro ao excluir: " + error.message)
    } else {
      alert("Reserva excluída com sucesso!")
      setBookings(bookings.filter((b) => b.id !== id))
    }
  }

  // --- Função para cores por espaço
  const getSpaceColor = (space_name: string) => {
    const colors: Record<string, string> = {
      "FabLearn Móvel": "#16a34a",
      "FabLearn - Sala 101": "#f97316",
      "Sala 1": "#f97316",
      "Sala 2": "#ef4444",
    }
    return colors[space_name] || "#6b7280"
  }

  // --- Mostrar período como horário + label
  function getPeriodLabel(period_id: string) {
    const period = periods.find((p) => p.id === period_id)
    if (!period) return period_id
    return `${period.start_time} - ${period.end_time} (${period.label})`
  }

  return (
    <main className="min-h-screen p-6 bg-gray-50 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Administração de Reservas</h1>

      {/* Filtros */}
      <div className="flex gap-4 mb-6 w-full max-w-5xl">
        <input
          type="date"
          className="border rounded-lg p-2 flex-1 text-gray-800"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
        />

        <select
          className="border rounded-lg p-2 flex-1 text-gray-800"
          value={filterSpace}
          onChange={(e) => setFilterSpace(e.target.value)}
        >
          <option value="">Todos os espaços</option>
          {spaces.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <button
          className="bg-gray-400 text-white px-4 rounded hover:bg-gray-500 transition text-gray-800"
          onClick={() => {
            setFilterDate("")
            setFilterSpace("")
          }}
        >
          Limpar filtros
        </button>
      </div>

      {loading ? (
        <p>Carregando reservas...</p>
      ) : bookings.length === 0 ? (
        <p>Nenhuma reserva encontrada.</p>
      ) : (
        <table className="w-full max-w-5xl border-collapse text-gray-800">
          <thead>
            <tr className="bg-gray-200">
              <th className="border px-3 py-2">Data</th>
              <th className="border px-3 py-2">Período</th>
              <th className="border px-3 py-2">Espaço</th>
              <th className="border px-3 py-2">Turma</th>
              <th className="border px-3 py-2">Disciplina</th>
              <th className="border px-3 py-2">Professor</th>
              <th className="border px-3 py-2">Observação</th>
              <th className="border px-3 py-2">Ações</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="text-center">
                <td className="border px-2 py-1">{b.booking_date}</td>
                <td className="border px-2 py-1">{getPeriodLabel(b.period_id)}</td>
                <td className="border px-2 py-1">
                  <span
                    className="px-2 py-1 rounded text-white"
                    style={{ backgroundColor: getSpaceColor(b.space_name) }}
                  >
                    {b.space_name}
                  </span>
                </td>
                <td className="border px-2 py-1">{b.turma}</td>
                <td className="border px-2 py-1">{b.disciplina}</td>
                <td className="border px-2 py-1">{b.professor}</td>
                <td className="border px-2 py-1">{b.observation || "-"}</td>
                <td className="border px-2 py-1">
                  <button
                    onClick={() => handleDeleteBooking(b.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}