import Todo from "../models/Todo.js";

/* ================= CREATE ================= */
export const createTodo = async (req, res) => {
  try {
    const todo = await Todo.create({
      ...req.body,
      user: req.user._id,
    });

    res.json(todo);
  } catch (err) {
    console.error("Create todo error:", err);
    res.status(500).json({ message: "Failed to create todo" });
  }
};

/* ================= GET TODOS ================= */
export const getTodos = async (req, res) => {
  try {
    const {
      page = 1,
      status,
      search,
      sort = "custom", // custom | newest | oldest | az
    } = req.query;

    const pageNumber = Number(page) || 1;
    const limit = 5;
    const skip = (pageNumber - 1) * limit;

    /* ---------- FILTER ---------- */
    const filter = {
      user: req.user._id,
      isDeleted: false,
    };

    if (status === "true") filter.completed = true;
    if (status === "false") filter.completed = false;

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    /* ---------- SORT ---------- */
    let sortOption = { order: 1 };

    if (sort === "newest") sortOption = { createdAt: -1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };
    if (sort === "az") sortOption = { title: 1 };

    const total = await Todo.countDocuments(filter);

    const todos = await Todo.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    res.json({
      todos,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("Get todos error:", err);
    res.status(500).json({ message: "Failed to fetch todos" });
  }
};

/* ================= UPDATE ================= */
export const updateTodo = async (req, res) => {
  try {
    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true },
    );

    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.json(todo);
  } catch (err) {
    console.error("Update todo error:", err);
    res.status(500).json({ message: "Failed to update todo" });
  }
};

/* ================= DELETE (SOFT) ================= */
export const deleteTodo = async (req, res) => {
  try {
    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isDeleted: true },
      { new: true },
    );

    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.json({ message: "Deleted" });
  } catch (err) {
    console.error("Delete todo error:", err);
    res.status(500).json({ message: "Failed to delete todo" });
  }
};

/* ================= REORDER ================= */
export const reorderTodos = async (req, res) => {
  try {
    const { items } = req.body;

    const bulkOps = items.map((item) => ({
      updateOne: {
        filter: { _id: item.id, user: req.user._id },
        update: { order: item.order },
      },
    }));

    await Todo.bulkWrite(bulkOps);

    res.json({ message: "Order updated" });
  } catch (err) {
    console.error("Reorder error:", err);
    res.status(500).json({ message: "Failed to reorder todos" });
  }
};
