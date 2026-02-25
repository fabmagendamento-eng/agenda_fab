"use client"

import { useEffect, useState } from "react"
import { supabase } from "../../../lib/supabase"
import { useParams } from "next/navigation"

export default function Agendar() {
  const params = useParams()
  const id = params.id as string

  const [space, setSpace] = useState<any>(null)
  const [periods, setPeriods] = useState<any[]>([])
  const [selectedDate, setSelectedDate] = useState("")
  const [bookedPeriods, setBookedPeriods] = useState<string[]>([])
  const [selectedPeriods, setSelectedPeriods] = useState<string[]>([])

  const [turma, setTurma] = useState("")
  const [disciplina, setDisciplina] = useState("")
  const [email, setEmail] = useState("")
  const [observation, setObservation] = useState("")

  const [loadingSpace, setLoadingSpace] = useState(true)
  const [loadingPeriods, setLoadingPeriods] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // — Buscar espaço
  useEffect(() => {
    async function fetchSpace() {
      try {
        setLoadingSpace(true)
        const { data, error } = await supabase
          .from("spaces")
          .select("*")
          .eq("id", id)
          .single()

        if (error) {
          console.error("Erro ao buscar espaço:", error)
          setError("Não foi possível carregar o espaço.")
          return
        }

        console.log("Espaço carregado:", data)
        setSpace(data)
      } finally {
        setLoadingSpace(false)
      }
    }

    if (id) fetchSpace()
  }, [id])

  // — Buscar períodos
  useEffect(() => {
    async function fetchPeriods() {
      if (!space?.name) return
      try {
        setLoadingPeriods(true)
        const { data, error } = await supabase
          .from("periods")
          .select("*")
          .eq("space_name", space.name)

        if (error) {
          console.error("Erro ao buscar períodos:", error)
          setError("Não foi possível carregar os períodos.")
          return
        }

        console.log("Períodos carregados:", data)
        setPeriods(data || [])
      } finally {
        setLoadingPeriods(false)
      }
    }

    fetchPeriods()
  }, [space])

  // — Buscar reservas existentes
  useEffect(() => {
    fetchBookings()
  }, [selectedDate, space])

  async function fetchBookings() {
    if (!selectedDate || !space?.name) return

    try {
      const { data, error } = await supabase
        .from("bookings")
        .select("period_id")
        .eq("space_name", space.name)
        .eq("booking_date", selectedDate)

      if (error) {
        console.error("Erro ao buscar reservas:", error)
        return
      }

      const bookedIds = data?.map((b) => b.period_id) || []
      setBookedPeriods(bookedIds)
      setSelectedPeriods([])
    } catch (err) {
      console.error("Erro inesperado ao buscar reservas:", err)
    }
  }

  function handleSelect(periodId: string) {
    if (bookedPeriods.includes(periodId)) return

    setSelectedPeriods((prev) =>
      prev.includes(periodId)
        ? prev.filter((id) => id !== periodId)
        : [...prev, periodId]
    )
  }

  async function handleConfirmBooking() {
    if (!turma || !disciplina || !email) {
      alert("Preencha Turma, Disciplina e Email")
      return
    }

    if (selectedPeriods.length === 0) {
      alert("Selecione pelo menos um período")
      return
    }

    const records = selectedPeriods.map((periodId) => ({
      space_name: space.name,
      booking_date: selectedDate,
      period_id: periodId,
      turma,
      disciplina,
      email,
      observation,
      created_at: new Date(),
    }))

    const { error } = await supabase.from("bookings").insert(records)

    if (error) {
      alert("Erro ao salvar: " + error.message)
    } else {
      alert("Agendamento confirmado!")
      setSelectedPeriods([])
      setTurma("")
      setDisciplina("")
      setEmail("")
      setObservation("")
      fetchBookings()
    }
  }

  // — Render
  if (loadingSpace) return <p className="text-center mt-10">Carregando espaço...</p>
  if (error) return <p className="text-center mt-10 text-red-500">{error}</p>
  if (!space) return <p className="text-center mt-10">Espaço não encontrado</p>

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="bg-white shadow-lg rounded-2xl p-10 w-full max-w-xl">
        <h1 className="text-3xl font-bold text-black text-center mb-6">
          Agendar: {space?.name}
        </h1>

        {/* Data */}
        <div className="mb-6">
          <label className="block mb-2 font-semibold text-gray-800">
            Escolha a data:
          </label>
          <input
            type="date"
            className="w-full border rounded-lg p-3 text-black"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        {/* Períodos */}
        {selectedDate && (
          <div className="flex flex-col gap-3">
            {loadingPeriods && <p>Carregando períodos...</p>}
            {!loadingPeriods && periods.length === 0 && (
              <p className="text-gray-500">Nenhum período disponível para este espaço.</p>
            )}
            {!loadingPeriods &&
              periods.map((period) => {
                const isBooked = bookedPeriods.includes(period.id)
                const isSelected = selectedPeriods.includes(period.id)

                return (
                  <div
                    key={period.id}
                    onClick={() => handleSelect(period.id)}
                    className={`border rounded-lg p-4 text-center shadow-sm transition
                      ${
                        isBooked
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                          : isSelected
                          ? "bg-blue-600 text-white"
                          : "bg-white hover:bg-blue-50 cursor-pointer"
                      }`}
                  >
                    <p className={`font-extrabold text-lg ${isSelected ? 'text-white' : 'text-gray-800'}`}>
                      {period.label}</p>
                    <p className={`text-sm ${isSelected ? 'text-white' : 'text-gray-800'}`}>
                      {period.start_time} - {period.end_time}
                    </p>

                    {isBooked && (
                      <p className="text-xs mt-2 text-red-500 font-semibold">
                        Já reservado
                      </p>
                    )}
                  </div>
                )
              })}
          </div>
        )}

        {/* Mostrar seleção */}
        {selectedPeriods.length > 0 && (
          <div className="mt-6 text-center text-blue-700 font-semibold">
            {selectedPeriods.length} período(s) selecionado(s)
          </div>
        )}

        {/* Formulário */}
        {selectedPeriods.length > 0 && (
          <div className="mt-6 flex flex-col gap-4">
            <input
              type="text"
              placeholder="Turma"
              className="border rounded-lg p-2 w-full text-black"
              value={turma}
              onChange={(e) => setTurma(e.target.value)}
            />

            <input
              type="text"
              placeholder="Disciplina"
              className="border rounded-lg p-2 w-full text-black"
              value={disciplina}
              onChange={(e) => setDisciplina(e.target.value)}
            />

            <input
              type="email"
              placeholder="Professor Responsável"
              className="border rounded-lg p-2 w-full text-black"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <textarea
              placeholder="Observação"
              className="border rounded-lg p-2 w-full text-black"
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
            />

            <button
              onClick={handleConfirmBooking}
              className="bg-green-600 text-white p-3 rounded-lg font-semibold hover:bg-green-700 transition"
            >
              Confirmar Agendamento
            </button>
          </div>
        )}
      </div>
    </main>
  )
}