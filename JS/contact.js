document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contact-form");
  if (!form) {
    return;
  }

  const nameField = document.getElementById("contact-name");
  const emailField = document.getElementById("contact-email");
  const phoneField = document.getElementById("contact-phone");
  const subjectField = document.getElementById("contact-subject");
  const messageField = document.getElementById("contact-message");
  const honeypot = document.getElementById("contact-website");
  const ratingFieldset = document.getElementById("contact-rating-fieldset");
  const messageCount = document.getElementById("contact-message-count");
  const submitButton = form.querySelector(".contact-submit");
  const successPanel = document.getElementById("contact-success");
  const successMessage = document.getElementById("contact-success-message");
  const anotherButton = document.querySelector(".contact-another-button");
  const storageError = document.getElementById("contact-storage-error");

  const fields = [
    { element: nameField, errorId: "contact-name-error" },
    { element: emailField, errorId: "contact-email-error" },
    { element: phoneField, errorId: "contact-phone-error" },
    { element: subjectField, errorId: "contact-subject-error" },
    { element: messageField, errorId: "contact-message-error" }
  ];

  function updateMessageCount() {
    messageCount.textContent = messageField.value.length + " / 500 characters";
  }

  function updateRatingVisibility() {
    ratingFieldset.hidden = subjectField.value !== "Feedback";
    if (ratingFieldset.hidden) {
      const selectedRating = ratingFieldset.querySelector('input[name="contact-rating"]:checked');
      if (selectedRating) {
        selectedRating.checked = false;
      }
    }
  }

  function setFieldError(field, errorId, message) {
    const errorElement = document.getElementById(errorId);
    field.setCustomValidity(message);
    field.classList.toggle("is-invalid", Boolean(message));
    field.setAttribute("aria-invalid", String(Boolean(message)));
    errorElement.textContent = message;
    errorElement.hidden = !message;
  }

  function validateFields(trimFields) {
    if (trimFields) {
      nameField.value = nameField.value.trim();
      emailField.value = emailField.value.trim();
      phoneField.value = phoneField.value.trim();
      messageField.value = messageField.value.trim();
    }

    fields.forEach(function (item) {
      item.element.setCustomValidity("");
    });

    const messages = new Map();
    if (!nameField.value) {
      messages.set(nameField, "Please enter your full name.");
    } else if (nameField.value.trim().length < 2 || nameField.value.trim().length > 60) {
      messages.set(nameField, "Your name must be between 2 and 60 characters.");
    }

    if (!emailField.value) {
      messages.set(emailField, "Please enter your email address.");
    } else if (!emailField.checkValidity()) {
      messages.set(emailField, "Please enter a valid email address.");
    }

    if (phoneField.value && !/^[0-9+ ]{10,15}$/.test(phoneField.value)) {
      messages.set(phoneField, "Use 10 to 15 digits, spaces, or plus signs.");
    }

    if (!subjectField.value) {
      messages.set(subjectField, "Please choose a subject.");
    }

    if (!messageField.value) {
      messages.set(messageField, "Please enter a message.");
    } else if (messageField.value.trim().length < 10 || messageField.value.trim().length > 500) {
      messages.set(messageField, "Your message must be between 10 and 500 characters.");
    }

    fields.forEach(function (item) {
      setFieldError(item.element, item.errorId, messages.get(item.element) || "");
    });

    updateMessageCount();
    return form.checkValidity();
  }

  function updateVisibleErrors() {
    if (form.classList.contains("was-validated")) {
      validateFields(false);
    }
  }

  subjectField.addEventListener("change", updateRatingVisibility);
  messageField.addEventListener("input", function () {
    updateMessageCount();
    updateVisibleErrors();
  });
  fields.forEach(function (item) {
    if (item.element !== messageField) {
      item.element.addEventListener("input", updateVisibleErrors);
      item.element.addEventListener("change", updateVisibleErrors);
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (honeypot.value.trim()) {
      return;
    }

    form.classList.add("was-validated");
    storageError.hidden = true;

    if (!validateFields(true)) {
      const firstInvalid = fields.find(function (item) {
        return !item.element.checkValidity();
      });
      if (firstInvalid) {
        firstInvalid.element.focus();
      }
      return;
    }

    submitButton.disabled = true;
    const selectedRating = form.querySelector('input[name="contact-rating"]:checked');
    const message = {
      name: nameField.value,
      email: emailField.value,
      phone: phoneField.value,
      subject: subjectField.value,
      message: messageField.value,
      rating: selectedRating ? Number(selectedRating.value) : null,
      submittedAt: new Date().toISOString()
    };

    try {
      // Messages are stored only in this browser; no email is sent.
      const stored = localStorage.getItem("contactMessages");
      const messages = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(messages)) {
        throw new TypeError("Saved contact messages are not an array.");
      }
      messages.push(message);
      localStorage.setItem("contactMessages", JSON.stringify(messages.slice(-50)));
    } catch {
      storageError.textContent = "Your browser could not save this message. Check its local storage settings and try again.";
      storageError.hidden = false;
      storageError.focus();
      submitButton.disabled = false;
      return;
    }

    const firstName = nameField.value.split(/\s+/)[0];
    successMessage.textContent = "Thank you, " + firstName + ". Your message has been received.";
    form.hidden = true;
    successPanel.hidden = false;
    successPanel.focus();
  });

  form.addEventListener("reset", function () {
    submitButton.disabled = false;
    window.setTimeout(function () {
      form.classList.remove("was-validated");
      fields.forEach(function (item) {
        item.element.setCustomValidity("");
        item.element.classList.remove("is-invalid");
        item.element.setAttribute("aria-invalid", "false");
        const errorElement = document.getElementById(item.errorId);
        errorElement.textContent = "";
        errorElement.hidden = true;
      });
      storageError.textContent = "";
      storageError.hidden = true;
      updateRatingVisibility();
      updateMessageCount();
    }, 0);
  });

  anotherButton.addEventListener("click", function () {
    successPanel.hidden = true;
    form.hidden = false;
    form.reset();
    window.setTimeout(function () {
      nameField.focus();
    }, 0);
  });

  updateRatingVisibility();
  updateMessageCount();
});
