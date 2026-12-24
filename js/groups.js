// =====================================================
// groups.js  -  reading groups page
// Loads the groups with AJAX (XML). Join / leave / create a group.
// =====================================================
"use strict";

// ---------- 1) Load the groups ----------
function loadGroups() {
    loadXML("php/groups.php", "data/groups.xml", onGroupsLoaded);
}

function onGroupsLoaded(xml, usedDemoData) {
    document.getElementById("loadingText").style.display = "none";

    if (xml == null) {
        showMessage("groupsMessage", t("groups.error"), "error");
        return;
    }
    if (usedDemoData) {
        showMessage("groupsMessage", t("groups.demo"), "info");
    }

    var list = document.getElementById("groupList");
    list.innerHTML = "";

    // every <group> element in the XML file
    var groups = xml.getElementsByTagName("group");
    for (var i = 0; i < groups.length; i++) {
        list.appendChild(createGroupCard(groups[i]));
    }
}

// Read the text inside a child tag, e.g. getTagText(group, "name")
function getTagText(parent, tagName) {
    return parent.getElementsByTagName(tagName)[0].textContent;
}

// ---------- 2) Build one group card ----------
function createGroupCard(group) {
    var id      = group.getAttribute("id");
    var joined  = group.getAttribute("joined") == "1";
    var members = parseInt(getTagText(group, "members"));
    var max     = parseInt(getTagText(group, "max"));
    var book    = getTagText(group, "book");

    var card = makeElement("article", "card groupCard");
    card.appendChild(makeCover(getTagText(group, "isbn"), book, "#4f46e5"));
    card.appendChild(makeElement("h3", "", getTagText(group, "name")));
    card.appendChild(makeElement("p", "author", t("groups.reading", { book: book })));
    card.appendChild(makeElement("p", "", getTagText(group, "description")));
    card.appendChild(makeElement("p", "small", t("groups.starts", { date: getTagText(group, "start") })));
    card.appendChild(makeElement("p", "small", t("groups.members", { n: members, max: max })));

    // a progress bar that shows how full the group is
    var bar = makeElement("div", "bar");
    var fill = makeElement("div", "fill");
    fill.style.width = Math.round((members / max) * 100) + "%";
    bar.appendChild(fill);
    card.appendChild(bar);

    var button = makeElement("button", "button", t("groups.join"));
    button.type = "button";

    if (joined) {                                  // already a member -> leave button
        card.appendChild(makeElement("span", "tag success", t("groups.member")));
        button.textContent = t("groups.leave");
        button.className = "button secondary";
        button.addEventListener("click", function () { groupAction("leave", id); });
    } else if (members >= max) {                   // no free place
        button.textContent = t("groups.full");
        button.disabled = true;
    } else {
        button.addEventListener("click", function () { groupAction("join", id); });
    }
    card.appendChild(button);

    // ----- reading timer (opens under the buttons) -----
    var timerButton = makeElement("button", "button small secondary timerToggle", t("timer.open"));
    timerButton.type = "button";
    card.appendChild(timerButton);

    var timerPanel = null;
    function openTimer() {
        if (timerPanel == null) {                          // build it the first time
            timerPanel = createTimerWidget("rt_timer_" + id);
            card.appendChild(timerPanel);
        }
        timerPanel.style.display = "block";
        timerButton.textContent = t("timer.close");
    }
    timerButton.addEventListener("click", function () {
        if (timerPanel != null && timerPanel.style.display == "block") {
            timerPanel.style.display = "none";
            timerButton.textContent = t("timer.open");
        } else {
            openTimer();
        }
    });

    // a timer that is still running (before a refresh) opens by itself
    try {
        var saved = JSON.parse(localStorage.getItem("rt_timer_" + id));
        if (saved != null && saved.startedAt != null) { openTimer(); }
    } catch (error) {
        // nothing saved
    }

    return card;
}

// ---------- 3) Join or leave (AJAX POST) ----------
function groupAction(action, groupId) {
    ajaxPost("php/group_action.php", buildQuery({ action: action, groupId: groupId }),
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null) {
                showCode("groupsMessage", "server_down", "error");
                return;
            }
            showCode("groupsMessage", result.code, result.success ? "success" : "error");
            if (result.success) {
                loadGroups();                          // reload to update the numbers
            }
        },
        function () { showCode("groupsMessage", "server_down", "error"); }
    );
}

// ---------- 4) Create a new group ----------

// server field name -> id of the input in the page
var groupFields = { name: "gName", bookId: "gBook", max: "gMax", startDate: "gDate", description: "gDesc" };

function fillBookSelect() {
    loadJSON("php/books.php", "data/books.json", function (books) {
        if (books == null) { return; }
        var select = document.getElementById("gBook");
        for (var i = 0; i < books.length; i++) {
            var option = makeElement("option", "", books[i].title);
            option.value = books[i].id;
            select.appendChild(option);
        }
    });
}

function handleCreateGroup(event) {
    event.preventDefault();

    // clear the old errors
    for (var field in groupFields) {
        document.getElementById(groupFields[field] + "Error").textContent = "";
    }

    var data = buildQuery({
        action: "create",
        name: document.getElementById("gName").value.trim(),
        bookId: document.getElementById("gBook").value,
        max: document.getElementById("gMax").value.trim(),
        startDate: document.getElementById("gDate").value,
        description: document.getElementById("gDesc").value.trim()
    });

    ajaxPost("php/group_action.php", data,
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null) {
                showCode("createMessage", "server_down", "error");
                return;
            }
            if (result.success) {
                document.getElementById("createForm").reset();
                document.getElementById("createBox").style.display = "none";
                clearMessage("createMessage");
                showCode("groupsMessage", result.code, "success");
                loadGroups();
            } else if (result.errors) {
                for (var key in result.errors) {
                    document.getElementById(groupFields[key] + "Error").textContent = t("err." + result.errors[key]);
                }
            } else {
                showCode("createMessage", result.code, "error");
            }
        },
        function () { showCode("createMessage", "server_down", "error"); }
    );
}

// ---------- 5) Connect events ----------
window.addEventListener("load", function () {
    loadGroups();
    fillBookSelect();

    document.getElementById("createForm").addEventListener("submit", handleCreateGroup);

    // the Create button is only for logged-in users
    whenUserReady(function (user) {
        var button = document.getElementById("createToggle");
        if (user == null) {
            button.style.display = "none";
            showMessage("loginHint", t("groups.loginToCreate"), "info");
            return;
        }
        button.addEventListener("click", function () {
            var box = document.getElementById("createBox");
            box.style.display = (box.style.display == "block") ? "none" : "block";
        });
    });

    // the date cannot be in the past
    var today = new Date();
    document.getElementById("gDate").min = today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
});
