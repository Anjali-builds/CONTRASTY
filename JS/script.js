
document.addEventListener("DOMContentLoaded", function () {

    // ===== 1. HAMBURGER MENU =====

    const menuToggle = document.getElementById("menuToggle");
    const navigation = document.getElementById("mainNavigation");

    if (menuToggle && navigation) {

        menuToggle.addEventListener("click", function () {

            const isOpen = navigation.classList.toggle("active");

            menuToggle.setAttribute("aria-expanded", isOpen);

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation menu" : "Open navigation menu"
            );

            menuToggle.innerHTML = isOpen
                ? '<i class="fa-solid fa-xmark"></i>'
                : '<i class="fa-solid fa-bars"></i>';

        });

        navigation.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                navigation.classList.remove("active");

                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.setAttribute("aria-label", "Open navigation menu");

                menuToggle.innerHTML =
                    '<i class="fa-solid fa-bars"></i>';

            });

        });
    }


    // ===== 2. GET HTML ELEMENTS =====

    const textColor = document.getElementById("textColor");
    const backgroundColor = document.getElementById("backgroundColor");

    const textHex = document.getElementById("textHex");
    const backgroundHex = document.getElementById("backgroundHex");

    const swapBtn = document.querySelector(".swap-btn");

    const previewBox = document.getElementById("previewBox");
    const previewHeading = document.getElementById("previewHeading");
    const previewDescription = document.getElementById("previewDescription");

    const checkBtn = document.getElementById("checkContrastBtn");

    const ratioDisplay = document.getElementById("contrastRatio");
    const statusBox = document.getElementById("contrastStatus");


    if (
        !textColor || !backgroundColor ||
        !textHex || !backgroundHex ||
        !previewBox || !checkBtn
    ) {
        console.error("Contrasty: Required HTML elements are missing.");
        return;
    }


    // ===== 3. UPDATE PREVIEW =====

    function updatePreview() {

        const text = textColor.value;
        const background = backgroundColor.value;

        textHex.value = text.toUpperCase();
        backgroundHex.value = background.toUpperCase();

        previewBox.style.backgroundColor = background;

        if (previewHeading) {
            previewHeading.style.color = text;
        }

        if (previewDescription) {
            previewDescription.style.color = text;
        }

    }


    // ===== 4. COLOR PICKER TO HEX =====

    textColor.addEventListener("input", function () {

        updatePreview();

    });

    backgroundColor.addEventListener("input", function () {

        updatePreview();

    });


    // ===== 5. HEX TO COLOR PICKER =====

    function updateFromHex(input, picker) {

        const hex = input.value.trim();

        if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {

            picker.value = hex;

            updatePreview();

        }

    }

    textHex.addEventListener("input", function () {

        updateFromHex(textHex, textColor);

    });

    backgroundHex.addEventListener("input", function () {

        updateFromHex(backgroundHex, backgroundColor);

    });


    // ===== 6. SWAP COLORS =====

    if (swapBtn) {

        swapBtn.addEventListener("click", function () {

            const oldText = textColor.value;

            textColor.value = backgroundColor.value;
            backgroundColor.value = oldText;

            updatePreview();

            checkContrast();

        });

    }


    // ===== 7. CALCULATE RELATIVE LUMINANCE =====

    function getLuminance(hex) {

        const rgb = hex.match(/[A-Fa-f0-9]{2}/g);

        const values = rgb.map(function (value) {

            let channel = parseInt(value, 16) / 255;

            return channel <= 0.04045
                ? channel / 12.92
                : Math.pow((channel + 0.055) / 1.055, 2.4);

        });

        return (
            0.2126 * values[0] +
            0.7152 * values[1] +
            0.0722 * values[2]
        );

    }


    // ===== 8. CALCULATE CONTRAST RATIO =====

    function calculateContrast(color1, color2) {

        const lum1 = getLuminance(color1);
        const lum2 = getLuminance(color2);

        const lighter = Math.max(lum1, lum2);
        const darker = Math.min(lum1, lum2);

        return (lighter + 0.05) / (darker + 0.05);

    }


    // ===== 9. UPDATE WCAG CARDS =====

    function updateCard(resultId, passes) {

        const element = document.getElementById(resultId);

        if (!element) return;

        element.textContent = passes ? "PASS" : "FAIL";

        element.classList.toggle("wcag-pass", passes);
        element.classList.toggle("wcag-fail", !passes);

    }


    // ===== 10. UPDATE MAIN CONTRAST STATUS =====

    function updateContrastStatus(ratio) {

        if (!statusBox) return;

        statusBox.classList.remove("pass", "fail");

        if (ratio >= 7) {

            statusBox.classList.add("pass");

            statusBox.innerHTML = `
                <i class="fa-solid fa-circle-check"></i>
                <span>Excellent Contrast</span>
            `;

        } else if (ratio >= 4.5) {

            statusBox.classList.add("pass");

            statusBox.innerHTML = `
                <i class="fa-solid fa-circle-check"></i>
                <span>Good Contrast</span>
            `;

        } else if (ratio >= 3) {

            statusBox.classList.add("fail");

            statusBox.innerHTML = `
                <i class="fa-solid fa-circle-exclamation"></i>
                <span>Suitable for Large Text Only</span>
            `;

        } else {

            statusBox.classList.add("fail");

            statusBox.innerHTML = `
                <i class="fa-solid fa-circle-xmark"></i>
                <span>Poor Contrast</span>
            `;

        }

    }


    // ===== 11. CHECK CONTRAST =====

    function checkContrast() {

        const ratio = calculateContrast(
            textColor.value,
            backgroundColor.value
        );

        if (ratioDisplay) {

            ratioDisplay.textContent =
                ratio.toFixed(2) + ":1";

        }


        // WCAG Requirements

        const aaNormal = ratio >= 4.5;
        const aaaNormal = ratio >= 7;
        const aaLarge = ratio >= 3;
        const aaaLarge = ratio >= 4.5;


        // Update WCAG Cards

        updateCard("aaNormalResult", aaNormal);
        updateCard("aaaNormalResult", aaaNormal);
        updateCard("aaLargeResult", aaLarge);
        updateCard("aaaLargeResult", aaaLarge);


        // Update Main Status

        updateContrastStatus(ratio);

    }


    // ===== 12. CHECK CONTRAST BUTTON =====

    checkBtn.addEventListener("click", function () {

        checkContrast();

    });


    // ===== 13. INITIALIZE TOOL =====

    updatePreview();

    checkContrast();

});



// ===== WCAG GUIDELINES ACCORDION =====

const guidelinesToggle = document.getElementById("guidelinesToggle");

const guidelinesContent = document.getElementById("guidelinesContent");

if (guidelinesToggle && guidelinesContent) {

    guidelinesToggle.addEventListener("click", function () {

        const isOpen =
            guidelinesToggle.getAttribute("aria-expanded") === "true";

        guidelinesToggle.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );

        guidelinesContent.hidden = isOpen;

    });

}
