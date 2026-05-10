import { useEffect, useState } from "react";
import { API } from "../api";

function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const fetchDashboard = () => {
    Promise.all([API.get("/tickets/all"), API.get("/tickets/analytics")])
      .then(([ticketsRes, analyticsRes]) => {
        setTickets(ticketsRes.data);
        setAnalytics(analyticsRes.data);
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchDashboard();
    const timer = setInterval(fetchDashboard, 5000);

    return () => clearInterval(timer);
  }, []);

  const maxBookings = Math.max(...(analytics?.byEvent || []).map((event) => event.bookings), 1);

  return (
    <div className="min-h-screen bg-[#101114] px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase text-[#ff385c]">Live operations</p>
            <h1 className="mt-2 text-4xl font-bold">Admin Analytics Dashboard</h1>
          </div>
          <button
            onClick={fetchDashboard}
            className="w-fit rounded border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold hover:bg-white/[0.08]"
          >
            Refresh
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Metric label="Bookings" value={analytics?.totalBookings || 0} />
          <Metric label="Checked in" value={analytics?.checkedIn || 0} tone="text-emerald-300" />
          <Metric label="Valid tickets" value={analytics?.validTickets || 0} tone="text-sky-300" />
          <Metric label="Revenue" value={`Rs. ${analytics?.revenue || 0}`} tone="text-amber-300" />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-lg border border-white/10 bg-[#17191e] p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Event Performance</h2>
                <p className="text-sm text-gray-400">Updates every 5 seconds</p>
              </div>
              <div className="rounded bg-[#24262d] px-3 py-2 text-sm font-bold text-[#ff385c]">
                {analytics?.checkInRate || 0}% scanned
              </div>
            </div>

            <div className="space-y-4">
              {(analytics?.byEvent || []).map((event) => (
                <div key={event.title}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-semibold">{event.title}</span>
                    <span className="text-gray-300">{event.bookings} bookings</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded bg-[#24262d]">
                    <div
                      className="h-full rounded bg-[#ff385c]"
                      style={{ width: `${(event.bookings / maxBookings) * 100}%` }}
                    />
                  </div>
                </div>
              ))}

              {!analytics?.byEvent?.length && (
                <p className="rounded border border-dashed border-white/15 p-5 text-center text-sm text-gray-400">
                  Bookings will appear here after users reserve seats.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-lg border border-white/10 bg-[#17191e] p-5">
            <h2 className="text-xl font-bold">Recent Bookings</h2>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase text-gray-400">
                  <tr>
                    <th className="pb-3">Attendee</th>
                    <th className="pb-3">Event</th>
                    <th className="pb-3">Seat</th>
                    <th className="pb-3">Price</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Booked</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket) => (
                    <tr key={ticket._id} className="border-b border-white/5">
                      <td className="py-4">
                        <div className="font-semibold">{ticket.name}</div>
                        <div className="text-xs text-gray-400">{ticket.email}</div>
                      </td>
                      <td className="py-4">{ticket.eventTitle || ticket.occasion}</td>
                      <td className="py-4 font-bold">{ticket.seat || "GA"}</td>
                      <td className="py-4">Rs. {ticket.price || 0}</td>
                      <td className="py-4">
                        {ticket.used ? (
                          <span className="rounded bg-red-500/15 px-2 py-1 font-bold text-red-200">Used</span>
                        ) : (
                          <span className="rounded bg-emerald-500/15 px-2 py-1 font-bold text-emerald-200">Valid</span>
                        )}
                      </td>
                      <td className="py-4 text-gray-300">
                        {ticket.createdAt ? new Date(ticket.createdAt).toLocaleDateString() : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

      </div>
    </div>
  );
}

function Metric({ label, value, tone = "text-white" }) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#17191e] p-5">
      <p className="text-sm text-gray-400">{label}</p>
      <p className={`mt-2 text-3xl font-bold ${tone}`}>{value}</p>
    </div>
  );
}

export default AdminDashboard;
