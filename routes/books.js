const express = require("express");
const router = express.Router();

const Book = require("../models/BookSchema");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "/public/images");
  },
  filename: function (req, file, cb) {
    const filename = Date.now() + "-" + file.fieldname;
    cb(null, filename);
  },
});

const upload = multer({ storage: storage });

router.post("/createBook", upload.single("coverImage"), async (req, res) => {
  try {
    const {
      title,
      author,
      description,
      price,
      stock,
      isFeautred,
      category,
      discountPercent,
      isOnSale,
    } = req.body;

    if (!title || !author || !description || !price || !stock) {
      return res.status(400).json({ error: "Todos los campos son requeridos" });
    }

    const newBook = new Book({
      title,
      author,
      description,
      price,
      stock,
      isFeautred,
      category,
      discountPercent,
      isOnSale,
      coverImage: req.file?.filename,
    });

    await newBook.save();
    res
      .status(201)
      .json({ message: "Libro creado correctamente", book: newBook });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/getBooks", async (req, res) => {
  try {
    const books = await Book.find().populate("category", "name");

    return res.json(books);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const book = await Book.findById(id).populate("category", "name");
    if (!book) {
      res.status(401).json({ error: "Libro no encontrado" });
    }
    return res.json(book);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.put("/updateBook/:id", async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    }).populate("category", "name");
    if (!book) {
      res.status(401).json({ error: "Libro no encontrado" });
    }
    return res.json({ message: "Libro actualizado correctamente", book });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete("/deleteBook/:id", async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      res.status(401).json({ error: "Libro no encontrado" });
    }
    return res.json({ message: "Libro eliminado correctamente", book });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
