// ---------- DATA MODELS ----------
    const renewableData = [
        { id: "sol", name: "Solar", subCategory: "Solar PV", icon: "fas fa-sun", capacity: 1350, growth: 22, type: "renewable" },
        { id: "win", name: "Wind", subCategory: "Onshore Wind", icon: "fas fa-wind", capacity: 1050, growth: 15, type: "renewable" },
        { id: "hyd", name: "Hydro", subCategory: "Hydropower", icon: "fas fa-water", capacity: 1250, growth: 2.5, type: "renewable" },
        { id: "bio", name: "Biomass", subCategory: "Bioenergy", icon: "fas fa-leaf", capacity: 145, growth: 6, type: "renewable" },
        { id: "geo", name: "Geothermal", subCategory: "Geothermal", icon: "fas fa-fire", capacity: 14.5, growth: 4, type: "renewable" }
    ];

    const nonRenewableData = [
        { id: "coal", name: "Coal", subCategory: "Fossil Fuel", icon: "fas fa-hard-hat", capacity: 2100, growth: -1.2, remainingYears: 120, critical: false, type: "nonrenewable" },
        { id: "oil", name: "Oil", subCategory: "Petroleum", icon: "fas fa-oil-can", capacity: 4500, growth: 0.8, remainingYears: 45, critical: true, type: "nonrenewable" },
        { id: "ngas", name: "Natural Gas", subCategory: "Natural Gas", icon: "fas fa-burn", capacity: 4100, growth: 2.3, remainingYears: 52, critical: true, type: "nonrenewable" },
        { id: "minerals", name: "Minerals", subCategory: "Metallic Minerals", icon: "fas fa-gem", capacity: 870, growth: 3.1, remainingYears: 88, critical: false, type: "nonrenewable" }
    ];

    // combine all for unified filtering but separate tab view
    let currentTab = "renewable";   // renewable or nonrenewable
    let currentSearch = "";
    let selectedSubFilters = new Set();  // store selected subCategories strings
    let currentSort = "default";
    
    // comparison: store ids of selected cards (across current tab only, but consistent per tab)
    let compareSelectedIds = new Set();

    // Helper: get all subcategories from current dataset (based on active tab)
    function getCurrentSubCategories() {
        const data = currentTab === "renewable" ? renewableData : nonRenewableData;
        const subSet = new Set();
        data.forEach(item => subSet.add(item.subCategory));
        return Array.from(subSet).sort();
    }

    // Filter & sort data based on current tab, search, subFilters, sort
    function getFilteredSortedData() {
        let data = currentTab === "renewable" ? [...renewableData] : [...nonRenewableData];
        
        // search filter
        if (currentSearch.trim() !== "") {
            const lowerSearch = currentSearch.toLowerCase();
            data = data.filter(item => item.name.toLowerCase().includes(lowerSearch));
        }
        
        // subcategory filter: if selectedSubFilters size > 0, filter
        if (selectedSubFilters.size > 0) {
            data = data.filter(item => selectedSubFilters.has(item.subCategory));
        }
        
        // sorting
        if (currentSort === "capacity_asc") {
            data.sort((a,b) => a.capacity - b.capacity);
        } else if (currentSort === "capacity_desc") {
            data.sort((a,b) => b.capacity - a.capacity);
        } else if (currentSort === "growth_asc") {
            data.sort((a,b) => a.growth - b.growth);
        } else if (currentSort === "growth_desc") {
            data.sort((a,b) => b.growth - a.growth);
        } else {
            // default sort by name
            data.sort((a,b) => a.name.localeCompare(b.name));
        }
        return data;
    }

    // render card for non-renewable (with reserve progress & badge)
    function renderNonRenewableCard(item) {
        const remaining = item.remainingYears;
        let fillColor = "#10b981"; // green
        if (remaining <= 50) fillColor = "#f97316";
        if (remaining <= 30) fillColor = "#ef4444";
        const widthPercent = Math.min(100, (remaining / 150) * 100); // base 150 years max for visual
        const isCritical = item.critical || remaining < 50;
        
        return `
            <div class="resource-card" data-id="${item.id}" data-type="nonrenewable">
                <div class="compare-checkbox">
                    <input type="checkbox" class="compare-check" data-id="${item.id}" ${compareSelectedIds.has(item.id) ? 'checked' : ''}>
                    <span>Compare</span>
                </div>
                <div class="card-icon"><i class="${item.icon}"></i></div>
                <div class="resource-name">${item.name}</div>
                <div class="stats">
                    <span class="capacity"><i class="fas fa-charging-station"></i> ${item.capacity} GW</span>
                    <span class="growth"><i class="fas fa-chart-line"></i> ${item.growth > 0 ? '+' : ''}${item.growth}%</span>
                </div>
                <div class="reserve-bar">
                    <div class="reserve-label"><span>Remaining Years</span><span>${remaining} yrs</span></div>
                    <div class="progress-bg"><div class="progress-fill" style="width: ${widthPercent}%; background: ${fillColor};"></div></div>
                </div>
                ${isCritical ? '<div class="warning-badge"><i class="fas fa-exclamation-triangle"></i> Critical Reserve (<50y)</div>' : ''}
                <button class="btn-details view-details" data-id="${item.id}">View Details</button>
            </div>
        `;
    }
    
    function renderRenewableCard(item) {
        return `
            <div class="resource-card" data-id="${item.id}" data-type="renewable">
                <div class="compare-checkbox">
                    <input type="checkbox" class="compare-check" data-id="${item.id}" ${compareSelectedIds.has(item.id) ? 'checked' : ''}>
                    <span>Compare</span>
                </div>
                <div class="card-icon"><i class="${item.icon}"></i></div>
                <div class="resource-name">${item.name}</div>
                <div class="stats">
                    <span class="capacity"><i class="fas fa-charging-station"></i> ${item.capacity} GW</span>
                    <span class="growth"><i class="fas fa-chart-line"></i> ${item.growth > 0 ? '+' : ''}${item.growth}%</span>
                </div>
                <div style="margin: 12px 0 8px; font-size:0.8rem; color:#487a5b;"><i class="fas fa-sync-alt"></i> Renewable source</div>
                <button class="btn-details view-details" data-id="${item.id}">View Details</button>
            </div>
        `;
    }
    
    // main render
    function renderDashboard() {
        const filtered = getFilteredSortedData();
        const grid = document.getElementById("cardsGrid");
        if (filtered.length === 0) {
            grid.innerHTML = `<div class="no-results"><i class="fas fa-search"></i> No resources match your filters. Try resetting filters or search.</div>`;
            return;
        }
        
        let cardsHtml = "";
        filtered.forEach(item => {
            if (currentTab === "renewable") {
                cardsHtml += renderRenewableCard(item);
            } else {
                cardsHtml += renderNonRenewableCard(item);
            }
        });
        grid.innerHTML = cardsHtml;
        
        // attach checkbox events after render
        document.querySelectorAll('.compare-check').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                e.stopPropagation();
                const resId = checkbox.getAttribute('data-id');
                if (checkbox.checked) {
                    compareSelectedIds.add(resId);
                } else {
                    compareSelectedIds.delete(resId);
                }
                updateCompareBar();
                // re-render to keep checkboxes state consistent? but we can just update UI without full rerender?
                // but we also need checkbox state to reflect on next filter/tab change, we keep set, but visual checkboxes are updated after render.
                // we'll re-render after update for consistency (keeps sync)
                renderDashboard(); 
            });
        });
        
        // attach view details events
        document.querySelectorAll('.view-details').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                alert(`🔍 Resource Details: ${findResourceById(id)?.name || id}\nMore info coming soon in advanced dashboard.`);
            });
        });
        
        updateCompareBar();
    }
    
    function findResourceById(id) {
        const all = [...renewableData, ...nonRenewableData];
        return all.find(r => r.id === id);
    }
    
    function updateCompareBar() {
        const bar = document.getElementById("compareBar");
        const countSpan = document.getElementById("compareCount");
        const count = compareSelectedIds.size;
        countSpan.innerText = count;
        if (count >= 2) {
            bar.classList.remove("hidden");
        } else {
            bar.classList.add("hidden");
        }
    }
    
    // build subcategory filter checkboxes dynamically based on current tab
    function rebuildSubcategoryFilters() {
        const container = document.getElementById("subCategoryFilterContainer");
        const categories = getCurrentSubCategories();
        if (!container) return;
        let html = `<h3><i class="fas fa-tags"></i> Sub-category</h3>`;
        categories.forEach(cat => {
            const isChecked = selectedSubFilters.has(cat);
            html += `
                <label>
                    <input type="checkbox" value="${escapeHtml(cat)}" class="sub-filter-checkbox" ${isChecked ? 'checked' : ''}>
                    <span>${cat}</span>
                </label>
            `;
        });
        container.innerHTML = html;
        // attach events
        document.querySelectorAll('.sub-filter-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const val = cb.value;
                if (cb.checked) {
                    selectedSubFilters.add(val);
                } else {
                    selectedSubFilters.delete(val);
                }
                renderDashboard();
            });
        });
    }
    
    function escapeHtml(str) { return str.replace(/[&<>]/g, function(m){if(m==='&') return '&amp;'; if(m==='<') return '&lt;'; if(m==='>') return '&gt;'; return m;});}
    
    // event listeners for UI
    function bindGlobalEvents() {
        const searchInput = document.getElementById("searchInput");
        searchInput.addEventListener("input", (e) => {
            currentSearch = e.target.value;
            renderDashboard();
        });
        
        const sortSelect = document.getElementById("sortSelect");
        sortSelect.addEventListener("change", (e) => {
            currentSort = e.target.value;
            renderDashboard();
        });
        
        const tabBtns = document.querySelectorAll(".tab-btn");
        tabBtns.forEach(btn => {
            btn.addEventListener("click", (e) => {
                const tab = btn.getAttribute("data-tab");
                if (!tab) return;
                currentTab = tab;
                // reset filters when switching? keep subcategory filters? better reset subcategory selection for clarity
                selectedSubFilters.clear();
                currentSearch = "";
                document.getElementById("searchInput").value = "";
                currentSort = "default";
                document.getElementById("sortSelect").value = "default";
                compareSelectedIds.clear();  // clear compare on tab switch (UX)
                updateCompareBar();
                // update active class
                tabBtns.forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                rebuildSubcategoryFilters();
                renderDashboard();
            });
        });
        
        // compare actions
        const compareNowBtn = document.getElementById("compareNowBtn");
        compareNowBtn.addEventListener("click", () => {
            const selectedResources = Array.from(compareSelectedIds).map(id => findResourceById(id)).filter(r => r);
            if (selectedResources.length < 2) {
                alert("Select at least 2 resources to compare.");
                return;
            }
            let comparisonMsg = "📊 COMPARISON SUMMARY:\n\n";
            selectedResources.forEach(res => {
                comparisonMsg += `🔹 ${res.name} (${res.type === "renewable" ? "Renewable" : "Non-Renewable"}):\n`;
                comparisonMsg += `   Capacity: ${res.capacity} GW | Growth: ${res.growth}%\n`;
                if (res.remainingYears) comparisonMsg += `   Remaining reserves: ${res.remainingYears} years\n`;
                else comparisonMsg += `   ♻️ Renewable - sustainable\n`;
                comparisonMsg += `   Subcategory: ${res.subCategory}\n\n`;
            });
            alert(comparisonMsg);
        });
        
        const clearCompareBtn = document.getElementById("clearCompareBtn");
        clearCompareBtn.addEventListener("click", () => {
            compareSelectedIds.clear();
            renderDashboard();
            updateCompareBar();
        });
    }
    
    // initial load
    function init() {
        rebuildSubcategoryFilters();
        bindGlobalEvents();
        renderDashboard();
    }
    
    init();

