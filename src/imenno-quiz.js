(() => {
  "use strict";

  const root = document.querySelector("#demo");
  const demo = window.imennoQuizDemo;
  if (!root || !demo) return;

  const find = id => root.querySelector("#" + id);
  const scenarioButtons = Array.from(root.querySelectorAll("[data-quiz-scenario]"));
  const panels = Array.from(root.querySelectorAll("[data-quiz-step]"));
  const progress = find("quiz-progress");
  const questions = find("quiz-questions");
  const clues = find("quiz-clues");
  const history = find("quiz-history");
  const intro = find("quiz-intro");
  const position = find("quiz-position");
  const clueTitle = find("quiz-clue-title");
  const revise = find("quiz-revise");
  const copy = find("quiz-copy");
  const copyStatus = find("quiz-copy-status");
  const manual = find("quiz-manual");
  const manualText = find("quiz-copy-text");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const storyCopy = {
    close: ["Маша любит читать. Книги ей уже дарили.", "Где Маша обычно читает?"],
    colleague: ["Коллега любит кофе. Кружку ей уже дарили.", "Что вы знаете о коллеге?"],
  };
  const animateIn = target => {
    if (reduced.matches || !target?.animate) return;
    target.animate([{ opacity: 0.45, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }],
      { duration: 280, easing: "cubic-bezier(.22,.7,.23,1)" });
  };
  const back = find("quiz-back");
  const next = find("quiz-next");
  const result = find("quiz-result");
  const resultContent = find("quiz-result-content");
  const resultDetails = find("quiz-result-details");
  const match = find("quiz-match");
  const empty = find("quiz-empty");
  const edit = find("quiz-edit");
  const replace = find("quiz-replace");
  const status = find("quiz-status");
  const photo = find("quiz-photo");
  const scenePhoto = find("quiz-scene-photo");
  const resultTitle = find("quiz-result-title");
  const emptyTitle = find("quiz-empty-title");
  const resultPrice = find("quiz-result-price");
  const fit = find("quiz-fit");
  const occasionReason = find("quiz-occasion-reason");
  const budgetReason = find("quiz-budget-reason");
  const excludedRow = find("quiz-excluded-row");
  const excluded = find("quiz-excluded");
  const check = find("quiz-check");
  const imageScript = find("quiz-image-data") || document.getElementById("quiz-image-data");
  const images = JSON.parse(imageScript?.textContent || "{}");
  const [readingPhoto, coffeePhoto] = Array.from(
    document.querySelectorAll("#situations .situation-image"),
    image => image.getAttribute("src"),
  );
  const narrowScene = matchMedia("(max-width: 760px)");
  const stepPhotos = {
    close: [readingPhoto, images.sleeve, images.light, images.stand],
    colleague: [coffeePhoto, images.voucher, images.drip, images.chocolate],
  };
  const money = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const list = new Intl.ListFormat("ru-RU", { style: "long", type: "conjunction" });
  const nextLabel = next.textContent.trim() || "Дальше";
  const chosenScenario = scenarioButtons.find(button => button.getAttribute("aria-pressed") === "true");
  const lastStep = panels.length - 1;
  const requiredAnswers = ["clue", "occasion", "budget"];
  const states = Object.fromEntries(Object.keys(demo.scenarios).map(key => [
    key,
    { step: 0, clue: "", occasion: "", budget: 0, excluded: new Set() },
  ]));

  let scenarioKey = chosenScenario?.dataset.quizScenario || scenarioButtons[0].dataset.quizScenario;
  let activeGift;

  function getState() {
    return states[scenarioKey];
  }

  function getScenario() {
    return demo.scenarios[scenarioKey];
  }

  function makeOption(name, value, label, type) {
    const option = document.createElement("label");
    const input = document.createElement("input");
    const text = document.createElement("span");
    option.className = "quiz-option";
    input.name = name;
    input.value = value;
    input.type = type;
    text.textContent = label;
    option.append(input, text);
    return option;
  }

  function renderChoices() {
    const scenario = getScenario();
    clues.replaceChildren(...scenario.clues.map(({ id, label }) =>
      makeOption("quiz-clue", id, label, "radio")
    ));
    history.replaceChildren(...scenario.gifts.map(({ id, historyLabel }) =>
      makeOption("quiz-history", id, historyLabel, "checkbox")
    ));
    [intro.textContent, clueTitle.textContent] = storyCopy[scenarioKey];
  }

  function syncAnswers() {
    const state = getState();
    for (const input of questions.querySelectorAll('input[type="radio"], input[type="checkbox"]')) {
      switch (input.name) {
        case "quiz-clue":
          input.checked = input.value === state.clue;
          break;
        case "quiz-occasion":
          input.checked = input.value === state.occasion;
          break;
        case "quiz-budget":
          input.checked = Number(input.value) === state.budget;
          break;
        case "quiz-history":
          input.checked = state.excluded.has(input.value);
          break;
      }
    }
  }

  function currentStepHasAnswer(state) {
    // History is optional. Each earlier answer unlocks just its own next step.
    return requiredAnswers.every((field, index) => index > state.step || Boolean(state[field]));
  }

  function updateControls() {
    const state = getState();
    back.hidden = state.step === 0;
    next.disabled = !currentStepHasAnswer(state);
    next.textContent = state.step === lastStep ? "Показать подарок" : nextLabel;
  }

  function updateProgress() {
    const { step } = getState();
    position.textContent = "Шаг " + (step + 1) + " из " + panels.length;
    progress.style.setProperty("--progress", (step + 1) / panels.length);
    status.textContent = scenarioButtons.find(b => b.dataset.quizScenario === scenarioKey).textContent.trim() + ". " + position.textContent + ".";
  }

  function renderQuestion({ moveFocus = false } = {}) {
    const { step } = getState();
    // Keep the full story photo in the wide, shallow mobile frame.
    const visual = stepPhotos[scenarioKey]?.[narrowScene.matches ? 0 : step];
    if (scenePhoto && visual && scenePhoto.getAttribute("src") !== visual) {
      scenePhoto.src = visual;
      animateIn(scenePhoto);
    }
    for (const panel of panels) {
      const inactive = Number(panel.dataset.quizStep) !== step;
      panel.hidden = inactive;
      panel.inert = inactive;
    }
    syncAnswers();
    updateControls();
    updateProgress();
    if (moveFocus) {
      const panel = panels.find(question => Number(question.dataset.quizStep) === step);
      const heading = panel?.querySelector("[data-quiz-heading]");
      heading?.focus({ preventScroll: true });
      if (heading?.getBoundingClientRect().top < 0) heading.scrollIntoView({ block: "center" });
      animateIn(panel);
    }
  }

  function writeExcluded(scenario, state) {
    const notes = [];
    if (scenario.baselineHistory) notes.push(scenario.baselineHistory);
    const titles = scenario.gifts
      .filter(gift => state.excluded.has(gift.id))
      .map(gift => "«" + gift.historyLabel + "»");
    if (titles.length) notes.push("Из подбора убрали " + list.format(titles) + ".");
    excluded.textContent = notes.join(" ");
    excludedRow.hidden = notes.length === 0;
  }

  function renderResult() {
    const state = getState();
    const scenario = getScenario();
    const answers = {
      clue: state.clue,
      occasion: state.occasion,
      budget: state.budget,
      excluded: Array.from(state.excluded),
    };
    activeGift = demo.rank(scenarioKey, answers)[0];
    match.hidden = !activeGift;
    empty.hidden = Boolean(activeGift);
    replace.hidden = !activeGift;
    copy.hidden = !activeGift;
    revise.hidden = Boolean(activeGift);
    manual.hidden = true;
    manualText.value = "";
    copyStatus.textContent = "";
    copy.textContent = "Скопировать идею";
    resultDetails.open = false;
    if (!activeGift) {
      find("quiz-dialog-title").textContent = "Результат подбора";
      const higherBudget = demo.rank(scenarioKey, { ...answers, budget: 3000 })[0];
      const everyoneExcluded = state.excluded.size === scenario.gifts.length;
      find("quiz-empty-reason").textContent = higherBudget
        ? "В этом бюджете подходящие варианты закончились. Если изменить лимит, можно рассмотреть ещё один подарок за " + money.format(higherBudget.price) + "."
        : everyoneExcluded
          ? "Все подарки в этой истории уже отмечены. Проверьте список или выберите другую историю."
          : "Оставшиеся идеи не подходят к выбранной привычке. Проверьте прошлые подарки или измените первый ответ.";
      revise.dataset.step = String(higherBudget ? requiredAnswers.indexOf("budget") : lastStep);
      revise.textContent = higherBudget ? "Изменить бюджет" : "Проверить отметки";
      return;
    }
    find("quiz-dialog-title").textContent = scenarioKey === "close" ? "Идея для Маши" : "Идея для коллеги";

    const image = images[activeGift.photo];
    photo.hidden = !image;
    if (image) photo.src = image;
    else photo.removeAttribute("src");
    photo.alt = activeGift.alt;
    resultTitle.textContent = activeGift.title;
    resultPrice.textContent = money.format(activeGift.price);
    fit.textContent = activeGift.fit[state.clue].text;
    occasionReason.textContent = activeGift.occasions[state.occasion].text;
    const preferred = demo.rank(scenarioKey, {
      ...answers,
      budget: Math.max(...scenario.gifts.map(gift => gift.price)),
    })[0];
    const tradeoff = preferred?.price > state.budget
      ? " «" + preferred.title + "» выходит за этот лимит."
      : "";
    budgetReason.textContent = "Укладывается в лимит до " + money.format(state.budget) + "." + tradeoff;
    writeExcluded(scenario, state);
    check.textContent = activeGift.check;
  }

  function focusResult() {
    resultContent.scrollTop = 0;
    const heading = activeGift ? resultTitle : emptyTitle;
    heading.focus({ preventScroll: true });
  }

  function openResult() {
    renderResult();
    resultDetails.open = false;
    result.returnValue = "";
    result.showModal();
    focusResult();
    if (activeGift) {
      result.dispatchEvent(new CustomEvent("imenno:quiz-celebrate", { bubbles: true }));
    }
  }

  function changeScenario(button) {
    const key = button.dataset.quizScenario;
    if (result.open || scenarioKey === key || !states[key]) return;
    scenarioKey = key;
    for (const choice of scenarioButtons) choice.setAttribute("aria-pressed", String(choice === button));
    renderChoices();
    renderQuestion();
    animateIn(questions);
  }

  function advance() {
    const state = getState();
    if (result.open || !currentStepHasAnswer(state)) return;
    if (state.step === lastStep) {
      openResult();
      return;
    }
    state.step += 1;
    renderQuestion({ moveFocus: true });
  }

  questions.addEventListener("change", event => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const state = getState();
    switch (input.name) {
      case "quiz-clue":
        state.clue = input.value;
        break;
      case "quiz-occasion":
        state.occasion = input.value;
        break;
      case "quiz-budget":
        state.budget = Number(input.value);
        break;
      case "quiz-history":
        if (input.checked) state.excluded.add(input.value);
        else state.excluded.delete(input.value);
        break;
      default:
        return;
    }
    updateControls();
  });

  for (const button of scenarioButtons) button.addEventListener("click", () => changeScenario(button));
  for (const link of document.querySelectorAll("[data-story]")) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const chosen = scenarioButtons.find(button => button.dataset.quizScenario === link.dataset.story);
      if (!chosen) return;
      changeScenario(chosen);
      getState().step = 0;
      renderQuestion();
    });
  }

  // Each comparison uses the same ranking and data as the full quiz.
  const compareButtons = Array.from(document.querySelectorAll("[data-compare]"));
  const comparePhoto = document.getElementById("compare-image");
  function compare(choice, animate = true) {
    const clue = choice.dataset.compare;
    const gift = demo.rank("colleague", {clue, occasion: "birthday", budget: 3000, excluded: []})[0];
    if (!gift) return;
    for (const button of compareButtons) button.setAttribute("aria-pressed", String(button === choice));
    comparePhoto.src = images[gift.photo];
    comparePhoto.alt = gift.alt;
    document.getElementById("compare-name").textContent = gift.title;
    document.getElementById("compare-price").textContent = "≈ " + money.format(gift.price);
    document.getElementById("compare-reason").textContent = gift.fit[clue].text;
    if (animate) {
      animateIn(comparePhoto);
      animateIn(document.querySelector(".compare-result figcaption"));
    }
  }
  for (const button of compareButtons) button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") !== "true") compare(button);
  });
  if (compareButtons.length) compare(compareButtons[0], false);

  next.addEventListener("click", event => {
    event.preventDefault();
    advance();
  });
  back.addEventListener("click", event => {
    event.preventDefault();
    const state = getState();
    if (result.open || state.step === 0) return;
    state.step -= 1;
    renderQuestion({ moveFocus: true });
  });
  edit.addEventListener("click", event => {
    event.preventDefault();
    if (result.open) result.close("edit");
  });
  revise.addEventListener("click", () => result.close("revise"));
  copy.addEventListener("click", async () => {
    const selected = activeGift;
    if (!selected) return;
    const text = selected.title + " · ≈ " + money.format(selected.price) + "\n" + selected.fit[getState().clue].text;
    try {
      await navigator.clipboard.writeText(text);
      if (!result.open || selected !== activeGift) return;
      copy.textContent = "Скопировано";
      copyStatus.textContent = "Идея скопирована в буфер обмена.";
    } catch {
      if (!result.open || selected !== activeGift) return;
      manual.hidden = false;
      manualText.value = text;
      manualText.focus();
      manualText.select();
      manualText.scrollIntoView({ block: "nearest" });
    }
  });
  replace.addEventListener("click", event => {
    event.preventDefault();
    if (!result.open || !activeGift) return;
    result.dispatchEvent(new CustomEvent("imenno:quiz-clear", { bubbles: true }));
    getState().excluded.add(activeGift.id);
    syncAnswers();
    renderResult();
    focusResult();
    if (activeGift) animateIn(match);
  });
  result.addEventListener("close", () => {
    result.dispatchEvent(new CustomEvent("imenno:quiz-clear", { bubbles: true }));
    if (result.returnValue === "edit" || result.returnValue === "revise") {
      getState().step = result.returnValue === "edit" ? 0 : Number(revise.dataset.step);
      renderQuestion({ moveFocus: true });
    } else {
      next.focus({ preventScroll: true });
    }
  });

  narrowScene.addEventListener("change", () => renderQuestion());
  resultTitle.tabIndex = -1;
  emptyTitle.tabIndex = -1;
  renderChoices();
  renderQuestion();
})();
