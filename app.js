// app.js - Complete JavaScript for Extreme Cleaning Service

// DOM Elements
const estimatedPriceElement = document.getElementById('estimatedPrice');
const bookingForm = document.getElementById('bookingForm');
const mobileMenu = document.querySelector('.mobile-menu');
const navLinks = document.querySelector('.nav-links');
const faqQuestions = document.querySelectorAll('.faq-question');

// Price calculation variables
let basePrice = 50; // Default for Studio/1 Bedroom
let bathroomPrice = 0;
let packagePrice = 0;
let serviceModePrice = 0;
let addonsPrice = 0;
let hourlyRate = 25;
let isHourly = false;

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    initializePriceCalculator();
    setupEventListeners();
    setupMobileMenu();
    setupFAQAccordion();
    setupSmoothScrolling();
    setupStickyHeader();
});

// Price Calculator Initialization
function initializePriceCalculator() {
    // Set default property selection (Studio/1 Bedroom)
    const firstProperty = document.querySelector('.property-option');
    if (firstProperty) {
        firstProperty.classList.add('selected');
        basePrice = parseInt(firstProperty.dataset.price);
        updatePrice();
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Property type selection
    const propertyOptions = document.querySelectorAll('.property-option');
    propertyOptions.forEach(option => {
        option.addEventListener('click', function() {
            propertyOptions.forEach(opt => {
                opt.classList.remove('selected');
                opt.querySelector('.checkmark').textContent = '';
            });
            this.classList.add('selected');
            this.querySelector('.checkmark').textContent = '✓';
            basePrice = parseInt(this.dataset.price);
            updatePrice();
        });
    });

    // Service mode selection
    document.querySelectorAll('input[name="serviceMode"]').forEach(radio => {
        radio.addEventListener('change', function() {
            serviceModePrice = parseInt(this.dataset.price) || 0;
            isHourly = this.id === 'hourlyBased';
            updatePrice();
        });
    });

    // Package type selection
    document.querySelectorAll('input[name="packageType"]').forEach(radio => {
        radio.addEventListener('change', function() {
            packagePrice = parseInt(this.dataset.price) || 0;
            updatePrice();
        });
    });

    // Bathroom selection
    document.querySelectorAll('input[name="bathroom"]').forEach(radio => {
        radio.addEventListener('change', function() {
            bathroomPrice = parseInt(this.dataset.price) || 0;
            updatePrice();
        });
    });

    // Add-ons selection
    document.querySelectorAll('input[name="addons"]').forEach(checkbox => {
        checkbox.addEventListener('change', updatePrice);
    });

    // Date input - set minimum date to today
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
}

// Update Price Display
function updatePrice() {
    addonsPrice = 0;
    document.querySelectorAll('input[name="addons"]:checked').forEach(checkbox => {
        addonsPrice += parseInt(checkbox.dataset.price) || 0;
    });

    let totalPrice;
    if (isHourly) {
        totalPrice = hourlyRate + bathroomPrice + packagePrice + addonsPrice;
        estimatedPriceElement.textContent = `ESTIMATED PRICE €${totalPrice} (€${hourlyRate}/hour)`;
    } else {
        totalPrice = basePrice + bathroomPrice + packagePrice + addonsPrice;
        estimatedPriceElement.textContent = `ESTIMATED PRICE €${totalPrice}`;
    }
}

// Form Submission
if (bookingForm) {
    bookingForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        try {
            // Get form values
            const formData = {
                serviceMode: document.querySelector('input[name="serviceMode"]:checked')?.value || 'Not selected',
                packageType: document.querySelector('input[name="packageType"]:checked')?.value || 'Not selected',
                propertyType: document.querySelector('.property-option.selected')?.dataset.value || 'Not selected',
                bathroom: document.querySelector('input[name="bathroom"]:checked')?.value || 'Not selected',
                addons: Array.from(document.querySelectorAll('input[name="addons"]:checked'))
                    .map(cb => cb.value).join(', ') || 'None',
                date: document.getElementById('date')?.value || 'Not provided',
                dateTime: document.getElementById('dateTime')?.value || 'Not provided',
                address: document.getElementById('address')?.value || 'Not provided',
                extraComment: document.getElementById('extraComment')?.value || 'None',
                name: document.getElementById('name')?.value || 'Not provided',
                phone: document.getElementById('phone')?.value || 'Not provided',
                email: document.getElementById('email')?.value || 'Not provided'
            };

            // Calculate final price
            let additionalCharges = bathroomPrice + packagePrice + addonsPrice;
            let finalPrice = isHourly ? (hourlyRate + additionalCharges) : (basePrice + additionalCharges);

            let priceMessage = isHourly
                ? `Hourly Rate: €${hourlyRate}/hour (minimum 1 hour)\nAdditional Charges: €${additionalCharges}\nEstimated Total: €${finalPrice}`
                : `Total Price: €${finalPrice}`;

            // Create WhatsApp message
            let message = `*New Cleaning Booking Request*\n\n` +
                `*Service Mode:* ${formData.serviceMode}\n` +
                `*Package Type:* ${formData.packageType}\n` +
                `*Property Type:* ${formData.propertyType}\n` +
                `*Bathroom Cleaning:* ${formData.bathroom}\n` +
                `*Add-ons:* ${formData.addons}\n` +
                `*Date:* ${formData.date}\n` +
                `*Preferred Time:* ${formData.dateTime}\n` +
                `*Address:* ${formData.address}\n` +
                `*Special Instructions:* ${formData.extraComment}\n\n` +
                `*Client Information*\n` +
                `Name: ${formData.name}\n` +
                `Phone: ${formData.phone}\n` +
                `Email: ${formData.email}\n\n` +
                `*${priceMessage}*`;

            // Encode message for URL
            const encodedMessage = encodeURIComponent(message);
            const whatsappNumber = '+35796578274';
            const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

            // Open WhatsApp
            window.open(whatsappUrl, '_blank');
            
            // Optional: Send to Google Sheets
            await sendToGoogleSheets({...formData, priceDetails: priceMessage, totalPrice: finalPrice});
            
            // Show success message
            alert('Thank you! Your booking request has been sent. We will contact you shortly.');
            
            // Reset form
            bookingForm.reset();
            initializePriceCalculator();
            
        } catch (error) {
            console.error('Error:', error);
            alert('There was an error submitting your booking. Please try again or contact us directly.');
        }
    });
}

