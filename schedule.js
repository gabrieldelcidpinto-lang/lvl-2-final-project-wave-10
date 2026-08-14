const monthYearElement = document.getElementById("monthYear");
const datesElement = document.getElementById("dates");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const venueForm = document.getElementById("venueForm");
const venueInput = document.getElementById("venueInput");
const venueResults = document.getElementById("venueResults");

//Search venue

venueForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    const searchInput = venueInput.value.trim();
        
    if (searchInput === ""){
        return;
    }
    await apiRequest(searchInput);
});

async function apiRequest(searchInput){
    try {
        venueResults.innerHTML = "<p>Searching...</p>";
        const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchInput)}&format=json&limit=1`);
    
        if (!response.ok){
            throw new Error("Address not found");
        }

        const locations = await response.json();
        displayAddress(locations);

    } catch (error) { 
        console.error(error);
        venueResults.innerHTML = "<p>Could not load address.. </p>";
    }
}

//Address search (api)

function displayAddress(locations){
    venueResults.innerHTML = "";

    if (locations.length === 0){
        venueResults.innerHTML = "<p> No locations found</p>";
        return;
    }

    locations.forEach((location)=>{
        const addressCard = document.createElement("div");
        addressCard.classList.add("address-card");

        addressCard.innerHTML = `
            <h3> ${location.display_name}</h3>
            <p><strong>Latitude:</strong> ${location.lat}</p>
            <p><strong>Longitude:</strong> ${location.lon}</p>
            <button class="save-address"
                data-name="${location.display_name}" 
                data-lat="${location.lat}" 
                data-lon="${location.lon}">
                Save Address
            </button>
        `;
        venueResults.appendChild(addressCard);
    });
}

venueResults.addEventListener("click", function(event){
    if (event.target.classList.contains("save-address")){
        const button = event.target;
        const name = button.getAttribute("data-name");
        const lat = button.getAttribute("data-lat");
        const lon = button.getAttribute("data-lon");

        saveAddress(name, lat, lon);
        button.textContent = "Saved!";
        button.disabled = true;

        displaySavedAddress();
    }
});

//Save address (local storage)

function saveAddress(name, lat, lon) {
    const saveAddresses = JSON.parse(localStorage.getItem("saveAddresses")) || [];

    saveAddresses.push({
        name: name,
        lat: lat,
        lon: lon
    });

    localStorage.setItem("saveAddresses", JSON.stringify(saveAddresses));
}

//Calendar

let currentDate = new Date();

const updateCalendar = () => {
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const totalDays = lastDay.getDate();
    const firstDayIndex = firstDay.getDay();

    const monthYearString = currentDate.toLocaleString("default", {month: "long", year: "numeric"});
    monthYearElement.textContent = monthYearString;

    let datesHTML = "";
   
    for (let i = firstDayIndex; i > 0; i--) {
        const prevDate = new Date(currentYear, currentMonth, 0 - i + 1);
        datesHTML += `<div class="date inactive">${prevDate.getDate()}</div>`;
    }

    for (let i = 1; i <= totalDays; i++) {
        const date = new Date(currentYear, currentMonth, i);
        // FIXED: Added space before 'active' to keep HTML markup valid
        const activeClass = date.toDateString() === new Date().toDateString() ? " active" : "";
        datesHTML += `<div class="date${activeClass}">${i}</div>`;
    }

    for (let i = 1; i <= 7; i++) {
        const nextDate = new Date(currentYear, currentMonth + 1, i);
        datesHTML += `<div class="date inactive">${nextDate.getDate()}</div>`;
    }

    datesElement.innerHTML = datesHTML;
}; 


prevBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    updateCalendar();
});

nextBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    updateCalendar();
});

updateCalendar();

// Display saved address

const savedAddressList = document.getElementById("savedAddressesList");

function displaySavedAddress() {
    savedAddressList.innerHTML = "";

    const savedAddress = JSON.parse(localStorage.getItem("saveAddresses")) || [];

    // FIXED: Changed from checking 0 to checking array length
    if (savedAddress.length === 0) {
        savedAddressList.innerHTML = "<p>No saved addresses found</p>";
        return;
    }

    savedAddress.forEach((address, index) => {
        const savedCard = document.createElement("div");
        savedCard.classList.add("saved-address-card");

        savedCard.innerHTML = `
            <h4>${address.name}</h4>
            <p>Lat: ${address.lat} | Lon: ${address.lon}</p>
            <button class="delete-address" data-index="${index}">Delete</button>
        `;

        savedAddressList.appendChild(savedCard);
    });
}

savedAddressList.addEventListener("click", function(event){
    if (event.target.classList.contains("delete-address")){
        const indexToDelete = event.target.getAttribute("data-index");
        // FIXED: Added an OR fallback array to protect against empty records crashing
        const savedAddresses = JSON.parse(localStorage.getItem("saveAddresses")) || [];

        savedAddresses.splice(indexToDelete, 1);
        localStorage.setItem("saveAddresses", JSON.stringify(savedAddresses));

        displaySavedAddress();
    }
});

displaySavedAddress();

