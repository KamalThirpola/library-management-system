const express = require("express");
const { users } = require("../data/store");

const router = express.Router();

router.get("/", (_req, res) => {
  res.json({ users: users.map(({ id, name, role }) => ({ id, name, role })) });
});

module.exports = router;
