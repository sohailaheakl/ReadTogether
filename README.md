# 📚 ReadTogether

**ReadTogether** is a social reading platform designed to connect book lovers and make reading a more interactive and collaborative experience.

Users can explore books, join reading communities, communicate through real-time chat, organize their personal bookshelves, and exchange books with other readers.

## ✨ Features

- 📖 **Book Library:** Browse books with covers, descriptions, search, and filters.
- 👥 **Reading Groups:** Create, join, and manage reading groups.
- 💬 **Real-Time Chat:** Public chat rooms, book-specific discussions, and private messaging.
- ⏱️ **Reading Timer:** Manage focused reading sessions.
- 📚 **Personal Bookshelf:** Organize books into Want to Read, Currently Reading, and Finished using drag and drop.
- 🔄 **Book Exchange:** List books for exchange and manage swap requests.
- 👤 **User Accounts:** Registration, login, profile management, and profile pictures.
- 🌐 **Bilingual Interface:** English and Arabic support with RTL layout.
- 🌓 **Theme Customization:** Light and dark modes.
- 🤖 **Reading Assistant:** A keyword-based chatbot to help users navigate the platform.

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript
- PHP
- MySQL
- AJAX (JSON & XML)
- XAMPP / Apache

## 🚀 Installation & Setup

1. Install [XAMPP](https://www.apachefriends.org/).
2. Start Apache and MySQL.
3. Clone or download this repository.
4. Place the `ReadTogether` folder inside `htdocs`.
5. Open phpMyAdmin.
6. Import `database/schema.sql` to create the database.
7. Configure the database connection in `php/db.php` if necessary.
8. Open the application in your browser:

   `http://localhost/ReadTogether/index.html`

## 🗂️ Project Structure

```text
ReadTogether/
├── css/
│   └── style.css
├── data/
│   ├── books.json
│   └── groups.xml
├── database/
│   └── schema.sql
├── js/
│   ├── account.js
│   ├── books.js
│   ├── chat.js
│   ├── groups.js
│   ├── shelf.js
│   ├── swap.js
│   └── ...
├── php/
│   ├── db.php
│   ├── login.php
│   ├── register.php
│   ├── chat.php
│   └── ...
├── index.html
├── books.html
├── groups.html
├── chat.html
├── shelf.html
├── swap.html
├── account.html
├── login.html
└── register.html
```

## 🎯 Project Goal

To create an interactive online community that encourages reading, helps readers connect, and provides tools for organizing and sharing their reading experiences.

## 👩‍💻 Author

**Sohaila Heakl**

ReadTogether — Designed & Developed by Sohaila Heakl.
