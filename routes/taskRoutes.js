const express = require("express");
const router = express.Router();
const controller = require("../controllers/taskController");

router.get("/stats", controller.getStats);
router.route("/")
  .post(controller.createTask)
  .get(controller.getTasks);
router.route("/:id")
  .get(controller.getTaskById)
  .patch(controller.updateTask)
  .delete(controller.deleteTask);

module.exports = router;
