// ============================================
// SkillMap UG - Week 3
// DATA is separate from DISPLAY
// ============================================

// --- 1. DATA ONLY (fictional / public sample data) ---
// WEEK 4 - Data comes from resources.json, not hard-coded
let resources = [];

const statusEl = document.getElementById('status');
const cardsEl = document.getElementById('cards');
const retryBtn = document.getElementById('retry-btn');
const resultCountEl = document.getElementById('result-count');
const noResultsEl = document.getElementById('no-results');

async function loadResources() {
  if (statusEl) statusEl.textContent = "Loading resources...";
  if (retryBtn) retryBtn.hidden = true;

  try {
    const res = await fetch('resources.json');
    if (!res.ok) throw new Error('Failed to load');
    const data = await res.json();

    // Validate + handle missing fields - don't crash
    resources = data.filter(r => r && r.id && r.title).map(r => ({
      id: r.id,
      title: r.title || "Untitled",
      category: r.category || "general",
      location: r.location || "Location not listed",
      desc: r.desc || r.description || "No description available.",
      link: r.link || "enquire.html",
      linkText: r.linkText || "Enquire",
      image: r.image || "assets/placeholder.jpg",
      alt: r.alt || r.title || "Resource image"
    }));

    if (resources.length === 0) {
      if (statusEl) statusEl.textContent = "";
      if (noResultsEl) noResultsEl.hidden = false;
      if (resultCountEl) resultCountEl.textContent = "0 results found";
      if (cardsEl) cardsEl.innerHTML = "";
      return;
    }

    if (noResultsEl) noResultsEl.hidden = true;
    renderCards(resources);

  } catch (err) {
    if (statusEl) statusEl.textContent = "Could not load resources. Please check your connection.";
    if (retryBtn) retryBtn.hidden = false;
  }
}

if (retryBtn) retryBtn.addEventListener('click', loadResources);

// --- 2. MENU (Week 2) ---
const menuBtn = document.querySelector(".menu-btn");
const menu = document.getElementById("main-menu");

if (menuBtn && menu) {
  menuBtn.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", isOpen);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      menu.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.focus();
    }
  });
}

// --- 3. DISPLAY LOGIC: Search + Filter ---
const searchInput = document.getElementById("search-input");
const cardsContainer = document.querySelector(".cards");
const resultCount = document.getElementById("result-count");
const noResults = document.getElementById("no-results");
const pills = document.querySelectorAll(".pill");
const radios = document.querySelectorAll('input[name="filter"]');
const searchClear = document.querySelector(".search-clear");
const resourceSearch = document.getElementById("resource-search");

let activeFilter = "all";

// DISPLAY: Build cards from data - no data logic here, only HTML
function renderCards(list) {
  if (!cardsContainer) return;

  // Error state: data failed / empty array
  if (!resources || resources.length === 0) {
    cardsContainer.innerHTML = "";
    if (resultCount) resultCount.textContent = "0 results found";
    if (noResults) {
      noResults.textContent = "Could not load resources. Please refresh the page.";
      noResults.hidden = false;
    }
    return;
  }

  // Empty state: filter/search found nothing
  if (list.length === 0) {
    cardsContainer.innerHTML = "";
    if (resultCount) resultCount.textContent = "0 results found";
    if (noResults) {
      noResults.textContent = "No resources found. Try another filter or clear search.";
      noResults.hidden = false;
    }
    return;
  }

  // Successful state
  if (noResults) noResults.hidden = true;
  if (resultCount) resultCount.textContent = list.length + " results found";

  cardsContainer.innerHTML = list.map((r) => `
    <article class="card" data-category="${r.category}">
      <img src="${r.image}" alt="${r.alt}">
      <h3>${r.title}</h3>
      <p><strong>${r.category}</strong> • ${r.location}</p>
      <p>${r.desc}</p>
      <a href="${r.link}" class="btn">${r.linkText}</a>
    </article>
  `).join("");
}

function applyFilters() {
  if (!cardsContainer) return;
  const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const terms = query.split(/\s+/).filter(Boolean);
  if (searchClear) searchClear.hidden = query.length === 0;

  const filtered = resources.filter((r) => {
    const matchesFilter = activeFilter === "all" || r.category.toLowerCase() === activeFilter;
    const text = (r.title + " " + r.desc + " " + r.location + " " + r.category).toLowerCase();
    const matchesSearch = terms.every((term) => text.includes(term));
    return matchesFilter && matchesSearch;
  });

  renderCards(filtered);
}

function setFilter(filter) {
  activeFilter = filter;
  pills.forEach((p) => p.classList.toggle("active", p.dataset.filter === filter));
  radios.forEach((r) => { r.checked = r.value === filter; });
  applyFilters();
}

pills.forEach((pill) => {
  pill.addEventListener("click", () => setFilter(pill.dataset.filter));
});

radios.forEach((radio) => {
  radio.addEventListener("change", () => setFilter(radio.value));
});

if (searchInput) searchInput.addEventListener("input", applyFilters);

function clearSearch() {
  if (!searchInput) return;
  searchInput.value = "";
  if (searchClear) searchClear.hidden = true;
  applyFilters();
  searchInput.focus();
}

if (searchClear) {
  searchClear.addEventListener("click", clearSearch);
}

