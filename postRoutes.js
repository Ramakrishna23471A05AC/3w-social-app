
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Post = require("../models/Post");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ======================================
// IMAGE UPLOAD CONFIGURATION
// ======================================

const uploadFolder = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadFolder);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(null, uniqueName + extension);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  }
});

// ======================================
// CREATE POST
// ======================================

router.post(
  "/",
  authMiddleware,
  upload.single("image"),
  async (req, res) => {
    try {
      console.log("========== CREATE POST ==========");
      console.log("BODY:", req.body);
      console.log("FILE:", req.file);
      console.log("USER:", req.user);

      const body = req.body || {};

      const text = String(
        body.text || body.Text || ""
      ).trim();

      const image = req.file
        ? `/uploads/${req.file.filename}`
        : "";

      // Check whether text or image exists
      if (!text && !image) {
        return res.status(400).json({
          message: "Please add text or an image",
          receivedBody: body,
          receivedFile: req.file ? req.file.filename : null
        });
      }

      // Save post in MongoDB
      const post = await Post.create({
        user: req.user.id,
        text: text,
        image: image
      });

      await post.populate("user", "username");

      console.log("POST CREATED:", post._id);

      return res.status(201).json({
        message: "Post created successfully",
        post: post
      });

    } catch (error) {
      console.error("CREATE POST ERROR:", error);

      return res.status(500).json({
        message: "Post creation failed",
        error: error.message
      });
    }
  }
);

// ======================================
// GET PUBLIC FEED
// ======================================

router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "username")
      .populate("likes", "username")
      .populate("comments.user", "username")
      .sort({ createdAt: -1 });

    return res.status(200).json(posts);

  } catch (error) {
    console.error("GET POSTS ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch posts",
      error: error.message
    });
  }
});

// ======================================
// LIKE / UNLIKE POST
// ======================================

router.post("/:id/like", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found"
      });
    }

    const userId = req.user.id;

    const alreadyLiked = post.likes.some(
      id => id.toString() === userId
    );

    if (alreadyLiked) {
      post.likes.pull(userId);
    } else {
      post.likes.addToSet(userId);
    }

    await post.save();

    return res.status(200).json({
      message: alreadyLiked ? "Post unliked" : "Post liked",
      likesCount: post.likes.length,
      liked: !alreadyLiked
    });

  } catch (error) {
    console.error("LIKE ERROR:", error);

    return res.status(500).json({
      message: "Like action failed",
      error: error.message
    });
  }
});

// ======================================
// ADD COMMENT
// ======================================

router.post("/:id/comment", authMiddleware, async (req, res) => {
  try {
    const body = req.body || {};
    const text = String(body.text || "").trim();

    if (!text) {
      return res.status(400).json({
        message: "Comment cannot be empty"
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found"
      });
    }

    post.comments.push({
      user: req.user.id,
      text: text
    });

    await post.save();

    await post.populate("comments.user", "username");

    return res.status(201).json({
      message: "Comment added successfully",
      comments: post.comments
    });

  } catch (error) {
    console.error("COMMENT ERROR:", error);

    return res.status(500).json({
      message: "Comment failed",
      error: error.message
    });
  }
});

// ======================================
// DELETE OWN POST
// ======================================

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found"
      });
    }

    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You can delete only your own posts"
      });
    }

    if (post.image) {
      const imagePath = path.join(
        __dirname,
        "..",
        post.image.replace(/^\/+/, "")
      );

      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await post.deleteOne();

    return res.status(200).json({
      message: "Post deleted successfully"
    });

  } catch (error) {
    console.error("DELETE POST ERROR:", error);

    return res.status(500).json({
      message: "Delete post failed",
      error: error.message
    });
  }
});

// ======================================
// MULTER ERROR HANDLER
// ======================================

router.use((error, req, res, next) => {
  console.error("UPLOAD ERROR:", error.message);

  return res.status(400).json({
    message: error.message || "File upload failed"
  });
});

module.exports = router;
