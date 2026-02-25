# CS50 Web Programming — Project 0: Search

## 📖 Overview

**Search** is Project 0 of **CS50’s Web Programming with Python and JavaScript**.

The objective of this project is to recreate key Google search interfaces using only **HTML** and **CSS**, demonstrating an understanding of how web forms interact with real-world search engines through URL query parameters.

This project reproduces three core Google search experiences:

* Standard Google Search
* Google Image Search
* Google Advanced Search

All pages submit real search requests to Google using properly constructed GET requests.

---

## 🎯 Project Goals

The assignment focuses on:

* Understanding HTML form behavior
* Working with HTTP GET parameters
* Building responsive layouts
* Practicing semantic HTML structure
* Applying modern CSS layout techniques
* Reverse-engineering production user interfaces

No JavaScript frameworks or backend code were used, following CS50 requirements.

---

## 🧩 Pages Implemented

---

### 🔎 Google Search - `index.html`

![Search Page](screenshots/search.png)

A recreation of the Google homepage search interface.

#### Features

* Centered search input
* Google Search button
* *I'm Feeling Lucky* button
* Navigation links between pages
* Responsive layout

#### Query Parameter

```
q=<search_query>
```

Example:

```
https://www.google.com/search?q=cs50
```

---

### 🖼️ Image Search - `images.html`

![Image Search](screenshots/images.png)

Allows users to perform searches directly in Google Images.

#### Features

* Image search field
* Navigation back to main search
* Consistent styling across pages

#### Query Parameters

```
q=<search_query>
tbm=isch
```

Example:

```
https://www.google.com/search?q=cats&tbm=isch
```

---

### ⚙️ Advanced Search - `advanced.html`

![Advanced Search](screenshots/advanced.png)

A modern, responsive recreation of Google’s Advanced Search interface.

This page was redesigned using **clean semantic HTML** and **CSS Grid** instead of legacy float-based layouts.

#### Supported Filters

| Field        | Parameter          | Purpose               |
| ------------ | ------------------ | --------------------- |
| All words    | `as_q`             | Include all words     |
| Exact phrase | `as_epq`           | Match exact phrase    |
| Any words    | `as_oq`            | Match any listed word |
| None words   | `as_eq`            | Exclude words         |
| Number range | `as_nlo`, `as_nhi` | Numeric filtering     |

Example:

```
https://www.google.com/search?as_q=dogs&as_eq=cats
```

---

## 🏗️ Project Structure

```
Search/
│
├── index.html
├── images.html
├── advanced.html
├── styles.css
└── README.md
```

---

## 🎨 Design & Implementation

Rather than copying Google's internal styling, the interface was rebuilt from scratch using modern frontend practices:

### ✅ HTML

* Semantic structure
* Accessible labels
* Clean form organization
* Proper GET submission

### ✅ CSS

* CSS Grid for layout
* Flexbox alignment
* Responsive design
* Consistent theme system
* Maintainable stylesheet

### ❌ Not Used

* JavaScript
* Frameworks
* External libraries

---

## 📱 Responsiveness

The interface adapts across devices:

| Device  | Behavior                 |
| ------- | ------------------------ |
| Desktop | Full multi-column layout |
| Tablet  | Simplified alignment     |
| Mobile  | Stacked inputs           |

---

## 🧠 Concepts Learned

Through this project I learned:

* How browsers send form data using GET requests
* How search engines interpret URL parameters
* Layout creation using modern CSS techniques
* Interface recreation through inspection and analysis
* Writing clean, maintainable frontend code

---

## ▶️ Demo Video

[![Watch the Demo Video](https://img.youtube.com/vi/oVL9M44LZ3E/maxresdefault.jpg)](https://youtu.be/oVL9M44LZ3E)

---

## ⚡ How to Run

No installation required.

Open any page locally:

```
index.html
```

All searches are processed through Google servers.

---

## 🏫 Course Information

**CS50’s Web Programming with Python and JavaScript**
Harvard University

Project: **Problem Set 0 - Search**

---

## 👨‍💻 Author

**Hossam Jamjama**

---

## ⚠️ Disclaimer

This project is an educational recreation created for CS50 coursework.
It is not affiliated with, endorsed by, or connected to Google.

