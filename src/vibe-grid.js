const API_URL = "https://api.tenrai.org/v1/anime";

const searchInput = document.getElementById("searchInput");
const loadingMessage = document.getElementById("loading");
const errorMessage = document.getElementById("error");
const animeGrid = document.getElementById("animeGrid");
const resultInfo = document.getElementById("resultInfo");
const auraButtons = document.querySelectorAll(".aura-btn");

let animeData = [];
let activeAura = "all";

function normalizeText(value) {
    return String(value ?? "").trim().toLowerCase();
}

function setLoading(message) {
    if (!loadingMessage) return;
    loadingMessage.style.display = message ? "flex" : "none";
    loadingMessage.innerHTML = message ? `
        <div class="flex flex-col items-center justify-center py-16 text-center">
            <div class="h-10 w-10 animate-spin rounded-full border-4 border-purple-500 border-t-transparent"></div>
            <p class="mt-4 text-sm font-medium text-purple-300">${message}</p>
        </div>
    ` : "";
}

function setError(message) {
    if (!errorMessage) return;
    errorMessage.textContent = message;
    errorMessage.classList.toggle("hidden", !message);
}

function setResultInfo(message) {
    if (!resultInfo) return;
    resultInfo.textContent = message;
}

function getAnimeMeta(anime) {
    const title =
        anime?.title ||
        anime?.name ||
        anime?.judul ||
        anime?.slug ||
        "Judul tidak tersedia";

    // Menangani berbagai kemungkinan struktur path gambar dari API
    const image =
        anime?.image ||
        anime?.cover ||
        anime?.thumbnail ||
        anime?.poster ||
        anime?.images?.jpg?.large_image_url ||
        anime?.images?.jpg?.image_url ||
        anime?.images?.jpg ||
        anime?.img ||
        "https://placehold.co/600x900/0f172a/94a3b8?text=Anime";

    const description =
        anime?.synopsis ||
        anime?.description ||
        anime?.summary ||
        anime?.about ||
        "Deskripsi belum tersedia.";

    // Mengambil data genre atau tags dengan aman untuk sistem aura
    let genreList = [];
    if (Array.isArray(anime?.genres)) {
        genreList = anime.genres.map(g => typeof g === 'object' ? (g.name || '') : g);
    } else if (typeof anime?.genre === "string") {
        genreList = [anime.genre];
    }

    const aura =
        anime?.aura ||
        anime?.mood ||
        (Array.isArray(anime?.tags) ? anime.tags.join(" ") : "") ||
        genreList.join(", ") ||
        "General";

    const episodes =
        anime?.episodes ||
        anime?.totalEpisodes ||
        anime?.episodeCount ||
        "N/A";

    return { title, image, description, aura, episodes };
}

function renderAnime(list) {
    if (!animeGrid) return;

    if (!list.length) {
        animeGrid.innerHTML = `
            <div class="col-span-full text-center py-16">
                <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 text-purple-400 mb-4 shadow-xl">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                </div>
                <p class="text-slate-300 text-base font-semibold">Tidak ada anime yang ditemukan</p>
                <p class="text-slate-500 text-xs mt-1">Coba kata kunci lain atau pilih vibe yang berbeda.</p>
            </div>
        `;
        return;
    }

    animeGrid.innerHTML = list
        .map((anime) => {
            const { title, image, description, aura, episodes } = getAnimeMeta(anime);

            return `
                <article class="group relative flex flex-col h-full rounded-3xl bg-slate-900/60 border border-slate-800/80 overflow-hidden shadow-2xl backdrop-blur-xl transition-all duration-500 hover:border-purple-500/50 hover:shadow-purple-500/20 hover:-translate-y-1.5">
                    
                    <!-- Bagian Poster Gambar dengan Efek Sinematik -->
                    <div class="aspect-[2/3] w-full overflow-hidden bg-slate-950 relative">
                        <img 
                            src="${image}" 
                            alt="${title}" 
                            class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" 
                            onerror="this.src='https://placehold.co/600x900/0f172a/94a3b8?text=Anime'" 
                        />
                        
                        <!-- Gradient Overlay agar gambar terlihat lebih hidup -->
                        <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80"></div>

                        <!-- Badge Episode Modern di Pojok Kanan Atas -->
                        <div class="absolute top-3.5 right-3.5">
                            <span class="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-slate-950/75 text-purple-300 border border-purple-500/30 backdrop-blur-md shadow-lg">
                                <span class="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></span>
                                ${episodes} Eps
                            </span>
                        </div>
                    </div>

                    <!-- Bagian Konten Teks -->
                    <div class="flex flex-col flex-grow p-5">
                        
                        <!-- Judul Anime (Tinggi Tetap untuk Kerapian Grid) -->
                        <div class="mb-2.5 h-12 flex items-start">
                            <h3 class="font-bold text-slate-100 text-base line-clamp-2 leading-snug tracking-tight group-hover:text-purple-300 transition-colors duration-300">
                                ${title}
                            </h3>
                        </div>
                        
                        <!-- Badge Aura / Genre dengan Aksen Modern -->
                        <div class="mb-3.5">
                            <span class="inline-flex items-center gap-1 text-xs font-medium text-purple-300 bg-purple-500/10 px-3 py-1 rounded-lg border border-purple-500/20 shadow-inner">
                                ⚡ ${aura || "General"}
                            </span>
                        </div>

                        <!-- Deskripsi Ringkas yang Rapi -->
                        <div class="mt-auto pt-3 border-t border-slate-800/60">
                            <p class="text-xs text-slate-400 line-clamp-3 leading-relaxed font-normal">
                                ${description}
                            </p>
                        </div>

                    </div>
                </article>
            `;
        })
        .join("");
}

