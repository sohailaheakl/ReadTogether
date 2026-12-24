// =====================================================
// common.js  -  helper functions used by every page
// =====================================================
"use strict";

// ---------- 1) AJAX helpers (XMLHttpRequest) ----------

// Send a GET request.
// onSuccess(xhttp) runs when the server answers with status 200.
// onFail(xhttp) runs for any other answer (404, 500, no server ...).
function ajaxGet(url, onSuccess, onFail) {
    var xhttp = new XMLHttpRequest();

    xhttp.onreadystatechange = function () {
        if (this.readyState == 4) {            // 4 = request finished
            if (this.status == 200) {
                onSuccess(this);
            } else {
                onFail(this);
            }
        }
    };

    xhttp.open("GET", url);
    xhttp.send();
    return xhttp;                              // the chat uses it to cancel a waiting request
}

// Send a POST request with form-style data: "name=Sara&age=20"
function ajaxPost(url, data, onSuccess, onFail) {
    var xhttp = new XMLHttpRequest();

    xhttp.onreadystatechange = function () {
        if (this.readyState == 4) {
            // The server also sends JSON for errors (400, 401, 409 ...),
            // so onSuccess gets every answer. status 0 = server not reachable.
            if (this.status != 0) {
                onSuccess(this);
            } else {
                onFail(this);
            }
        }
    };

    xhttp.open("POST", url);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    xhttp.send(data);
}

// POST a FormData object (needed to upload a file).
// The browser sets the Content-type header by itself here.
function ajaxPostForm(url, formData, onSuccess, onFail) {
    var xhttp = new XMLHttpRequest();

    xhttp.onreadystatechange = function () {
        if (this.readyState == 4) {
            if (this.status != 0) {
                onSuccess(this);
            } else {
                onFail(this);
            }
        }
    };

    xhttp.open("POST", url);
    xhttp.send(formData);
}

// Turn {a: "x y", b: "z"} into "a=x%20y&b=z"
function buildQuery(values) {
    var parts = [];
    for (var key in values) {
        parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(values[key]));
    }
    return parts.join("&");
}

// Read a JSON answer. Returns null if the text is not valid JSON.
function parseJSON(xhttp) {
    try {
        return JSON.parse(xhttp.responseText);
    } catch (error) {
        return null;
    }
}

// ---------- 2) Load data: PHP first, demo file second ----------

// callback(data, usedDemoData)  ->  data is null if both fail.
function loadJSON(phpUrl, demoUrl, callback) {

    ajaxGet(phpUrl,
        function (xhttp) {
            var data = parseJSON(xhttp);
            if (data != null) {
                callback(data, false);
            } else {
                loadDemo();                      // answer was not JSON
            }
        },
        function () {
            loadDemo();                          // PHP failed
        }
    );

    function loadDemo() {
        ajaxGet(demoUrl,
            function (xhttp) { callback(parseJSON(xhttp), true); },
            function () { callback(null, true); }
        );
    }
}

// Same idea, but for XML. callback(xmlDocument, usedDemoData)
function loadXML(phpUrl, demoUrl, callback) {

    // responseXML is null when the answer is not valid XML
    function isValid(xhttp) {
        return xhttp.responseXML != null &&
               xhttp.responseXML.documentElement != null &&
               xhttp.responseXML.getElementsByTagName("parsererror").length == 0;
    }

    ajaxGet(phpUrl,
        function (xhttp) {
            if (isValid(xhttp)) {
                callback(xhttp.responseXML, false);
            } else {
                loadDemo();
            }
        },
        function () {
            loadDemo();
        }
    );

    function loadDemo() {
        ajaxGet(demoUrl,
            function (xhttp) { callback(isValid(xhttp) ? xhttp.responseXML : null, true); },
            function () { callback(null, true); }
        );
    }
}

// ---------- 3) Small DOM helpers ----------

// Create an element with a CSS class and some text.
// textContent is used (not innerHTML) so the text can never run as code.
function makeElement(tagName, className, text) {
    var element = document.createElement(tagName);
    if (className) {
        element.className = className;
    }
    if (text !== undefined) {
        element.textContent = text;
    }
    return element;
}

// Show a message inside an element. type = "success", "error" or "info"
function showMessage(elementId, text, type) {
    var box = document.getElementById(elementId);
    box.textContent = text;
    box.className = "message " + type;
}

// Same, but the text comes from a server CODE (translated).
function showCode(elementId, code, type) {
    showMessage(elementId, tOr("msg." + code, tOr("err." + code, code)), type);
}

// Hide a message box
function clearMessage(elementId) {
    var box = document.getElementById(elementId);
    box.textContent = "";
    box.className = "message";
}

// ---------- 4) Book helpers (cover image + store links) ----------

// Cover image from Open Library (free service), found by the ISBN.
// ?default=false makes the server answer 404 when it has no cover,
// so we can show a colored cover with the title instead.
function coverUrl(isbn) {
    return "https://covers.openlibrary.org/b/isbn/" + isbn + "-M.jpg?default=false";
}