// Mock resource data
let resources = [
    { state: "Maharashtra", type: "Water", quantity: "850 BCM", utilization: 68, status: "Moderate", updated: "2025-03-01" },
    { state: "Uttar Pradesh", type: "Water", quantity: "450 BCM", utilization: 72, status: "Moderate", updated: "2025-03-10" },
    { state: "Karnataka", type: "Forest", quantity: "38,720 sq km", utilization: 45, status: "Abundant", updated: "2025-02-20" },
    { state: "Gujarat", type: "Energy", quantity: "22 GW Solar", utilization: 88, status: "Abundant", updated: "2025-03-12" },
    { state: "Rajasthan", type: "Mineral", quantity: "320 MT", utilization: 56, status: "Sufficient", updated: "2025-02-28" },
    { state: "Madhya Pradesh", type: "Forest", quantity: "77,493 sq km", utilization: 52, status: "Abundant", updated: "2025-03-15" },
    { state: "Tamil Nadu", type: "Energy", quantity: "15 GW Solar", utilization: 75, status: "Sufficient", updated: "2025-03-18" },
    { state: "Odisha", type: "Mineral", quantity: "450 MT", utilization: 68, status: "Sufficient", updated: "2025-03-20" }
];

// Chart instances for updates
let resourceChart = null;
let trendChart = null;
let renewableChart = null;
let nonRenewableChart = null;

