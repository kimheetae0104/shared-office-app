document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const officeListContainer = document.getElementById('officeList');
    const resultCountEl = document.getElementById('resultCount');
    const noResultsEl = document.getElementById('noResults');
    const searchInput = document.getElementById('searchInput');
    const brandFilter = document.getElementById('brandFilter');
    const regionFilter = document.getElementById('regionFilter');
    const amenityTags = document.querySelectorAll('.amenity-tags .tag');
    const resetBtn = document.getElementById('resetFiltersBtn');
    const nearMeBtn = document.getElementById('nearMeBtn');

    // Modal Elements
    const modalOverlay = document.getElementById('officeModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalBody = document.getElementById('modalBody');

    // State
    let state = {
        search: '',
        brand: 'all',
        region: 'all',
        activeAmenities: [],
        userLocation: null
    };

    // Icons mapping for amenities
    const iconMapping = {
        '24hours': 'ph-clock',
        'meeting_room': 'ph-users-three',
        'parking': 'ph-car',
        'studio': 'ph-video-camera',
        'snack': 'ph-coffee',
        'coffee': 'ph-mug',
        'fitness': 'ph-barbell',
        'lounge': 'ph-armchair',
        'shower': 'ph-drop',
        'cafe': 'ph-storefront'
    };

    // Initialize App
    function init() {
        renderOffices(mockOffices);
        setupEventListeners();
    }

    // Render logic
    function renderOffices(offices) {
        officeListContainer.innerHTML = '';

        if (offices.length === 0) {
            officeListContainer.style.display = 'none';
            noResultsEl.classList.remove('hidden');
            resultCountEl.textContent = '0';
            return;
        }

        officeListContainer.style.display = 'grid';
        noResultsEl.classList.add('hidden');
        resultCountEl.textContent = offices.length;

        offices.forEach((office, index) => {
            const card = document.createElement('div');
            card.className = 'office-card';
            // Staggered animation effect
            card.style.animation = `fadeUp 0.5s ease backwards ${index * 0.1}s`;

            // Generate amenity chips (max 3 for card view)
            const visibleAmenities = office.amenities.slice(0, 3);
            const extraAmenitiesCount = office.amenities.length - 3;

            let amenitiesHTML = visibleAmenities.map(amenity =>
                `<span class="amenity-chip">${amenityLabels[amenity]}</span>`
            ).join('');

            if (extraAmenitiesCount > 0) {
                amenitiesHTML += `<span class="amenity-chip">+${extraAmenitiesCount}</span>`;
            }

            card.innerHTML = `
                <div class="card-image">
                    <span class="brand-badge" style="color: ${getBrandColor(office.brand)}">${office.brandName}</span>
                    <img src="${office.imageUrl}" alt="${office.name}" loading="lazy">
                </div>
                <div class="card-content">
                    <div class="card-header">
                        <h4 class="office-name">${office.name}</h4>
                        <div class="office-rating">
                            <i class="ph-fill ph-star"></i>
                            <span>${office.rating}</span>
                        </div>
                    </div>
                    <div class="office-location">
                        <i class="ph-fill ph-map-pin"></i>
                        <span>${office.address}</span>
                        ${office.distance ? `<span class="distance-tag">${office.distance.toFixed(1)}km</span>` : ''}
                    </div>
                    <div class="card-amenities">
                        ${amenitiesHTML}
                    </div>
                    <div class="card-footer">
                        <span class="price-text">${office.priceConfig}</span>
                        <i class="ph ph-arrow-right" style="color: var(--accent-primary); font-size: 1.2rem;"></i>
                    </div>
                </div>
            `;

            card.addEventListener('click', () => openModal(office));

            officeListContainer.appendChild(card);
        });
    }

    function getBrandColor(brandId) {
        switch (brandId) {
            case 'wework': return '#fff';
            case 'fastfive': return '#ff8a65';
            case 'sparkplus': return '#69f0ae';
            case 'studycafe': return '#818cf8';
            default: return '#fff';
        }
    }

    // Filtering Logic
    function applyFilters() {
        let filtered = mockOffices.filter(office => {
            // Text search
            const matchSearch = office.name.toLowerCase().includes(state.search.toLowerCase()) ||
                office.address.toLowerCase().includes(state.search.toLowerCase());

            // Dropdown filters
            const matchBrand = state.brand === 'all' || office.brand === state.brand;
            const matchRegion = state.region === 'all' || office.region === state.region;

            // Amenity tags filter (must contain ALL active tags)
            const matchAmenities = state.activeAmenities.every(tag => office.amenities.includes(tag));

            return matchSearch && matchBrand && matchRegion && matchAmenities;
        });

        // If user location is active, sort by proximity
        if (state.userLocation) {
            filtered = filtered.map(office => ({
                ...office,
                distance: calculateDistance(
                    state.userLocation.lat,
                    state.userLocation.lng,
                    office.lat,
                    office.lng
                )
            })).sort((a, b) => a.distance - b.distance);
        }

        renderOffices(filtered);
    }

    // Distance calculation utility (Haversine Formula)
    function calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    // Event Listeners Setup
    function setupEventListeners() {
        searchInput.addEventListener('input', (e) => {
            state.search = e.target.value;
            applyFilters();
        });

        brandFilter.addEventListener('change', (e) => {
            state.brand = e.target.value;
            applyFilters();
        });

        regionFilter.addEventListener('change', (e) => {
            state.region = e.target.value;
            applyFilters();
        });

        amenityTags.forEach(tag => {
            tag.addEventListener('click', () => {
                const amenityVal = tag.dataset.amenity;
                tag.classList.toggle('active');

                if (tag.classList.contains('active')) {
                    state.activeAmenities.push(amenityVal);
                } else {
                    state.activeAmenities = state.activeAmenities.filter(a => a !== amenityVal);
                }
                applyFilters();
            });
        });

        resetBtn.addEventListener('click', () => {
            state.search = '';
            state.brand = 'all';
            state.region = 'all';
            state.activeAmenities = [];

            searchInput.value = '';
            brandFilter.value = 'all';
            regionFilter.value = 'all';
            amenityTags.forEach(t => t.classList.remove('active'));

            applyFilters();
        });

        nearMeBtn.addEventListener('click', () => {
            if (nearMeBtn.classList.contains('active')) {
                state.userLocation = null;
                nearMeBtn.classList.remove('active');
                applyFilters();
                return;
            }

            if ("geolocation" in navigator) {
                nearMeBtn.textContent = '위치 찾는 중...';
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        state.userLocation = {
                            lat: position.coords.latitude,
                            lng: position.coords.longitude
                        };
                        nearMeBtn.innerHTML = '<i class="ph ph-navigation-arrow-circle"></i> 내 주변 OFF';
                        nearMeBtn.classList.add('active');
                        applyFilters();
                    },
                    (error) => {
                        alert("위치 정보를 가져올 수 없습니다. 권한을 확인해주세요.");
                        nearMeBtn.innerHTML = '<i class="ph ph-navigation-arrow-circle"></i> 내 주변';
                    }
                );
            } else {
                alert("이 브라우저는 위치 정보를 지원하지 않습니다.");
            }
        });

        // Modal close events
        closeModalBtn.addEventListener('click', closeModal);
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModal();
        });
    }

    // Modal Logic
    function openModal(office) {
        document.body.style.overflow = 'hidden'; // Prevent background scrolling

        const fullAmenitiesHtml = office.amenities.map(amenity => `
            <div class="modal-amenity-item">
                <i class="ph ${iconMapping[amenity] || 'ph-check-circle'}" style="font-size: 1.5rem; color: var(--accent-primary);"></i>
                <span>${amenityLabels[amenity]}</span>
            </div>
        `).join('');

        modalBody.innerHTML = `
            <img src="${office.imageUrl}" alt="${office.name}" class="modal-hero">
            <div class="modal-card-body">
                <div class="modal-title-area">
                    <span class="brand-badge" style="position: relative; top: 0; left: 0; display: inline-block; margin-bottom: 12px; font-size: 0.9rem;">
                        ${office.brandName}
                    </span>
                    <h2>${office.name}</h2>
                    <div class="modal-meta">
                        <span><i class="ph-fill ph-map-pin"></i> ${office.address}</span>
                        <span style="color: var(--warning)"><i class="ph-fill ph-star"></i> ${office.rating}</span>
                    </div>
                </div>
                
                <p class="modal-desc">${office.description}</p>
                
                <h4 class="modal-section-title">제공 시설 및 서비스</h4>
                <div class="modal-amenities-grid">
                    ${fullAmenitiesHtml}
                </div>
                
                <div class="modal-action">
                    <div>
                        <p style="color: var(--text-secondary); margin-bottom: 4px;">예상 견적</p>
                        <h3 style="font-size: 1.8rem;">${office.priceConfig}</h3>
                    </div>
                    <button class="btn-primary" style="padding: 16px 32px; font-size: 1.1rem;">상담 신청하기</button>
                </div>
            </div>
        `;

        requestAnimationFrame(() => {
            modalOverlay.classList.add('active');
        });
    }

    function closeModal() {
        modalOverlay.classList.remove('active');
        setTimeout(() => {
            document.body.style.overflow = '';
            modalBody.innerHTML = '';
        }, 300); // Wait for transition
    }

    // Keyframe injection for fast dynamic animations
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(style);

    // Run
    init();
});
