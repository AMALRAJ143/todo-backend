import express from "express";
import auth from "../middleware/authMiddleware.js";
import {
  createTodo,
  getTodos,
  updateTodo,
  deleteTodo,
  reorderTodos,
} from "../controllers/todoController.js";

const router = express.Router();

router.use(auth);

router.post("/", createTodo);
router.get("/", getTodos);
router.put("/reorder", reorderTodos); 
router.put("/:id", updateTodo);
router.delete("/:id", deleteTodo);

export default router;