// Function to generate random data for real-time updates
function getRandomUtilization(base, variance) {
    return Math.min(100, Math.max(0, base + Math.floor(Math.random() * variance * 2) - variance));
}

function getRandomStatus(utilization) {
    if (utilization > 75) return "Abundant";
    if (utilization > 50) return "Sufficient";
    if (utilization > 30) return "Moderate";
    return "Scarce";
}

function getRandomQuantity(type, utilization) {
    const quantities = {
        Water: ["850 BCM", "720 BCM", "680 BCM", "920 BCM", "550 BCM"],
        Forest: ["38,720 sq km", "42,150 sq km", "35,890 sq km", "41,200 sq km", "39,450 sq km"],
        Mineral: ["320 MT", "380 MT", "290 MT", "410 MT", "350 MT"],
        Energy: ["22 GW", "25 GW", "18 GW", "30 GW", "20 GW"]
    };
    const options = quantities[type] || ["N/A"];
    return options[Math.floor(Math.random() * options.length)];
}

// Update National Resources Dashboard Stats
function updateNationalDashboard() {
    const renewablePercent = document.getElementById("renewablePercent");
    if (renewablePercent) {
        const newValue = Math.floor(65 + Math.random() * 15);
        renewablePercent.innerText = newValue + "%";
    }
    
    const nonRenewableReserve = document.getElementById("nonRenewableReserve");
    if (nonRenewableReserve) {
        const yearsLeft = 38 + Math.floor(Math.random() * 12);
        nonRenewableReserve.innerText = "~" + yearsLeft + " yrs";
    }
    
    const waterResource = document.getElementById("waterResource");
    if (waterResource) {
        const freshWaterShare = (18.2 + Math.random() * 2.8).toFixed(1);
        waterResource.innerText = freshWaterShare + "%";
    }
    
    if (renewableChart) {
        const newSolar = 35 + Math.random() * 15;
        const newWind = 20 + Math.random() * 12;
        const newHydro = 18 + Math.random() * 10;
        const newBiomass = 8 + Math.random() * 8;
        const total = newSolar + newWind + newHydro + newBiomass;
        renewableChart.data.datasets[0].data = [
            (newSolar / total) * 100,
            (newWind / total) * 100,
            (newHydro / total) * 100,
            (newBiomass / total) * 100
        ];
        renewableChart.update();
    }
    
    if (nonRenewableChart) {
        nonRenewableChart.data.datasets[0].data = [
            110 + Math.random() * 20,
            40 + Math.random() * 15,
            50 + Math.random() * 15,
            75 + Math.random() * 20
        ];
        nonRenewableChart.update();
    }
}

