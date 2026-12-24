// =====================================================
// chat.js  -  community chat + private messages (real-time)
//
// How "real-time" works here (LONG POLLING):
//   1) the page asks the server "any new message?" and adds  &wait=20
//   2) the server does NOT answer until a message arrives (or 20 seconds pass)
//   3) when the answer comes, the page shows it and asks again immediately
// So a message reaches the other user in about half a second.
// =====================================================
"use strict";

var currentRoom = "general";     // "general", "book-<id>" or "dm-<A>-<B>"
var lastMessageId = 0;           // id of the newest message already on the screen
var allBooks = [];
var people = [];                 // the other users
var pollToken = 0;               // changes when we switch room (old answers are ignored)
var pollRequest = null;          // the waiting request (we can cancel it)

// ---------- 1) Left side: rooms ----------
function loadRooms() {
    loadJSON("php/books.php", "data/books.json", function (books) {
        if (books == null) { return; }
        allBooks = books;
        showRoomList();
        showRoomHeader();                                // now the book title is known
    });
}

function showRoomList() {
    var list = document.getElementById("roomList");
    var search = document.getElementById("roomSearch").value.trim().toLowerCase();
    list.innerHTML = "";

    for (var i = 0; i < allBooks.length; i++) {
        var book = allBooks[i];
        if (book.title.toLowerCase().indexOf(search) == -1) { continue; }

        var button = makeElement("button", "roomButton", book.title);
        button.type = "button";
        button.setAttribute("data-room", "book-" + book.id);
        button.addEventListener("click", chooseRoom);
        list.appendChild(button);
    }
    markActiveRoom();
}

function chooseRoom() {
    window.location.hash = this.getAttribute("data-room");   // hashchange opens the room
}

function markActiveRoom() {
    var buttons = document.querySelectorAll(".roomButton, .personRow");
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.toggle("active", buttons[i].getAttribute("data-room") == currentRoom);
    }
}

// ---------- 2) Left side: people (private chat) ----------
function loadPeople() {
    ajaxGet("php/chat.php?action=people",
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null || !result.success) { return; }
            people = result.people;
            showPeopleList();
            showRoomHeader();                            // the header may need a username
        },
        function () { /* ignore */ }
    );
}

function showPeopleList() {
    var list = document.getElementById("peopleList");
    var search = document.getElementById("peopleSearch").value.trim().toLowerCase();
    list.innerHTML = "";

    var online = 0;
    var totalUnread = 0;

    for (var i = 0; i < people.length; i++) {
        var person = people[i];
        if (person.online) { online++; }
        totalUnread += person.unread;
        if (person.username.toLowerCase().indexOf(search) == -1) { continue; }

        var row = makeElement("button", "personRow");
        row.type = "button";
        row.setAttribute("data-room", dmRoom(person.id));
        row.addEventListener("click", chooseRoom);

        // avatar with the green / grey dot
        var picture = makeElement("span", "avatarWrap");
        picture.appendChild(makeAvatar(person.username, person.avatar, "small"));
        picture.appendChild(makeElement("span", person.online ? "dot online" : "dot"));
        row.appendChild(picture);

        row.appendChild(makeElement("span", "personName", person.username));
        if (person.unread > 0 && dmRoom(person.id) != currentRoom) {
            row.appendChild(makeElement("span", "unreadBadge", person.unread));
        }
        list.appendChild(row);
    }

    if (people.length == 0) {
        list.appendChild(makeElement("p", "emptyText", t("chat.noPeople")));
    }
    document.getElementById("onlineCount").textContent = t("chat.onlineNow", { n: online });

    // the number on the "People" tab
    var badge = document.getElementById("peopleBadge");
    badge.textContent = totalUnread > 0 ? totalUnread : "";
    markActiveRoom();
}

// ---------- 3) Open a room ----------
function openRoom(room) {
    currentRoom = room;
    lastMessageId = 0;
    document.getElementById("messages").innerHTML = "";
    markActiveRoom();
    showRoomHeader();

    // a private room opens the "People" tab, the others open the "Rooms" tab
    showPanel(room.indexOf("dm-") == 0 ? "people" : "rooms");

    startPolling();
}

// Title + hint of the open room
function showRoomHeader() {
    var title = t("chat.general");
    var hint = t("chat.generalHint");

    if (currentRoom.indexOf("book-") == 0) {
        var bookId = currentRoom.substring(5);
        title = "...";                                   // until the books are loaded
        for (var i = 0; i < allBooks.length; i++) {
            if (String(allBooks[i].id) == bookId) {
                title = allBooks[i].title;
                hint = t("chat.bookHint", { title: allBooks[i].title });
            }
        }
    }

    if (currentRoom.indexOf("dm-") == 0 && currentUser != null) {
        var parts = currentRoom.split("-");
        var otherId = (parseInt(parts[1]) == currentUser.id) ? parseInt(parts[2]) : parseInt(parts[1]);
        title = "...";
        for (var j = 0; j < people.length; j++) {
            if (people[j].id == otherId) {
                title = people[j].username;
                hint = (people[j].online ? t("chat.online") : t("chat.offline")) + " - " + t("chat.dmHint", { name: people[j].username });
            }
        }
    }

    document.getElementById("roomTitle").textContent = title;
    document.getElementById("roomHint").textContent = hint;
}

// Read the room name from the address (chat.html#book-5 or chat.html#dm-1-2)
function roomFromHash() {
    var hash = window.location.hash.replace("#", "");
    if (hash.match(/^book-[0-9]+$/) != null || hash.match(/^dm-[0-9]+-[0-9]+$/) != null) {
        return hash;
    }
    return "general";
}

