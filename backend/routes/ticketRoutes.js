const express = require("express");
const router = express.Router();

const ticketController = require("../controllers/ticketController");

router.post("/create", ticketController.createTicket);
router.post("/verify", ticketController.verifyTicket);
router.get("/all", ticketController.getTickets);
router.get("/analytics", ticketController.getAnalytics);
router.get("/:ticketId/pdf", ticketController.downloadTicketPdf);

module.exports = router;
