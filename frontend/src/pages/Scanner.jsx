import QrReader from "react-qr-reader";
import { useRef, useState } from "react";
import { API } from "../api";

function Scanner() {
  const [result, setResult] = useState("");
  const [ticket, setTicket] = useState(null);
  const [manualId, setManualId] = useState("");
  const [busy, setBusy] = useState(false);
  const lastScanRef = useRef({ value: "", time: 0 });

  const verifyTicket = async (ticketId) => {
    const scannedValue = String(ticketId).trim();
    const now = Date.now();

    if (!scannedValue) {
      return;
    }

    if (lastScanRef.current.value === scannedValue && now - lastScanRef.current.time < 5000) {
      return;
    }

    lastScanRef.current = { value: scannedValue, time: now };

    try {
      setBusy(true);
      setResult("");

      const res = await API.post("/tickets/verify", {
        ticketId: scannedValue
      });

      setResult(res.data.status);
      setTicket(res.data.ticket || null);

    } catch (err) {
      setResult("Verification Error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101114] px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <section>
          <p className="text-sm font-semibold uppercase text-[#ff385c]">Gate entry</p>
          <h1 className="mt-2 text-4xl font-bold">Admin QR Scanner</h1>
          <p className="mt-3 text-gray-300">
            Scan a ticket QR or paste a ticket ID for a smooth demo when camera permissions are unavailable.
          </p>

          <div className="mt-6 overflow-hidden rounded-lg border border-white/10 bg-[#17191e] p-4 shadow-2xl">
            <div className="overflow-hidden rounded border-4 border-[#ff385c] bg-black">
              <QrReader
                delay={300}
                onError={(err) => console.error(err)}
                onScan={(data) => {
              if (data && !busy) {
                verifyTicket(data);
              }
                }}
                style={{ width: "100%" }}
              />
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-white/10 bg-[#17191e] p-5">
          <h2 className="text-2xl font-bold">Verification Console</h2>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <input
              className="flex-1 rounded border border-white/10 bg-[#101114] p-3 outline-none focus:border-[#ff385c]"
              placeholder="Paste ticket ID"
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
            />
            <button
              className="rounded bg-[#ff385c] px-5 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!manualId || busy}
              onClick={() => verifyTicket(manualId)}
            >
              Verify
            </button>
          </div>

          {result && (
            <div className={`mt-6 rounded-lg p-5 ${
              result === "Entry Allowed"
                ? "bg-emerald-500/15 text-emerald-100"
                : "bg-red-500/15 text-red-100"
            }`}>
              <p className="text-sm font-semibold uppercase">Scan result</p>
              <h3 className="mt-1 text-3xl font-bold">{result}</h3>
            </div>
          )}

          {ticket && (
            <div className="mt-5 rounded-lg border border-white/10 bg-[#101114] p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Detail label="Attendee" value={ticket.name} />
                <Detail label="Seat" value={ticket.seat || "GA"} />
                <Detail label="Event" value={ticket.eventTitle || ticket.occasion} />
                <Detail label="Venue" value={ticket.venue || "-"} />
                <Detail label="Time" value={`${ticket.eventDate || ""} ${ticket.eventTime || ""}`} />
                <Detail label="Ticket ID" value={ticket.ticketId} />
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase text-gray-500">{label}</p>
      <p className="mt-1 font-semibold text-gray-100">{value}</p>
    </div>
  );
}

export default Scanner;
