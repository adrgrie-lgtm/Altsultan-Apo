/*
 * Bestellapp – Al Sultan GmbH
 * HTML, CSS und Vanilla JavaScript. Kein Backend, keine Speicherung.
 *
 * Kontaktadresse aus dem vorhandenen Website-Repository:
 * https://github.com/adrgrie-lgtm/alsultan-website
 */
(function () {
  "use strict";

  var ORDER_EMAIL = "alszltanggesundesbacken@gmail.com";

  var PLACEHOLDER_INITIAL =
    "Noch kein Bestelltext erzeugt.\n\n" +
    "Wählen Sie Produkte und Mengen aus und klicken Sie auf „Bestellung erzeugen“.";
  var PLACEHOLDER_CHANGED =
    "Die Angaben wurden geändert.\n\n" +
    "Bitte erzeugen Sie die Bestellung erneut, damit der Text zu Ihren Eingaben passt.";

  var form = document.getElementById("orderForm");
  var quantityInputs = Array.prototype.slice.call(form.querySelectorAll(".quantity-input"));
  var errorSummary = document.getElementById("errorSummary");
  var output = document.getElementById("orderOutput");
  var resultTitle = document.getElementById("resultTitle");
  var resultBadge = document.getElementById("resultBadge");
  var resultStatus = document.getElementById("resultStatus");
  var copyButton = document.getElementById("copyButton");
  var emailButton = document.getElementById("emailButton");

  var companyInput = document.getElementById("company");
  var contactNameInput = document.getElementById("contactName");
  var emailInput = document.getElementById("email");
  var phoneInput = document.getElementById("phone");
  var addressInput = document.getElementById("deliveryAddress");
  var dateInput = document.getElementById("deliveryDate");
  var timeInput = document.getElementById("deliveryTime");
  var notesInput = document.getElementById("notes");

  /* Der zuletzt erzeugte Text. Leer bedeutet: nicht erzeugt oder veraltet. */
  var generatedText = "";

  /* ----------------------------------------------------------------------
     Hilfsfunktionen
     ---------------------------------------------------------------------- */

  function singleLine(value) {
    return String(value == null ? "" : value).replace(/\s+/g, " ").trim();
  }

  function orNotSpecified(value) {
    var text = singleLine(value);
    return text || "nicht angegeben";
  }

  function pluralUnits(count) {
    return count + " " + (count === 1 ? "Einheit" : "Einheiten");
  }

  function formatDate(isoDate) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
    if (!match) return "";
    return match[3] + "." + match[2] + "." + match[1];
  }

  function isValidDate(isoDate) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
    if (!match) return false;

    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);
    var date = new Date(year, month - 1, day);

    return (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    );
  }

  function parseQuantity(rawValue) {
    var value = String(rawValue == null ? "" : rawValue).trim();

    if (!/^\d+$/.test(value)) return null;

    var number = Number(value);
    if (!Number.isSafeInteger(number) || number < 0) return null;

    return number;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function getFieldErrorElement(input) {
    if (!input.id) return null;
    return document.getElementById(input.id + "-error");
  }

  /* ----------------------------------------------------------------------
     Ergebniszustand
     ---------------------------------------------------------------------- */

  function clearFieldErrors() {
    var invalidFields = form.querySelectorAll('[aria-invalid="true"]');
    Array.prototype.forEach.call(invalidFields, function (field) {
      field.removeAttribute("aria-invalid");
    });

    var errors = form.querySelectorAll(".field-error");
    Array.prototype.forEach.call(errors, function (errorElement) {
      errorElement.textContent = "";
      errorElement.hidden = true;
    });

    errorSummary.textContent = "";
    errorSummary.hidden = true;
  }

  function setFieldError(input, message) {
    input.setAttribute("aria-invalid", "true");
    var errorElement = getFieldErrorElement(input);
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.hidden = false;
    }
  }

  function showErrorSummary(messages) {
    var title = document.createElement("p");
    title.className = "error-summary__title";
    title.textContent = "Die Bestellung konnte nicht erzeugt werden:";

    var list = document.createElement("ul");
    messages.forEach(function (message) {
      var item = document.createElement("li");
      item.textContent = message;
      list.appendChild(item);
    });

    errorSummary.textContent = "";
    errorSummary.appendChild(title);
    errorSummary.appendChild(list);
    errorSummary.hidden = false;
    errorSummary.focus();
  }

  function clearStatus() {
    resultStatus.textContent = "";
    resultStatus.classList.remove("is-error");
  }

  function setStatus(message, isError) {
    resultStatus.textContent = message;
    resultStatus.classList.toggle("is-error", Boolean(isError));
  }

  function invalidateResult(placeholderText) {
    generatedText = "";

    output.textContent = placeholderText;
    output.classList.add("is-placeholder");

    resultBadge.textContent = placeholderText === PLACEHOLDER_CHANGED ? "Nicht aktuell" : "Noch nicht erzeugt";
    resultBadge.classList.remove("is-ready");

    copyButton.disabled = true;

    emailButton.removeAttribute("href");
    emailButton.setAttribute("aria-disabled", "true");
    emailButton.setAttribute("tabindex", "-1");

    clearStatus();
  }

  /* ----------------------------------------------------------------------
     Bestelltext erzeugen
     ---------------------------------------------------------------------- */

  function buildOrderText(selectedProducts, totalUnits) {
    var lines = [
      "BESTELLUNG",
      "==========",
      "",
      "KUNDENDATEN",
      "Betrieb: " + orNotSpecified(companyInput.value),
      "Ansprechpartner: " + orNotSpecified(contactNameInput.value),
      "E-Mail: " + orNotSpecified(emailInput.value),
      "Telefon: " + orNotSpecified(phoneInput.value),
      "",
      "LIEFERUNG",
      "Lieferadresse: " + orNotSpecified(addressInput.value),
      "Lieferdatum: " + (dateInput.value ? formatDate(dateInput.value) : "nicht angegeben"),
      "Gewünschter Lieferzeitraum: " + orNotSpecified(timeInput.value),
      "",
      "PRODUKTE"
    ];

    selectedProducts.forEach(function (item) {
      lines.push(item.quantity + " × " + item.product);
    });

    lines.push("");
    lines.push("Gesamtanzahl: " + pluralUnits(totalUnits));
    lines.push("");
    lines.push("BEMERKUNGEN");

    var notes = notesInput.value.replace(/\r\n/g, "\n").trim();
    lines.push(notes || "Keine");

    return lines.join("\n");
  }

  function buildMailto(text) {
    var company = singleLine(companyInput.value);
    var subject = "Bestellung" + (company ? " – " + company : "") + " – Al Sultan GmbH";

    return (
      "mailto:" +
      ORDER_EMAIL +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(text)
    );
  }

  /* ----------------------------------------------------------------------
     Prüfung
     ---------------------------------------------------------------------- */

  function validateForm() {
    clearFieldErrors();

    var messages = [];
    var selectedProducts = [];
    var totalUnits = 0;
    var totalIsSafe = true;

    quantityInputs.forEach(function (input) {
      var product = input.dataset.product;
      var quantity = parseQuantity(input.value);

      if (quantity === null) {
        var message = "Bitte eine ganze Zahl ab 0 eingeben.";
        setFieldError(input, message);
        messages.push(product + ": " + message);
        return;
      }

      input.value = String(quantity);

      if (quantity > 0) {
        selectedProducts.push({ product: product, quantity: quantity });
        totalUnits += quantity;
        if (!Number.isSafeInteger(totalUnits)) totalIsSafe = false;
      }
    });

    if (selectedProducts.length === 0 && messages.length === 0) {
      messages.push("Bitte wählen Sie mindestens ein Produkt mit einer Menge größer als 0 aus.");
    }

    if (!totalIsSafe) {
      messages.push("Die Gesamtmenge ist zu groß. Bitte kleinere Mengen eingeben.");
    }

    var email = singleLine(emailInput.value);
    if (email !== "" && !isValidEmail(email)) {
      var emailMessage = "Bitte eine gültige E-Mail-Adresse eingeben.";
      setFieldError(emailInput, emailMessage);
      messages.push("E-Mail: " + emailMessage);
    }

    if (dateInput.value !== "" && !isValidDate(dateInput.value)) {
      var dateMessage = "Bitte ein gültiges Lieferdatum eingeben.";
      setFieldError(dateInput, dateMessage);
      messages.push("Lieferdatum: " + dateMessage);
    }

    return {
      valid: messages.length === 0,
      messages: messages,
      selectedProducts: selectedProducts,
      totalUnits: totalUnits
    };
  }

  function handleSubmit(event) {
    event.preventDefault();

    var result = validateForm();

    if (!result.valid) {
      invalidateResult(PLACEHOLDER_INITIAL);
      showErrorSummary(result.messages);
      return;
    }

    var text = buildOrderText(result.selectedProducts, result.totalUnits);
    generatedText = text;

    output.textContent = text;
    output.classList.remove("is-placeholder");

    resultBadge.textContent = "Erzeugt";
    resultBadge.classList.add("is-ready");

    copyButton.disabled = false;

    emailButton.href = buildMailto(text);
    emailButton.setAttribute("aria-disabled", "false");
    emailButton.removeAttribute("tabindex");

    setStatus("Bestelltext erzeugt: " + pluralUnits(result.totalUnits) + ".", false);

    resultTitle.focus({ preventScroll: true });
    resultTitle.scrollIntoView({ block: "start" });
  }

  function handleFormChange() {
    clearFieldErrors();

    if (generatedText !== "") {
      invalidateResult(PLACEHOLDER_CHANGED);
    }
  }

  /* ----------------------------------------------------------------------
     Kopieren
     ---------------------------------------------------------------------- */

  function copyWithFallback(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    document.body.appendChild(area);

    var previousFocus = document.activeElement;
    area.focus();
    area.select();

    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    document.body.removeChild(area);

    if (previousFocus && typeof previousFocus.focus === "function") {
      previousFocus.focus();
    }

    return copied;
  }

  function selectOutputText() {
    var range = document.createRange();
    range.selectNodeContents(output);

    var selection = window.getSelection();
    if (!selection) return;

    selection.removeAllRanges();
    selection.addRange(range);
    output.focus();
  }

  async function handleCopy() {
    if (generatedText === "") return;

    var textToCopy = generatedText;
    var copied = false;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }

    if (generatedText !== textToCopy) return;

    if (!copied) {
      copied = copyWithFallback(textToCopy);
    }

    if (copied) {
      setStatus("Bestelltext kopiert.", false);
    } else {
      setStatus("Kopieren nicht möglich. Bitte den Text markieren und manuell kopieren.", true);
      selectOutputText();
    }
  }

  /* ----------------------------------------------------------------------
     Start
     ---------------------------------------------------------------------- */

  form.addEventListener("submit", handleSubmit);
  form.addEventListener("input", handleFormChange);
  form.addEventListener("change", handleFormChange);
  copyButton.addEventListener("click", handleCopy);

  invalidateResult(PLACEHOLDER_INITIAL);
})();
