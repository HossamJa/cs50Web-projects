# 📧 Mail – CS50 Web Project 3

A fully functional **single-page email client** built with **JavaScript, Python (Django), HTML, and CSS**, as part of CS50’s Web Programming with Python and JavaScript.

This project replicates core features of modern email platforms like Gmail, including composing emails, viewing mailboxes, archiving, and replying — all within a **dynamic SPA (Single Page Application)**.

---

## ▶️ Demo Video

[![Watch the Demo Video](https://img.youtube.com/vi/i3vu0MjLu08/maxresdefault.jpg)](https://youtu.be/i3vu0MjLu08)


---

# 🚀 Features

## 📬 Mailbox Navigation

* View **Inbox**, **Sent**, and **Archived** mailboxes
* Emails are dynamically loaded using JavaScript (`fetch API`)
* Each email displays:

  * Sender
  * Subject
  * Timestamp

#### Screenshots:

**Inbox**
![inbox](screenshots\inbox.PNG)

**Sent**
![sent](screenshots/sent.PNG)

**Archived**
![archived](screenshots/archive.PNG)

---

## 📖 Email View

* Click on any email to view full content
* Displays:

  * Sender
  * Recipients
  * Subject
  * Timestamp
  * Body
* Emails are automatically marked as **read** when opened

**Screenshot**
![email view](screenshots/email-view.PNG)

---

## ✉️ Compose Email

* Send new emails via a form
* Fields:

  * Recipients
  * Subject
  * Body
* Uses `POST /emails` API request
* Redirects to **Sent mailbox** after sending

**Screenshot**
![compose](screenshots/compose-email.PNG)

---

## 🔁 Reply Functionality

* Reply to any email with one click
* Automatically:

  * Fills recipient (original sender)
  * Adds `Re:` to subject (if not already present)
  * Includes original message with timestamp

**Screenshot**
![reply](screenshots/reply.PNG)

---

## 📦 Archive / Unarchive

* Archive emails from Inbox
* Unarchive emails from Archive
* Button dynamically changes based on state
* Emails are updated using `PUT` requests

**Screenshot**
![archived](screenshots/archived-email.PNG)

---

## 📊 Read / Unread Status

* Unread emails → white background
* Read emails → gray background
* Fully compliant with CS50 requirements

**Screenshot**
![read/unread](screenshots/read-unread.PNG)

---

## 🔔 Notifications System

* Displays success and error messages
* Examples:

  * Email sent successfully
  * Invalid recipient errors
* Styled using Bootstrap alerts

**Screenshot**
![notification](screenshots/success-notification.PNG)

---

## 🎨 Modern UI / UX

* Clean, responsive design using Bootstrap + custom CSS
* Features:

  * Card-based layout
  * Styled email rows with hover effects
  * Truncated text with ellipsis (`...`)
  * Fixed minimum width for consistent layout
  * Top-right action buttons (Archive)
  * Styled Reply button

---

## 🔐 Authentication

* User registration
* Login / Logout system
* Styled authentication pages (modern centered UI)

---

# 🛠️ Technologies Used

* **Backend:** Python, Django
* **Frontend:** JavaScript (ES6), HTML5, CSS3
* **Styling:** Bootstrap 4
* **API Communication:** Fetch API (AJAX)
* **Database:** SQLite (default Django)

---

# 🧠 Key Concepts Learned

* Building a **Single Page Application (SPA)**
* Using **JavaScript to dynamically update the DOM**
* Working with **RESTful APIs**
* Handling **asynchronous operations (async/await)**
* Managing UI state (views, transitions)
* Implementing **user interactions (reply, archive, read status)**

---

# 📂 Project Structure

```
mail/
│── static/mail/
│   ├── inbox.js        # SPA logic (main file required by CS50)
│   ├── styles.css      # Custom styling
│
│── templates/mail/
│   ├── inbox.html
│   ├── login.html
│   ├── register.html
│   ├── layout.html
│
│── views.py
│── models.py
│── urls.py
```

---

# ▶️ How to Run

1. Install dependencies:

```bash
pip install django
```

2. Run migrations:

```bash
python manage.py migrate
```

3. Start server:

```bash
python manage.py runserver
```

4. Open in browser:

```
http://127.0.0.1:8000/
```

---

# 🎯 CS50 Requirements Fulfilled

- ✅ Send Mail
- ✅ Load Mailboxes (Inbox, Sent, Archive)
- ✅ View Email
- ✅ Mark Email as Read
- ✅ Archive / Unarchive Emails
- ✅ Reply to Emails
- ✅ SPA behavior (no full page reloads)

---

# ⭐ Additional Enhancements

Beyond the base requirements, this project includes:

* Improved UI/UX design (modern layout)
* Notification system (alerts)
* Text truncation for better readability
* Styled action buttons (Archive / Reply)
* Better layout structure using Bootstrap

---

# 👤 Author

**Hossam Jamjama**

---

# 📚 Course

CS50’s Web Programming with Python and JavaScript
Harvard University

---

# 💡 Final Note

This project demonstrates how to build a **real-world email client interface** using modern web development techniques, combining backend APIs with dynamic frontend rendering.
