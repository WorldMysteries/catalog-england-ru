/* ============================================================
   «Грозовой перевал» — общий скрипт сайта
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Шапка при прокрутке ---------- */
  var header = document.querySelector(".header");
  var toTop = document.querySelector(".to-top");
  var progressBar = document.querySelector(".progress-bar");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle("is-scrolled", y > 30);
    }

    if (toTop) {
      toTop.classList.toggle("show", y > 600);
    }

    if (progressBar) {
      var doc = document.documentElement;
      var total = doc.scrollHeight - window.innerHeight;
      var pct = total > 0 ? (y / total) * 100 : 0;
      progressBar.style.width = pct + "%";
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Мобильное меню ---------- */
  var burger = document.querySelector(".burger");
  var nav = document.querySelector(".nav");

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
      });
    });
  }

  /* ---------- Активный пункт меню ---------- */
  var currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(function (link) {
    var href = link.getAttribute("href");
    if (href === currentPage || (currentPage === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });

  /* ---------- Анимации появления при прокрутке ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Анимация счётчиков ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = parseInt(el.getAttribute("data-count"), 10);
          var duration = 1400;
          var start = null;

          function step(ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased);
            if (p < 1) requestAnimationFrame(step);
          }

          requestAnimationFrame(step);
          counterObserver.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) {
      counterObserver.observe(el);
    });
  }

  /* ---------- Фильтр персонажей ---------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var charCards = document.querySelectorAll(".char-card[data-group]");

  if (filterBtns.length && charCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterBtns.forEach(function (b) {
          b.classList.remove("active");
        });
        btn.classList.add("active");

        var filter = btn.getAttribute("data-filter");
        charCards.forEach(function (card) {
          var show = filter === "all" || card.getAttribute("data-group") === filter;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  /* ---------- Аккордеон (сюжет по главам) ---------- */
  var accItems = document.querySelectorAll(".acc-item");

  accItems.forEach(function (item) {
    var head = item.querySelector(".acc-head");
    var body = item.querySelector(".acc-body");

    if (!head || !body) return;

    head.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");

      accItems.forEach(function (other) {
        other.classList.remove("is-open");
        var otherBody = other.querySelector(".acc-body");
        if (otherBody) otherBody.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("is-open");
        body.style.maxHeight = body.scrollHeight + "px";
      }
    });
  });

  /* ---------- Генератор случайной цитаты ---------- */
  var QUOTES = [
    {
      text: "Какими бы ни были наши души, его душа и моя — одно и то же. Он — я сам.",
      author: "Кэтрин Эрншо"
    },
    {
      text: "Я — Хитклифф! Я — Кэтрин! Я — она сама!",
      author: "Хитклифф"
    },
    {
      text: "Whatever our souls are made of, his and mine are the same.",
      author: "Catherine Earnshaw"
    },
    {
      text: "Я не могу жить без своей души. Я не могу жить без своего сердца.",
      author: "Кэтрин Эрншо"
    },
    {
      text: "Моя любовь к Хитклиффу похожа на вечные скалы. Она — источник неиссякаемой радости, но её плоды — печаль.",
      author: "Кэтрин Эрншо"
    },
    {
      text: "Если бы всё остальное исчезло, а он остался, я бы всё равно была. Если бы всё остальное осталось, а его не стало — для меня не было бы ничего.",
      author: "Кэтрин Эрншо"
    },
    {
      text: "Я люблю его не потому, что он — Хитклифф. Я люблю его потому, что он — я.",
      author: "Кэтрин Эрншо"
    },
    {
      text: "Нельзя любить то, что ненавидишь. Я люблю Хитклиффа — значит, я люблю и себя.",
      author: "Кэтрин Эрншо"
    },
    {
      text: "Он — я сам. Я — он. Мы — одно целое, неразделимое.",
      author: "Кэтрин Эрншо"
    },
    {
      text: "Всё, что я люблю, — это он. Всё, что я ненавижу, — это не он.",
      author: "Кэтрин Эрншо"
    },
    {
      text: "Я люблю пустоши, я люблю их все — все их безмолвные, меняющие краски холмы.",
      author: "Эмили Бронте"
    },
    {
      text: "Я не могу жить без своей души. Я не могу жить без своего сердца.",
      author: "Кэтрин Эрншо"
    }
  ];

  var genQuote = document.getElementById("genQuote");
  var genAuthor = document.getElementById("genAuthor");
  var genBtn = document.getElementById("genQuoteBtn");
  var copyBtn = document.getElementById("copyQuoteBtn");
  var toast = document.querySelector(".toast");
  var lastQuoteIndex = -1;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(function () {
      toast.classList.remove("show");
    }, 2200);
  }

  if (genQuote && genAuthor && genBtn) {
    function pickQuote() {
      var idx;
      do {
        idx = Math.floor(Math.random() * QUOTES.length);
      } while (idx === lastQuoteIndex && QUOTES.length > 1);
      lastQuoteIndex = idx;

      genQuote.classList.remove("quote-fade");
      genAuthor.classList.remove("quote-fade");
      void genQuote.offsetWidth;

      genQuote.textContent = "«" + QUOTES[idx].text + "»";
      genAuthor.textContent = "— " + QUOTES[idx].author;
      genQuote.classList.add("quote-fade");
      genAuthor.classList.add("quote-fade");
    }

    genBtn.addEventListener("click", pickQuote);
    pickQuote();

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var text = genQuote.textContent + " " + genAuthor.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            showToast("Цитата скопирована");
          });
        } else {
          showToast("Скопируйте цитату вручную");
        }
      });
    }
  }

  /* ---------- Галерея и лайтбокс ---------- */
  var galleryItems = document.querySelectorAll(".gallery-item");
  var lightbox = document.querySelector(".lightbox");

  if (galleryItems.length && lightbox) {
    var lbImg = lightbox.querySelector("img");
    var lbCaption = lightbox.querySelector(".lightbox-caption");
    var lbClose = lightbox.querySelector(".lightbox-close");
    var lbPrev = lightbox.querySelector(".lightbox-prev");
    var lbNext = lightbox.querySelector(".lightbox-next");
    var currentIndex = 0;

    var galleryData = [];
    galleryItems.forEach(function (item) {
      var img = item.querySelector("img");
      galleryData.push({
        src: img.getAttribute("src"),
        alt: img.getAttribute("alt") || ""
      });
    });

    function openLightbox(i) {
      currentIndex = (i + galleryData.length) % galleryData.length;
      lbImg.setAttribute("src", galleryData[currentIndex].src);
      lbImg.setAttribute("alt", galleryData[currentIndex].alt);
      lbCaption.textContent = galleryData[currentIndex].alt;
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    galleryItems.forEach(function (item, i) {
      item.addEventListener("click", function () {
        openLightbox(i);
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev)
      lbPrev.addEventListener("click", function () {
        openLightbox(currentIndex - 1);
      });
    if (lbNext)
      lbNext.addEventListener("click", function () {
        openLightbox(currentIndex + 1);
      });

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(currentIndex - 1);
      if (e.key === "ArrowRight") openLightbox(currentIndex + 1);
    });
  }

  /* ---------- Викторина ---------- */
  var QUIZ = [
    {
      q: "Как звали псевдоним, под которым Эмили Бронте опубликовала «Грозовой перевал»?",
      answers: ["Эллис Белл", "Каррер Белл", "Эктон Белл", "Эмили Бронте"],
      correct: 1,
      why: "Роман вышел в 1847 году под мужским псевдонимом Каррер Белл — как и книги её сестёр."
    },
    {
      q: "Кто рассказывает историю в романе — от чьего лица ведётся повествование?",
      answers: ["Мистер Локвуд", "Нелли Дин", "Хитклифф", "Джозеф"],
      correct: 1,
      why: "Нелли Дин, экономка и няня, пересказывает историю мистеру Локвуду."
    },
    {
      q: "Как зовут цыганского мальчика, которого мистер Эрншо привёз в Грозовой перевал?",
      answers: ["Хэртон", "Хитклифф", "Хиндли", "Эдгар"],
      correct: 1,
      why: "Хитклифф был найден в Ливерпуле и воспитан в семье Эрншо."
    },
    {
      q: "В каком году впервые опубликован роман «Грозовой перевал»?",
      answers: ["1845", "1847", "1849", "1850"],
      correct: 1,
      why: "Роман вышел в июле 1847 года и поначалу не имел успеха."
    },
    {
      q: "Как называется второй дом в романе — имение семьи Линтон?",
      answers: ["Грозовой перевал", "Скворец", "Мышиный холм", "Скворцы"],
      correct: 1,
      why: "«Скворцы» (Thrushcross Grange) — дом Линтонов, противоположность Грозовому перевалу."
    },
    {
      q: "Что означает название «Wuthering Heights»?",
      answers: [
        "«Высокие скалы»",
        "«Грозовой перевал» — перевал, продуваемый ветрами",
        "«Дом на холме»",
        "«Долина ветров»"
      ],
      correct: 1,
      why: "Wuthering — «продуваемый ветром», Heights — «высоты». Так звался дом Эрншо."
    },
    {
      q: "Сколько лет было Эмили Бронте, когда она умерла?",
      answers: ["25", "28", "30", "35"],
      correct: 2,
      why: "Эмили умерла 19 декабря 1848 года в возрасте 30 лет."
    },
    {
      q: "Кого Кэтрин Эрншо называет своей душой?",
      answers: ["Эдгара Линтона", "Хиндли", "Хитклиффа", "Нелли Дин"],
      correct: 2,
      why: "«Какими бы ни были наши души, его душа и моя — одно и то же»."
    },
    {
      q: "В каком графстве Англии разворачивается действие романа?",
      answers: ["Девоншир", "Йоркшир", "Кент", "Корнуолл"],
      correct: 1,
      why: "Действие происходит в вересковых пустошах Западного Йоркшира."
    },
    {
      q: "Как зовут дочь Кэтрин и Эдгара, в которую влюбляется Хэртон Эрншо?",
      answers: ["Изабелла", "Кэтрин Линтон", "Фрэнсис", "Эллен"],
      correct: 1,
      why: "Кэтрин Линтон — дочь Кэтрин и Эдгара, названная в честь матери."
    }
  ];

  var quizWrap = document.getElementById("quizWrap");

  if (quizWrap) {
    var quizBody = document.getElementById("quizBody");
    var quizProgressFill = document.getElementById("quizProgressFill");
    var quizStepLabel = document.getElementById("quizStepLabel");
    var quizScoreLabel = document.getElementById("quizScoreLabel");
    var quizQuestion = document.getElementById("quizQuestion");
    var quizAnswers = document.getElementById("quizAnswers");
    var quizFeedback = document.getElementById("quizFeedback");
    var quizNextBtn = document.getElementById("quizNextBtn");
    var quizRestartBtn = document.getElementById("quizRestartBtn");
    var quizResult = document.getElementById("quizResult");
    var quizResultScore = document.getElementById("quizResultScore");
    var quizResultText = document.getElementById("quizResultText");
    var quizMain = document.getElementById("quizMain");

    var currentQ = 0;
    var score = 0;
    var answered = false;

    function renderQuestion() {
      answered = false;
      var item = QUIZ[currentQ];

      quizStepLabel.textContent = "Вопрос " + (currentQ + 1) + " из " + QUIZ.length;
      quizScoreLabel.textContent = "Баллы: " + score;
      quizProgressFill.style.width = (currentQ / QUIZ.length) * 100 + "%";
      quizQuestion.textContent = item.q;
      quizFeedback.className = "quiz-feedback";
      quizFeedback.textContent = "";
      quizNextBtn.style.display = "none";

      quizAnswers.innerHTML = "";
      var letters = ["А", "Б", "В", "Г"];
      item.answers.forEach(function (answer, i) {
        var btn = document.createElement("button");
        btn.className = "quiz-answer";
        btn.type = "button";
        btn.innerHTML =
          '<span class="ans-letter">' + letters[i] + "</span><span>" + answer + "</span>";

        btn.addEventListener("click", function () {
          if (answered) return;
          answered = true;

          var buttons = quizAnswers.querySelectorAll(".quiz-answer");
          buttons.forEach(function (b) {
            b.disabled = true;
          });

          if (i === item.correct) {
            btn.classList.add("is-correct");
            score++;
            quizFeedback.textContent = "Верно! " + item.why;
            quizFeedback.className = "quiz-feedback show ok";
          } else {
            btn.classList.add("is-wrong");
            buttons[item.correct].classList.add("is-correct");
            quizFeedback.textContent = "Не совсем. " + item.why;
            quizFeedback.className = "quiz-feedback show bad";
          }

          quizScoreLabel.textContent = "Баллы: " + score;
          quizProgressFill.style.width = ((currentQ + 1) / QUIZ.length) * 100 + "%";
          quizNextBtn.style.display = "inline-flex";
          quizNextBtn.textContent =
            currentQ === QUIZ.length - 1 ? "Узнать результат" : "Следующий вопрос";
        });

        quizAnswers.appendChild(btn);
      });
    }

    function showResult() {
      quizMain.style.display = "none";
      quizResult.style.display = "block";
      quizResultScore.textContent = score + " / " + QUIZ.length;

      var text;
      if (score === QUIZ.length) {
        text = "Безупречно! Вы знаете «Грозовой перевал» как свои пять пальцев.";
      } else if (score >= QUIZ.length * 0.7) {
        text = "Отличный результат! Пустоши Йоркшира вам хорошо знакомы.";
      } else if (score >= QUIZ.length * 0.4) {
        text = "Неплохо! Но Грозовой перевал ещё хранит свои тайны — перечитайте роман.";
      } else {
        text = "Ветер пустошей унёс ответы мимо. Попробуйте ещё раз!";
      }
      quizResultText.textContent = text;
    }

    quizNextBtn.addEventListener("click", function () {
      currentQ++;
      if (currentQ < QUIZ.length) {
        renderQuestion();
      } else {
        showResult();
      }
    });

    quizRestartBtn.addEventListener("click", function () {
      currentQ = 0;
      score = 0;
      quizResult.style.display = "none";
      quizMain.style.display = "block";
      renderQuestion();
    });

    renderQuestion();
  }

  /* ---------- Год в подвале ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();