// Google Sheets Integration
async function sendToGoogleSheets(data) {
    try {
        const scriptURL = 'https://script.google.com/macros/s/AKfycbxdccwqq3bxYthconTlGlzvqF9PT8R_FYF4FdO4A4eyRNzqJhlA36mklWRDIT8YyrePuQ/exec';
        
        const response = await fetch(scriptURL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        return true;
    } catch (error) {
        console.error('Google Sheets error:', error);
        return false;
    }
}

// Mobile Menu Toggle
function setupMobileMenu() {
    if (mobileMenu && navLinks) {
        mobileMenu.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = mobileMenu.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
        
        // Close menu when clicking on a link
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                mobileMenu.querySelector('i').classList.remove('fa-times');
                mobileMenu.querySelector('i').classList.add('fa-bars');
            });
        });
    }
}

// FAQ Accordion
function setupFAQAccordion() {
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const answer = question.nextElementSibling;
            const icon = question.querySelector('i');
            
            // Toggle current answer
            answer.classList.toggle('active');
            
            // Toggle icon
            if (answer.classList.contains('active')) {
                icon.classList.remove('fa-chevron-down');
                icon.classList.add('fa-chevron-up');
            } else {
                icon.classList.remove('fa-chevron-up');
                icon.classList.add('fa-chevron-down');
            }
            
            // Close other answers
            faqQuestions.forEach(otherQuestion => {
                if (otherQuestion !== question) {
                    const otherAnswer = otherQuestion.nextElementSibling;
                    const otherIcon = otherQuestion.querySelector('i');
                    otherAnswer.classList.remove('active');
                    otherIcon.classList.remove('fa-chevron-up');
                    otherIcon.classList.add('fa-chevron-down');
                }
            });
        });
    });
}

// Smooth Scrolling
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                window.scrollTo({
                    top: target.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Sticky Header
function setupStickyHeader() {
    window.addEventListener('scroll', () => {
        const header = document.querySelector('header');
        if (window.scrollY > 50) {
            header.classList.add('sticky');
        } else {
            header.classList.remove('sticky');
        }
    });
}

// Form Validation
function validateForm() {
    const requiredFields = ['name', 'phone', 'email', 'address', 'date'];
    let isValid = true;
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field && !field.value.trim()) {
            field.style.borderColor = 'red';
            isValid = false;
        } else if (field) {
            field.style.borderColor = '';
        }
    });
    
    return isValid;
}