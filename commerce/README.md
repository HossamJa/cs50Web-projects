# 🛒 CS50 Web Programming — Project 2: Commerce

## 📖 Overview

**Commerce** is Project 2 of **CS50’s Web Programming with Python and JavaScript**.

The goal of this project is to build a fully functional **online auction platform** similar to eBay where users can create listings, place bids, comment on items, and manage watchlists.

The application is built using **Python**, **Django**, **HTML**, and **CSS**, and demonstrates backend development concepts such as database modeling, user authentication, form processing, and server-side rendering.

This project expands on previous CS50 Web projects by introducing **database models**, **user interaction with data**, and **dynamic web application behavior**.

---

## ▶️ Demo Video

[![Watch the Demo Video](https://img.youtube.com/vi/hKDS8O1Pg04/maxresdefault.jpg)](https://youtu.be/hKDS8O1Pg04)

---

## 🚀 Features

The application satisfies all requirements of the CS50 specification and includes additional enhancements.

---

## 🗄️ Database Models

The application implements several Django models to support the auction platform.

### Implemented Models

* **User** (provided by Django authentication system)
* **Listing** – represents an auction listing
* **Bid** – represents bids placed on listings
* **Comment** – user comments on listings

These models allow the system to track:

* listing creators
* current prices
* bid history
* user interactions
* comments and discussion

---

### 📸 [Model Structure >>](auctions/models.py)

---

## 📝 Create Listing

Authenticated users can create a new auction listing.

Users can specify:

* Title
* Description
* Starting bid
* Optional image URL
* Optional category

The listing is then stored in the database and becomes visible on the **Active Listings page**.

---

### 📸 Create Listing Page

![📸 Create Listing Page](screenshots/create_listing.PNG)

---

## 📃 Active Listings Page

The homepage of the application displays all **currently active auction listings**.

Each listing card shows:

* Listing title
* Short description
* Current price
* Listing image (if available)

Users can click on any listing to view its details.

---

### 📸 Active Listings Page

![Active Listings Page](screenshots/active_listings.PNG)

---

## 🔍 Listing Page

Each listing has its own dedicated page where users can view detailed information.

Displayed information includes:

* Title
* Description
* Current bid price
* Listing image
* Category
* Listing creator
* Bid history (implicitly via current price)

---

### 📸 Listing Detail Page

![Listing Detail Page](screenshots/listing_page.PNG)

---

## ❤️ Watchlist

Authenticated users can add listings to their **Watchlist**.

Features include:

* Add listing to watchlist
* Remove listing from watchlist
* Dedicated watchlist page displaying all saved listings
* Visual indicator (heart icon) on listings added to watchlist

---

### 📸 Watchlist Page

![Watchlist Page](screenshots/watchlist.PNG)

---

## 💰 Bidding System

Users who are signed in can place bids on listings.

The system enforces the following rules:

* Bid must be **greater than the starting bid**
* Bid must be **higher than the current highest bid**
* Invalid bids display an error message

The highest valid bid becomes the **current price** of the listing.

---

### 📸 Bid Submission

![Bid Submission](screenshots/bidding.PNG)

---

## 🔒 Closing Auctions

The creator of a listing can **close the auction**.

When an auction closes:

* The listing becomes inactive
* The highest bidder becomes the winner
* The listing is removed from active listings

If a user visits a closed listing that they won, the interface clearly displays a **winning notification**.

---

### 📸 Closed Auction Page

![Closed Auction Page](screenshots/closed_listing.PNG)

---

## 💬 Comments

Users can leave comments on listing pages.

Features include:

* Add comment
* Display all comments under the listing
* Comments associated with both the listing and the author

This allows users to discuss listings directly on the item page.

---

### 📸 Comments Section

![Comments Section](screenshots/comments.PNG)

---

## 📂 Categories

Users can browse listings by category.

The application provides:

* A page listing all available categories
* A category page displaying all active listings belonging to that category

Example categories:

* Electronics
* Fashion
* Toys
* Home

---

### 📸 Categories Page

![Categories Page](screenshots/categories.PNG)

---

## 🏆 Additional Feature — Won Listings

In addition to the required features, this project includes a **custom enhancement**:

### Won Listings Page

Users can view all auctions they have won.

Features include:

* Dedicated **Won Listings page**
* Displays auctions won by the logged-in user
* Listings appear in a **special listing card**
* Shows the **final closing price**
* Displays a visual indicator that the auction has ended

---

### 📸 Won Listings Page

![Won Listings Page](screenshots/won_listings.PNG)

---

## 🧩 Additional UI Enhancements

The project includes several UI improvements beyond the basic requirements:

### Custom Listing Cards

Listings are displayed using reusable card components.

Cards include:

* Image preview
* Title
* Current price
* Watchlist indicator
* Closed auction indicator

---

### Watchlist Indicator

Listings added to the watchlist display a **heart icon** to visually indicate the saved state.

---

### Closed Auction Display

Closed auctions appear with a **special card design** showing:

* Final winning bid
* Auction status

---

### 📸 Listing Card Example

![Listing Card Example](screenshots/listing_card.PNG)

---

## 🛠️ Django Admin Interface

The Django admin interface provides full management capabilities for the platform.

Administrators can:

* View listings
* Create listings
* Edit listings
* Delete listings
* Manage bids
* Manage comments

---

### 📸 Django Admin Interface

![Django Admin Interface](screenshots/admin.PNG)

---

## 📁 Project Structure

Below is the structure of the project based on the current implementation.

```
CS50-WEB
│
├── commerce
│   ├── auctions
│   │   ├── migrations
│   │   ├── static
│   │   │   └── auctions
│   │   │       └── styles.css
│   │   ├── templates
│   │   │   └── auctions
│   │   │       ├── includes
│   │   │       │   └── listing_card.html
│   │   │       ├── categories.html
│   │   │       ├── category_page.html
│   │   │       ├── index.html
│   │   │       ├── layout.html
│   │   │       ├── listing_page.html
│   │   │       ├── login.html
│   │   │       ├── new_listing.html
│   │   │       ├── register.html
│   │   │       ├── watchlist.html
│   │   │       └── won_listings.html
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── forms.py
│   │   ├── models.py
│   │   ├── urls.py
│   │   └── views.py
│
├── db.sqlite3
├── manage.py
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone
cd commerce
```

---

### 2️⃣ Install Dependencies

```bash
pip install django
```

---

### 3️⃣ Run Migrations

```bash
python manage.py migrate
```

---

### 4️⃣ Start the Development Server

```bash
python manage.py runserver
```

---

### 5️⃣ Open the Application

```
http://127.0.0.1:8000/
```

---

## 🧠 Concepts Learned

Through this project I learned:

* Designing relational database models
* Building complex Django views
* Handling user authentication
* Processing form submissions
* Implementing dynamic user features
* Structuring large Django applications
* Creating reusable template components
* Managing data relationships (ForeignKey, ManyToMany)

---

## 🎓 Course Information

**CS50’s Web Programming with Python and JavaScript**
Harvard University

Project: **Project 2 — Commerce**

---

# 👨‍💻 Author

**Hossam Jamjama**

---

## ⚠️ Disclaimer

This project was created for educational purposes as part of CS50 coursework and is not intended for commercial use.


