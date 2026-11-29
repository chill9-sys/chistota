/*
 * app.js — основная логика: вкладки, регистрация, заявки, лояльность.
 */
(function () {
  "use strict";

  // ===== Данные =====

  var SERVICES = {
    chair: {
      name: "Кресла",
      title: "Химчистка кресел",
      desc: "Глубокая чистка обивки кресла с удалением пятен и запахов. Безопасные средства для ткани и кожи, сушка на месте.",
      features: ["Удаление пятен и разводов", "Нейтрализация запахов", "Гипоаллергенные средства"],
      price: "1 500",
      time: "~40 мин"
    },
    sofa: {
      name: "Диваны",
      title: "Химчистка диванов",
      desc: "Профессиональная чистка дивана любого размера. Выдвижные механизмы, складные конструкции — разберём и отчистим всё.",
      features: ["Чистка всех видов обивки", "Выведение сложных пятен", "Защитная пропитка ткани"],
      price: "2 500",
      time: "~1,5 ч"
    },
    bed: {
      name: "Кровати",
      title: "Химчистка матрасов и кроватей",
      desc: "Глубокая чистка матраса с двух сторон. Удаление пылевых клещей, бактерий и неприятных запахов.",
      features: ["Дезинфекция и антибактериальная обработка", "Удаление пылевых клещей", "Чистка обеих сторон"],
      price: "3 000",
      time: "~2 ч"
    },
    carpet: {
      name: "Ковры",
      title: "Химчистка ковров",
      desc: "Машинная и ручная чистка ковров любого размера. Выводим пятна, восстанавливаем цвет и мягкость ворса.",
      features: ["Машинная чистка ворса", "Выведение сложных пятен", "Восстановление цвета"],
      price: "1 200",
      time: "~1 ч"
    }
  };

  var LEVELS = [
    { name: "Серебро", min: 0, discount: 5, color: "#9fb8d6" },
    { name: "Золото", min: 2000, discount: 10, color: "#2fa36b" },
    { name: "Платина", min: 5000, discount: 15, color: "#1f6fd0" }
  ];

  // Числовые цены для расчёта бонусов (₽)
  var PRICES = { chair: 1500, sofa: 2500, bed: 3000, carpet: 1200 };

  // ===== Утилиты =====

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return document.querySelectorAll(sel); }

  function getJSON(key, def) {
    try { return JSON.parse(localStorage.getItem(key)) || def; }
    catch (e) { return def; }
  }

  function setJSON(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

  function formatPhone(val) {
    // Простая маска: +7 (XXX) XXX-XX-XX
    var digits = val.replace(/\D/g, "");
    if (digits.startsWith("8")) digits = "7" + digits.slice(1);
    if (!digits.startsWith("7")) digits = "7" + digits;
    digits = digits.slice(0, 11);
    var formatted = "+7";
    if (digits.length > 1) formatted += " (" + digits.slice(1, 4);
    if (digits.length > 4) formatted += ") " + digits.slice(4, 7);
    if (digits.length > 7) formatted += "-" + digits.slice(7, 9);
    if (digits.length > 9) formatted += "-" + digits.slice(9, 11);
    return formatted;
  }

  function showToast(msg, type) {
    var el = $("#toast");
    el.textContent = msg;
    el.className = "toast is-visible is-" + (type || "ok");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.className = "toast"; }, 3000);
  }

  function getLevel(points) {
    var lvl = LEVELS[0];
    for (var i = LEVELS.length - 1; i >= 0; i--) {
      if (points >= LEVELS[i].min) { lvl = LEVELS[i]; break; }
    }
    return lvl;
  }

  function getNextLevel(points) {
    for (var i = 0; i < LEVELS.length; i++) {
      if (points < LEVELS[i].min) return LEVELS[i];
    }
    return null;
  }

  function getServiceLabel(key) {
    return (SERVICES[key] || {}).name || key;
  }

  // ===== Состояние =====

  var user = getJSON("chistota_user", null);
  var orders = getJSON("chistota_orders", []);
  var points = getJSON("chistota_points", 0);

  // ===== DOM =====

  var $tabs = $$(".tab");
  var $serviceEyebrow = $("#serviceEyebrow");
  var $serviceTitle = $("#serviceTitle");
  var $serviceDesc = $("#serviceDesc");
  var $serviceFeatures = $("#serviceFeatures");
  var $servicePrice = $("#servicePrice");
  var $serviceTime = $("#serviceTime");

  var $registerForm = $("#registerForm");
  var $regName = $("#regName");
  var $regPhone = $("#regPhone");
  var $regEmail = $("#regEmail");
  var $registerMsg = $("#registerMsg");
  var $orderForm = $("#orderForm");
  var $orderService = $("#orderService");
  var $orderAddress = $("#orderAddress");
  var $orderDate = $("#orderDate");
  var $orderTime = $("#orderTime");
  var $orderComment = $("#orderComment");
  var $orderSubmit = $("#orderSubmit");
  var $orderHint = $("#orderHint");
  var $orderMsg = $("#orderMsg");
  var $historyList = $("#historyList");
  var $historyHint = $("#historyHint");
  var $accountBtn = $("#accountBtn");
  var $accountModal = $("#accountModal");
  var $burger = $("#burger");
  var $nav = $("#nav");

  var $loyaltyLevel = $("#loyaltyLevel");
  var $loyaltyPoints = $("#loyaltyPoints");
  var $loyaltyBar = $("#loyaltyBar");
  var $loyaltyNext = $("#loyaltyNext");

  // ===== Вкладки =====

  var currentTab = "chair";

  function updateTab(name) {
    currentTab = name;
    $tabs.forEach(function (t) { t.classList.toggle("is-active", t.dataset.tab === name); });

    var s = SERVICES[name];
    $serviceEyebrow.textContent = s.name;
    $serviceTitle.textContent = s.title;
    $serviceDesc.textContent = s.desc;
    $servicePrice.textContent = s.price + " ₽";
    $serviceTime.textContent = s.time;

    $serviceFeatures.innerHTML = "";
    s.features.forEach(function (f) {
      var li = document.createElement("li");
      li.textContent = f;
      $serviceFeatures.appendChild(li);
    });

    // Обновляем 3D-модель
    if (window.ThreeViewer) window.ThreeViewer.show(name);

    // Селект в форме заявки
    $orderService.value = name;
  }

  $tabs.forEach(function (t) {
    t.addEventListener("click", function () { updateTab(t.dataset.tab); });
  });

  $("#resetViewBtn").addEventListener("click", function () {
    if (window.ThreeViewer) window.ThreeViewer.reset();
  });

  // ===== Кнопка «Заказать услугу» из 3D-панели =====
  $("#orderServiceBtn").addEventListener("click", function () {
    $orderService.value = currentTab;
    document.getElementById("order").scrollIntoView({ behavior: "smooth" });
    if (!user) {
      showToast("Зарегистрируйтесь, чтобы отправить заявку", "error");
      return;
    }
  });

  // ===== Маска телефона =====
  $regPhone.addEventListener("input", function () {
    var val = $regPhone.value;
    $regPhone.value = formatPhone(val);
  });

  // Минимальная дата — сегодня
  var today = new Date().toISOString().split("T")[0];
  $orderDate.setAttribute("min", today);

  // ===== Регистрация =====

  function renderAccount() {
    if (user) {
      $accountBtn.textContent = "Профиль";
      $orderHint.textContent = "Зарегистрированы. Можете отправлять заявки.";
      $orderSubmit.disabled = false;
    } else {
      $accountBtn.textContent = "Войти";
      $orderHint.textContent = "Сначала зарегистрируйтесь, чтобы отправить заявку.";
      $orderSubmit.disabled = true;
    }
  }

  $registerForm.addEventListener("submit", function (e) {
    e.preventDefault();
    $registerMsg.className = "form__msg";
    $registerMsg.textContent = "";

    var name = $regName.value.trim();
    var phone = $regPhone.value.trim();
    var email = $regEmail.value.trim();

    if (!name) {
      $registerMsg.textContent = "Введите имя";
      $registerMsg.classList.add("is-error");
      return;
    }

    var digits = phone.replace(/\D/g, "");
    if (digits.length < 11) {
      $registerMsg.textContent = "Введите корректный номер телефона";
      $registerMsg.classList.add("is-error");
      return;
    }

    user = { name: name, phone: phone, email: email, registeredAt: Date.now() };
    setJSON("chistota_profile", user); // постоянный профиль
    setJSON("chistota_user", user);    // активная сессия
    renderAccount();
    updateLoyalty();
    renderHistory();

    $registerMsg.textContent = "Вы успешно зарегистрированы!";
    $registerMsg.classList.add("is-ok");
    showToast("Добро пожаловать, " + name + "!");
  });

  // ===== Заявки =====

  $orderForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!user) {
      showToast("Зарегистрируйтесь, чтобы отправить заявку", "error");
      return;
    }

    $orderMsg.className = "form__msg";
    $orderMsg.textContent = "";

    var address = $orderAddress.value.trim();
    var date = $orderDate.value;
    var time = $orderTime.value;

    if (!address) {
      $orderMsg.textContent = "Укажите адрес";
      $orderMsg.classList.add("is-error");
      return;
    }
    if (!date) {
      $orderMsg.textContent = "Выберите дату";
      $orderMsg.classList.add("is-error");
      return;
    }
    if (!time) {
      $orderMsg.textContent = "Выберите время";
      $orderMsg.classList.add("is-error");
      return;
    }

    var order = {
      id: "ORD-" + Date.now().toString(36).toUpperCase(),
      service: $orderService.value,
      address: address,
      date: date,
      time: time,
      comment: $orderComment.value.trim(),
      status: "Новая",
      createdAt: Date.now()
    };

    orders.unshift(order);
    setJSON("chistota_orders", orders);

    // Начисляем бонусы с учётом скидки текущего уровня
    var price = PRICES[$orderService.value] || PRICES.chair;
    var level = getLevel(points);
    var discount = level.discount;
    var finalPrice = Math.round(price * (1 - discount / 100));
    points += finalPrice;
    setJSON("chistota_points", points);

    // Сброс формы
    $orderAddress.value = "";
    $orderDate.value = "";
    $orderTime.value = "";
    $orderComment.value = "";

    $orderMsg.textContent = "Заявка #" + order.id + " отправлена! Бонусов начислено: " + finalPrice;
    $orderMsg.classList.add("is-ok");

    updateLoyalty();
    renderHistory();
    showToast("Заявка отправлена! + " + finalPrice + " бонусов");
  });

  // ===== История заявок =====

  function renderHistory() {
    if (!user) {
      $historyHint.style.display = "block";
      $historyList.innerHTML = "";
      return;
    }

    $historyHint.style.display = "none";
    if (!orders.length) {
      $historyList.innerHTML = '<li class="history__empty">Заявок пока нет</li>';
      return;
    }

    $historyList.innerHTML = "";
    orders.forEach(function (o) {
      var li = document.createElement("li");
      li.className = "history__item";
      li.innerHTML =
        '<div class="history__top">' +
        '<span class="history__service">' + getServiceLabel(o.service) + ' <small style="color:var(--muted);font-weight:400">#' + o.id + '</small></span>' +
        '<span class="history__status">' + o.status + '</span>' +
        '</div>' +
        '<div class="history__meta">' + o.date + ' в ' + o.time + ' · ' + o.address + '</div>';
      $historyList.appendChild(li);
    });
  }

  // ===== Лояльность =====

  function updateLoyalty() {
    if (!user) {
      $loyaltyLevel.textContent = "Гость";
      $loyaltyLevel.style.background = "#9fb8d6";
      $loyaltyPoints.textContent = "0";
      $loyaltyBar.style.width = "0%";
      $loyaltyNext.textContent = "Зарегистрируйтесь, чтобы начать копить бонусы.";
      return;
    }

    var level = getLevel(points);
    $loyaltyLevel.textContent = level.name;
    $loyaltyLevel.style.background = level.color;
    $loyaltyPoints.textContent = points.toLocaleString("ru-RU");

    var next = getNextLevel(points);
    if (next) {
      var pct = ((points - level.min) / (next.min - level.min)) * 100;
      $loyaltyBar.style.width = pct + "%";
      $loyaltyNext.textContent = "До уровня «" + next.name + "» осталось " + (next.min - points) + " бонусов.";
    } else {
      $loyaltyBar.style.width = "100%";
      $loyaltyNext.textContent = "Вы достигли максимального уровня! «" + level.name + "» со скидкой " + level.discount + "%.";
    }
  }

  // ===== Модалка профиля =====

  function openAccount() {
    if (!user) {
      $accountModal.querySelector("#accountContent").innerHTML =
        '<p style="text-align:center;color:var(--muted);margin-bottom:24px">Войдите или зарегистрируйтесь</p>' +
        '<form id="loginForm">' +
        '<div class="field"><label for="loginPhone">Телефон</label>' +
        '<input type="tel" id="loginPhone" placeholder="+7 (___) ___-__-__" required /></div>' +
        '<button class="btn btn--primary btn--full" type="submit">Войти по телефону</button>' +
        '</form>';
      $accountModal.querySelector("#loginForm").addEventListener("submit", function (e) {
        e.preventDefault();
        var phone = $accountModal.querySelector("#loginPhone").value.replace(/\D/g, "");
        if (phone.length < 11) { showToast("Введите корректный номер", "error"); return; }
        var profile = getJSON("chistota_profile", null);
        if (profile && profile.phone.replace(/\D/g, "") === phone) {
          user = profile;
          setJSON("chistota_user", user);
          renderAccount();
          updateLoyalty();
          renderHistory();
          closeAccount();
          showToast("С возвращением, " + user.name + "!");
        } else {
          showToast("Пользователь не найден", "error");
        }
      });
    } else {
      var level = getLevel(points);
      var firstLetter = user.name.charAt(0).toUpperCase();
      $accountModal.querySelector("#accountContent").innerHTML =
        '<div class="account__avatar">' + firstLetter + '</div>' +
        '<p class="account__name">' + user.name + '</p>' +
        '<p class="account__meta">' + user.phone + (user.email ? " · " + user.email : "") + '</p>' +
        '<div class="account__row"><span>Уровень</span><b>' + level.name + '</b></div>' +
        '<div class="account__row"><span>Бонусы</span><b>' + points.toLocaleString("ru-RU") + ' бонусов</b></div>' +
        '<div class="account__row"><span>Скидка</span><b>' + level.discount + '%</b></div>' +
        '<div class="account__row"><span>Заявок</span><b>' + orders.length + '</b></div>' +
        '<div style="margin-top:24px">' +
        '<button class="btn btn--outline btn--full" id="logoutBtn" type="button">Выйти</button>' +
        '</div>';

      $accountModal.querySelector("#logoutBtn").addEventListener("click", function () {
        user = null;
        localStorage.removeItem("chistota_user");
        renderAccount();
        updateLoyalty();
        renderHistory();
        closeAccount();
        showToast("Вы вышли из аккаунта");
      });
    }

    $accountModal.removeAttribute("hidden");
  }

  function closeAccount() {
    $accountModal.setAttribute("hidden", "");
  }

  $accountBtn.addEventListener("click", openAccount);
  $accountModal.querySelectorAll("[data-close]").forEach(function (el) {
    el.addEventListener("click", closeAccount);
  });

  // Закрытие по Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeAccount();
  });

  // ===== Бургер-меню =====
  $burger.addEventListener("click", function () {
    $nav.classList.toggle("is-open");
  });

  // Закрытие меню при клике на ссылку
  $nav.querySelectorAll(".nav__link").forEach(function (link) {
    link.addEventListener("click", function () {
      $nav.classList.remove("is-open");
    });
  });

  // ===== Инициализация =====

  function init() {
    renderAccount();
    updateTab("chair");
    updateLoyalty();
    renderHistory();

    // Инициализация 3D после загрузки DOM
    if (window.ThreeViewer) {
      window.ThreeViewer.init("#viewerCanvas");
    } else {
      var vc = $("#viewerCanvas");
      vc.classList.add("viewer__canvas--empty");
      vc.textContent = "3D-просмотр недоступен: не загрузилась библиотека Three.js. Проверьте подключение к интернету.";
    }

    // Сброс бонусов при отладке (раскомментировать для сброса)
    // localStorage.clear(); location.reload();
  }

  // Запуск после DOMContentLoaded
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
