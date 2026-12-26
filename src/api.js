// URL Public API
const apiUrl = "https://jsonplaceholder.typicode.com/users";

// Element references (will be assigned on init)
let loadingEl = null;
let errorEl = null;
let dataContainer = null;
let refreshBtn = null;

function getElements() {
    loadingEl = document.getElementById("loading");
    errorEl = document.getElementById("error");
    dataContainer = document.getElementById("api-data");
    refreshBtn = document.getElementById("refresh-btn");
}

// Menampilkan pesan loading
function showLoading() {
    if (loadingEl) loadingEl.classList.remove("hidden");
    if (errorEl) {
        errorEl.classList.add("hidden");
        errorEl.textContent = "";
    }
    if (dataContainer) dataContainer.innerHTML = "";
}

// Menampilkan pesan error
function showError(message) {
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.remove("hidden");
    } else {
        console.error(message);
    }
}

// Menampilkan data pengguna dalam bentuk kartu
function renderCards(users) {
    if (!dataContainer) return;

    if (!Array.isArray(users) || users.length === 0) {
        dataContainer.innerHTML = `
            <p class="text-slate-400 col-span-full text-center">
                Tidak ada data yang tersedia.
            </p>
        `;
        return;
    }

    dataContainer.innerHTML = users.map(user => {
        const name = user && user.name ? user.name : "Unknown";
        const initial = name.charAt(0).toUpperCase();
        const username = user && user.username ? user.username : "-";
        const email = user && user.email ? user.email : "-";
        const phone = user && user.phone ? user.phone : "-";
        const company = user && user.company && user.company.name ? user.company.name : "—";

        return `
        <article class="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">

            <div class="flex items-center gap-3 mb-4">
                <div class="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center font-bold text-lg text-white">
                    ${initial}
                </div>

                <div>
                    <h3 class="font-bold text-lg text-white">
                        ${name}
                    </h3>

                    <p class="text-sm text-slate-400">
                        @${username}
                    </p>
                </div>
            </div>

            <div class="space-y-2 text-sm text-slate-300">
                <p>
                    <span class="text-slate-500">Email:</span>
                    ${email}
                </p>

                <p>
                    <span class="text-slate-500">Telepon:</span>
                    ${phone}
                </p>

                <p>
                    <span class="text-slate-500">Perusahaan:</span>
                    ${company}
                </p>
            </div>

        </article>`;
    }).join("");
}

// Mengambil data menggunakan Fetch API
async function fetchUsers() {
    showLoading();

    try {
        const response = await fetch(apiUrl, {
            method: "GET",
            headers: {
                Accept: "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const users = await response.json();

        renderCards(users);

    } catch (error) {
        showError(
            "Data gagal dimuat. Periksa koneksi internet dan coba lagi."
        );

        console.error("Kesalahan mengambil data:", error);

    } finally {
        if (loadingEl) loadingEl.classList.add("hidden");
    }
}

// Inisialisasi: pasang event listener dan muat data
function initApiModule() {
    getElements();

    if (refreshBtn) {
        refreshBtn.addEventListener("click", fetchUsers);
    }

    // Coba panggil fetch jika setidaknya container ada
    if (dataContainer) {
        fetchUsers();
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApiModule);
} else {
    initApiModule();
}
