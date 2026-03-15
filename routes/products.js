var express = require("express");
var router = express.Router();
let productModel = require("../schemas/products");
const { default: slugify } = require("slugify");

// GET all products
router.get("/", async function (req, res, next) {
  let result = await productModel.findMany();
  res.send(result);
});

// GET product by id
router.get("/:id", async function (req, res, next) {
  try {
    let id = parseInt(req.params.id);
    let result = await productModel.findUnique({ where: { id: id } });
    if (result) {
      res.send(result);
    } else {
      res.status(404).send({ message: "ID NOT FOUND" });
    }
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

// POST create product
router.post("/", async function (req, res, next) {
  try {
    let newProduct = await productModel.create({
      data: {
        title: req.body.title,
        slug: slugify(req.body.title, {
          replacement: "-",
          lower: true,
          strict: false,
        }),
        price: req.body.price ?? 0,
        description: req.body.description ?? "",
        images: req.body.images ?? ["https://i.imgur.com/ZANVnHE.jpeg"],
        categoryId: parseInt(req.body.categoryId),
      },
    });
    res.status(201).send(newProduct);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

// PUT update product
router.put("/:id", async function (req, res, next) {
  try {
    let id = parseInt(req.params.id);
    const data = { ...req.body };
    if (data.categoryId) data.categoryId = parseInt(data.categoryId);
    if (data.price !== undefined) data.price = parseFloat(data.price);
    if (data.title) {
      data.slug = slugify(data.title, {
        replacement: "-",
        lower: true,
        strict: false,
      });
    }
    let updatedProduct = await productModel.update({
      where: { id: id },
      data: data,
    });
    res.send(updatedProduct);
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

// DELETE soft-delete product
router.delete("/soft/:id", async function (req, res, next) {
  try {
    let id = parseInt(req.params.id);
    let deletedProduct = await productModel.update({
      where: { id: id },
      data: { isDeleted: true },
    });
    res.send(deletedProduct);
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

// DELETE product
router.delete("/:id", async function (req, res, next) {
  try {
    let id = parseInt(req.params.id);
    let deletedProduct = await productModel.delete({
      where: { id: id },
    });
    res.send(deletedProduct);
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

module.exports = router;