// Initialize National Resources Charts
function initNationalCharts() {
    const ctxRenew = document.getElementById('renewableChart')?.getContext('2d');
    const ctxNon = document.getElementById('nonRenewableChart')?.getContext('2d');
    
    if (ctxRenew) {
        if (renewableChart) renewableChart.destroy();
        renewableChart = new Chart(ctxRenew, {
            type: 'doughnut',
            data: {
                labels: ['Solar', 'Wind', 'Hydro', 'Biomass'],
                datasets: [{
                    data: [42, 28, 22, 8],
                    backgroundColor: ['#f4d03f', '#5dade2', '#2ecc71', '#e67e22'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'bottom', labels: { font: { size: 10 } } }
                }
            }
        });
    }
    
    if (ctxNon) {
        if (nonRenewableChart) nonRenewableChart.destroy();
        nonRenewableChart = new Chart(ctxNon, {
            type: 'bar',
            data: {
                labels: ['Coal', 'Oil', 'Natural Gas', 'Minerals'],
                datasets: [{
                    label: 'Estimated Reserves (Years)',
                    data: [120, 45, 55, 80],
                    backgroundColor: '#bc6c25',
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: { legend: { display: false } }
            }
        });
    }
}

// Auto-update resource data every 8 seconds
function startAutoUpdate() {
    setInterval(() => {
        resources = resources.map(resource => {
            const newUtilization = getRandomUtilization(resource.utilization, 8);
            return {
                ...resource,
                utilization: newUtilization,
                status: getRandomStatus(newUtilization),
                quantity: getRandomQuantity(resource.type, newUtilization),
                updated: new Date().toISOString().slice(0, 10)
            };
        });
        
        const activeTab = document.querySelector(".tab-btn.active");
        const currentFilter = activeTab ? activeTab.getAttribute("data-tab") : "all";
        renderTable(currentFilter);
        updateCharts();
        updateNationalDashboard();
        
        console.log("All data auto-updated at:", new Date().toLocaleTimeString());
    }, 8000);
}

// Function to update charts with current data
function updateCharts() {
    const typeCount = { Water: 0, Forest: 0, Mineral: 0, Energy: 0 };
    const avgUtilization = { Water: 0, Forest: 0, Mineral: 0, Energy: 0 };
    const typeTotals = { Water: 0, Forest: 0, Mineral: 0, Energy: 0 };
    
    resources.forEach(r => {
        typeCount[r.type]++;
        typeTotals[r.type] += r.utilization;
    });
    
    Object.keys(avgUtilization).forEach(type => {
        if (typeCount[type] > 0) {
            avgUtilization[type] = Math.round(typeTotals[type] / typeCount[type]);
        }
    });
    
    if (resourceChart) {
        resourceChart.data.datasets[0].data = [avgUtilization.Water, avgUtilization.Forest, avgUtilization.Mineral, avgUtilization.Energy];
        resourceChart.update();
    }
    
    if (trendChart) {
        const currentYear = new Date().getFullYear();
        const years = [currentYear - 3, currentYear - 2, currentYear - 1, currentYear];
        const forestData = years.map(() => (23 + Math.random() * 2.5).toFixed(1));
        trendChart.data.labels = years;
        trendChart.data.datasets[0].data = forestData;
        trendChart.update();
    }
}

// Initialize Charts
function initCharts() {
    const ctx1 = document.getElementById('resourceChart')?.getContext('2d');
    const ctx2 = document.getElementById('trendChart')?.getContext('2d');
    
    if (ctx1) {
        if (resourceChart) resourceChart.destroy();
        resourceChart = new Chart(ctx1, { 
            type: 'bar', 
            data: { 
                labels: ['Water', 'Forest', 'Minerals', 'Energy'], 
                datasets: [{ 
                    label: 'Average Utilization (%)', 
                    data: [68, 52, 62, 75], 
                    backgroundColor: ['#0288d1', '#2e7d32', '#f57c00', '#d32f2f'],
                    borderRadius: 8
                }] 
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'top' },
                    tooltip: { callbacks: { label: (ctx) => `${ctx.raw}% utilization` } }
                }
            }
        });
    }
    
    if (ctx2) {
        if (trendChart) trendChart.destroy();
        trendChart = new Chart(ctx2, { 
            type: 'line', 
            data: { 
                labels: ['2021', '2022', '2023', '2024'], 
                datasets: [{ 
                    label: 'Forest Cover %', 
                    data: [23.5, 23.9, 24.2, 24.62], 
                    borderColor: '#2e7d32',
                    backgroundColor: 'rgba(46, 125, 50, 0.1)',
                    fill: true,
                    tension: 0.3
                }] 
            },
            options: {
                responsive: true,
                plugins: {
                    tooltip: { callbacks: { label: (ctx) => `${ctx.raw}% forest cover` } }
                }
            }
        });
    }
}

// Render table function
function renderTable(filterType = "all") {
    const tbody = document.getElementById("resourceTableBody");
    if (!tbody) return;
    
    let filtered = resources;
    if (filterType !== "all") {
        filtered = resources.filter(r => r.type.toLowerCase() === filterType.toLowerCase());
    }
    
    tbody.innerHTML = "";
    filtered.forEach((r, idx) => {
        let statusClass = r.status === "Abundant" ? "status-abundant" : 
                         (r.status === "Scarce" ? "status-scarce" : 
                         (r.status === "Sufficient" ? "status-sufficient" : "status-moderate"));
        tbody.innerHTML += `<tr>
            <td>${r.state}</td>
            <td>${r.type}</td>
            <td>${r.quantity}</td>
            <td>${r.utilization}%</td>
            <td><span class="status-badge ${statusClass}">${r.status}</span></td>
            <td>${r.updated}</td>
            <td><button class="btn-primary" style="padding:4px 12px;" onclick="editResource('${r.state}', '${r.type}')">Edit</button></td>
        </tr>`;
    });
    
    updateStatsCards();
}

// Update dashboard stats cards
function updateStatsCards() {
    const waterRes = resources.filter(r => r.type === "Water");
    const forestRes = resources.filter(r => r.type === "Forest");
    const mineralRes = resources.filter(r => r.type === "Mineral");
    const energyRes = resources.filter(r => r.type === "Energy");
    
    const avgWaterUtil = waterRes.length ? Math.round(waterRes.reduce((s, r) => s + r.utilization, 0) / waterRes.length) : 0;
    const avgForestUtil = forestRes.length ? Math.round(forestRes.reduce((s, r) => s + r.utilization, 0) / forestRes.length) : 0;
    const avgMineralUtil = mineralRes.length ? Math.round(mineralRes.reduce((s, r) => s + r.utilization, 0) / mineralRes.length) : 0;
    const avgEnergyUtil = energyRes.length ? Math.round(energyRes.reduce((s, r) => s + r.utilization, 0) / energyRes.length) : 0;
    
    const waterStat = document.getElementById("waterStat");
    const forestStat = document.getElementById("forestStat");
    const mineralStat = document.getElementById("mineralStat");
    const energyStat = document.getElementById("energyStat");
    
    if (waterStat) waterStat.innerText = avgWaterUtil + "%";
    if (forestStat) forestStat.innerText = avgForestUtil + "%";
    if (mineralStat) mineralStat.innerText = avgMineralUtil + "%";
    if (energyStat) energyStat.innerText = avgEnergyUtil + "%";
}

// Edit resource function
window.editResource = function(state, type) {
    const resource = resources.find(r => r.state === state && r.type === type);
    if (resource) {
        const stateSelect = document.getElementById("state");
        const typeSelect = document.getElementById("resourceType");
        const quantityInput = document.getElementById("quantity");
        const utilizationInput = document.getElementById("utilization");
        const statusSelect = document.getElementById("status");
        
        if (stateSelect) stateSelect.value = resource.state;
        if (typeSelect) typeSelect.value = resource.type;
        if (quantityInput) quantityInput.value = resource.quantity;
        if (utilizationInput) utilizationInput.value = resource.utilization;
        if (statusSelect) statusSelect.value = resource.status;
        
        const modal = document.getElementById("resourceModal");
        if (modal) modal.style.display = "flex";
        
        window.editingIndex = resources.findIndex(r => r.state === state && r.type === type);
    }
};

// Resource form submission
const resourceForm = document.getElementById("resourceForm");
if (resourceForm) {
    resourceForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const newRes = {
            state: document.getElementById("state")?.value || "",
            type: document.getElementById("resourceType")?.value || "",
            quantity: document.getElementById("quantity")?.value || "N/A",
            utilization: parseInt(document.getElementById("utilization")?.value) || 0,
            status: document.getElementById("status")?.value || "Moderate",
            updated: new Date().toISOString().slice(0, 10)
        };
        
        if (window.editingIndex !== undefined && window.editingIndex >= 0) {
            resources[window.editingIndex] = newRes;
            delete window.editingIndex;
            alert("Resource updated successfully!");
        } else {
            resources.push(newRes);
            alert("Resource added successfully!");
        }
        
        const activeTab = document.querySelector(".tab-btn.active");
        const currentFilter = activeTab ? activeTab.getAttribute("data-tab") : "all";
        renderTable(currentFilter);
        updateCharts();
        updateNationalDashboard();
        closeResourceModal();
        e.target.reset();
    });
}

