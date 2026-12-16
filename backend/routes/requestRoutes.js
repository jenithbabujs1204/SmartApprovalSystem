const express = require("express");
const router = express.Router();
const Request = require("../models/Request");
const Delegation = require("../models/Delegation");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// POST /api/requests - Requester submits a request
router.post("/", protect, authorizeRoles("REQUESTER"), async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required" });
    }

    const newRequest = await Request.create({
      title,
      description,
      requesterId: req.user.id,
    });

    res.status(201).json({ message: "Request submitted", request: newRequest });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/requests - View requests based on role
router.get("/", protect, async (req, res) => {
  try {
    let requests;

    if (req.user.role === "REQUESTER") {
      requests = await Request.find({ requesterId: req.user.id })
        .populate("requesterId", "name email role")
        .populate("actedBy", "name email role");
    } else if (req.user.role === "MANAGER") {
      requests = await Request.find()
        .populate("requesterId", "name email role")
        .populate("actedBy", "name email role");
    } else if (req.user.role === "DELEGATE") {
      const activeDelegations = await Delegation.find({
        delegateId: req.user.id,
        isActive: true,
      });

      if (activeDelegations.length === 0) {
        return res.json([]);
      }

      requests = await Request.find({ status: "PENDING" })
        .populate("requesterId", "name email role")
        .populate("actedBy", "name email role");
    }

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/requests/:id/decision - Approve or Reject (Manager or Active Delegate only)
router.patch(
  "/:id/decision",
  protect,
  authorizeRoles("MANAGER", "DELEGATE"),
  async (req, res) => {
    try {
      const { status } = req.body; // "APPROVED" or "REJECTED"

      if (!["APPROVED", "REJECTED"].includes(status)) {
        return res.status(400).json({ message: "Status must be APPROVED or REJECTED" });
      }

      const approvalRequest = await Request.findById(req.params.id);
      if (!approvalRequest) {
        return res.status(404).json({ message: "Request not found" });
      }

      if (approvalRequest.status !== "PENDING") {
        return res.status(400).json({ message: "Request has already been processed" });
      }

      // Core business rule: if DELEGATE, verify an active delegation exists
      if (req.user.role === "DELEGATE") {
        const activeDelegation = await Delegation.findOne({
          delegateId: req.user.id,
          isActive: true,
        });

        if (!activeDelegation) {
          return res.status(403).json({
            message: "No active delegation found for this delegate",
          });
        }
      }

      approvalRequest.status = status;
      approvalRequest.actedBy = req.user.id;
      await approvalRequest.save();

      res.json({
        message: `Request ${status.toLowerCase()} successfully`,
        request: approvalRequest,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;