// =====================================================
// chatbot.js  -  the small guide bot (bottom corner of every page)
// It has no AI: it looks for KEYWORDS in the question (Arabic or English)
// and answers with a ready text from the language files (bot.a.<topic>).
// =====================================================
"use strict";

// ---------- 1) The topics ----------
// keywords: words that mean this topic     page: link shown with the answer
// weight: lower = less important (the "books" topic is very general)
var botTopics = [
    { id: "hello",    weight: 1,   page: null,            keywords: ["hello", "hi", "hey", "مرحبا", "اهلا", "السلام", "هاي"] },
    { id: "thanks",   weight: 1,   page: null,            keywords: ["thanks", "thank", "شكرا", "تسلم", "جزاك"] },
    { id: "register", weight: 1,   page: "register.html", keywords: ["register", "sign up", "signup", "create account", "new account", "انشاء حساب", "حساب جديد", "سجل حساب", "اسجل"] },
    { id: "login",    weight: 1,   page: "login.html",    keywords: ["login", "log in", "sign in", "تسجيل الدخول", "ادخل", "دخول"] },
    { id: "groups",   weight: 1,   page: "groups.html",   keywords: ["group", "groups", "join", "club", "مجموعه", "مجموعات", "انضم", "انضمام", "نادي", "جروب"] },
    { id: "chat",     weight: 1,   page: "chat.html",     keywords: ["chat", "ask", "question", "community", "discuss", "شات", "اسال", "سؤال", "مجتمع", "ناقش", "محادثه", "دردشه"] },
    { id: "swap",     weight: 1,   page: "swap.html",     keywords: ["swap", "exchange", "trade", "تبديل", "بدل", "تبادل", "استبدال"] },
    { id: "buy",      weight: 1.5, page: "books.html",    keywords: ["buy", "purchase", "store", "price", "download", "pdf", "free", "شراء", "اشتري", "اشتر", "متجر", "تحميل", "مجان", "سعر"] },
    { id: "account",  weight: 1,   page: "account.html",  keywords: ["account", "profile", "photo", "picture", "avatar", "phone", "username", "password", "حساب", "بروفايل", "صوره", "رقم", "باسورد", "كلمه المرور", "اسم المستخدم", "تعديل"] },
    { id: "language", weight: 1,   page: null,            keywords: ["language", "arabic", "english", "لغه", "عربي", "انجليزي"] },
    { id: "theme",    weight: 1,   page: null,            keywords: ["dark", "light", "mode", "theme", "داكن", "فاتح", "وضع", "ليلي"] },
    { id: "books",    weight: 0.4, page: "books.html",    keywords: ["book", "books", "library", "search", "genre", "كتاب", "كتب", "مكتبه", "بحث", "نوع"] }
];

// The quick questions under the chat
var botChips = ["register", "groups", "chat", "swap", "buy", "account"];

// ---------- 2) Make Arabic and English text easy to compare ----------
function normalizeText(text) {
    text = text.toLowerCase();
    text = text.replace(/[\u064B-\u0652\u0640]/g, "");   // Arabic marks and tatweel
    text = text.replace(/[أإآ]/g, "ا");                    // all forms of alef -> ا
    text = text.replace(/ى/g, "ي");
    text = text.replace(/ة/g, "ه");
    text = text.replace(/[?؟!.,،]/g, " ");
    return text;
}

// Which topic does the question belong to?  (null = no idea)
function findTopic(question) {
    var text = " " + normalizeText(question) + " ";
    var words = text.split(/\s+/);

    var best = null;
    var bestScore = 0;

    for (var i = 0; i < botTopics.length; i++) {
        var score = 0;
        for (var j = 0; j < botTopics[i].keywords.length; j++) {
            var keyword = normalizeText(botTopics[i].keywords[j]);

            // short English words (hi, buy...) must match a whole word.
            // Arabic words can be inside a longer word (ابدل contains بدل).
            var isShortEnglish = keyword.length <= 3 && /^[a-z]+$/.test(keyword);
            var found = isShortEnglish ? words.indexOf(keyword) != -1 : text.indexOf(keyword) != -1;
            if (found) {
                score += keyword.length;                 // longer keyword = more specific
            }
        }
        score = score * botTopics[i].weight;
        if (score > bestScore) {
            bestScore = score;
            best = botTopics[i];
        }
    }
    return best;
}

function findTopicById(id) {
    for (var i = 0; i < botTopics.length; i++) {
        if (botTopics[i].id == id) { return botTopics[i]; }
    }
    return null;
}

// ---------- 3) The chat window ----------
function addBotMessage(text, who, page) {
    var box = document.getElementById("botMessages");
    var bubble = makeElement("div", "botMsg " + who, text);

    if (page) {                                          // "Open page" button under the answer
        var link = makeElement("a", "botLink", t("bot.go"));
        link.href = page;
        bubble.appendChild(document.createElement("br"));
        bubble.appendChild(link);
    }
    box.appendChild(bubble);
    box.scrollTop = box.scrollHeight;
}

function answerTopic(topic) {
    addBotMessage(t("bot.a." + topic.id), "bot", topic.page);
}

function handleBotQuestion(event) {
    event.preventDefault();
    var input = document.getElementById("botInput");
    var question = input.value.trim();
    if (question == "") { return; }

    addBotMessage(question, "user");
    input.value = "";

    var topic = findTopic(question);
    if (topic != null) {
        answerTopic(topic);
    } else {
        addBotMessage(t("bot.fallback"), "bot");
    }
}

function toggleBot() {
    document.getElementById("botPanel").classList.toggle("open");
}

// ---------- 4) Build the widget and add it to the page ----------
function buildBot() {
    var wrapper = makeElement("div", "botWrapper");

    // the round button
    var button = makeElement("button", "botButton");
    button.type = "button";
    button.id = "botButton";
    button.title = t("bot.open");
    button.setAttribute("aria-label", t("bot.open"));
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /><path d="M8 9h8M8 13h5" /></svg>';
    button.addEventListener("click", toggleBot);

    // the panel
    var panel = makeElement("div", "botPanel");
    panel.id = "botPanel";

    var head = makeElement("div", "botHead");
    head.appendChild(makeElement("strong", "", t("bot.title")));
    var close = makeElement("button", "botClose", "x");
    close.type = "button";
    close.title = t("bot.close");
    close.addEventListener("click", toggleBot);
    head.appendChild(close);
    panel.appendChild(head);

    var messages = makeElement("div", "botMessages");
    messages.id = "botMessages";
    panel.appendChild(messages);

    var chips = makeElement("div", "botChips");
    for (var i = 0; i < botChips.length; i++) {
        (function (id) {
            var chip = makeElement("button", "chip", t("bot.chip." + id));
            chip.type = "button";
            chip.addEventListener("click", function () {
                addBotMessage(t("bot.chip." + id), "user");
                answerTopic(findTopicById(id));
            });
            chips.appendChild(chip);
        })(botChips[i]);
    }
    panel.appendChild(chips);

    var form = makeElement("form", "botForm");
    var input = makeElement("input");
    input.type = "text";
    input.id = "botInput";
    input.placeholder = t("bot.placeholder");
    input.autocomplete = "off";
    var send = makeElement("button", "button small", t("bot.send"));
    send.type = "submit";
    form.appendChild(input);
    form.appendChild(send);
    form.addEventListener("submit", handleBotQuestion);
    panel.appendChild(form);

    wrapper.appendChild(panel);
    wrapper.appendChild(button);
    document.body.appendChild(wrapper);

    addBotMessage(t("bot.hello"), "bot");
}

window.addEventListener("load", buildBot);
