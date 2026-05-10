import { useMemo, useState } from "react";
import { API } from "../api";
import { events, seatRows, seatsPerRow } from "../data/events";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedEventId, setSelectedEventId] = useState(events[0].id);
  const [selectedSeat, setSelectedSeat] = useState("A1");
  const [qr, setQr] = useState("");
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) || events[0],
    [selectedEventId]
  );

  const seats = useMemo(
    () =>
      seatRows.flatMap((row) =>
        Array.from({ length: seatsPerRow }, (_, index) => `${row}${index + 1}`)
      ),
    []
  );

  const registerUser = async () => {
    try {
      setError("");

      if (!name || !email || !selectedEvent || !selectedSeat) {
        setError("Please fill attendee details and choose a seat.");
        return;
      }

      setLoading(true);
      const res = await API.post("/tickets/create", {
        name,
        email,
        eventId: selectedEvent.id,
        eventTitle: selectedEvent.title,
        category: selectedEvent.category,
        venue: selectedEvent.venue,
        eventDate: selectedEvent.date,
        eventTime: selectedEvent.time,
        seat: selectedSeat,
        price: selectedEvent.price,
        occasion: selectedEvent.title
      });

      setQr(res.data.qr);
      setTicket(res.data.ticket);

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Error creating ticket");
    } finally {
      setLoading(false);
    }
  };

  const pdfUrl = ticket ? `${API.defaults.baseURL}/tickets/${ticket.ticketId}/pdf` : "";
  const emailBody = ticket
    ? [
        `Hi ${ticket.name},`,
        "",
        `Your ticket for ${ticket.eventTitle} is confirmed.`,
        `Venue: ${ticket.venue}`,
        `Date: ${ticket.eventDate} ${ticket.eventTime}`,
        `Seat: ${ticket.seat}`,
        `Ticket ID: ${ticket.ticketId}`,
        "",
        `Download PDF: ${pdfUrl}`,
        "Show the QR ticket at entry."
      ].join("\n")
    : "";
  const mailto = ticket
    ? `mailto:${ticket.email}?subject=${encodeURIComponent(`Ticket confirmed: ${ticket.eventTitle}`)}&body=${encodeURIComponent(emailBody)}`
    : "#";

  return (
    <div className="min-h-screen bg-[#101114] text-white">
      <section className="px-4 pb-10 pt-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-[#ff385c]">BookMyShow-style QR booking</p>
              <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Discover events, pick seats, get QR tickets</h1>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-gray-300">
              Live demo flow: book seat, download PDF, email ticket, scan QR.
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {events.map((event) => (
              <button
                key={event.id}
                onClick={() => {
                  setSelectedEventId(event.id);
                  setTicket(null);
                  setQr("");
                }}
                className={`group overflow-hidden rounded-lg border text-left shadow-xl transition-all ${
                  selectedEventId === event.id
                    ? "border-[#ff385c] bg-white/[0.08]"
                    : "border-white/10 bg-white/[0.04] hover:border-white/30"
                }`}
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={event.poster}
                    alt={`${event.title} poster`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                  <span className={`absolute left-3 top-3 rounded bg-gradient-to-r ${event.accent} px-3 py-1 text-xs font-bold text-black`}>
                    {event.tag}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded bg-black/70 px-2 py-1 text-xs font-semibold">
                    {event.rating} rating
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold uppercase text-[#ff385c]">{event.category}</p>
                  <h2 className="mt-1 text-lg font-bold">{event.title}</h2>
                  <p className="mt-2 text-sm text-gray-300">{event.venue}</p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span>{event.date}</span>
                    <span className="font-bold text-white">Rs. {event.price}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-[#17191e] px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase text-gray-400">Seat layout</p>
                <h2 className="text-2xl font-bold">{selectedEvent.title}</h2>
              </div>
              <div className="rounded bg-[#24262d] px-3 py-2 text-sm text-gray-200">{selectedEvent.time}</div>
            </div>

            <div className="mb-5 h-3 rounded bg-gradient-to-r from-transparent via-[#ff385c] to-transparent" />
            <div className="grid grid-cols-10 gap-2 rounded-lg border border-white/10 bg-[#101114] p-4">
              {seats.map((seat) => (
                <button
                  key={seat}
                  onClick={() => setSelectedSeat(seat)}
                  className={`aspect-square rounded text-sm font-bold transition ${
                    selectedSeat === seat
                      ? "bg-[#ff385c] text-white"
                      : "bg-[#24262d] text-gray-200 hover:bg-[#343741]"
                  }`}
                  title={`Seat ${seat}`}
                >
                  {seat}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-gray-300">
              <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded bg-[#ff385c]" /> Selected</span>
              <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded bg-[#24262d]" /> Available</span>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#101114] p-5 shadow-2xl">
            <h2 className="text-2xl font-bold">Checkout</h2>
            <p className="mt-1 text-sm text-gray-400">{selectedEvent.venue}</p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <input
                className="rounded border border-white/10 bg-[#1e2026] p-3 outline-none focus:border-[#ff385c]"
                placeholder="Attendee name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                className="rounded border border-white/10 bg-[#1e2026] p-3 outline-none focus:border-[#ff385c]"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="my-5 rounded-lg bg-white/[0.04] p-4">
              <div className="flex justify-between text-sm text-gray-300">
                <span>Event</span>
                <span className="font-semibold text-white">{selectedEvent.title}</span>
              </div>
              <div className="mt-2 flex justify-between text-sm text-gray-300">
                <span>Seat</span>
                <span className="font-semibold text-white">{selectedSeat}</span>
              </div>
              <div className="mt-2 flex justify-between text-sm text-gray-300">
                <span>Total</span>
                <span className="font-semibold text-white">Rs. {selectedEvent.price}</span>
              </div>
            </div>

            {error && <div className="mb-4 rounded border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">{error}</div>}

            <button
              className="w-full rounded bg-[#ff385c] py-3 font-bold text-white transition hover:bg-[#e93253] disabled:cursor-not-allowed disabled:opacity-60"
              onClick={registerUser}
              disabled={loading}
            >
              {loading ? "Booking..." : "Book seat and generate QR"}
            </button>

            {qr && ticket && (
              <div className="mt-6 rounded-lg border border-white/10 bg-white p-4 text-[#101114]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <img src={qr} alt="QR Ticket" className="h-36 w-36 rounded bg-white" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold uppercase text-[#ff385c]">Ticket confirmed</p>
                    <h3 className="text-xl font-bold">{ticket.eventTitle}</h3>
                    <p className="mt-1 text-sm text-gray-700">{ticket.name} • Seat {ticket.seat}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <a
                        href={pdfUrl}
                        className="rounded bg-[#101114] px-4 py-2 text-sm font-bold text-white"
                      >
                        Download PDF
                      </a>
                      <a
                        href={mailto}
                        className="rounded border border-[#101114] px-4 py-2 text-sm font-bold text-[#101114]"
                      >
                        Email ticket
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Register;
