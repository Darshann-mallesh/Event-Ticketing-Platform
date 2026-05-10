const QRCode = require("qrcode");

const escapePdfText = (value = "") =>
  String(value).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

const line = (text, x, y, size = 12) =>
  `BT /F1 ${size} Tf ${x} ${y} Td (${escapePdfText(text)}) Tj ET\n`;

const buildXref = (objects, bodyLength) => {
  let xref = "xref\n";
  xref += `0 ${objects.length + 1}\n`;
  xref += "0000000000 65535 f \n";

  objects.forEach(({ offset }) => {
    xref += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });

  return `${xref}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${bodyLength}\n%%EOF`;
};

const renderQr = (ticketId, startX, startY, size) => {
  const qr = QRCode.create(ticketId, { errorCorrectionLevel: "M", margin: 1 });
  const modules = qr.modules;
  const cell = size / modules.size;
  let content = "0 0 0 rg\n";

  for (let row = 0; row < modules.size; row += 1) {
    for (let col = 0; col < modules.size; col += 1) {
      if (modules.get(row, col)) {
        const x = startX + col * cell;
        const y = startY + (modules.size - row - 1) * cell;
        content += `${x.toFixed(2)} ${y.toFixed(2)} ${cell.toFixed(2)} ${cell.toFixed(2)} re f\n`;
      }
    }
  }

  return content;
};

const buildTicketPdf = (ticket) => {
  const eventTitle = ticket.eventTitle || ticket.occasion || "Event Ticket";
  const venue = ticket.venue || "Venue to be announced";
  const dateTime = [ticket.eventDate, ticket.eventTime].filter(Boolean).join(" at ");
  const seat = ticket.seat || "General Admission";
  const price = ticket.price ? `Rs. ${ticket.price}` : "Included";
  const pageWidth = 595;
  const pageHeight = 842;

  let content = "";
  content += "0.07 0.09 0.12 rg\n0 0 595 842 re f\n";
  content += "0.91 0.05 0.20 rg\n42 686 511 78 re f\n";
  content += "1 1 1 rg\n";
  content += line("QRPass Live Ticket", 62, 732, 24);
  content += line(eventTitle, 62, 706, 17);
  content += "0.98 0.98 0.98 rg\n42 186 511 468 re f\n";
  content += "0.07 0.09 0.12 rg\n";
  content += line("Attendee", 72, 606, 11);
  content += line(ticket.name, 72, 584, 18);
  content += line("Email", 72, 548, 11);
  content += line(ticket.email, 72, 528, 13);
  content += line("Venue", 72, 492, 11);
  content += line(venue, 72, 472, 13);
  content += line("Date and Time", 72, 436, 11);
  content += line(dateTime || "Event schedule", 72, 416, 13);
  content += line("Seat", 72, 380, 11);
  content += line(seat, 72, 360, 16);
  content += line("Price", 72, 324, 11);
  content += line(price, 72, 304, 16);
  content += line("Ticket ID", 72, 262, 10);
  content += line(ticket.ticketId, 72, 244, 9);
  content += renderQr(ticket.ticketId, 365, 365, 132);
  content += "0.91 0.05 0.20 rg\n";
  content += line("Scan this QR at entry", 358, 338, 12);
  content += "0.32 0.35 0.39 rg\n";
  content += line("This ticket is valid for one entry only.", 72, 212, 10);

  const stream = `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}endstream`;
  const rawObjects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    stream
  ];

  let pdf = "%PDF-1.4\n";
  const objects = rawObjects.map((object, index) => {
    const offset = Buffer.byteLength(pdf);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return { offset };
  });

  const xrefStart = Buffer.byteLength(pdf);
  pdf += buildXref(objects, xrefStart);

  return Buffer.from(pdf);
};

module.exports = buildTicketPdf;
