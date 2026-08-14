function contactSubmit(event){
    event.preventDefault();

    const nameInput = document.getElementById("userName").value;
    const emailInput = document.getElementById("userEmail").value;
    const messageInput = document.getElementById("userMessage").value;

    console.log(`Form submitted: ${nameInput} ${emailInput} ${messageInput}`);

    document.getElementById("contactForm").reset();

    alert("Thank you! Your message has been sent.");
}

const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", contactSubmit);
}

//document.getElementById("contact").addEventListener("submit", contactSubmit);