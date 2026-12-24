// =====================================================
// shelf.js  -  "My Shelf": DRAG AND DROP
// Drag a book from the library into a shelf (Want to read / Reading / Finished),
// move it between shelves, or drop it on the trash to remove it.
// Uses the HTML5 Drag and Drop API:  dragstart -> dragover -> drop -> dragend
// For phones (no drag and drop) every book also has a menu.
// =====================================================
"use strict";

var allBooks = [];
var shelf = {};                  // bookId -> "want" | "reading" | "finished"
var draggedId = null;            // the book that is being dragged right now

var statuses = ["want", "reading", "finished"];

// ---------- 1) Load the books and my shelf ----------
function loadShelf() {
    loadJSON("php/books.php", "data/books.json", function (books) {
        if (books == null) { return; }
        allBooks = books;

        ajaxGet("php/shelf.php",
            function (xhttp) {
                var result = parseJSON(xhttp);
                if (result != null && result.success) {
                    shelf = {};
                    for (var i = 0; i < result.items.length; i++) {
                        shelf[result.items[i].book_id] = result.items[i].status;
                    }
                }
                render();
            },
            function () { showCode("shelfMessage", "server_down", "error"); render(); }
        );
    });
}

function findBook(id) {
    for (var i = 0; i < allBooks.length; i++) {
        if (String(allBooks[i].id) == String(id)) { return allBooks[i]; }
    }
    return null;
}

// ---------- 2) Draw the library and the three shelves ----------
function render() {
    // the library: books that are NOT on a shelf yet
    var search = document.getElementById("libSearch").value.trim().toLowerCase();
    var library = document.getElementById("libraryList");
    library.innerHTML = "";

    for (var i = 0; i < allBooks.length; i++) {
        var book = allBooks[i];
        if (shelf[book.id] != undefined) { continue; }
        if ((book.title + " " + book.author).toLowerCase().indexOf(search) == -1) { continue; }
        library.appendChild(createMiniBook(book, null));
    }
    if (library.children.length == 0) {
        library.appendChild(makeElement("p", "emptyText", t("shelf.emptyLib")));
    }

    // the shelves
    for (var s = 0; s < statuses.length; s++) {
        var zone = document.getElementById("zone-" + statuses[s]);
        zone.innerHTML = "";
        var count = 0;

        for (var j = 0; j < allBooks.length; j++) {
            if (shelf[allBooks[j].id] == statuses[s]) {
                zone.appendChild(createMiniBook(allBooks[j], statuses[s]));
                count++;
            }
        }
        if (count == 0) {
            zone.appendChild(makeElement("p", "dropHint", t("shelf.drop")));
        }
        document.getElementById("count-" + statuses[s]).textContent = count;
    }
}

// One small draggable book. status = null when it is in the library.
function createMiniBook(book, status) {
    var item = makeElement("div", "miniBook");
    item.draggable = true;
    item.setAttribute("data-id", book.id);

    var cover = makeCover(book.isbn, book.title, book.cover_color);
    cover.classList.add("thumb");
    item.appendChild(cover);

    var info = makeElement("div", "miniInfo");
    info.appendChild(makeElement("strong", "", book.title));
    info.appendChild(makeElement("span", "small", book.author));

    // menu for phones (drag and drop does not work with a finger)
    var menu = makeElement("select", "moveSelect");
    menu.setAttribute("aria-label", t("shelf.moveTo"));
    menu.appendChild(new Option(t("shelf.moveTo"), ""));
    for (var i = 0; i < statuses.length; i++) {
        if (statuses[i] != status) { menu.appendChild(new Option(t("shelf." + statuses[i]), statuses[i])); }
    }
    if (status != null) { menu.appendChild(new Option(t("shelf.remove"), "remove")); }
    menu.addEventListener("change", function () {
        if (menu.value == "remove") { removeFromShelf(book.id); }
        else if (menu.value != "") { moveToShelf(book.id, menu.value); }
    });
    info.appendChild(menu);
    item.appendChild(info);

    // ----- drag events -----
    item.addEventListener("dragstart", function (event) {
        draggedId = book.id;
        event.dataTransfer.setData("text/plain", String(book.id));   // what we carry
        event.dataTransfer.effectAllowed = "move";
        item.classList.add("dragging");
        document.getElementById("trashZone").classList.add("visible");
    });
    item.addEventListener("dragend", function () {
        draggedId = null;
        item.classList.remove("dragging");
        document.getElementById("trashZone").classList.remove("visible");
        clearOver();
    });
    return item;
}

function clearOver() {
    var zones = document.querySelectorAll(".dropZone");
    for (var i = 0; i < zones.length; i++) { zones[i].classList.remove("over"); }
}

// ---------- 3) Drop zones ----------
// Make an element a place where books can be dropped.
// onDrop(bookId) runs when a book is dropped on it.
function makeDropZone(element, onDrop) {
    element.addEventListener("dragover", function (event) {
        event.preventDefault();                           // without this the drop is not allowed
        event.dataTransfer.dropEffect = "move";
        element.classList.add("over");
    });
    element.addEventListener("dragleave", function (event) {
        if (!element.contains(event.relatedTarget)) { element.classList.remove("over"); }
    });
    element.addEventListener("drop", function (event) {
        event.preventDefault();
        element.classList.remove("over");
        var id = event.dataTransfer.getData("text/plain") || draggedId;
        if (id) { onDrop(id); }
    });
}

// ---------- 4) Save to the server ----------
function moveToShelf(bookId, status) {
    var old = shelf[bookId];
    shelf[bookId] = status;                               // show it at once
    render();

    ajaxPost("php/shelf.php", buildQuery({ action: "set", bookId: bookId, status: status }),
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null || !result.success) {      // the server refused: go back
                if (old == undefined) { delete shelf[bookId]; } else { shelf[bookId] = old; }
                render();
                showCode("shelfMessage", result != null ? result.code : "server_down", "error");
            } else {
                showCode("shelfMessage", result.code, "success");
            }
        },
        function () {
            if (old == undefined) { delete shelf[bookId]; } else { shelf[bookId] = old; }
            render();
            showCode("shelfMessage", "server_down", "error");
        }
    );
}

function removeFromShelf(bookId) {
    var old = shelf[bookId];
    delete shelf[bookId];
    render();

    ajaxPost("php/shelf.php", buildQuery({ action: "remove", bookId: bookId }),
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null || !result.success) {
                shelf[bookId] = old;
                render();
                showCode("shelfMessage", result != null ? result.code : "server_down", "error");
            } else {
                showCode("shelfMessage", result.code, "success");
            }
        },
        function () { shelf[bookId] = old; render(); showCode("shelfMessage", "server_down", "error"); }
    );
}

// ---------- 5) Connect events ----------
window.addEventListener("load", function () {

    whenUserReady(function (user) {
        if (user == null) {
            document.getElementById("shelfContent").style.display = "none";
            showMessage("loginHint", t("shelf.login"), "info");
            return;
        }
        loadShelf();
    });

    // the three shelves
    for (var i = 0; i < statuses.length; i++) {
        (function (status) {
            makeDropZone(document.getElementById("zone-" + status), function (id) { moveToShelf(id, status); });
        })(statuses[i]);
    }
    // the library and the trash both REMOVE the book from the shelf
    makeDropZone(document.getElementById("libraryList"), function (id) { if (shelf[id] != undefined) { removeFromShelf(id); } });
    makeDropZone(document.getElementById("trashZone"), function (id) { if (shelf[id] != undefined) { removeFromShelf(id); } });

    document.getElementById("libSearch").addEventListener("keyup", render);
});