// Tab functionality
document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        let type = btn.getAttribute("data-tab");
        renderTable(type);
    });
});

// Modal handlers
const modal = document.getElementById("resourceModal");
const addBtn = document.getElementById("addResourceBtn");
const closeModalBtn = document.querySelector(".close-modal");
const cancelBtn = document.getElementById("cancelBtn");

if (addBtn) {
    addBtn.onclick = () => {
        window.editingIndex = undefined;
        if (resourceForm) resourceForm.reset();
        if (modal) modal.style.display = "flex";
    };
}

function closeResourceModal() { 
    if (modal) modal.style.display = "none"; 
    if (resourceForm) resourceForm.reset();
    delete window.editingIndex;
}

if (closeModalBtn) closeModalBtn.onclick = closeResourceModal;
if (cancelBtn) cancelBtn.onclick = closeResourceModal;

// Initialize all charts and start auto-update
initNationalCharts();
initCharts();
renderTable("all");
startAutoUpdate();

// ==================== AUTHENTICATION CHECK FOR INDEX.HTML ====================
// NO LOGIN BUTTONS IN HEADER - Guest view only shows Login/Register buttons
(function() {
    // Check if user is logged in
    const loggedInSession = localStorage.getItem('nrm_logged_in');
    const currentUser = localStorage.getItem('nrm_user');
    
    // Get elements
    const guestView = document.getElementById('guestView');
    const dashboard = document.getElementById('dashboard');
    const usernameDisplay = document.getElementById('usernameDisplay');
    const logoutBtnMain = document.getElementById('logoutBtnMain');
    
    // Function to update UI based on login status
    function updateMainAuthUI() {
        const isLoggedIn = loggedInSession && JSON.parse(loggedInSession)?.loggedIn === true;
        
        if (isLoggedIn && currentUser) {
            // Show dashboard, hide guest view
            if (guestView) guestView.style.display = 'none';
            if (dashboard) dashboard.classList.add('active-dash');
            if (usernameDisplay) usernameDisplay.innerText = currentUser;
        } else {
            // Show guest view, hide dashboard
            if (guestView) guestView.style.display = 'block';
            if (dashboard) dashboard.classList.remove('active-dash');
        }
    }
    
    // Logout function
    window.logout = function() {
        localStorage.removeItem('nrm_logged_in');
        localStorage.removeItem('nrm_user');
        sessionStorage.removeItem('activeUser');
        sessionStorage.removeItem('nrm_session');
        
        alert('Logged out successfully!');
        // Redirect to signup page
        window.location.href = 'sign.html';
    };
    
    // Handle logout button click
    if (logoutBtnMain) {
        logoutBtnMain.onclick = logout;
    }
    
    // Handle show login prompt button (if exists in guest view)
    const showLoginPromptBtn = document.getElementById('showLoginPromptBtn');
    if (showLoginPromptBtn) {
        showLoginPromptBtn.onclick = () => {
            window.location.href = 'sign.html';
        };
    }
    
    // Initialize UI
    updateMainAuthUI();
})();

