// =====================================================
// swap.js  -  book swapping page
// Users add books they want to swap, other users send requests,
// the owner accepts or declines. After accepting, phone numbers are shown.
// =====================================================
"use strict";

// server field name -> id of the input in the page
var swapFields = { title: "sTitle", author: "sAuthor", condition: "sCondition", wants: "sWants", city: "sCity" };

// ---------- 1) Load everything from the server ----------
function loadSwap() {
    ajaxGet("php/swap.php",
        function (xhttp) {
            var data = parseJSON(xhttp);
            if (data == null) {
                showCode("swapMessage", "server_down", "error");
                return;
            }
            document.getElementById("loadingText").style.display = "none";
            showListings(data.listings);
            showMine(data.mine);
            showIncoming(data.incoming);
            showOutgoing(data.outgoing);
        },
        function () {
            document.getElementById("loadingText").style.display = "none";
            showCode("swapMessage", "server_down", "error");
        }
    );
}

// ---------- 2) Tab 1: books from other readers ----------
function showListings(listings) {
    var box = document.getElementById("listingList");
    box.innerHTML = "";

    if (listings.length == 0) {
        box.appendChild(makeElement("p", "emptyText", t("swap.none")));
        return;
    }
    for (var i = 0; i < listings.length; i++) {
        box.appendChild(createListingCard(listings[i]));
    }
}

function createListingCard(listing) {
    var card = makeElement("article", "card swapCard");

    // owner line (avatar + name)
    var owner = makeElement("div", "ownerRow");
    owner.appendChild(makeAvatar(listing.username, listing.avatar, "small"));
    owner.appendChild(makeElement("span", "small", t("swap.owner", { name: listing.username })));
    card.appendChild(owner);

    card.appendChild(makeElement("h3", "", listing.title));
    card.appendChild(makeElement("p", "author", t("books.by", { author: listing.author })));
    card.appendChild(makeElement("span", "tag", t("cond." + listing.book_condition)));
    if (listing.wants) {
        card.appendChild(makeElement("p", "small", t("swap.wants", { wants: listing.wants })));
    }
    if (listing.city) {
        card.appendChild(makeElement("p", "small", t("swap.city", { city: listing.city })));
    }

    // button / status
    if (listing.mine) {
        card.appendChild(makeElement("span", "tag success", t("swap.yours")));
    } else if (listing.my_request != null) {
        card.appendChild(makeElement("span", "tag " + listing.my_request, t("status." + listing.my_request)));
    } else {
        var button = makeElement("button", "button small", t("swap.request"));
        button.type = "button";
        button.addEventListener("click", function () {
            button.style.display = "none";
            card.appendChild(createRequestForm(listing.id));
        });
        card.appendChild(button);
    }

    // private chat with the owner
    if (!listing.mine && currentUser != null) {
        card.appendChild(makeMessageLink(listing.owner_id, listing.username));
    }
    return card;
}

// A link that opens the private chat with another user
function makeMessageLink(userId, username) {
    var link = makeElement("a", "chip messageLink", t("chat.messageUser") + " " + username);
    link.href = "chat.html#" + dmRoom(userId);
    return link;
}

// The small form that opens inside the card
function createRequestForm(listingId) {
    var form = makeElement("form", "miniForm");

    var offered = makeElement("input");
    offered.type = "text";
    offered.placeholder = t("swap.offered");
    offered.maxLength = 120;

    var message = makeElement("input");
    message.type = "text";
    message.placeholder = t("swap.message");
    message.maxLength = 255;

    var send = makeElement("button", "button small", t("swap.sendRequest"));
    send.type = "submit";

    form.appendChild(offered);
    form.appendChild(message);
    form.appendChild(send);

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (offered.value.trim().length < 2) {            // client-side check
            showMessage("swapMessage", t("err.invalid_offered"), "error");
            return;
        }
        swapPost({ action: "request", listingId: listingId, offered: offered.value.trim(), message: message.value.trim() });
    });
    return form;
}

// ---------- 3) Tab 2: my books and my requests ----------
function showMine(mine) {
    var box = document.getElementById("mineList");
    box.innerHTML = "";

    if (mine.length == 0) {
        box.appendChild(makeElement("p", "emptyText", t("swap.noneMine")));
        return;
    }
    for (var i = 0; i < mine.length; i++) {
        (function (book) {
            var row = makeElement("div", "listRow");
            var info = makeElement("div", "rowInfo");
            info.appendChild(makeElement("strong", "", book.title));
            info.appendChild(makeElement("span", "small", " - " + book.author));
            row.appendChild(info);
            row.appendChild(makeElement("span", "tag " + (book.status == "swapped" ? "accepted" : "success"), t("status." + book.status)));

            var del = makeElement("button", "button small danger", t("swap.delete"));
            del.type = "button";
            del.addEventListener("click", function () { swapPost({ action: "delete", listingId: book.id }); });
            row.appendChild(del);
            box.appendChild(row);
        })(mine[i]);
    }
}

