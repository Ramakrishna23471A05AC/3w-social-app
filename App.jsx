
import { useRef, useState } from "react";
import {
  Home, Compass, MessageCircle, Heart, PlusSquare,
  UserCircle, Search, Bell, MoreHorizontal, Image,
  Send, Bookmark, Smile, Menu, X, Camera
} from "lucide-react";
import "./App.css";

const initialPosts = [
  {
    id: 1,
    username: "Ramakrishna",
    handle: "@ramakrishna",
    avatar: "R",
    time: "2 hours ago",
    text: "Welcome to 3W Social! 🚀 A place to connect, share ideas and build amazing communities. What are you working on today?",
    image: "",
    likes: 128,
    comments: [
      { user: "Ananya", text: "Amazing! Welcome 👏" }
    ],
    liked: false,
    saved: false,
  },
  {
    id: 2,
    username: "Priya Sharma",
    handle: "@priya.designs",
    avatar: "P",
    time: "4 hours ago",
    text: "Creativity is intelligence having fun. ✨ Keep learning, keep growing!",
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900",
    likes: 86,
    comments: [
      { user: "Rahul", text: "Beautiful workspace!" },
      { user: "Ananya", text: "Love this ✨" }
    ],
    liked: false,
    saved: false,
  },
];

const stories = [
  { name: "Your Story", avatar: "R", own: true },
  { name: "Ananya", avatar: "A" },
  { name: "Rahul", avatar: "R" },
  { name: "Priya", avatar: "P" },
  { name: "Arjun", avatar: "A" },
  { name: "Sneha", avatar: "S" },
];

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [postText, setPostText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [commentInputs, setCommentInputs] = useState({});
  const [activeNav, setActiveNav] = useState("Home");
  const [showCreate, setShowCreate] = useState(false);
  const [showComments, setShowComments] = useState({});
  const [mobileMenu, setMobileMenu] = useState(false);
  const fileInput = useRef(null);

  const toggleLike = (id) => {
    setPosts((old) =>
      old.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post
      )
    );
  };

  const createPost = () => {
    if (!postText.trim() && !imageUrl) {
      alert("Please add text or an image!");
      return;
    }

    const newPost = {
      id: Date.now(),
      username: "Ramakrishna",
      handle: "@ramakrishna",
      avatar: "R",
      time: "Just now",
      text: postText,
      image: imageUrl,
      likes: 0,
      comments: [],
      liked: false,
      saved: false,
    };

    setPosts((old) => [newPost, ...old]);
    setPostText("");
    setImageUrl("");
    setShowCreate(false);
  };

  const handleImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setImageUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const addComment = (id) => {
    const text = commentInputs[id]?.trim();
    if (!text) return;

    setPosts((old) =>
      old.map((post) =>
        post.id === id
          ? {
              ...post,
              comments: [
                ...post.comments,
                { user: "Ramakrishna", text },
              ],
            }
          : post
      )
    );

    setCommentInputs((old) => ({ ...old, [id]: "" }));
  };

  const toggleSave = (id) => {
    setPosts((old) =>
      old.map((post) =>
        post.id === id ? { ...post, saved: !post.saved } : post
      )
    );
  };

  const navigation = [
    { name: "Home", icon: Home },
    { name: "Explore", icon: Compass },
    { name: "Messages", icon: MessageCircle },
    { name: "Notifications", icon: Bell },
    { name: "Create Post", icon: PlusSquare },
    { name: "Profile", icon: UserCircle },
  ];

  const selectNav = (name) => {
    setActiveNav(name);
    setMobileMenu(false);
    if (name === "Create Post") setShowCreate(true);
  };

  return (
    <div className="app-shell">
      <header className="mobile-header">
        <button className="icon-btn" onClick={() => setMobileMenu(!mobileMenu)}>
          {mobileMenu ? <X /> : <Menu />}
        </button>
        <h2 className="brand">3W Social<span>.</span></h2>
        <button className="icon-btn"><Heart /></button>
      </header>

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <h1 className="brand desktop-brand">3W Social<span>.</span></h1>

        <div className="nav-links">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${activeNav === name ? "active" : ""}`}
              onClick={() => selectNav(name)}
            >
              <Icon size={22} />
              <span>{name}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-profile">
          <div className="avatar avatar-purple">R</div>
          <div>
            <strong>Ramakrishna</strong>
            <small>@ramakrishna</small>
          </div>
          <MoreHorizontal size={20} />
        </div>
      </aside>

      {mobileMenu && (
        <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      <main className="main-content">
        <div className="topbar">
          <div className="search-box">
            <Search size={18} />
            <input placeholder="Search people, posts..." />
          </div>
          <button className="icon-btn notification-btn">
            <Bell size={21} />
            <span className="notification-dot" />
          </button>
          <div className="avatar avatar-purple">R</div>
        </div>

        <div className="feed-layout">
          <section className="feed-column">
            <div className="welcome-heading">
              <div>
                <p className="eyebrow">YOUR COMMUNITY</p>
                <h1>Social Feed</h1>
                <p className="muted">Share moments. Connect with people.</p>
              </div>
              <button className="primary-btn" onClick={() => setShowCreate(true)}>
                <PlusSquare size={18} /> Create
              </button>
            </div>

            <section className="stories-card">
              <div className="section-heading">
                <h3>Stories</h3>
                <span>See all</span>
              </div>

              <div className="stories-list">
                {stories.map((story, index) => (
                  <button className="story" key={index}>
                    <div className={`story-ring ${story.own ? "own-story" : ""}`}>
                      <div className="story-avatar">{story.avatar}</div>
                      {story.own && <span className="story-plus">+</span>}
                    </div>
                    <span>{story.name}</span>
                  </button>
                ))}
              </div>
            </section>

            {showCreate && (
              <section className="create-card">
                <div className="section-heading">
                  <h3>Create a post</h3>
                  <button className="icon-btn" onClick={() => setShowCreate(false)}>
                    <X size={19} />
                  </button>
                </div>

                <div className="create-user">
                  <div className="avatar avatar-purple">R</div>
                  <strong>Ramakrishna</strong>
                </div>

                <textarea
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder="What's on your mind?"
                />

                {imageUrl && (
                  <div className="image-preview">
                    <img src={imageUrl} alt="Post preview" />
                    <button onClick={() => setImageUrl("")}>Remove image</button>
                  </div>
                )}

                <div className="create-bottom">
                  <button className="media-btn" onClick={() => fileInput.current?.click()}>
                    <Image size={19} /> Photo
                  </button>
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleImage}
                  />
                  <button className="primary-btn" onClick={createPost}>
                    Publish <Send size={16} />
                  </button>
                </div>
              </section>
            )}

            <div className="feed-filter">
              <h3>Latest Posts</h3>
              <span>For you ▾</span>
            </div>

            {posts.map((post) => (
              <article className="post-card" key={post.id}>
                <div className="post-header">
                  <div className="post-user">
                    <div className="avatar avatar-purple">{post.avatar}</div>
                    <div>
                      <strong>{post.username}</strong>
                      <small>{post.handle} · {post.time}</small>
                    </div>
                  </div>
                  <button className="icon-btn"><MoreHorizontal /></button>
                </div>

                {post.text && <p className="post-text">{post.text}</p>}

                {post.image && (
                  <img className="post-image" src={post.image} alt="Social post" />
                )}

                <div className="post-actions">
                  <div className="action-group">
                    <button
                      className={`action-btn ${post.liked ? "like-active" : ""}`}
                      onClick={() => toggleLike(post.id)}
                    >
                      <Heart size={21} fill={post.liked ? "currentColor" : "none"} />
                      <span>{post.likes}</span>
                    </button>
                    <button
                      className="action-btn"
                      onClick={() => setShowComments((old) => ({
                        ...old,
                        [post.id]: !old[post.id],
                      }))}
                    >
                      <MessageCircle size={21} />
                      <span>{post.comments.length}</span>
                    </button>
                    <button className="action-btn">
                      <Send size={20} />
                    </button>
                  </div>
                  <button
                    className={`icon-btn save-btn ${post.saved ? "saved" : ""}`}
                    onClick={() => toggleSave(post.id)}
                  >
                    <Bookmark size={21} fill={post.saved ? "currentColor" : "none"} />
                  </button>
                </div>

                <div className="likes-label">
                  Liked by <strong>community members</strong> and <strong>{post.likes} others</strong>
                </div>

                {post.comments.length > 0 && (
                  <div className="comment-list">
                    {post.comments.map((comment, index) => (
                      <p key={index}>
                        <strong>{comment.user}</strong> {comment.text}
                      </p>
                    ))}
                  </div>
                )}

                {showComments[post.id] && (
                  <div className="comment-input">
                    <Smile size={19} />
                    <input
                      placeholder="Write a comment..."
                      value={commentInputs[post.id] || ""}
                      onChange={(e) => setCommentInputs((old) => ({
                        ...old,
                        [post.id]: e.target.value,
                      }))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") addComment(post.id);
                      }}
                    />
                    <button onClick={() => addComment(post.id)}>Post</button>
                  </div>
                )}
              </article>
            ))}
          </section>

          <aside className="right-column">
            <section className="side-card profile-card">
              <div className="profile-cover" />
              <div className="profile-avatar avatar-purple">R</div>
              <h3>Ramakrishna</h3>
              <p>@ramakrishna</p>
              <div className="profile-stats">
                <div><strong>{posts.length}</strong><small>Posts</small></div>
                <div><strong>248</strong><small>Followers</small></div>
                <div><strong>180</strong><small>Following</small></div>
              </div>
              <button className="outline-btn" onClick={() => selectNav("Profile")}>
                View Profile
              </button>
            </section>

            <section className="side-card">
              <div className="section-heading">
                <h3>Suggested for you</h3>
                <span>See all</span>
              </div>
              {["Ananya Rao", "Rahul Kumar", "Priya Sharma"].map((name, i) => (
                <div className="suggestion" key={name}>
                  <div className="avatar avatar-suggest">{name[0]}</div>
                  <div className="suggestion-info">
                    <strong>{name}</strong>
                    <small>Suggested for you</small>
                  </div>
                  <button className="follow-btn">Follow</button>
                </div>
              ))}
            </section>

            <section className="side-card trend-card">
              <h3>Trending topics</h3>
              <p>#WebDevelopment <small>2.4k posts</small></p>
              <p>#Technology <small>1.8k posts</small></p>
              <p>#DesignCommunity <small>950 posts</small></p>
            </section>

            <footer className="side-footer">
              About · Privacy · Terms · Help
              <br />© 2026 3W Social
            </footer>
          </aside>
        </div>
      </main>

      <nav className="mobile-bottom-nav">
        <button onClick={() => selectNav("Home")}><Home /></button>
        <button onClick={() => selectNav("Explore")}><Compass /></button>
        <button onClick={() => setShowCreate(true)}><PlusSquare /></button>
        <button onClick={() => selectNav("Messages")}><MessageCircle /></button>
        <button onClick={() => selectNav("Profile")}><UserCircle /></button>
      </nav>
    </div>
  );
}

export default App;
