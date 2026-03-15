var express = require("express");
var router = express.Router();
const userModel = require("../schemas/users");

// GET all users (exclude deleted)
router.get("/", async (req, res) => {
  try {
    const users = await userModel.findMany({
      where: { isDeleted: false },
      include: { role: true },
    });
    res.send(users);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});

// GET user by id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const user = await userModel.findFirst({
      where: { id, isDeleted: false },
      include: { role: true },
    });
    if (!user) return res.status(404).send({ message: "User not found" });
    res.send(user);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});

// POST create user
router.post("/", async (req, res) => {
  try {
    const { username, password, email, fullName, avatarUrl, roleId } = req.body;
    const user = await userModel.create({
      data: {
        username,
        password,
        email,
        fullName: fullName ?? "",
        avatarUrl: avatarUrl ?? "https://i.sstatic.net/l60Hf.png",
        roleId: roleId ? parseInt(roleId) : null,
      },
    });
    res.status(201).send(user);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// PUT update user
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = { ...req.body };
    if (data.roleId !== undefined)
      data.roleId = data.roleId ? parseInt(data.roleId) : null;
    if (data.loginCount !== undefined)
      data.loginCount = parseInt(data.loginCount);
    const user = await userModel.update({ where: { id }, data });
    res.send(user);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// DELETE soft-delete user
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const user = await userModel.update({
      where: { id },
      data: { isDeleted: true },
    });
    res.send(user);
  } catch (err) {
    res.status(404).send({ message: err.message });
  }
});

// POST /enable — enable user by email + username
router.post("/enable", async (req, res) => {
  try {
    const { email, username } = req.body;
    const user = await userModel.findFirst({
      where: { email, username, isDeleted: false },
    });
    if (!user)
      return res.status(404).send({ message: "Email or username incorrect" });
    const updated = await userModel.update({
      where: { id: user.id },
      data: { status: true },
    });
    res.send(updated);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// POST /disable — disable user by email + username
router.post("/disable", async (req, res) => {
  try {
    const { email, username } = req.body;
    const user = await userModel.findFirst({
      where: { email, username, isDeleted: false },
    });
    if (!user)
      return res.status(404).send({ message: "Email or username incorrect" });
    const updated = await userModel.update({
      where: { id: user.id },
      data: { status: false },
    });
    res.send(updated);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;
