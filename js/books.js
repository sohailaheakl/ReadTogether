// =====================================================
// books.js  -  books page
// Loads the books with AJAX (JSON), then search + filter them
// =====================================================
"use strict";

var allBooks = [];          // all books that came from the server

// ---------- 1) Load the books ----------
function loadBooks() {
    loadJSON("php/books.php", "data/books.json", onBooksLoaded);
}

function onBooksLoaded(data, usedDemoData) {
    document.getElementById("loadingText").style.display = "none";

    if (data == null) {
        showMessage("booksMessage", t("books.error"), "error");
        return;
    }
    if (usedDemoData) {
        showMessage("booksMessage", t("books.demo"), "info");
    }

    allBooks = data;
    fillGenreFilter();
    showBooks();
}

// ---------- 2) Fill the genre drop-down from the data ----------
function fillGenreFilter() {
    var select = document.getElementById("genreFilter");
    var genres = [];

    for (var i = 0; i < allBooks.length; i++) {
        if (genres.indexOf(allBooks[i].genre) == -1) {   // add each genre once
            genres.push(allBooks[i].genre);
        }
    }
    genres.sort();

    for (var j = 0; j < genres.length; j++) {
        var option = makeElement("option", "", tOr("genre." + genres[j], genres[j]));
        option.value = genres[j];                        // the value stays in English
        select.appendChild(option);
    }
}

// ---------- 3) Show the books that match the search + genre ----------
function showBooks() {
    var searchText = document.getElementById("searchBox").value.trim().toLowerCase();
    var genre = document.getElementById("genreFilter").value;
    var list = document.getElementById("bookList");

    list.innerHTML = "";                       // remove the old cards
    var count = 0;

    for (var i = 0; i < allBooks.length; i++) {
        var book = allBooks[i];

        // does the title or author contain the search text?
        var text = (book.title + " " + book.author).toLowerCase();
        var matchesSearch = text.indexOf(searchText) != -1;

        // does the genre match? ("" means all genres)
        var matchesGenre = (genre == "" || book.genre == genre);

        if (matchesSearch && matchesGenre) {
            list.appendChild(createBookCard(book));
            count++;
        }
    }

    document.getElementById("bookCount").textContent = t("books.count", { n: count });
}

// ---------- 4) Build one book card with the DOM ----------
function createBookCard(book) {
    var card = makeElement("article", "card bookCard");

    card.appendChild(makeCover(book.isbn, book.title, book.cover_color));
    card.appendChild(makeElement("h3", "", book.title));
    card.appendChild(makeElement("p", "author", t("books.by", { author: book.author })));
    card.appendChild(makeElement("span", "tag", tOr("genre." + book.genre, book.genre)));
    card.appendChild(makeElement("p", "", tOr("desc." + book.isbn, book.description)));

    // ----- where to buy (real stores) -----
    var buyRow = makeElement("div", "buyRow");
    buyRow.appendChild(makeElement("span", "small", t("books.buy")));
    var stores = storeLinks(book.isbn);
    for (var i = 0; i < stores.length; i++) {
        var store = makeElement("a", "chip", stores[i].name);
        store.href = stores[i].url;
        store.target = "_blank";
        store.rel = "noopener noreferrer";
        buyRow.appendChild(store);
    }
    var preview = makeElement("a", "chip preview", t("books.preview"));
    preview.href = previewLink(book.isbn);
    preview.target = "_blank";
    preview.rel = "noopener noreferrer";
    buyRow.appendChild(preview);
    card.appendChild(buyRow);

    // ----- actions -----
    var actions = makeElement("div", "cardActions");
    var discuss = makeElement("a", "button small", t("books.discuss"));
    discuss.href = "chat.html#book-" + book.id;
    var group = makeElement("a", "button small secondary", t("books.findGroup"));
    group.href = "groups.html";
    var shelfButton = makeElement("button", "button small secondary", t("books.addShelf"));
    shelfButton.type = "button";
    shelfButton.addEventListener("click", function () { addToShelf(book.id); });
    actions.appendChild(discuss);
    actions.appendChild(group);
    actions.appendChild(shelfButton);
    card.appendChild(actions);

    return card;
}

// Put the book on my shelf ("Want to read")
function addToShelf(bookId) {
    ajaxPost("php/shelf.php", buildQuery({ action: "set", bookId: bookId, status: "want" }),
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null) { showCode("booksMessage", "server_down", "error"); return; }
            showCode("booksMessage", result.code, result.success ? "success" : "error");
        },
        function () { showCode("booksMessage", "server_down", "error"); }
    );
}

// ---------- 5) Connect events ----------
window.addEventListener("load", function () {
    loadBooks();
    document.getElementById("searchBox").addEventListener("keyup", showBooks);      // while typing
    document.getElementById("genreFilter").addEventListener("change", showBooks);   // when changed
});
