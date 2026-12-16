const express = require("express");
const router = express.Router();
const Delegation = require("../models/Delegation");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// POST /api/delegations - Manager assigns a delegate
router.post("/", protect, authorizeRoles("MANAGER"), async (req, res) => {
  try {
    const { delegateId, startDate, endDate } = req.body;

    if (!delegateId) {
      return res.status(400).json({ message: "delegateId is required" });
    }

    const delegation = await Delegation.create({
      managerId: req.user.id,
      delegateId,
      isActive: true,
      startDate: startDate || Date.now(),
      endDate: endDate || null,
    });

    res.status(201).json({ message: "Delegation created", delegation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/delegations - View delegations for logged-in user
router.get("/", protect, async (req, res) => {
  try {
    const delegations = await Delegation.find({
      $or: [{ managerId: req.user.id }, { delegateId: req.user.id }],
    })
      .populate("managerId", "name email role")
      .populate("delegateId", "name email role");

    res.json(delegations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/delegations/:id/toggle - Activate or deactivate delegation
router.patch("/:id/toggle", protect, authorizeRoles("MANAGER"), async (req, res) => {
  try {
    const delegation = await Delegation.findOne({
      _id: req.params.id,
      managerId: req.user.id,
    });

    if (!delegation) {
      return res.status(404).json({ message: "Delegation not found" });
    }

    delegation.isActive = !delegation.isActive;
    await delegation.save();

    res.json({ message: "Delegation status updated", delegation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;