// Chatbot functionality
const chatbotWindow = document.getElementById("chatbotWindow");
const toggleBtn = document.getElementById("chatbotToggle");
const closeChat = document.getElementById("closeChat");

if (toggleBtn) {
    toggleBtn.onclick = () => chatbotWindow?.classList.toggle("hidden-chat");
}
if (closeChat) {
    closeChat.onclick = () => chatbotWindow?.classList.add("hidden-chat");
}

function botResponse(userMsg) {
    let lower = userMsg.toLowerCase();
    const waterUtil = resources.filter(r => r.type === "Water").reduce((s, r) => s + r.utilization, 0) / (resources.filter(r => r.type === "Water").length || 1);
    const forestUtil = resources.filter(r => r.type === "Forest").reduce((s, r) => s + r.utilization, 0) / (resources.filter(r => r.type === "Forest").length || 1);
    const renewablePercent = document.getElementById("renewablePercent")?.innerText || "68%";
    
    if (lower.includes("water")) return "💧 India's Jal Shakti Abhiyan covers water conservation. Current average water utilization: " + waterUtil.toFixed(0) + "%";
    if (lower.includes("forest")) return "🌲 Forest cover is 24.62% under Green India Mission. Current forest utilization: " + forestUtil.toFixed(0) + "%";
    if (lower.includes("renewable")) return "⚡ Renewable energy capacity: " + renewablePercent + " of total installed capacity. Target 500 GW by 2030.";
    if (lower.includes("scheme")) return "📜 Top schemes: PM-KUSUM, Green Hydrogen Mission, Jal Shakti, CAMPA afforestation.";
    if (lower.includes("hello") || lower.includes("hi")) return "🌿 Namaste! I'm Prakriti Sahayak. Ask about natural resources, schemes, or current statistics!";
    return "🌱 For real-time resource statistics, check the dashboard. Data updates automatically every 8 seconds!";
}

