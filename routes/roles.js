var express = require("express");
var router = express.Router();
const roleModel = require("../schemas/roles");
const userModel = require("../schemas/users");

// GET all roles
router.get("/", async (req, res) => {
  try {
    const roles = await roleModel.findMany({ where: { isDeleted: false } });
    res.send(roles);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});

// GET role by id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const role = await roleModel.findFirst({ where: { id, isDeleted: false } });
    if (!role) return res.status(404).send({ message: "Role not found" });
    res.send(role);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});

// GET all users belonging to a role
router.get("/:id/users", async (req, res) => {
  try {
    const roleId = parseInt(req.params.id);
    const role = await roleModel.findFirst({
      where: { id: roleId, isDeleted: false },
    });
    if (!role) return res.status(404).send({ message: "Role not found" });
    const users = await userModel.findMany({
      where: { roleId, isDeleted: false },
      include: { role: true },
    });
    res.send(users);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});

// POST create role
router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;
    const role = await roleModel.create({
      data: { name, description: description ?? "" },
    });
    res.status(201).send(role);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// PUT update role
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const role = await roleModel.update({ where: { id }, data: req.body });
    res.send(role);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// DELETE soft-delete role
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const role = await roleModel.update({
      where: { id },
      data: { isDeleted: true },
    });
    res.send(role);
  } catch (err) {
    res.status(404).send({ message: err.message });
  }
});

module.exports = router;
