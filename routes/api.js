var express = require("express");
var router = express.Router();

router.use("/products", require("./products"));
router.use("/categories", require("./categories"));
router.use("/users", require("./users"));
router.use("/roles", require("./roles"));

module.exports = router;
