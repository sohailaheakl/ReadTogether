// =====================================================
// lang_en.js  -  English texts
// To add a new language: copy this file, translate the right side,
// and add the language to the <select> in the header.
// =====================================================
var langEN = {
    // ----- navigation + header -----
    "nav.home": "Home", "nav.books": "Books", "nav.groups": "Reading Groups",
    "nav.community": "Community", "nav.swap": "Swap Books",
    "nav.login": "Login", "nav.register": "Register", "nav.account": "My Account", "nav.logout": "Logout",
    "header.theme": "Switch dark / light mode", "header.menu": "Menu", "header.language": "Language",

    // ----- page titles -----
    "title.home": "Home", "title.books": "Books", "title.groups": "Reading Groups",
    "title.chat": "Community", "title.swap": "Swap Books", "title.account": "My Account",
    "title.login": "Login", "title.register": "Register",

    // ----- home -----
    "home.badge": "Social reading platform",
    "home.title": "Read more. Together.",
    "home.subtitle": "Pick a book, join a reading group, ask questions in the community and swap books with other readers.",
    "home.cta1": "Find a reading group", "home.cta2": "Create an account",
    "home.howTitle": "How it works", "home.howSub": "Three simple steps from choosing a book to talking about it.",
    "home.step1.t": "1. Choose a book", "home.step1.d": "Browse the library and find something you want to read.",
    "home.step2.t": "2. Join a group", "home.step2.d": "Every group reads one book and starts on a fixed date.",
    "home.step3.t": "3. Read together", "home.step3.d": "Discuss each part with the other members of your group.",
    "home.featTitle": "Everything a reader needs", "home.featSub": "More than a book list: a whole reading community.",
    "feat.chat.t": "Community chat", "feat.chat.d": "Ask about a page or a chapter in any book and get answers from other readers.",
    "feat.swap.t": "Swap books", "feat.swap.d": "Exchange the books you finished with books you want to read.",
    "feat.guide.t": "Guide bot", "feat.guide.d": "A small assistant that shows you around the website.",
    "feat.buy.t": "Buy legally", "feat.buy.d": "We never host book files. We link to real stores where you can buy each book.",
    "home.featuredTitle": "Featured books", "home.featuredSub": "A few titles our readers love.", "home.seeAll": "See all books",
    "home.ctaTitle": "Ready to start reading?", "home.ctaText": "Create a free account and join your first reading group today.", "home.ctaBtn": "Get started",
    "quote.1.text": "Reading is to the mind what exercise is to the body.", "quote.1.who": "Joseph Addison",
    "quote.2.text": "A reader lives a thousand lives before he dies.", "quote.2.who": "George R.R. Martin",
    "quote.3.text": "Today a reader, tomorrow a leader.", "quote.3.who": "Margaret Fuller",

    // ----- books -----
    "books.title": "Our Books", "books.sub": "Search the library and find your next read.",
    "books.search": "Search by title or author...", "books.allGenres": "All genres",
    "books.count": "{n} book(s) found", "books.loading": "Loading books...",
    "books.error": "Sorry, the books could not be loaded.",
    "books.demo": "Showing demo data (the PHP server / database is not connected).",
    "books.by": "by {author}", "books.buy": "Buy:", "books.preview": "Preview", "books.discuss": "Discuss", "books.findGroup": "Find a group",
    "books.note": "ReadTogether does not host or share book files. Use the links to buy the book from a real store, or preview it legally.",

    // ----- genres -----
    "genre.Fiction": "Fiction", "genre.Self-Help": "Self-Help", "genre.Dystopian": "Dystopian", "genre.History": "History",
    "genre.Fantasy": "Fantasy", "genre.Technology": "Technology", "genre.Romance": "Romance",
    "genre.Science Fiction": "Science Fiction", "genre.Psychology": "Psychology", "genre.Classic": "Classic",

    // ----- groups -----
    "groups.title": "Reading Groups", "groups.sub": "Join a group, or start your own, and read together.",
    "groups.loading": "Loading groups...", "groups.error": "Sorry, the groups could not be loaded.",
    "groups.demo": "Showing demo data (the PHP server / database is not connected).",
    "groups.reading": "Reading: {book}", "groups.starts": "Starts on {date}", "groups.members": "Members: {n} / {max}",
    "groups.join": "Join group", "groups.leave": "Leave group", "groups.full": "Group full", "groups.member": "You are a member",
    "groups.createBtn": "+ Create a group", "groups.createTitle": "Create a new reading group",
    "groups.fName": "Group name", "groups.fBook": "Book", "groups.fMax": "Maximum members", "groups.fDate": "Start date",
    "groups.fDesc": "Description (optional)", "groups.submit": "Create group", "groups.chooseBook": "-- choose a book --",
    "groups.loginToCreate": "Log in to create a group or join one.",

    // ----- chat -----
    "chat.title": "Community", "chat.sub": "Talk with other readers. Ask about a page, a chapter or a character.",
    "chat.rooms": "Rooms", "chat.general": "General chat", "chat.bookRooms": "Book rooms",
    "chat.searchBooks": "Search a book...", "chat.generalHint": "Say hello, share what you are reading, or ask anything about books.",
    "chat.bookHint": "Ask here about a page or a chapter of \"{title}\". Please avoid spoilers without a warning.",
    "chat.placeholder": "Write your message...", "chat.send": "Send",
    "chat.loginToChat": "Log in to join the conversation.", "chat.empty": "No messages yet. Be the first to write!",
    "chat.server": "The chat needs the PHP server and the database (see README).",

    // ----- swap -----
    "swap.title": "Swap Books", "swap.sub": "Give a book you finished a new life and get one you want.",
    "swap.tabBrowse": "Browse books", "swap.tabMine": "My swaps",
    "swap.addTitle": "Add a book to swap", "swap.fTitle": "Book title", "swap.fAuthor": "Author",
    "swap.fCondition": "Condition", "swap.fWants": "What would you like in return? (optional)", "swap.fCity": "City (optional)",
    "swap.add": "Add book", "swap.none": "No books to swap yet.", "swap.noneMine": "You have not added any books yet.",
    "cond.new": "Like new", "cond.good": "Good", "cond.fair": "Fair",
    "swap.wants": "Wants: {wants}", "swap.city": "City: {city}", "swap.owner": "Owner: {name}",
    "swap.request": "Request swap", "swap.offered": "The book you offer", "swap.message": "Message (optional)", "swap.sendRequest": "Send request",
    "swap.requested": "Request sent", "swap.yours": "Your book", "swap.cancel": "Cancel",
    "swap.incoming": "Requests for my books", "swap.outgoing": "My requests", "swap.myBooks": "My books",
    "swap.offers": "{name} offers: {book}", "swap.forBook": "For: {book}", "swap.accept": "Accept", "swap.decline": "Decline", "swap.delete": "Delete",
    "swap.contact": "Contact: {phone}", "swap.noPhone": "No phone number. Use the community chat.",
    "swap.loginToSwap": "Log in to add books and send swap requests.",
    "status.pending": "Pending", "status.accepted": "Accepted", "status.declined": "Declined", "status.open": "Open", "status.swapped": "Swapped",
    "swap.noRequests": "No requests yet.",

    // ----- account -----
    "account.title": "My Account", "account.sub": "Update your details, your photo and your password.",
    "account.profile": "Profile", "account.password": "Change password",
    "account.photo": "Profile photo", "account.choosePhoto": "Choose a photo", "account.removePhoto": "Remove photo",
    "account.photoHint": "JPG, PNG or WebP, up to 2 MB.",
    "account.email": "Email (cannot be changed)", "account.phone": "Phone number (optional)",
    "account.save": "Save changes", "account.current": "Current password", "account.new": "New password", "account.confirm": "Confirm new password",
    "account.changePw": "Change password", "account.groups": "Groups joined", "account.swaps": "Books to swap", "account.since": "Member since {date}",
    "account.login": "Please log in to see your account.",

    // ----- forms -----
    "form.fullName": "Full name", "form.username": "Username", "form.email": "Email", "form.password": "Password",
    "form.confirm": "Confirm password", "form.showPw": "Show passwords", "form.genre": "Favorite genre (optional)",
    "form.choose": "-- choose --", "form.terms": "I accept the terms and conditions",
    "form.registerTitle": "Create an account", "form.registerBtn": "Register", "form.haveAccount": "Already have an account?",
    "form.loginTitle": "Login", "form.loginBtn": "Login", "form.newHere": "New here?", "form.createAccount": "Create an account",
    "form.fixErrors": "Please fix the errors above.", "form.creating": "Creating your account...", "form.loggingIn": "Logging in...", "form.saving": "Saving...",
    "form.redirectLogin": "Redirecting to login...",

    // ----- validation errors (client + server use the same codes) -----
    "err.required_fullName": "Please enter your full name.", "err.invalid_fullName": "Use 3-60 English letters and spaces only.",
    "err.required_username": "Please choose a username.", "err.invalid_username": "Start with a letter, then use letters, numbers or _ (4-20 characters).",
    "err.required_email": "Please enter your email.", "err.invalid_email": "Please enter a valid email, for example sara@mail.com",
    "err.required_password": "Please enter a password.", "err.invalid_password": "Use 8+ characters with an upper case letter, a lower case letter and a number.",
    "err.required_confirm": "Please repeat your password.", "err.mismatch": "The two passwords do not match.",
    "err.required_terms": "You must accept the terms to continue.", "err.required_loginPassword": "Please enter your password.",
    "err.invalid_phone": "Enter 10-15 digits, with an optional + at the start.", "err.invalid_genre": "Please choose a genre from the list.",
    "err.username_taken": "This username is already taken.", "err.email_taken": "This email is already registered.",
    "err.wrong_current": "The current password is wrong.",
    "err.avatar_type": "Please choose a JPG, PNG or WebP image.", "err.avatar_too_big": "The photo is too big (maximum 2 MB).",
    "err.invalid_groupName": "Use 3-60 letters or numbers.", "err.invalid_book": "Please choose a book.", "err.invalid_max": "Enter a number from 2 to 100.",
    "err.invalid_date": "Choose a date that is today or later.", "err.invalid_description": "The description is too long (255 characters).",
    "err.invalid_title": "Enter the book title (2-100 characters).", "err.invalid_author": "Enter the author (2-80 characters).",
    "err.invalid_condition": "Choose the condition.", "err.invalid_wants": "Too long (150 characters).", "err.invalid_city": "Too long (50 characters).",
    "err.invalid_offered": "Enter the book you offer (2-120 characters).",

    // ----- messages from the server -----
    "msg.registered": "Account created successfully!", "msg.login_ok": "Welcome back!", "msg.wrong_login": "Wrong username or password.",
    "msg.need_login": "Please log in first.", "msg.db_error": "Database connection failed. Start MySQL (see README).",
    "msg.server_down": "Cannot reach the server. Start Apache and MySQL (see README).", "msg.bad_request": "Something went wrong. Please try again.",
    "msg.joined": "You joined the group!", "msg.left": "You left the group.", "msg.group_full": "Sorry, this group is full.",
    "msg.group_missing": "This group does not exist.", "msg.already_member": "You are already in this group.", "msg.group_created": "Group created!",
    "msg.bad_message": "The message must be 1-500 characters.", "msg.too_fast": "Please wait a second before sending again.",
    "msg.listing_added": "Your book was added.", "msg.request_sent": "Swap request sent!", "msg.listing_closed": "This book is no longer available.",
    "msg.own_listing": "This is your own book.", "msg.already_requested": "You already sent a request for this book.",
    "msg.request_accepted": "Request accepted! The contact details are now visible.", "msg.request_declined": "Request declined.",
    "msg.listing_deleted": "Book removed.", "msg.profile_saved": "Your profile was saved.", "msg.password_changed": "Your password was changed.",
    "msg.upload_failed": "The photo could not be saved.", "msg.post_only": "Invalid request.",

    // ----- guide bot -----
    "bot.title": "Guide bot", "bot.open": "Open the guide bot", "bot.close": "Close",
    "bot.hello": "Hi! I am the ReadTogether guide. Ask me how to use the website, or tap a question below.",
    "bot.placeholder": "Ask me something...", "bot.send": "Send",
    "bot.fallback": "I am not sure about that yet. Try one of these questions:",
    "bot.go": "Open page",
    "bot.chip.register": "How do I register?", "bot.chip.groups": "How do I join a group?", "bot.chip.chat": "How do I ask about a book?",
    "bot.chip.swap": "How does swapping work?", "bot.chip.buy": "Where can I buy books?", "bot.chip.account": "Edit my profile",
    "bot.a.hello": "Hello! How can I help you today?",
    "bot.a.thanks": "You are welcome! Happy reading.",
    "bot.a.register": "Click Register in the top menu, fill in your details, and accept the terms. Then log in with your username and password.",
    "bot.a.login": "Click Login in the top menu and enter your username and password. If you do not have an account, register first.",
    "bot.a.groups": "Open Reading Groups, choose a group and press Join group. You can also create your own group with the Create a group button. You must be logged in.",
    "bot.a.chat": "Open Community. Choose General chat for any topic, or pick a book room to ask about a page or chapter of that book. You can also press Discuss on any book card.",
    "bot.a.swap": "Open Swap Books. Add a book you want to give away. When you like another reader's book, press Request swap and offer one of yours. The owner accepts or declines, and after accepting you can see each other's phone number.",
    "bot.a.buy": "On the Books page every book has links to real stores (Amazon, Amazon Egypt, Bookshop.org) and a Google Books preview. We do not host book files.",
    "bot.a.account": "Open My Account (click your photo or name in the top bar). There you can change your name, username, phone number, profile photo and password.",
    "bot.a.language": "Use the language menu in the top bar to switch between English and Arabic.",
    "bot.a.theme": "Press the sun / moon button in the top bar to switch between dark and light mode.",
    "bot.a.books": "The Books page has search and genre filters. Press Discuss to ask about a book, or Find a group to read it with others.",

    // ----- footer -----
    "footer.tag": "A social reading platform. Pick a book, join a group and read together.",
    "footer.explore": "Explore", "footer.account": "Account",
    "footer.rights": "© 2026 ReadTogether - Network and Web Programming (CNC111) project",

    // ----- book descriptions (shown in the selected language) -----
    "desc.9780062315007": "A shepherd boy follows his dream across the desert in search of treasure.",
    "desc.9780735211292": "A practical guide to building good habits through tiny daily changes.",
    "desc.9780451524935": "A man struggles to think freely in a society watched by Big Brother.",
    "desc.9780062316097": "A sweeping story of how humans came to dominate the planet.",
    "desc.9780547928227": "Bilbo Baggins leaves his quiet home to join a band of dwarves on a quest.",
    "desc.9780132350884": "Learn how to write code that other people can read and maintain.",
    "desc.9780141439518": "Elizabeth Bennet and Mr. Darcy must overcome pride and first impressions.",
    "desc.9780441172719": "A young heir must survive politics and war on a desert planet.",
    "desc.9780061120084": "A girl in the American South watches her father defend an innocent man.",
    "desc.9780743273565": "A mysterious millionaire chases a lost love in 1920s New York.",
    "desc.9780590353427": "An orphan discovers he is a wizard and starts school at Hogwarts.",
    "desc.9780135957059": "Practical advice and habits for becoming a better software developer.",
    "desc.9780374533557": "How two systems of thinking shape our decisions and mistakes.",
    "desc.9781455586691": "Why focus is rare and valuable, and how to train it.",
    "desc.9780156012195": "A pilot meets a small prince who has travelled from another planet.",
    "desc.9780143058144": "A poor student commits a crime and is haunted by his conscience.",
    "desc.9780807014295": "A survivor of the camps explains how people find purpose in suffering.",
    "desc.9780385264662": "The first book of the Cairo Trilogy follows one family in 1917 Cairo.",
    "desc.9780060878139": "Residents of a Cairo apartment building face love, power and change.",
    "desc.9780262046305": "The classic university textbook on algorithms and data structures."
};