if (resourceSearch) {
  resourceSearch.addEventListener("submit", (event) => {
    event.preventDefault();
    document.getElementById("resources")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

document.addEventListener("keydown", (event) => {
  const target = event.target;
  const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
  if (event.key === "/" && !isTyping && searchInput) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && document.activeElement === searchInput && searchInput.value) {
    clearSearch();
  }
});

// Initial state: show all
applyFilters();

// Note: Data is local sample data, no fetch, so no loading / retry state needed.
// If this was fetched from an API, we would show loading + retry here.

// --- 4. ENQUIRY DATABASE (IndexedDB) ---
const form = document.querySelector(".enquire-form form");

if (form) {
  const msg = document.getElementById("form-message");
  const messageInput = document.getElementById("message");
  const messageCount = document.getElementById("message-count");
  const enquiryList = document.getElementById("enquiry-list");
  const enquiryCount = document.getElementById("enquiry-count");
  const exportButton = document.getElementById("export-enquiries");
  let database;

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("IndexedDB is not supported by this browser."));
        return;
      }
      const request = indexedDB.open("SkillMapUGDatabase", 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("enquiries")) {
          const store = db.createObjectStore("enquiries", { keyPath: "id", autoIncrement: true });
          store.createIndex("createdAt", "createdAt");
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function addEnquiry(enquiry) {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction("enquiries", "readwrite");
      transaction.objectStore("enquiries").add(enquiry);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  function getEnquiries() {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction("enquiries", "readonly");
      const request = transaction.objectStore("enquiries").getAll();
      request.onsuccess = () => resolve(request.result.reverse());
      request.onerror = () => reject(request.error);
    });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
    })[character]);
  }

  async function renderEnquiries() {
    try {
      const records = await getEnquiries();
      if (enquiryCount) enquiryCount.textContent = String(records.length);
      if (!enquiryList) return;

      if (!records.length) {
        enquiryList.innerHTML = '<p class="records-empty">No saved enquiries yet.</p>';
        return;
      }

      enquiryList.innerHTML = records.slice(0, 8).map(record => `
        <article class="enquiry-record">
          <div class="record-top">
            <strong>${escapeHtml(record.resource)}</strong>
            <time>${escapeHtml(new Date(record.createdAt).toLocaleDateString())}</time>
          </div>
          <p>${escapeHtml(record.name)} · ${escapeHtml(record.location)}, ${escapeHtml(record.district)}</p>
          <small>${escapeHtml(record.preferredContact)} · ${escapeHtml(record.phone)}</small>
        </article>
      `).join("");
    } catch (error) {
      if (enquiryList) enquiryList.innerHTML = '<p class="records-empty">Database unavailable.</p>';
    }
  }

  messageInput?.addEventListener("input", () => {
    if (messageCount) messageCount.textContent = `${messageInput.value.length} / 20 minimum characters`;
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const age = String(data.get("age") || "");
    const district = String(data.get("district") || "").trim();
    const location = String(data.get("location") || "").trim();
    const message = String(data.get("message") || "").trim();
    const consent = document.getElementById("consent")?.checked;

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const phoneValid = /^[+]?[(]?[0-9][0-9 ()-]{7,}[0-9)]$/.test(phone);

    if (!name || !emailValid || !phoneValid || !age || !district || !location || message.length < 20 || !consent) {
      msg.textContent = "Please complete all required fields, use valid contact details, and provide at least 20 characters in your message.";
      msg.className = "form-message error";
      const firstInvalid = !name ? document.getElementById("name")
        : !emailValid ? document.getElementById("email")
        : !phoneValid ? document.getElementById("phone")
        : !age ? document.getElementById("age")
        : !district ? document.getElementById("district")
        : !location ? document.getElementById("location")
        : message.length < 20 ? messageInput
        : document.getElementById("consent");
      firstInvalid?.focus();
      return;
    }

    const [resourceName] = String(data.get("interest") || "").split("|");
    const enquiry = {
      name,
      email,
      phone,
      age,
      resource: resourceName,
      district,
      location,
      preferredContact: String(data.get("preferredContact") || "Email"),
      message,
      consent,
      createdAt: new Date().toISOString()
    };

    try {
      await addEnquiry(enquiry);
      msg.textContent = `Thanks ${name}! Your enquiry for ${resourceName} was saved to the database.`;
      msg.className = "form-message success";
      form.reset();
      if (messageCount) messageCount.textContent = "0 / 20 minimum characters";
      await renderEnquiries();
    } catch (error) {
      msg.textContent = "The enquiry could not be saved. Please allow browser storage and try again.";
      msg.className = "form-message error";
    }
  });

  form.addEventListener("reset", () => {
    window.setTimeout(() => {
      if (msg) {
        msg.textContent = "";
        msg.className = "form-message";
      }
      if (messageCount) messageCount.textContent = "0 / 20 minimum characters";
    }, 0);
  });

  exportButton?.addEventListener("click", async () => {
    try {
      const records = await getEnquiries();
      if (!records.length) return;
      const headers = ["Name", "Email", "Phone", "Age", "Resource", "District", "Location", "Preferred Contact", "Message", "Created At"];
      const rows = records.map(record => [record.name, record.email, record.phone, record.age, record.resource, record.district, record.location, record.preferredContact, record.message, record.createdAt]);
      const csv = [headers, ...rows].map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      link.download = "skillmap-enquiries.csv";
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (error) {
      if (msg) {
        msg.textContent = "Could not export enquiries.";
        msg.className = "form-message error";
      }
    }
  });

  openDatabase()
    .then(db => {
      database = db;
      renderEnquiries();
    })
    .catch(() => {
      if (enquiryList) enquiryList.innerHTML = '<p class="records-empty">Database unavailable.</p>';
    });
}

// --- BACK BUTTONS (all pages) ---
document.querySelectorAll("[data-back-button]").forEach(button => {
  button.addEventListener("click", () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "index.html";
    }
  });
});

loadResources();
if (noResultsEl) noResultsEl.hidden = true;
if (statusEl) statusEl.textContent = ""; // clear loading
renderCards(resources);