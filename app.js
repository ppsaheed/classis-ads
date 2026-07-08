// app.js - Classis Ads QR Sticker Landing Page Logic

document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const btnBuyNow = document.getElementById("btnBuyNow");
    const phoneNumberInput = document.getElementById("phoneNumber");
    const phoneError = document.getElementById("phoneError");
    
    const paymentModal = document.getElementById("paymentModal");
    const btnModalClose = document.getElementById("btnModalClose");
    const lblLinkedPhone = document.getElementById("lblLinkedPhone");
    const btnUpiPay = document.getElementById("btnUpiPay");
    const upiQrImg = document.getElementById("upiQrImg");
    const qrSpinner = document.getElementById("qrSpinner");

    // Constants
    const UPI_PA = "mercyjacob835@oksbi";
    const MERCHANT_PN = "CLASSIS ADS";
    const AMOUNT = "500";
    const CURRENCY = "INR";

    // Validate phone number (10-digit check)
    function validatePhone(phone) {
        const regex = /^[6-9]\d{9}$/;
        return regex.test(phone);
    }

    // Input formatting (only numbers)
    phoneNumberInput.addEventListener("input", (e) => {
        let value = e.target.value;
        // Strip non-digits
        e.target.value = value.replace(/\D/g, "");
        
        // Hide error message if user starts typing a valid pattern
        if (e.target.value.length === 10 && validatePhone(e.target.value)) {
            phoneError.style.display = "none";
            phoneNumberInput.parentElement.style.borderColor = "var(--whatsapp-green)";
        } else {
            phoneNumberInput.parentElement.style.borderColor = "var(--border-color)";
        }
    });

    // Buy Now CTA Click Handler
    btnBuyNow.addEventListener("click", () => {
        const phoneVal = phoneNumberInput.value.trim();
        
        if (!validatePhone(phoneVal)) {
            phoneError.style.display = "block";
            phoneNumberInput.parentElement.style.borderColor = "#e53e3e";
            phoneNumberInput.focus();
            return;
        }

        phoneError.style.display = "none";
        openPaymentModal(phoneVal);
    });

    // Open Payment Modal
    function openPaymentModal(phone) {
        lblLinkedPhone.innerText = "+91 " + phone;
        
        // Construct dynamic UPI URL: tn parameter holds the reference tracking note (phone number)
        const note = phone;
        const upiUrl = `upi://pay?pa=${encodeURIComponent(UPI_PA)}&pn=${encodeURIComponent(MERCHANT_PN)}&am=${encodeURIComponent(AMOUNT)}&cu=${encodeURIComponent(CURRENCY)}&tn=${encodeURIComponent(note)}`;
        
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