// ---------- 4) Real-time: long polling ----------
function startPolling() {
    pollToken++;                                         // old answers are ignored from now
    if (pollRequest != null) {
        pollRequest.abort();                             // stop the old waiting request
    }
    firstLoad();
}

// First load: the last 50 messages
function firstLoad() {
    var token = pollToken;
    var room = currentRoom;

    pollRequest = ajaxGet("php/chat.php?room=" + encodeURIComponent(room),
        function (xhttp) {
            if (token != pollToken) { return; }
            var result = parseJSON(xhttp);
            if (result == null || !result.success) {
                showMessage("chatMessage", t("chat.server"), "error");
                return;
            }
            clearMessage("chatMessage");
            addMessages(result.messages);
            waitForNew();                                // now wait for new messages
        },
        function (xhttp) {
            if (token != pollToken || xhttp.status == 0 && xhttp.readyState == 0) { return; }
            showMessage("chatMessage", t("chat.server"), "error");
        }
    );
}

// Ask "any new message?" and let the server wait up to 20 seconds
function waitForNew() {
    var token = pollToken;
    var room = currentRoom;
    var startedAt = Date.now();

    pollRequest = ajaxGet("php/chat.php?room=" + encodeURIComponent(room) + "&live=1&after=" + lastMessageId + "&wait=20",
        function (xhttp) {
            if (token != pollToken) { return; }          // we changed room, ignore this answer
            var result = parseJSON(xhttp);
            if (result != null && result.success) {
                addMessages(result.messages);
                // if the server answered at once with nothing (no waiting server), do not hammer it
                var delay = (result.messages.length == 0 && Date.now() - startedAt < 500) ? 1500 : 0;
                setTimeout(function () { if (token == pollToken) { waitForNew(); } }, delay);
            } else {
                setTimeout(function () { if (token == pollToken) { waitForNew(); } }, 3000);
            }
        },
        function (xhttp) {
            if (token != pollToken) { return; }
            setTimeout(function () { if (token == pollToken) { waitForNew(); } }, 3000);   // try again
        }
    );
}

function addMessages(messages) {
    var box = document.getElementById("messages");

    // keep the scroll at the bottom only if the user is already at the bottom
    var atBottom = (box.scrollHeight - box.scrollTop - box.clientHeight) < 80 || lastMessageId == 0;

    for (var i = 0; i < messages.length; i++) {
        if (messages[i].id <= lastMessageId) { continue; }          // never show a message twice
        box.appendChild(createMessage(messages[i]));
        lastMessageId = messages[i].id;
    }

    document.getElementById("emptyText").style.display = (box.children.length == 0) ? "block" : "none";

    if (atBottom) {
        box.scrollTop = box.scrollHeight;
    }
}

function createMessage(message) {
    var row = makeElement("div", message.mine ? "msg mine" : "msg");
    row.appendChild(makeAvatar(message.username, message.avatar, "small"));

    var bubble = makeElement("div", "bubble");
    var date = new Date(message.time.replace(" ", "T"));
    var time = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    var head = makeElement("div", "msgHead");
    head.appendChild(makeElement("strong", "", message.username));
    head.appendChild(makeElement("span", "small", " " + time));
    bubble.appendChild(head);
    bubble.appendChild(makeElement("div", "msgText", message.message));   // textContent = safe
    row.appendChild(bubble);
    return row;
}

// ---------- 5) Send a message ----------
function handleSend(event) {
    event.preventDefault();
    var input = document.getElementById("messageInput");
    var text = input.value.trim();
    if (text == "") { return; }

    ajaxPost("php/chat.php", buildQuery({ room: currentRoom, message: text }),
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null) { showCode("chatMessage", "server_down", "error"); return; }
            if (result.success) {
                input.value = "";
                clearMessage("chatMessage");
                // restart the waiting request: the server answers at once with my new message
                pollToken++;
                if (pollRequest != null) { pollRequest.abort(); }
                waitForNew();
            } else {
                showCode("chatMessage", result.code, "error");
            }
        },
        function () { showCode("chatMessage", "server_down", "error"); }
    );
}

// ---------- 6) Panels (tabs) on the left ----------
function showPanel(name) {
    document.getElementById("panelRooms").style.display = (name == "rooms") ? "flex" : "none";
    document.getElementById("panelPeople").style.display = (name == "people") ? "flex" : "none";
    document.getElementById("tabRooms").classList.toggle("active", name == "rooms");
    document.getElementById("tabPeople").classList.toggle("active", name == "people");
}

// ---------- 7) Connect events ----------
window.addEventListener("load", function () {
    loadRooms();

    document.getElementById("roomSearch").addEventListener("keyup", showRoomList);
    document.getElementById("peopleSearch").addEventListener("keyup", showPeopleList);
    document.getElementById("chatForm").addEventListener("submit", handleSend);
    document.getElementById("generalButton").addEventListener("click", function () { window.location.hash = "general"; });
    document.getElementById("tabRooms").addEventListener("click", function () { showPanel("rooms"); });
    document.getElementById("tabPeople").addEventListener("click", function () { showPanel("people"); });
    window.addEventListener("hashchange", function () { openRoom(roomFromHash()); });

    // everything about users needs the login answer first
    whenUserReady(function (user) {
        if (user == null) {
            document.getElementById("tabPeople").style.display = "none";
            document.getElementById("messageInput").disabled = true;
            document.getElementById("sendButton").disabled = true;
            if (roomFromHash().indexOf("dm-") == 0) { window.location.hash = "general"; }
            showMessage("chatMessage", t("chat.loginToChat"), "info");
        } else {
            loadPeople();
            setInterval(function () { if (!document.hidden) { loadPeople(); } }, 8000);   // online dots + unread numbers
        }
        openRoom(roomFromHash());
    });
});
