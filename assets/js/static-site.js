(function () {
  "use strict";

  function getSiteRoot() {
    var meta = document.querySelector('meta[name="site-root"]');
    return new URL((meta && meta.content) || "./", window.location.href).href;
  }

  function showNotice(container, message, isError) {
    var existing = container.querySelector(".dd-static-notice");
    if (!existing) {
      existing = document.createElement("div");
      existing.className = "dd-static-notice";
      existing.setAttribute("role", "status");
      existing.setAttribute("aria-live", "polite");
      existing.style.marginTop = "16px";
      existing.style.padding = "14px 16px";
      existing.style.borderRadius = "4px";
      existing.style.fontSize = "15px";
      existing.style.lineHeight = "1.5";
      container.appendChild(existing);
    }
    existing.style.background = isError ? "#fdf2f2" : "#f0f7f4";
    existing.style.border = isError ? "1px solid #e0b4b4" : "1px solid #b7d7c8";
    existing.style.color = isError ? "#7a1f1f" : "#1f4d3a";
    existing.innerHTML = message;
  }

  function initContactForm() {
    var form = document.getElementById("wpforms-form-485");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (typeof form.reportValidity === "function" && !form.reportValidity()) {
        return;
      }

      var hp = form.querySelector('input[name="wpforms[hp]"]');
      if (hp && hp.value.trim() !== "") {
        return;
      }

      var getVal = function (field) {
        var el = form.querySelector('[data-field="' + field + '"]');
        return el ? el.value.trim() : "";
      };

      var payload = {
        name: getVal("name"),
        email: getVal("email"),
        subject: getVal("subject"),
        message: getVal("message"),
      };

      var endpoint = (form.getAttribute("data-form-endpoint") || "").trim();
      var fallbackEmail =
        (form.getAttribute("data-fallback-email") || "").trim() ||
        "dhruv.ahmedabad@gmail.com";
      var btn = form.querySelector('button[type="submit"]');

      if (endpoint) {
        var origText = btn ? btn.textContent : "";
        if (btn) {
          btn.disabled = true;
          btn.textContent = btn.getAttribute("data-alt-text") || "Sending...";
        }
        fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        })
          .then(function (res) {
            if (!res.ok) throw new Error("Request failed");
            form.reset();
            showNotice(
              form,
              "Thank you for reaching out. Your message has been sent.",
              false
            );
          })
          .catch(function () {
            showNotice(
              form,
              'We could not submit your message right now. Please email us directly at <a href="mailto:' +
                fallbackEmail +
                '">' +
                fallbackEmail +
                "</a>.",
              true
            );
          })
          .finally(function () {
            if (btn) {
              btn.disabled = false;
              btn.textContent = origText;
            }
          });
        return;
      }

      var mailSubject = payload.subject || "Website Inquiry - DHRUV";
      var mailBody =
        "Name: " +
        payload.name +
        "\nEmail: " +
        payload.email +
        "\n\nMessage:\n" +
        payload.message;
      var mailtoUrl =
        "mailto:" +
        fallbackEmail +
        "?subject=" +
        encodeURIComponent(mailSubject) +
        "&body=" +
        encodeURIComponent(mailBody);

      showNotice(
        form,
        'Your email app should open with your message ready to send. You can also <a href="' +
          mailtoUrl.replace(/"/g, "&quot;") +
          '">open the draft here</a> or write directly to <a href="mailto:' +
          fallbackEmail +
          '">' +
          fallbackEmail +
          "</a>.",
        false
      );
      window.location.href = mailtoUrl;
    });
  }

  function initSearchForms() {
    var index = window.__SITE_SEARCH_INDEX__;
    if (!Array.isArray(index)) return;
    var root = getSiteRoot();

    document.querySelectorAll("form.ct-search-form").forEach(function (form) {
      var input = form.querySelector('input[type="search"]');
      if (!input) return;

      var resultsBox = document.createElement("div");
      resultsBox.className = "dd-search-results";
      resultsBox.style.marginTop = "16px";
      form.insertAdjacentElement("afterend", resultsBox);

      function render(query) {
        var q = query.trim().toLowerCase();
        resultsBox.innerHTML = "";
        if (!q) return;
        var terms = q.split(/\s+/).filter(Boolean);
        var matches = index.filter(function (item) {
          var hay = (item.title + " " + item.path).toLowerCase();
          return terms.every(function (t) {
            return hay.indexOf(t) !== -1;
          });
        });
        if (matches.length === 0) {
          var empty = document.createElement("p");
          empty.textContent = "No matching pages found.";
          resultsBox.appendChild(empty);
          return;
        }
        var list = document.createElement("ul");
        list.style.listStyle = "none";
        list.style.padding = "0";
        list.style.margin = "0";
        matches.forEach(function (item) {
          var li = document.createElement("li");
          li.style.padding = "8px 0";
          li.style.borderBottom = "1px solid rgba(0,0,0,0.08)";
          var a = document.createElement("a");
          a.href = root + item.path.replace(/^\//, "");
          a.textContent = item.title;
          li.appendChild(a);
          list.appendChild(li);
        });
        resultsBox.appendChild(list);
      }

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        render(input.value);
      });
      input.addEventListener("input", function () {
        render(input.value);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initContactForm();
      initSearchForms();
    });
  } else {
    initContactForm();
    initSearchForms();
  }
})();
