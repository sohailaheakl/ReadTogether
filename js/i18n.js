// =====================================================
// i18n.js  -  translation engine (Arabic / English)
// HTML uses:  data-i18n="key"            -> replaces the text
//             data-i18n-placeholder="key" -> replaces the placeholder
//             data-i18n-title="key"       -> replaces the tooltip
// JavaScript uses:  t("key", {name: "Sara"})
// =====================================================
"use strict";

var translations = { en: langEN, ar: langAR };
var currentLang = document.documentElement.getAttribute("lang");

// Does this key exist in the current language (or English)?
function hasText(key) {
    return (translations[currentLang] && translations[currentLang][key] !== undefined) ||
           translations.en[key] !== undefined;
}

// Get the text of a key. {name} places are replaced with the values.
function t(key, values) {
    var text = translations[currentLang][key];
    if (text === undefined) { text = translations.en[key]; }   // fall back to English
    if (text === undefined) { return key; }                    // fall back to the key itself

    if (values) {
        for (var name in values) {
            text = text.split("{" + name + "}").join(values[name]);
        }
    }
    return text;
}

// Same as t(), but returns "fallback" when the key does not exist
function tOr(key, fallback) {
    return hasText(key) ? t(key) : fallback;
}

// Fill every element that has a data-i18n attribute
function applyTranslations() {
    var items = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < items.length; i++) {
        items[i].textContent = t(items[i].getAttribute("data-i18n"));
    }

    var placeholders = document.querySelectorAll("[data-i18n-placeholder]");
    for (var j = 0; j < placeholders.length; j++) {
        placeholders[j].placeholder = t(placeholders[j].getAttribute("data-i18n-placeholder"));
    }

    var titles = document.querySelectorAll("[data-i18n-title]");
    for (var k = 0; k < titles.length; k++) {
        var text = t(titles[k].getAttribute("data-i18n-title"));
        titles[k].title = text;
        titles[k].setAttribute("aria-label", text);
    }

    // the browser tab title:  "Home - ReadTogether"
    var pageTitle = document.querySelector("title[data-i18n]");
    if (pageTitle) {
        pageTitle.textContent = t(pageTitle.getAttribute("data-i18n")) + " - ReadTogether";
    }
}

// Change the language and reload the page
function setLanguage(code) {
    try {
        localStorage.setItem("lang", code);
    } catch (error) {
        // storage blocked
    }
    window.location.reload();
}

// The scripts are at the end of the page, so the HTML is already there
applyTranslations();
