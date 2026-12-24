// =====================================================
// account.js  -  "My Account" page
// Edit name, username, phone, profile picture and password.
// =====================================================
"use strict";

var removePhoto = false;        // true after the user pressed "Remove photo"
var savedAvatar = null;         // the picture that is saved on the server

// ---------- 1) Load the profile ----------
function loadAccount() {
    ajaxGet("php/account.php",
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null || !result.success) { return; }
            fillForm(result.user);
        },
        function () { showCode("profileMessage", "server_down", "error"); }
    );
}

function fillForm(user) {
    document.getElementById("fullName").value = user.full_name;
    document.getElementById("username").value = user.username;
    document.getElementById("email").value = user.email;
    document.getElementById("phone").value = user.phone || "";
    document.getElementById("genre").value = user.favorite_genre || "";

    document.getElementById("statGroups").textContent = user.groups_count;
    document.getElementById("statSwaps").textContent = user.swaps_count;
    document.getElementById("since").textContent = t("account.since", { date: user.created_at.substring(0, 10) });

    savedAvatar = user.avatar;
    showAvatar(user.username, user.avatar);
}

// Show the big round picture (or the first letter)
function showAvatar(username, path) {
    var box = document.getElementById("avatarBox");
    box.innerHTML = "";
    box.appendChild(makeAvatar(username, path, "large"));
}

// ---------- 2) Choose a photo (check it before sending) ----------
function handlePhotoChoice() {
    var file = this.files[0];
    if (!file) { return; }

    var allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.indexOf(file.type) == -1) {
        setFieldState("avatar", "avatar_type");
        this.value = "";
        return;
    }
    if (file.size > 2 * 1024 * 1024) {                    // 2 MB
        setFieldState("avatar", "avatar_too_big");
        this.value = "";
        return;
    }

    setFieldState("avatar", "");
    removePhoto = false;
    // show a preview of the chosen photo
    showAvatar(document.getElementById("username").value, URL.createObjectURL(file));
}

function handleRemovePhoto() {
    removePhoto = true;
    document.getElementById("avatar").value = "";
    showAvatar(document.getElementById("username").value || "?", null);
}

// ---------- 3) Save the profile ----------
function handleProfileSubmit(event) {
    event.preventDefault();

    var ok = true;
    ok = validateField("fullName", checkFullName) && ok;
    ok = validateField("username", checkUsername) && ok;
    ok = validateField("phone", checkPhone) && ok;
    if (!ok) {
        showMessage("profileMessage", t("form.fixErrors"), "error");
        return;
    }

    // FormData can carry the picture file together with the text fields
    var data = new FormData();
    data.append("action", "profile");
    data.append("fullName", document.getElementById("fullName").value.trim());
    data.append("username", document.getElementById("username").value.trim());
    data.append("phone", document.getElementById("phone").value.trim());
    data.append("genre", document.getElementById("genre").value);
    data.append("removeAvatar", removePhoto ? "1" : "0");
    var file = document.getElementById("avatar").files[0];
    if (file) { data.append("avatar", file); }

    showMessage("profileMessage", t("form.saving"), "info");
    ajaxPostForm("php/account.php", data,
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null) { showCode("profileMessage", "server_down", "error"); return; }

            if (result.success) {
                showCode("profileMessage", result.code, "success");
                document.getElementById("avatar").value = "";
                removePhoto = false;
                checkLogin();                              // update the header picture / name
                loadAccount();
            } else if (result.errors) {
                for (var field in result.errors) {
                    setFieldState(field, result.errors[field]);
                }
                showMessage("profileMessage", t("form.fixErrors"), "error");
            } else {
                showCode("profileMessage", result.code, "error");
            }
        },
        function () { showCode("profileMessage", "server_down", "error"); }
    );
}

// ---------- 4) Change the password ----------
function handlePasswordSubmit(event) {
    event.preventDefault();

    var ok = true;
    if (document.getElementById("current").value == "") {
        setFieldState("current", "required_loginPassword");
        ok = false;
    } else {
        setFieldState("current", "");
    }
    ok = validateField("password", checkPassword) && ok;
    ok = validateField("confirmPassword", checkConfirmPassword) && ok;
    if (!ok) {
        showMessage("passwordMessage", t("form.fixErrors"), "error");
        return;
    }

    var data = buildQuery({
        action: "password",
        current: document.getElementById("current").value,
        password: document.getElementById("password").value
    });

    ajaxPost("php/account.php", data,
        function (xhttp) {
            var result = parseJSON(xhttp);
            if (result == null) { showCode("passwordMessage", "server_down", "error"); return; }

            if (result.success) {
                document.getElementById("passwordForm").reset();
                showCode("passwordMessage", result.code, "success");
            } else if (result.errors) {
                for (var field in result.errors) {
                    setFieldState(field, result.errors[field]);
                }
                showMessage("passwordMessage", t("form.fixErrors"), "error");
            } else {
                showCode("passwordMessage", result.code, "error");
            }
        },
        function () { showCode("passwordMessage", "server_down", "error"); }
    );
}

// ---------- 5) Connect events ----------
window.addEventListener("load", function () {

    // this page is only for logged-in users
    whenUserReady(function (user) {
        if (user == null) {
            document.getElementById("accountContent").style.display = "none";
            showMessage("loginHint", t("account.login"), "info");
            return;
        }
        loadAccount();
    });

    document.getElementById("profileForm").addEventListener("submit", handleProfileSubmit);
    document.getElementById("passwordForm").addEventListener("submit", handlePasswordSubmit);
    document.getElementById("avatar").addEventListener("change", handlePhotoChoice);

    // DRAG AND DROP a photo onto the box
    var dropZone = document.getElementById("dropZone");
    dropZone.addEventListener("dragover", function (event) {
        event.preventDefault();                                   // allow dropping here
        dropZone.classList.add("over");
        document.getElementById("dropText").textContent = t("account.dropActive");
    });
    dropZone.addEventListener("dragleave", function () {
        dropZone.classList.remove("over");
        document.getElementById("dropText").textContent = t("account.drop");
    });
    dropZone.addEventListener("drop", function (event) {
        event.preventDefault();
        dropZone.classList.remove("over");
        document.getElementById("dropText").textContent = t("account.drop");
        if (event.dataTransfer.files.length > 0) {
            var input = document.getElementById("avatar");
            input.files = event.dataTransfer.files;               // same as choosing the file
            handlePhotoChoice.call(input);
        }
    });
    document.getElementById("removePhoto").addEventListener("click", handleRemovePhoto);

    document.getElementById("fullName").addEventListener("blur", function () { validateField("fullName", checkFullName); });
    document.getElementById("username").addEventListener("blur", function () { validateField("username", checkUsername); });
    document.getElementById("phone").addEventListener("blur", function () { validateField("phone", checkPhone); });
    document.getElementById("password").addEventListener("blur", function () { validateField("password", checkPassword); });
    document.getElementById("confirmPassword").addEventListener("keyup", function () { validateField("confirmPassword", checkConfirmPassword); });
});