// ===== added in version 3: live chat, timer, shelf (drag and drop) =====
Object.assign(langEN, {
    "nav.shelf": "My Shelf", "title.shelf": "My Shelf",
    "chat.tabRooms": "Rooms", "chat.tabPeople": "People", "chat.searchPeople": "Search a user...",
    "chat.onlineNow": "{n} online now", "chat.noPeople": "No other users yet.",
    "chat.dmHint": "Private chat with {name}. Only the two of you can see these messages.",
    "chat.online": "Online", "chat.offline": "Offline", "chat.live": "Live",
    "chat.messageUser": "Message", "chat.dmTitle": "Private messages",
    "timer.open": "Reading timer", "timer.close": "Hide timer", "timer.start": "Start", "timer.pause": "Pause", "timer.resume": "Resume",
    "timer.restart": "Restart", "timer.reset": "Reset", "timer.minutes": "Minutes", "timer.set": "Set",
    "timer.hint": "Choose the minutes, or write 0 for a stopwatch with no limit.",
    "timer.done": "Time is up! Great reading session.", "timer.stopwatch": "Stopwatch", "timer.min": "min",
    "timer.invalid": "Enter a number from 0 to 600.",
    "shelf.title": "My Shelf", "shelf.sub": "Drag books from the library into your shelves.",
    "shelf.library": "Library", "shelf.searchLib": "Search the library...", "shelf.want": "Want to read", "shelf.reading": "Reading now", "shelf.finished": "Finished",
    "shelf.drop": "Drop a book here", "shelf.trash": "Drop here to remove from the shelf", "shelf.remove": "Remove",
    "shelf.hint": "Drag a book into a shelf. On a phone, use the menu on each book.", "shelf.moveTo": "Move to...",
    "shelf.login": "Log in to use your shelf.", "shelf.emptyLib": "All the books are already on your shelf.",
    "books.addShelf": "+ Shelf",
    "msg.shelf_saved": "Your shelf was updated.", "msg.shelf_removed": "Removed from your shelf.",
    "account.drop": "Drag a photo here, or click to choose one", "account.dropActive": "Drop the photo here"
});
