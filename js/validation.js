// =====================================================
// validation.js  -  form validation (register + login)
// Uses regular expressions and string.match() like in the lecture.
// The server (PHP) checks the same rules again.
// Check functions return "" when OK, or an error CODE.
// The code is translated by t("err." + code)  (Arabic / English).
// =====================================================
"use strict";

// ---------- 1) The regular expressions ----------
var patterns = {
    fullName: /^[A-Za-z ]{3,60}$/,                              // letters and spaces
    username: /^[A-Za-z][A-Za-z0-9_]{3,19}$/,                   // starts with a letter, 4-20 chars
    email:    /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
    password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}$/,       // lower + upper + number, 8+ chars
    phone:    /^\+?[0-9]{10,15}$/                               // 10-15 digits, optional + at the start
};

// ---------- 2) One function per field ----------

function checkFullName(value) {
    if (value == "") { return "required_fullName"; }
    if (value.match(patterns.fullName) == null) { return "invalid_fullName"; }
    return "";
}

function checkUsername(value) {
    if (value == "") { return "required_username"; }
    if (value.match(patterns.username) == null) { return "invalid_username"; }
    return "";
}

function checkEmail(value) {
    if (value == "") { return "required_email"; }
    if (value.match(patterns.email) == null) { return "invalid_email"; }
    return "";
}

function checkPassword(value) {
    if (value == "") { return "required_password"; }
    if (value.match(patterns.password) == null) { return "invalid_password"; }
    return "";
}

function checkConfirmPassword(value) {
    if (value == "") { return "required_confirm"; }
    if (value != document.getElementById("password").value) { return "mismatch"; }
    return "";
}

// The phone number is optional: empty is fine
function checkPhone(value) {
    if (value != "" && value.match(patterns.phone) == null) { return "invalid_phone"; }
    return "";
}

function checkTerms() {
    return document.getElementById("terms").checked ? "" : "required_terms";
}

// ---------- 3) Show / clear the error of one field ----------

// Writes the translated message under the field and colors the input.
// Returns true if the field is valid.
function setFieldState(fieldId, code) {
    var input = document.getElementById(fieldId);
    var errorBox = document.getElementById(fieldId + "Error");

    errorBox.textContent = (code == "") ? "" : t("err." + code);

    if (input.type != "checkbox" && input.type != "file") {
        input.className = (code == "") ? "valid" : "invalid";
    }
    return code == "";
}

// Read the value of a field (trimmed) and run its check function
function validateField(fieldId, checkFunction) {
    var value = document.getElementById(fieldId).value.trim();
    return setFieldState(fieldId, checkFunction(value));
}

// ---------- 4) REGISTER form ----------

function validateRegisterForm() {
    // each check runs FIRST (before '&& ok'), so EVERY field is checked and shows its error
    var ok = true;
    ok = validateField("fullName", checkFullName) && ok;
    ok = validateField("username", checkUsername) && ok;
    ok = validateField("email", checkEmail) && ok;
    ok = validateField("password", checkPassword) && ok;
    ok = validateField("confirmPassword", checkConfirmPassword) && ok;
    ok = setFieldState("terms", checkTerms()) && ok;
    return ok;
}

function handleRegisterSubmit(event) {
    event.preventDefault();                       // stop the normal page reload

    if (!validateRegisterForm()) {
        showMessage("formMessage", t("form.fixErrors"), "error");
        return;
    }

    // Everything is valid on the client -> send the data with AJAX (POST)
    var data = buildQuery({
        fullName: document.getElementById("fullName").value.trim(),
        username: document.getElementById("username").value.trim(),
        email:    document.getElementById("email").value.trim(),
        password: document.getElementById("password").value,
        genre:    document.getElementById("genre").value
    });

    showMessage("formMessage", t("form.creating"), "info");
    ajaxPost("php/register.php", data, onRegisterAnswer, onServerDown);
}

// The server answered (success or validation errors)
function onRegisterAnswer(xhttp) {
    var result = parseJSON(xhttp);
    if (result == null) {
        onServerDown();                           // not JSON -> PHP is not running
        return;
    }

    if (result.success) {
        showMessage("formMessage", t("msg.registered") + " " + t("form.redirectLogin"), "success");
        setTimeout(function () {                  // wait 2 seconds, then go to login
            window.location.href = "login.html";
        }, 2000);
        return;
    }

    // Show the error code that the server sent for each field
    if (result.errors) {
        for (var fieldId in result.errors) {
            setFieldState(fieldId, result.errors[fieldId]);
        }
        showMessage("formMessage", t("form.fixErrors"), "error");
    } else {
        showCode("formMessage", result.code, "error");
    }
}

function onServerDown() {
    showCode("formMessage", "server_down", "error");
}

// ---------- 5) LOGIN form ----------

function handleLoginSubmit(event) {
    event.preventDefault();

    var ok = true;
    ok = validateField("username", checkUsername) && ok;
    if (document.getElementById("password").value == "") {
        setFieldState("password", "required_loginPassword");
        ok = false;
    } else {
        setFieldState("password", "");
    }

    if (!ok) {
        showMessage("formMessage", t("form.fixErrors"), "error");
        return;
    }

    var data = buildQuery({
        username: document.getElementById("username").value.trim(),
        password: document.getElementById("password").value
    });

    showMessage("formMessage", t("form.loggingIn"), "info");
    ajaxPost("php/login.php", data, onLoginAnswer, onServerDown);
}

function onLoginAnswer(xhttp) {
    var result = parseJSON(xhttp);
    if (result == null) {
        onServerDown();
        return;
    }

    if (result.success) {
        showCode("formMessage", "login_ok", "success");
        setTimeout(function () {
            window.location.href = "groups.html";
        }, 1000);
    } else {
        showCode("formMessage", result.code, "error");
    }
}

// ---------- 6) Connect the functions to the page ----------

window.addEventListener("load", function () {

    var registerForm = document.getElementById("registerForm");
    var loginForm = document.getElementById("loginForm");

    if (registerForm != null) {
        registerForm.addEventListener("submit", handleRegisterSubmit);

        // check each field when the user leaves it (blur event)
        document.getElementById("fullName").addEventListener("blur", function () { validateField("fullName", checkFullName); });
        document.getElementById("username").addEventListener("blur", function () { validateField("username", checkUsername); });
        document.getElementById("email").addEventListener("blur", function () { validateField("email", checkEmail); });
        document.getElementById("password").addEventListener("blur", function () { validateField("password", checkPassword); });
        // check the confirmation while typing (keyup event)
        document.getElementById("confirmPassword").addEventListener("keyup", function () { validateField("confirmPassword", checkConfirmPassword); });

        // "show password" checkbox
        document.getElementById("showPassword").addEventListener("change", function () {
            var type = this.checked ? "text" : "password";
            document.getElementById("password").type = type;
            document.getElementById("confirmPassword").type = type;
        });
    }

    if (loginForm != null) {
        loginForm.addEventListener("submit", handleLoginSubmit);
        document.getElementById("username").addEventListener("blur", function () { validateField("username", checkUsername); });
    }
});
