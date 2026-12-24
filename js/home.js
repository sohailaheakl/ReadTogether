// =====================================================
// home.js  -  home page
// 1) shows 4 featured books (JSON)   2) rotating quotes (timer)
// =====================================================
"use strict";

// ---------- 1) Featured books ----------
function showFeaturedBooks(data) {
    var box = document.getElementById("featuredBooks");

    if (data == null) {
        box.textContent = t("books.error");
        return;
    }

    box.innerHTML = "";
    for (var i = 0; i < 4 && i < data.length; i++) {     // only the first 4
        var book = data[i];

        var card = makeElement("article", "card bookCard");
        card.appendChild(makeCover(book.isbn, book.title, book.cover_color));
        card.appendChild(makeElement("h3", "", book.title));
        card.appendChild(makeElement("p", "author", t("books.by", { author: book.author })));
        card.appendChild(makeElement("span", "tag", tOr("genre." + book.genre, book.genre)));
        box.appendChild(card);
    }
}

// ---------- 2) Quote that changes every 5 seconds ----------
var quoteNumber = 1;

function showQuote() {
    document.getElementById("quoteText").textContent = t("quote." + quoteNumber + ".text");
    document.getElementById("quoteAuthor").textContent = "- " + t("quote." + quoteNumber + ".who");
}

function showNextQuote() {
    quoteNumber = quoteNumber % 3 + 1;                   // 1 -> 2 -> 3 -> 1 ...
    showQuote();
}

window.addEventListener("load", function () {
    loadJSON("php/books.php", "data/books.json", showFeaturedBooks);

    showQuote();
    setInterval(showNextQuote, 5000);                    // timer from the DOM Timers lecture
});
