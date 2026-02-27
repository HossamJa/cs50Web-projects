# 📚 CS50 Web Programming — Project 1: Wiki

## 🧠 Overview

**Wiki** is Project 1 of **CS50’s Web Programming with Python and JavaScript**.

The goal of this project is to build a Wikipedia-like online encyclopedia using **Python**, **Django**, and **Markdown**, allowing users to create, edit, search, and navigate encyclopedia entries.

Unlike Project 0 (Search), this project introduces **backend development**, dynamic routing, server-side rendering, and persistent content management.

---

## 🎯 Project Objectives

This project demonstrates understanding of:

* Django web framework fundamentals
* URL routing and views
* Server-side templates
* Form handling
* Markdown processing
* Dynamic content rendering
* MVC/MVT architecture
* Backend-driven web applications

---

## 🚀 Features

### ✅ Entry Page

![Entry](screenshots/entry.png)

* Displays encyclopedia entry content
* Markdown converted dynamically to HTML
* Clean readable layout

---

### ✅ Index Page

![Index](screenshots/index.png)

* Lists all available encyclopedia entries
* Each entry links to its dedicated page

---

### ✅ Search Functionality

![Search](screenshots/search.png)

Users can search encyclopedia entries:

* Exact match → redirect to entry page
* Partial match → display filtered results list

---

### ✅ Create New Page

![Create](screenshots/Create.png)

Users can:

* Create new encyclopedia entries
* Write content using Markdown syntax
* Prevent duplicate titles
* Save entries dynamically

---

### ✅ Edit Page

![Edit](screenshots/edit.png)

* Edit existing entries
* Pre-filled form with current content
* Updates saved instantly

---

### ✅ Random Page

* Redirects to a random encyclopedia entry

---

### ✅ Markdown Support

Entries are written in Markdown and converted to HTML using:

* Headings
* Lists
* Links
* Bold & Italic formatting

---

## 🏗️ Project Architecture

The project follows Django’s **MVT (Model-View-Template)** pattern.

### Structure

```bash
wiki/
│
├── encyclopedia/
│   ├── templates/
│   │   └── encyclopedia/
│   ├── static/
│   ├── views.py
│   ├── urls.py
│   ├── util.py
│
├── entries/
│   └── *.md
│
├── manage.py
└── README.md
```

---

## ⚙️ Core Components

### `views.py`

Handles application logic:

* Rendering pages
* Processing forms
* Search handling
* Random entry selection
* Markdown conversion

---

### `util.py`

Provides helper functions:

* Retrieve entries
* Save entries
* List available pages

Acts as a lightweight data layer.

---

### Templates

Django templates dynamically render:

* Entry content
* Search results
* Forms
* Navigation layout

---

### Markdown Conversion

Markdown files are converted into HTML before rendering using:

```python
markdown2
```

This allows clean writing while displaying formatted web content.

---

## 🧩 Technologies Used

* Python 3
* Django
* HTML5
* CSS3
* Django Templates
* Markdown2 Library

---

## ▶️ Installation & Setup

### 1️⃣ Clone Repository

```bash
git clone
cd wiki
```

---

### 2️⃣ Install Dependencies

```bash
pip3 install -r requirenments.txt
```

---

### 3️⃣ Run Development Server

```bash
python manage.py runserver
```

---

### 4️⃣ Open in Browser

```
http://127.0.0.1:8000/
```

---

## 📱 User Workflow

1. Browse encyclopedia entries
2. Search for topics
3. Create new articles
4. Edit existing pages
5. Navigate random entries

---

## ▶️ Demo Video

[![Watch the Demo Video](https://img.youtube.com/vi/draBHcvHWuw/maxresdefault.jpg)](https://youtu.be/draBHcvHWuw)

---

## 🧠 Concepts Learned

Through this project I learned:

* Building full-stack web applications with Django
* Handling HTTP requests and responses
* Dynamic template rendering
* Managing user input safely
* Designing scalable web architecture
* Integrating Markdown-based content systems

---

## 🎓 Course Information

**CS50’s Web Programming with Python and JavaScript**
Harvard University

Project: **Project 1 — Wiki**

---

## 👨‍💻 Author

**Hossam Jamjama**

---

## ⚠️ Disclaimer

This project is an educational implementation inspired by Wikipedia and created for CS50 coursework purposes only.

