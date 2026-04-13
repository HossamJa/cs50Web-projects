# 💬 Network - Advanced Social Media Platform

## 📌 Overview

**Network** is a full-stack social media web application inspired by platforms like Twitter, Instagram and Facebook.
Originally developed as **Project 4 for CS50 Web Programming**, this project has been significantly extended with advanced features and a modern UI/UX.

Users can create posts, interact with others, follow users, and engage through comments and reactions, all in a dynamic, responsive interface powered by asynchronous JavaScript.

---

## ▶️ Demo Video

[![Watch the Demo Video](https://img.youtube.com/vi/M5AbGNaAz50/maxresdefault.jpg)](https://youtu.be/M5AbGNaAz50)

---

## 🚀 Features

### 🧾 Core CS50 Requirements (Fully Implemented)

* ✅ **Create Posts**: Authenticated users can create text-based posts.
* ✅ **All Posts Feed**: Displays all posts in reverse chronological order.
* ✅ **Profile Pages**

  * View user posts
  * Followers / Following counts
  * Follow / Unfollow functionality
* ✅ **Following Feed**: See posts only from followed users. (Made it Similar to Twetter)
* ✅ **Pagination**: 10 posts per page with Next / Previous navigation.
* ✅ **Edit Posts**: Inline editing without page reload (AJAX).
* ✅ **Like / Unlike Posts**: Real-time interaction with async updates.

---

### 🌟 Advanced Features (Beyond Requirements)

#### 👤 User Profile Enhancements

* Profile photo upload
* Dynamic avatar generator (fallback)
* Profile color customization
* Editable bio
* Change password functionality
* Secure account deletion with password confirmation

#### 📝 Post & Content System

* Image support for posts and comments
* Modal-based post viewing (Facebook-style)
* Expandable text (“Show more / Show less”)
* Smooth UI transitions

#### 💬 Comments & Replies System (Reddit-style)

* Nested replies (multi-level threading)
* Lazy loading (“Load more replies”)
* Real-time comment creation
* Structured rendering with indentation

#### ❤️ Reactions System

* Like system for both posts and comments
* Double-click to like
* Real-time UI updates without reload
* Optimized backend queries for performance

#### 👥 Social Features

* Follow / Unfollow system (reusable component)
* Suggested users panel (floating sidebar)
* Instant follow from sidebar
* Following list display

#### 🎨 UI/UX Improvements

* Floating “Create Post” button (global access)
* Modal system (reusable across features)
* Dropdown action menu (Edit/Delete)
* Empty state UI (professional placeholders)
* Responsive layout (mobile-friendly)
* Smooth animations and transitions

---

## 🧠 Technical Highlights

### ⚙️ Backend (Django)

* REST-style endpoints using Django views
* Efficient database querying using:

  * `select_related`
  * `prefetch_related`
* Secure authentication & authorization
* Model relationships:

  * Posts
  * Comments (recursive/nested)
  * Reactions (Post & Comment)
  * Follow system

---

### 💻 Frontend (JavaScript)

* Fully dynamic UI using **Vanilla JS**
* Modular architecture:

  * Reusable modal system
  * Reusable follow system
  * Dynamic content rendering
* Async communication using `fetch`
* Event-driven UI updates (no reloads)

---

### 🗄️ Database Design

#### Core Models:

* `User`
* `Post`
* `Comment` (self-referencing for replies)
* `PostReaction`
* `CommentReaction`
* `Follow`

---

## 🧩 Architecture Highlights

* 🔄 **Reusable Modal System**

  * Used for post creation, viewing posts, image previews

* 🔁 **Reusable Follow Component**

  * Works across profile page, sidebar, and future components

* 🧱 **Component-Based UI (Vanilla JS)**

  * Dynamic DOM building instead of static templates

---

## 🔐 Security

* CSRF protection on all POST requests
* Ownership validation for:

  * Editing posts
  * Deleting content
* Password confirmation for account deletion
* Authentication required for protected routes

---

## 📸 Screenshots

**Feed**

![feed](screenshots/feed.PNG)

**All Posts**

![all-post](screenshots/all-posts.PNG)

**Following page**

![following page](screenshots/following-page.PNG)

**Users Profile**

![others-profile](screenshots/others-profile.PNG)

**Profile Page**

![profile-page](screenshots/profile-page.PNG)

**Edit Profile**

![edit-profile](screenshots/edit-profile.PNG)

**Create Post**

![create post](screenshots/create-post.PNG)

**Post Full View**

![post-full-view](screenshots/post-full-view.PNG)

**Post Actions (Same for comment)**

![post-actions](screenshots/post-actions.PNG)

**Edit Post**

![edit-post](screenshots/edit-post.PNG)

**Comments & Replies**

![comments and replies](screenshots/comments-replies.PNG)

**Add Comment**

![add-comment](screenshots/add-comment.PNG)

**Edit Comment**

![edit comment](screenshots/edit-comment.PNG)

---

## 🛠️ Installation & Setup

```bash
# Clone repository
git clone 
cd network

# Install dependencies
pip install -r requirements.txt

# Apply migrations
python manage.py migrate

# Run server
python manage.py runserver
```

---

## 📂 Project Structure (django app)

```
network/
│
├── static/network/
│   ├── index.js
│   ├── global.js
│   ├── styles.css
│
├── templates/network/
│   ├── layout.html
│   ├── index.html
│   ├── user_profile.html
|   ├── following.html
│   ├── login.html
│   ├── register.html
│
├── models.py
├── views.py
├── urls.py
```

---

## 🎯 What I Learned

* Building **scalable frontend logic without frameworks**
* Designing **reusable UI components**
* Handling **nested data structures (comments tree)**
* Writing **efficient Django queries**
* Managing **state synchronization between frontend & backend**
* Creating **real-world UX patterns (modals, lazy loading, etc.)**

---

## 🚀 Future Improvements

* 🔔 Notifications system
* 💬 Real-time chat (WebSockets)
* 🔍 Search users/posts
* 🧠 Smart user suggestions (mutual followers)
* 📱 Progressive Web App (PWA)
* 🌙 Dark mode

---

## 👨‍💻 Author

**Hossam Jamjama**

* Passionate about building scalable systems
* Focused on backend + full-stack development
* Currently improving skills in cloud, DevOps, and system design

---

## 📜 License

This project is for educational purposes (CS50 Web Programming).
Feel free to use and extend it.

---
