const userId = localStorage.getItem("userId");
let allMedicines = [];

/* ================= LOAD ================= */
function loadMedicines() {

    fetch(API + "/medicines")
        .then(res => res.json())
        .then(data => {
            allMedicines = data;
            renderMedicines(data);
        })
        .catch(() => {
            document.getElementById("medicineList").innerHTML = "<h3>Error loading medicines ❌</h3>";
        });
}

/* ================= RENDER ================= */
function renderMedicines(data) {

    const container = document.getElementById("medicineList");

    let html = "";

    data.forEach(med => {

        html += `
            <div class="card">

                <img src="${med.imageUrl}" 
                     loading="lazy"
                     style="height:150px; object-fit:contain; background:#f5f5f5;"
                     onerror="this.src='/images/default-medicine.png'">

                <h3>${med.name}</h3>

                <p>₹${med.price}</p>

                <small>${med.category || ""}</small>

                <button class="btn btn-primary" onclick="addToCart(${med.id})">
                    Add to Cart
                </button>

            </div>
        `;
    });

    container.innerHTML = html;
}

/* ================= FILTER LOGIC ================= */
function applyFilters() {

    const searchInput = document.getElementById("searchInput");
    const categoryInput = document.getElementById("categoryFilter");

    const searchValue = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const categoryValue = categoryInput ? categoryInput.value.toLowerCase().trim() : "";

    const filtered = allMedicines.filter(m => {

        const nameMatch = m.name.toLowerCase().includes(searchValue);

        const categoryMatch = categoryValue
            ? (m.category || "").toLowerCase().trim() === categoryValue
            : true;

        return nameMatch && categoryMatch;
    });

    renderMedicines(filtered);
}

/* ================= EVENTS ================= */
document.addEventListener("DOMContentLoaded", () => {

    const search = document.getElementById("searchInput");
    const category = document.getElementById("categoryFilter");

    if (search) {
        search.addEventListener("input", applyFilters);
    }

    if (category) {
        category.addEventListener("change", applyFilters);
    }
});

/* ================= ADD TO CART ================= */
function addToCart(id) {

    if (!userId) {
        showToast("Please login first ❌");
        setTimeout(() => window.location.href = "/login", 1200);
        return;
    }

    fetch(API + "/cart/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId: parseInt(userId),
            medicineId: id,
            quantity: 1
        })
    })
    .then(res => {
        if (!res.ok) throw new Error();
        showToast("Added to cart ✅");
    })
    .catch(() => {
        showToast("Error adding to cart ❌");
    });
}

/* ================= TOAST ================= */
function showToast(message) {

    let toast = document.createElement("div");

    toast.innerText = message;

    toast.style.position = "fixed";
    toast.style.bottom = "30px";
    toast.style.right = "30px";
    toast.style.background = "#333";
    toast.style.color = "#fff";
    toast.style.padding = "12px 20px";
    toast.style.borderRadius = "8px";
    toast.style.boxShadow = "0 5px 15px rgba(0,0,0,0.2)";
    toast.style.zIndex = "9999";

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 2500);
}

/* ================= INIT ================= */
window.onload = loadMedicines;