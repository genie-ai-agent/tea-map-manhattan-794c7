(function () {
  const SPOTS = window.TEA_SPOTS || [];
  const CATS = ['All', 'Afternoon Tea', 'Gong Fu / Asian', 'Matcha Bar', 'Hotel Tea'];
  const CAT_COLOR = {
    'Afternoon Tea': '#ffd166',
    'Gong Fu / Asian': '#9ad8b6',
    'Matcha Bar': '#ff9bbf',
    'Hotel Tea': '#a7c7ff'
  };
  const CAT_TAG = {
    'Afternoon Tea': 'Afternoon',
    'Gong Fu / Asian': 'Gong',
    'Matcha Bar': 'Matcha',
    'Hotel Tea': 'Hotel'
  };

  // ---- Map ----
  const map = L.map('map', {
    scrollWheelZoom: false,
    zoomControl: true
  }).setView([40.7480, -73.9857], 12);

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(map);

  function makeIcon(spot) {
    const color = CAT_COLOR[spot.cat] || '#fff';
    const html = `
      <div class="tea-pin">
        <div class="head" style="background:${color}">${spot.id}</div>
        <div class="tail" style="background:${color}"></div>
      </div>`;
    return L.divIcon({
      className: 'tea-pin-wrap',
      html,
      iconSize: [38, 46],
      iconAnchor: [19, 46],
      popupAnchor: [0, -44]
    });
  }

  const markers = {};
  SPOTS.forEach(spot => {
    const m = L.marker([spot.lat, spot.lng], { icon: makeIcon(spot), riseOnHover: true })
      .bindPopup(`
        <div class="popup">
          <span class="pop-tag" style="background:${CAT_COLOR[spot.cat]}">${spot.cat}</span>
          <h4>${spot.id}. ${spot.name}</h4>
          <p>${spot.blurb}</p>
          <p><strong>${spot.addr}</strong></p>
          <p>${spot.price}</p>
        </div>
      `, { closeButton: true })
      .addTo(map);
    m.on('click', () => setActive(spot.id));
    markers[spot.id] = m;
  });

  // Fit bounds to spots with a little padding
  const group = L.featureGroup(Object.values(markers));
  map.fitBounds(group.getBounds().pad(0.18));

  // ---- List ----
  const listEl = document.getElementById('spotList');
  const countEl = document.getElementById('count');

  function renderList(filter) {
    const items = filter && filter !== 'All' ? SPOTS.filter(s => s.cat === filter) : SPOTS;
    listEl.innerHTML = items.map(s => `
      <li class="spot" data-id="${s.id}" data-cat="${s.cat}" tabindex="0" aria-label="${s.name}">
        <span class="num">${s.id}</span>
        <div class="thumb" aria-hidden="true">${s.emoji}</div>
        <div class="body">
          <div class="meta">
            <span class="tag cat-${CAT_TAG[s.cat]}">${s.cat}</span>
            <span class="tag">${s.price}</span>
          </div>
          <h3>${s.name}</h3>
          <p class="blurb">${s.blurb}</p>
          <p class="addr">📍 ${s.addr}</p>
        </div>
      </li>
    `).join('');
    countEl.textContent = `${items.length} spot${items.length === 1 ? '' : 's'}`;

    // Wire interactions
    listEl.querySelectorAll('.spot').forEach(el => {
      const id = Number(el.dataset.id);
      el.addEventListener('click', () => focusSpot(id));
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); focusSpot(id); }
      });
    });

    // Show/hide markers per filter
    SPOTS.forEach(s => {
      const visible = !filter || filter === 'All' || s.cat === filter;
      if (visible && !map.hasLayer(markers[s.id])) markers[s.id].addTo(map);
      if (!visible && map.hasLayer(markers[s.id])) map.removeLayer(markers[s.id]);
    });
  }

  function focusSpot(id) {
    const s = SPOTS.find(x => x.id === id);
    if (!s) return;
    setActive(id);
    map.flyTo([s.lat, s.lng], 15, { duration: 0.6 });
    markers[id].openPopup();
  }

  function setActive(id) {
    listEl.querySelectorAll('.spot').forEach(el => {
      el.classList.toggle('is-active', Number(el.dataset.id) === id);
    });
  }

  // ---- Filter chips ----
  const chipsEl = document.getElementById('filterChips');
  let currentFilter = 'All';
  chipsEl.innerHTML = CATS.map(c => `
    <button class="chip" role="tab" data-cat="${c}" aria-pressed="${c === 'All'}">${c}</button>
  `).join('');
  chipsEl.querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.cat;
      chipsEl.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      renderList(currentFilter);
    });
  });

  renderList('All');
})();
