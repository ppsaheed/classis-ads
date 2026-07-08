// app.js - Classis Ads QR Sticker Landing Page Logic

document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const btnBuyNow = document.getElementById("btnBuyNow");
    const phoneNumberInput = document.getElementById("phoneNumber");
    const phoneError = document.getElementById("phoneError");
    
    const stickerQtyInput = document.getElementById("stickerQty");
    const qtyError = document.getElementById("qtyError");
    
    const summaryStickerText = document.getElementById("summaryStickerText");
    const summaryStickerCost = document.getElementById("summaryStickerCost");
    const summaryTotalCost = document.getElementById("summaryTotalCost");
    const btnCostText = document.getElementById("btnCostText");
    const subCtaText = document.getElementById("subCtaText");
    
    const paymentModal = document.getElementById("paymentModal");
    const btnModalClose = document.getElementById("btnModalClose");
    const lblLinkedPhone = document.getElementById("lblLinkedPhone");
    const modalPaymentAmount = document.getElementById("modalPaymentAmount");
    const btnUpiPay = document.getElementById("btnUpiPay");
    const upiQrImg = document.getElementById("upiQrImg");
    const qrSpinner = document.getElementById("qrSpinner");

    // Constants
    const UPI_PA = "mercyjacob835@oksbi";
    const MERCHANT_PN = "CLASSIS ADS";
    const CURRENCY = "INR";
    const PRICE_PER_STICKER = 1;

    // Validate phone number (10-digit check)
    function validatePhone(phone) {
        const regex = /^[6-9]\d{9}$/;
        return regex.test(phone);
    }

    // Validate quantity (min 500 check)
    function validateQuantity(qty) {
        const qtyVal = parseInt(qty, 10);
        return !isNaN(qtyVal) && qtyVal >= 500;
    }

    // Update prices in real-time
    function updatePrices() {
        const qtyVal = parseInt(stickerQtyInput.value, 10);
        if (validateQuantity(qtyVal)) {
            const cost = qtyVal * PRICE_PER_STICKER;
            summaryStickerText.innerText = `${qtyVal} Stickers x ₹${PRICE_PER_STICKER}`;
            summaryStickerCost.innerText = `₹${cost.toFixed(2)}`;
            summaryTotalCost.innerText = `₹${cost.toFixed(2)}`;
            btnCostText.innerText = `₹${cost}`;
            subCtaText.innerText = `${qtyVal} Stickers = ₹${cost} Only`;
            
            qtyError.style.display = "none";
            stickerQtyInput.parentElement.style.borderColor = "var(--border-color)";
        } else {
            qtyError.style.display = "block";
            stickerQtyInput.parentElement.style.borderColor = "#e53e3e";
        }
    }

    // Input formatting for phone (only numbers)
    phoneNumberInput.addEventListener("input", (e) => {
        let value = e.target.value;
        e.target.value = value.replace(/\D/g, "");
        
        if (e.target.value.length === 10 && validatePhone(e.target.value)) {
            phoneError.style.display = "none";
            phoneNumberInput.parentElement.style.borderColor = "var(--whatsapp-green)";
        } else {
            phoneNumberInput.parentElement.style.borderColor = "var(--border-color)";
        }
    });

    // Event listener for quantity changes
    stickerQtyInput.addEventListener("input", updatePrices);
    stickerQtyInput.addEventListener("change", () => {
        // Enforce min value on change
        let qtyVal = parseInt(stickerQtyInput.value, 10);
        if (isNaN(qtyVal) || qtyVal < 500) {
            stickerQtyInput.value = 500;
            updatePrices();
        }
    });

    // Buy Now CTA Click Handler
    btnBuyNow.addEventListener("click", () => {
        const phoneVal = phoneNumberInput.value.trim();
        const qtyVal = parseInt(stickerQtyInput.value, 10);
        
        let hasError = false;

        if (!validatePhone(phoneVal)) {
            phoneError.style.display = "block";
            phoneNumberInput.parentElement.style.borderColor = "#e53e3e";
            phoneNumberInput.focus();
            hasError = true;
        } else {
            phoneError.style.display = "none";
        }

        if (!validateQuantity(qtyVal)) {
            qtyError.style.display = "block";
            stickerQtyInput.parentElement.style.borderColor = "#e53e3e";
            if (!hasError) {
                stickerQtyInput.focus();
            }
            hasError = true;
        } else {
            qtyError.style.display = "none";
        }

        if (hasError) return;

        openPaymentModal(phoneVal, qtyVal);
    });

    // Open Payment Modal
    function openPaymentModal(phone, quantity) {
        lblLinkedPhone.innerText = "+91 " + phone;
        
        const cost = quantity * PRICE_PER_STICKER;
        modalPaymentAmount.innerText = `₹${cost}`;
        
        // Encrypt the phone number using AES before sending it as the UPI transaction note (tn)
        const secretKey = "ClassisAdsSecretKey";
        const encryptedPhone = CryptoJS.AES.encrypt(phone, secretKey).toString();
        
        // Construct dynamic UPI URL with the dynamic quantity/cost and reference note
        const upiUrl = `upi://pay?pa=${encodeURIComponent(UPI_PA)}&pn=${encodeURIComponent(MERCHANT_PN)}&am=${encodeURIComponent(cost)}&cu=${encodeURIComponent(CURRENCY)}&tn=${encodeURIComponent(encryptedPhone)}`;
        
        // Set Mobile Tap-to-Pay URL
        btnUpiPay.href = upiUrl;
        
        // Show spinner before fetching QR code
        qrSpinner.style.display = "flex";
        upiQrImg.style.opacity = "0.1";
        
        // Generate QR code using public QR Server API
        const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=10&data=${encodeURIComponent(upiUrl)}`;
        
        upiQrImg.src = qrApiUrl;
        
        upiQrImg.onload = () => {
            qrSpinner.style.display = "none";
            upiQrImg.style.opacity = "1";
        };

        upiQrImg.onerror = () => {
            qrSpinner.innerHTML = '<span style="font-size:12px; color:#e53e3e; text-align:center; padding:10px;">Failed to load QR code. Please try again.</span>';
        };

        // Show Modal
        paymentModal.style.display = "flex";
    }

    // Close Modal Handler
    function closeModal() {
        paymentModal.style.display = "none";
        upiQrImg.src = ""; // Clear src to avoid flicker on reopen
    }

    btnModalClose.addEventListener("click", closeModal);
    
    // Close modal if user clicks outside the modal card
    paymentModal.addEventListener("click", (e) => {
        if (e.target === paymentModal) {
            closeModal();
        }
    });
});