// Build the cover box. Shows the real image, or the colored fallback.
function makeCover(isbn, title, color) {
    var cover = makeElement("div", "cover");
    cover.style.backgroundColor = color || "#4f46e5";

    var image = document.createElement("img");
    image.alt = title;
    image.loading = "lazy";
    image.onerror = function () {                // no cover found
        image.remove();
        cover.textContent = title;
    };
    image.src = coverUrl(isbn);
    cover.appendChild(image);
    return cover;
}

// Links to real places where the book can be bought / previewed.
function storeLinks(isbn) {
    return [
        { name: "Amazon",        url: "https://www.amazon.com/s?k=" + isbn },
        { name: "Amazon Egypt",  url: "https://www.amazon.eg/s?k=" + isbn },
        { name: "Bookshop.org",  url: "https://bookshop.org/book/" + isbn }
    ];
}

function previewLink(isbn) {
    return "https://books.google.com/books?vid=ISBN" + isbn;
}

// ---------- 5) Avatar (profile picture or the first letter) ----------
function makeAvatar(username, avatarPath, extraClass) {
    var className = "avatar " + (extraClass || "");

    if (avatarPath) {
        var image = makeElement("img", className);
        image.src = avatarPath;
        image.alt = username;
        return image;
    }

    // no picture: a colored circle with the first letter
    var circle = makeElement("div", className, username.charAt(0).toUpperCase());
    var sum = 0;
    for (var i = 0; i < username.length; i++) {
        sum += username.charCodeAt(i);
    }
    circle.style.backgroundColor = "hsl(" + (sum * 37 % 360) + ", 55%, 45%)";
    return circle;
}

// ---------- 6) Who is logged in? ----------
var currentUser = null;          // null = nobody is logged in
var userChecked = false;         // true after the server answered
var userWaiting = [];            // functions waiting for the answer

// Run fn(user) as soon as we know if somebody is logged in
function whenUserReady(fn) {
    if (userChecked) {
        fn(currentUser);
    } else {
        userWaiting.push(fn);
    }
}

function checkLogin() {
    function finish() {
        userChecked = true;
        updateAuthArea();
        updateUnreadBadge();
        var waiting = userWaiting;
        userWaiting = [];
        for (var i = 0; i < waiting.length; i++) {
            waiting[i](currentUser);
        }
    }

    ajaxGet("php/session.php",
        function (xhttp) {
            var info = parseJSON(xhttp);
            currentUser = (info != null && info.loggedIn) ? info : null;
            finish();
        },
        function () {
            currentUser = null;                  // no server: act as logged out
            finish();
        }
    );
}

// Header: Login + Register buttons, or avatar + Logout
function updateAuthArea() {
    var area = document.getElementById("authArea");
    area.innerHTML = "";

    if (currentUser == null) {
        var login = makeElement("a", "navLink", t("nav.login"));
        login.href = "login.html";
        var register = makeElement("a", "button small", t("nav.register"));
        register.href = "register.html";
        area.appendChild(login);
        area.appendChild(register);
        return;
    }

    var chip = makeElement("a", "userChip");
    chip.href = "account.html";
    chip.title = t("nav.account");
    chip.appendChild(makeAvatar(currentUser.username, currentUser.avatar, "small"));
    chip.appendChild(makeElement("span", "", currentUser.username));
    area.appendChild(chip);

    var logout = makeElement("a", "navLink", t("nav.logout"));
    logout.href = "php/logout.php";
    area.appendChild(logout);
}

// The name of the private room between me and another user: dm-<smaller id>-<bigger id>
function dmRoom(otherId) {
    var mine = currentUser.id;
    return "dm-" + Math.min(mine, otherId) + "-" + Math.max(mine, otherId);
}

// The red number on the "Community" menu link (unread private messages)
function updateUnreadBadge() {
    var link = document.querySelector('#mainNav a[href="chat.html"]');
    if (link == null) { return; }

    var old = link.querySelector(".navBadge");
    if (old) { old.remove(); }

    if (currentUser != null && currentUser.unread > 0) {
        link.appendChild(makeElement("span", "navBadge", currentUser.unread));
    }
}

// Every 20 seconds: ask the server again.
// This keeps the green "online" dot and updates the unread number.
function refreshSession() {
    ajaxGet("php/session.php",
        function (xhttp) {
            var info = parseJSON(xhttp);
            if (info != null && info.loggedIn && currentUser != null) {
                currentUser.unread = info.unread;
                updateUnreadBadge();
            }
        },
        function () { /* ignore */ }
    );
}

// ---------- 7) Menu, theme, language (run on every page) ----------
function toggleMenu() {
    document.getElementById("mainNav").classList.toggle("open");
}

window.addEventListener("load", function () {
    document.getElementById("menuButton").addEventListener("click", toggleMenu);
    document.getElementById("themeToggle").addEventListener("click", toggleTheme);

    var languageSelect = document.getElementById("langSelect");
    languageSelect.value = currentLang;
    languageSelect.addEventListener("change", function () { setLanguage(this.value); });

    checkLogin();
    setInterval(function () {
        if (currentUser != null && !document.hidden) { refreshSession(); }
    }, 20000);
});
