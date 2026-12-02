(function () {
    "use strict";

    var menuToggle = document.querySelector("[data-menu-toggle]");
    var siteNav = document.getElementById("primary-nav");

    if (menuToggle && siteNav) {
        var setMenuState = function (open) {
            menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
            siteNav.classList.toggle("is-open", open);
        };

        menuToggle.addEventListener("click", function () {
            setMenuState(menuToggle.getAttribute("aria-expanded") !== "true");
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
                setMenuState(false);
                menuToggle.focus();
            }
        });
    }

    var form = document.getElementById("investor-form-element");

    if (form) {
        var radios = Array.prototype.slice.call(form.querySelectorAll('input[name="investment"]'));
        var panels = Array.prototype.slice.call(form.querySelectorAll("[data-panel]"));
        var engraving = document.getElementById("engraving");
        var turbineLogo = document.getElementById("turbine-logo");
        var sponsorLogo = document.getElementById("sponsor-logo");
        var amount = document.getElementById("amount");
        var turbineError = document.getElementById("turbine-error");
        var sponsorError = document.getElementById("sponsor-error");
        var status = document.getElementById("form-status");

        var getOption = function () {
            for (var i = 0; i < radios.length; i += 1) {
                if (radios[i].checked) {
                    return radios[i].value;
                }
            }
            return "";
        };

        var showPanel = function () {
            var option = getOption();

            panels.forEach(function (panel) {
                panel.hidden = panel.getAttribute("data-panel") !== option;
            });

            if (sponsorLogo) {
                sponsorLogo.required = option === "sponsor";
            }
            if (amount) {
                amount.required = option === "support";
            }
        };

        var hideErrors = function () {
            if (turbineError) {
                turbineError.hidden = true;
            }
            if (sponsorError) {
                sponsorError.hidden = true;
            }
        };

        radios.forEach(function (radio) {
            radio.addEventListener("change", function () {
                hideErrors();
                showPanel();
            });
        });

        showPanel();

        form.addEventListener("submit", function (event) {
            event.preventDefault();

            var option = getOption();
            var hasText = engraving && engraving.value.trim().length > 0;
            var hasTurbineLogo = turbineLogo && turbineLogo.files.length > 0;
            var hasSponsorLogo = sponsorLogo && sponsorLogo.files.length > 0;
            var valid = true;

            hideErrors();

            if (option === "turbine" && !hasText && !hasTurbineLogo) {
                valid = false;
                turbineError.hidden = false;
                engraving.focus();
            }

            if (option === "sponsor" && !hasSponsorLogo) {
                valid = false;
                sponsorError.hidden = false;
                sponsorLogo.focus();
            }

            if (!valid) {
                return;
            }

            if (status) {
                status.textContent = "Thank you. Your enquiry is recorded and our investor relations team replies within two working days.";
                status.hidden = false;
                status.focus();
            }
        });
    }
}());