const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendChatBtn");

function addMessage(text, isUser) {
    if (!chatMessages) return;
    const div = document.createElement("div");
    div.className = `msg ${isUser ? "user-msg" : "bot-msg"}`;
    div.innerText = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

if (sendBtn) {
    sendBtn.onclick = () => {
        if (!chatInput) return;
        let q = chatInput.value.trim();
        if (!q) return;
        addMessage(q, true);
        setTimeout(() => { addMessage(botResponse(q), false); }, 400);
        chatInput.value = "";
    };
}
if (chatInput) {
    chatInput.addEventListener("keypress", (e) => { if (e.key === "Enter" && sendBtn) sendBtn.click(); });
}

// Footer functions
function submitFooterForm() {
    let name = document.getElementById("contactName")?.value;
    alert(`Thank you ${name || "Citizen"}, your message has been sent to the Ministry of Environment, Forest and Climate Change.`);
}

function speakWelcome() { 
    const msg = new SpeechSynthesisUtterance("Welcome to National Natural Resources Management System. Data updates automatically every 8 seconds.");
    window.speechSynthesis.speak(msg);
}

// Update last updated timestamp
const lastUpdatedSpan = document.getElementById("lastUpdated");
if (lastUpdatedSpan) {
    lastUpdatedSpan.innerText = new Date().toLocaleDateString();
}

// Slider functionality
const track = document.getElementById("slideTrack");
let scrollAmount = 0;

const nextBtn = document.querySelector(".next-btn");
const prevBtn = document.querySelector(".prev-btn");

if (nextBtn) {
    nextBtn.addEventListener("click", () => {
        if (track) {
            track.style.animation = "none";
            scrollAmount -= 150;
            track.style.transform = `translateX(${scrollAmount}px)`;
        }
    });
}
if (prevBtn) {
    prevBtn.addEventListener("click", () => {
        if (track) {
            track.style.animation = "none";
            scrollAmount += 150;
            track.style.transform = `translateX(${scrollAmount}px)`;
        }
    });
}

// Language toggle
const translations = {
    en: { 
        welcome: "Welcome", 
        login: "Login", 
        logout: "Logout",
        water: "Water Resources",
        forest: "Forest Resources",
        mineral: "Mineral Resources",
        energy: "Energy Resources"
    },
    hi: { 
        welcome: "स्वागत है", 
        login: "लॉगिन", 
        logout: "लॉगआउट",
        water: "जल संसाधन",
        forest: "वन संसाधन",
        mineral: "खनिज संसाधन",
        energy: "ऊर्जा संसाधन"
    }
};

const langSelect = document.getElementById("langSelect");
if (langSelect) {
    langSelect.addEventListener("change", (e) => {
        let lang = e.target.value;
        document.querySelectorAll("[data-key]").forEach(el => {
            let key = el.getAttribute("data-key");
            if (translations[lang] && translations[lang][key]) {
                el.innerText = translations[lang][key];
            }
        });
    });
}

// Export functions for global access
window.submitFooterForm = submitFooterForm;
window.speakWelcome = speakWelcome;
window.closeResourceModal = closeResourceModal;
window.editResource = editResource;