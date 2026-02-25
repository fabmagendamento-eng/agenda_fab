"use client"

import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"
import { Calendar, momentLocalizer } from "react-big-calendar"
import moment from "moment"
import "react-big-calendar/lib/css/react-big-calendar.css"

// Localizador do momento para o calendário
const localizer = momentLocalizer(moment)

// Tipagem para o evento do calendário
type BookingEvent = {
  id: string
  title: string
  start: Date
  end: Date
  space_name: string
  turma: string
  disciplina: string
  observation?: string
}

// Componente para renderizar evento com Turma-Disciplina e horário
function EventComponent({ event }: { event: BookingEvent }) {
  const formatTime = (date: Date) =>
    date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })

  return (
    <div className="flex flex-col text-white cursor-pointer">
      <span className="font-bold text-sm">{`${event.turma} - ${event.disciplina}`}</span>
      <span className="text-xs mt-0.5">{`${formatTime(event.start)} - ${formatTime(event.end)}`}</span>
    </div>
  )
}

export default function AgendaPage() {
  const [events, setEvents] = useState<BookingEvent[]>([])

  useEffect(() => {
    async function fetchBookings() {
      const { data: bookings, error } = await supabase
        .from("bookings")
        .select(`
          id,
          space_name,
          period_id,
          turma,
          disciplina,
          observation,
          booking_date,
          periods!inner(start_time, end_time)
        `)

      if (error) {
        console.error("Erro ao buscar bookings:", error)
        return
      }

      const mappedEvents: BookingEvent[] =
        bookings?.map((b: any) => {
          const startStr = `${b.booking_date}T${b.periods.start_time}`
          const endStr = `${b.booking_date}T${b.periods.end_time}`

          return {
            id: b.id,
            title: `${b.turma} | ${b.disciplina} | ${b.space_name}`,
            start: new Date(startStr),
            end: new Date(endStr),
            space_name: b.space_name,
            turma: b.turma,
            disciplina: b.disciplina,
            observation: b.observation,
          }
        }) || []

      setEvents(mappedEvents)
    }

    fetchBookings()
  }, [])

  // Cores por espaço
  const eventStyleGetter = (event: BookingEvent) => {
    const colors: Record<string, string> = {
      "FabLearn Móvel": "#16a34a", // verde
      "FabLearn - Sala 101": "#f97316", // laranja
      "Sala 1": "#f97316", // laranja
      "Sala 2": "#ef4444", // vermelho
    }

    const backgroundColor = colors[event.space_name] || "#6b7280" // cinza padrão
    const color = "white"

    return {
      style: {
        backgroundColor,
        color,
        borderRadius: "5px",
        border: "none",
        padding: "2px",
      },
    }
  }

  // Função para mostrar observação ao clicar no evento
  const handleSelectEvent = (event: BookingEvent) => {
    if (event.observation) {
      alert(`Observação:\n${event.observation}`)
    } else {
      alert("Sem observação")
    }
  }

  return (
    <main className="min-h-screen p-6 bg-gray-50">
      <h1 className="text-3xl font-bold text-center mb-6 text-gray-800">
        Agenda de Espaços
      </h1>

      <div className="bg-white shadow-lg rounded-2xl p-6 text-gray-800">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 600 }}
          eventPropGetter={eventStyleGetter} // aplica cores personalizadas
          components={{
            event: EventComponent, // componente customizado
          }}
          onSelectEvent={handleSelectEvent} // mostra descrição
        />
      </div>

      {/* Rodapé com legenda */}
      <footer className="mt-4 bg-white p-4 rounded-lg shadow-inner flex justify-center gap-6">
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded" style={{ backgroundColor: "#f97316" }}></span>
          <span className="text-gray-700">FabLearn - Sala 101</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded" style={{ backgroundColor: "#16a34a" }}></span>
          <span className="text-gray-700">FabLearn Móvel</span>
        </div>
      </footer>
    </main>
  )
}