function showIncoming(requests) {
    var box = document.getElementById("incomingList");
    box.innerHTML = "";

    if (requests.length == 0) {
        box.appendChild(makeElement("p", "emptyText", t("swap.noRequests")));
        return;
    }
    for (var i = 0; i < requests.length; i++) {
        (function (request) {
            var row = makeElement("div", "listRow column");
            row.appendChild(makeElement("strong", "", t("swap.forBook", { book: request.title })));
            row.appendChild(makeElement("span", "small", t("swap.offers", { name: request.username, book: request.offered_book })));
            if (request.message) {
                row.appendChild(makeElement("span", "small", "\"" + request.message + "\""));
            }
            row.appendChild(makeMessageLink(request.user_id, request.username));

            if (request.status == "pending") {
                var buttons = makeElement("div", "rowButtons");
                var accept = makeElement("button", "button small", t("swap.accept"));
                accept.type = "button";
                accept.addEventListener("click", function () { swapPost({ action: "respond", requestId: request.id, decision: "accept" }); });
                var decline = makeElement("button", "button small secondary", t("swap.decline"));
                decline.type = "button";
                decline.addEventListener("click", function () { swapPost({ action: "respond", requestId: request.id, decision: "decline" }); });
                buttons.appendChild(accept);
                buttons.appendChild(decline);
                row.appendChild(buttons);
            } else {
                row.appendChild(makeElement("span", "tag " + request.status, t("status." + request.status)));
                if (request.status == "accepted") {
                    row.appendChild(makeElement("span", "contact", request.phone ? t("swap.contact", { phone: request.phone }) : t("swap.noPhone")));
                }
            }
            box.appendChild(row);
        })(requests[i]);
    }
}

function showOutgoing(requests) {
    var box = document.getElementById("outgoingList");
    box.innerHTML = "";

    if (requests.length == 0) {
        box.appendChild(makeElement("p", "emptyText", t("swap.noRequests")));
        return;
    }
    for (var i = 0; i < requests.length; i++) {
        var request = requests[i];
        var row = makeElement("div", "listRow column");
        row.appendChild(makeElement("strong", "", t("swap.forBook", { book: request.title })));
        row.appendChild(makeElement("span", "small", t("swap.owner", { name: request.username }) + " - " + t("swap.offered") + ": " + request.offered_book));
        row.appendChild(makeElement("span", "tag " + request.status, t("status." + request.status)));
        if (request.status == "accepted") {
            row.appendChild(makeElement("span", "contact", request.phone ? t("swap.contact", { phone: request.phone }) : t("swap.noPhone")));
        }
        row.appendChild(makeMessageLink(request.owner_id, request.username));
        box.appendChild(row);
    }
}

// ---------- 4) Send an action to the server, then reload ----------
function swapPost(values) {
    ajaxPost("php/swap.php", buildQuery(values),
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null) { showCode("swapMessage", "server_down", "error"); return; }
            showCode("swapMessage", result.code, result.success ? "success" : "error");
            if (result.success) { loadSwap(); }
        },
        function () { showCode("swapMessage", "server_down", "error"); }
    );
}

// ---------- 5) Add form ----------
function handleAdd(event) {
    event.preventDefault();

    for (var field in swapFields) {                       // clear old errors
        document.getElementById(swapFields[field] + "Error").textContent = "";
    }

    var data = buildQuery({
        action: "add",
        title: document.getElementById("sTitle").value.trim(),
        author: document.getElementById("sAuthor").value.trim(),
        condition: document.getElementById("sCondition").value,
        wants: document.getElementById("sWants").value.trim(),
        city: document.getElementById("sCity").value.trim()
    });

    ajaxPost("php/swap.php", data,
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null) { showCode("swapMessage", "server_down", "error"); return; }

            if (result.success) {
                document.getElementById("addForm").reset();
                showCode("swapMessage", result.code, "success");
                loadSwap();
            } else if (result.errors) {
                for (var key in result.errors) {
                    document.getElementById(swapFields[key] + "Error").textContent = t("err." + result.errors[key]);
                }
            } else {
                showCode("swapMessage", result.code, "error");
            }
        },
        function () { showCode("swapMessage", "server_down", "error"); }
    );
}

// ---------- 6) Tabs ----------
function showTab(name) {
    document.getElementById("tabBrowse").style.display = (name == "browse") ? "block" : "none";
    document.getElementById("tabMine").style.display = (name == "mine") ? "block" : "none";
    document.getElementById("btnBrowse").classList.toggle("active", name == "browse");
    document.getElementById("btnMine").classList.toggle("active", name == "mine");
}

window.addEventListener("load", function () {
    // wait for the login answer first: the "Message" buttons need my user id
    whenUserReady(function () { loadSwap(); });
    showTab("browse");

    document.getElementById("btnBrowse").addEventListener("click", function () { showTab("browse"); });
    document.getElementById("btnMine").addEventListener("click", function () { showTab("mine"); });
    document.getElementById("addForm").addEventListener("submit", handleAdd);

    // everything except browsing needs a login
    whenUserReady(function (user) {
        if (user == null) {
            document.getElementById("btnMine").style.display = "none";
            document.getElementById("addBox").style.display = "none";
            showMessage("loginHint", t("swap.loginToSwap"), "info");
        }
    });
});
