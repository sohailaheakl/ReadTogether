// =====================================================
// theme.js  -  dark / light mode + page language
// Loaded in the <head>, so everything is applied before the page is drawn.
// =====================================================
"use strict";

// 1) Choose the theme: saved choice first, otherwise the device setting
(function () {
    var theme = null;
    try {
        theme = localStorage.getItem("theme");
    } catch (error) {
        // storage blocked -> ignore
    }
    if (theme != "dark" && theme != "light") {
        var deviceIsDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        theme = deviceIsDark ? "dark" : "light";
    }
    document.documentElement.setAttribute("data-theme", theme);
})();

// 2) Choose the language: saved choice first, otherwise the browser language.
//    Arabic is written right-to-left, so we also set dir="rtl".
(function () {
    var lang = null;
    try {
        lang = localStorage.getItem("lang");
    } catch (error) {
        // storage blocked -> ignore
    }
    if (lang != "en" && lang != "ar") {
        lang = (navigator.language || "en").substring(0, 2) == "ar" ? "ar" : "en";
    }
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", lang == "ar" ? "rtl" : "ltr");
})();

// 3) Called when the user clicks the sun / moon button
function toggleTheme() {
    var current = document.documentElement.getAttribute("data-theme");
    var next = (current == "dark") ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
        localStorage.setItem("theme", next);
    } catch (error) {
        // storage blocked -> theme still changes for this visit
    }
}