function filterAnime() {
    const query = normalizeText(searchInput?.value || "");
    const selectedAura = normalizeText(activeAura);

    const filtered = animeData.filter((anime) => {
        const { title, description, aura } = getAnimeMeta(anime);
        const searchableText = `${title} ${description} ${aura}`.toLowerCase();

        const matchesQuery = !query || searchableText.includes(query);

        let matchesAura = false;
        if (selectedAura === "all" || selectedAura === "") {
            matchesAura = true;
        } else if (selectedAura === "energy") {
            matchesAura = searchableText.includes("action") || 
                          searchableText.includes("sports") || 
                          searchableText.includes("shounen") || 
                          searchableText.includes("energy") ||
                          searchableText.includes("adventure");
        } else if (selectedAura === "melancholy") {
            matchesAura = searchableText.includes("drama") || 
                          searchableText.includes("romance") || 
                          searchableText.includes("slice of life") || 
                          searchableText.includes("melancholy");
        } else if (selectedAura === "binge") {
            matchesAura = searchableText.includes("mystery") || 
                          searchableText.includes("thriller") || 
                          searchableText.includes("sci-fi") || 
                          searchableText.includes("fantasy");
        } else {
            matchesAura = searchableText.includes(selectedAura);
        }

        return matchesQuery && matchesAura;
    });

    setResultInfo(`Menampilkan ${filtered.length} anime`);
    renderAnime(filtered);
}

function updateAuraButtons() {
    if (!auraButtons) return;

    auraButtons.forEach((button) => {
        const isActive = button.dataset.aura === activeAura;
        if (isActive) {
            button.className = "aura-btn group flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition-all duration-300 hover:scale-[1.02] active:scale-95";
        } else {
            button.className = "aura-btn group flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-5 py-2.5 text-sm font-medium text-slate-300 backdrop-blur-sm transition-all duration-300 hover:border-purple-500/50 hover:bg-slate-800 hover:text-white hover:scale-[1.02] active:scale-95";
        }
    });
}

async function fetchAnime() {
    if (!loadingMessage || !errorMessage || !animeGrid) return;

    setLoading("Curating anime vibes...");
    setError("");
    animeGrid.innerHTML = "";

    try {
        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                Accept: "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const result = await response.json();
        
        const rawList = Array.isArray(result)
            ? result
            : Array.isArray(result?.data)
            ? result.data
            : Array.isArray(result?.anime)
            ? result.anime
            : Array.isArray(result?.results)
            ? result.results
            : [];

        if (!rawList.length) {
            throw new Error("Format data API tidak sesuai atau data kosong.");
        }

        animeData = rawList;
        setLoading("");
        setError("");
        filterAnime();
    } catch (error) {
        setLoading("");
        setError("Data anime gagal dimuat. Periksa koneksi internet atau format API.");
        console.error("Detail kesalahan API:", error);
    }
}

function bindEvents() {
    searchInput?.addEventListener("input", filterAnime);

    auraButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeAura = button.dataset.aura || "all";
            updateAuraButtons();
            filterAnime();
        });
    });
}

function initVibeGrid() {
    bindEvents();
    updateAuraButtons();
    fetchAnime();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVibeGrid);
} else {
    initVibeGrid();
}