const Ticket = require("../models/Ticket");
const generateQR = require("../utils/qrGenerator");
const buildTicketPdf = require("../utils/ticketPdf");
const { v4: uuidv4 } = require("uuid");

exports.createTicket = async (req, res) => {

  try {

    const {
      name,
      email,
      occasion,
      eventId,
      eventTitle,
      category,
      venue,
      eventDate,
      eventTime,
      seat,
      price
    } = req.body;

    if (!name || !email || !(eventTitle || occasion)) {
      return res.status(400).json({ error: "Name, email, and event are required" });
    }

    if (eventId && seat) {
      const existingSeat = await Ticket.findOne({ eventId, seat });
      if (existingSeat) {
        return res.status(409).json({ error: "That seat is already booked" });
      }
    }

    const ticketId = uuidv4();

    const ticket = new Ticket({
      name,
      email,
      occasion: occasion || eventTitle,
      eventId,
      eventTitle: eventTitle || occasion,
      category,
      venue,
      eventDate,
      eventTime,
      seat,
      price,
      ticketId
    });

    await ticket.save();

    const qr = await generateQR(ticketId);

    res.json({
      ticket,
      qr
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }

};


exports.verifyTicket = async (req, res) => {

  try {
    const { ticketId } = req.body;

    const ticket = await Ticket.findOne({ ticketId });

    if (!ticket) {
      return res.json({ status: "Invalid Ticket" });
    }

    if (ticket.used) {
      return res.json({ status: "Ticket Already Used", ticket });
    }

    ticket.used = true;
    ticket.scannedAt = new Date();

    await ticket.save();

    res.json({ status: "Entry Allowed", ticket });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }

};


exports.getTickets = async (req, res) => {

  const tickets = await Ticket.find().sort({ createdAt: -1 });

  res.json(tickets);

};


exports.getAnalytics = async (req, res) => {

  try {
    const tickets = await Ticket.find();

    const totalBookings = tickets.length;
    const checkedIn = tickets.filter((ticket) => ticket.used).length;
    const revenue = tickets.reduce((sum, ticket) => sum + (ticket.price || 0), 0);
    const validTickets = totalBookings - checkedIn;

    const eventMap = tickets.reduce((acc, ticket) => {
      const key = ticket.eventTitle || ticket.occasion || "Untitled Event";
      if (!acc[key]) {
        acc[key] = {
          title: key,
          bookings: 0,
          checkedIn: 0,
          revenue: 0
        };
      }

      acc[key].bookings += 1;
      acc[key].checkedIn += ticket.used ? 1 : 0;
      acc[key].revenue += ticket.price || 0;
      return acc;
    }, {});

    const timeline = tickets.reduce((acc, ticket) => {
      const day = ticket.createdAt.toISOString().slice(0, 10);
      acc[day] = (acc[day] || 0) + 1;
      return acc;
    }, {});

    res.json({
      totalBookings,
      checkedIn,
      validTickets,
      revenue,
      checkInRate: totalBookings ? Math.round((checkedIn / totalBookings) * 100) : 0,
      byEvent: Object.values(eventMap).sort((a, b) => b.bookings - a.bookings),
      timeline: Object.entries(timeline).map(([date, count]) => ({ date, count }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }

};


exports.downloadTicketPdf = async (req, res) => {

  try {
    const ticket = await Ticket.findOne({ ticketId: req.params.ticketId });

    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    const pdf = buildTicketPdf(ticket);
    const safeName = (ticket.eventTitle || ticket.occasion || "ticket")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}-${ticket.seat || "ticket"}.pdf"`);
    res.send(pdf);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }

};
