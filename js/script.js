// ============================================
// SCRIPT.JS - SITTA Logic & Interaksi
// ============================================

// === TOAST NOTIFICATION ===
function showToast(message, type) {
  var toast = document.getElementById('toast');
  if (!toast) return;
  toast.className = 'toast show toast-' + (type || 'info');
  toast.innerHTML = message;
  setTimeout(function() {
    toast.className = 'toast';
  }, 3000);
}

// === MODAL ===
function showModal(id) {
  var modal = document.getElementById(id);
  if (modal) modal.classList.add('active');
}

function closeModal(id) {
  var modal = document.getElementById(id);
  if (modal) modal.classList.remove('active');
}

// Close modal on overlay click
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// === LOGIN ===
function handleLogin(e) {
  e.preventDefault();
  var email = document.getElementById('email').value.trim();
  var password = document.getElementById('password').value.trim();

  if (!email || !password) {
    showToast('⚠️ Harap isi email dan password', 'error');
    return false;
  }

  var user = null;
  for (var i = 0; i < dataPengguna.length; i++) {
    if (dataPengguna[i].email === email && dataPengguna[i].password === password) {
      user = dataPengguna[i];
      break;
    }
  }

  if (user) {
    // Simpan session
    localStorage.setItem('sittaUser', JSON.stringify(user));
    showToast('✅ Login berhasil! Mengalihkan...', 'success');
    setTimeout(function() {
      window.location.href = 'dashboard.html';
    }, 1000);
  } else {
    showToast('❌ Email/password yang anda masukkan salah', 'error');
  }

  return false;
}

// === AUTH CHECK ===
function checkAuth() {
  var user = localStorage.getItem('sittaUser');
  if (!user) {
    window.location.href = 'index.html';
  }
}

function getCurrentUser() {
  var data = localStorage.getItem('sittaUser');
  return data ? JSON.parse(data) : null;
}

// === LOGOUT ===
function logout() {
  localStorage.removeItem('sittaUser');
  window.location.href = 'index.html';
}

// === GREETING ===
function getGreeting() {
  var hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

// === DASHBOARD INIT ===
function initDashboard() {
  var user = getCurrentUser();
  if (!user) return;

  // Greeting
  var greetingEl = document.getElementById('greeting');
  if (greetingEl) {
    greetingEl.textContent = getGreeting() + ', ' + user.nama + '! 👋';
  }

  var subEl = document.getElementById('greetingSub');
  if (subEl) {
    subEl.textContent = user.role + ' - ' + user.lokasi;
  }

  // User info
  var nameEl = document.getElementById('userName');
  if (nameEl) nameEl.textContent = user.nama;

  var roleEl = document.getElementById('userRole');
  if (roleEl) roleEl.textContent = user.role;

  var avatarEl = document.getElementById('userAvatar');
  if (avatarEl) avatarEl.textContent = user.nama.charAt(0).toUpperCase();

  // Stats
  var totalBahan = document.getElementById('totalBahan');
  if (totalBahan) totalBahan.textContent = dataBahanAjar.length;

  var totalStok = document.getElementById('totalStok');
  if (totalStok) {
    var sum = 0;
    for (var i = 0; i < dataBahanAjar.length; i++) {
      sum += dataBahanAjar[i].stok;
    }
    totalStok.textContent = sum.toLocaleString('id-ID');
  }

  var totalPengiriman = document.getElementById('totalPengiriman');
  if (totalPengiriman) totalPengiriman.textContent = Object.keys(dataTracking).length;

  var totalUser = document.getElementById('totalUser');
  if (totalUser) totalUser.textContent = dataPengguna.length;
}

// === TRACKING ===
function searchTracking() {
  var input = document.getElementById('inputDO');
  var nomorDO = input.value.trim();

  if (!nomorDO) {
    showToast('⚠️ Harap masukkan nomor Delivery Order', 'error');
    return;
  }

  var data = dataTracking[nomorDO];

  if (!data) {
    showToast('❌ Nomor DO "' + nomorDO + '" tidak ditemukan', 'error');
    document.getElementById('trackingResult').classList.remove('show');
    document.getElementById('emptyState').style.display = 'block';
    return;
  }

  // Hide empty state, show result
  document.getElementById('emptyState').style.display = 'none';
  document.getElementById('trackingResult').classList.add('show');

  // Render info cards
  var infoHtml = '';
  infoHtml += '<div class="info-card"><div class="info-label">Nomor DO</div><div class="info-value">' + data.nomorDO + '</div></div>';
  infoHtml += '<div class="info-card"><div class="info-label">Nama</div><div class="info-value">' + data.nama + '</div></div>';
  infoHtml += '<div class="info-card"><div class="info-label">Ekspedisi</div><div class="info-value">' + data.ekspedisi + '</div></div>';
  infoHtml += '<div class="info-card"><div class="info-label">Tanggal Kirim</div><div class="info-value">' + data.tanggalKirim + '</div></div>';
  infoHtml += '<div class="info-card"><div class="info-label">Paket</div><div class="info-value">' + data.paket + '</div></div>';
  infoHtml += '<div class="info-card"><div class="info-label">Total</div><div class="info-value" style="color:var(--accent-green)">' + data.total + '</div></div>';
  document.getElementById('trackingInfo').innerHTML = infoHtml;

  // Progress bar
  var totalSteps = data.perjalanan.length;
  var maxSteps = data.status === 'Dikirim' ? totalSteps : totalSteps + 2;
  var percent = Math.round((totalSteps / maxSteps) * 100);
  if (data.status === 'Dikirim') percent = 100;

  var progressBar = document.getElementById('progressBar');
  progressBar.style.width = '0%';
  setTimeout(function() {
    progressBar.style.width = percent + '%';
  }, 100);

  document.getElementById('progressLabel').textContent = 'Status: ' + data.status;
  document.getElementById('progressPercent').textContent = percent + '%';

  // Timeline
  var timelineHtml = '';
  for (var i = 0; i < data.perjalanan.length; i++) {
    var step = data.perjalanan[i];
    var icon = (i === data.perjalanan.length - 1) ? '✓' : '•';
    timelineHtml += '<div class="timeline-item">';
    timelineHtml += '  <div class="timeline-dot">' + icon + '</div>';
    timelineHtml += '  <div class="timeline-content">';
    timelineHtml += '    <div class="timeline-time">' + step.waktu + '</div>';
    timelineHtml += '    <div class="timeline-desc">' + step.keterangan + '</div>';
    timelineHtml += '  </div>';
    timelineHtml += '</div>';
  }
  document.getElementById('timeline').innerHTML = timelineHtml;
}

// === STOK ===
function renderStok(filterText) {
  var tbody = document.getElementById('tabelStok');
  if (!tbody) return;

  var filtered = dataBahanAjar;
  if (filterText) {
    var q = filterText.toLowerCase();
    filtered = [];
    for (var i = 0; i < dataBahanAjar.length; i++) {
      var item = dataBahanAjar[i];
      if (item.kodeBarang.toLowerCase().indexOf(q) !== -1 ||
          item.namaBarang.toLowerCase().indexOf(q) !== -1 ||
          item.kodeLokasi.toLowerCase().indexOf(q) !== -1) {
        filtered.push(item);
      }
    }
  }

  var html = '';
  for (var i = 0; i < filtered.length; i++) {
    var item = filtered[i];
    var stokColor = item.stok > 300 ? 'var(--accent-green)' : item.stok > 150 ? 'var(--accent-orange)' : 'var(--accent-red)';
    var stokPercent = Math.min((item.stok / 600) * 100, 100);
    var badgeClass = item.stok > 300 ? 'badge-green' : item.stok > 150 ? 'badge-orange' : 'badge-red';

    html += '<tr>';
    html += '<td>' + (i + 1) + '</td>';
    html += '<td><img src="' + item.cover + '" alt="' + item.namaBarang + '" class="cover-thumb" onerror="this.style.display=\'none\'"></td>';
    html += '<td><span class="badge badge-blue">' + item.kodeLokasi + '</span></td>';
    html += '<td style="font-weight:600">' + item.kodeBarang + '</td>';
    html += '<td>' + item.namaBarang + '</td>';
    html += '<td><span class="badge badge-blue">' + item.jenisBarang + '</span></td>';
    html += '<td>Edisi ' + item.edisi + '</td>';
    html += '<td><div class="stok-indicator"><span class="badge ' + badgeClass + '">' + item.stok + '</span>';
    html += '<div class="stok-bar"><div class="stok-bar-fill" style="width:' + stokPercent + '%;background:' + stokColor + '"></div></div></div></td>';
    html += '</tr>';
  }

  if (filtered.length === 0) {
    html = '<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--text-muted)">Tidak ada data ditemukan</td></tr>';
  }

  tbody.innerHTML = html;

  // Update count
  var countEl = document.getElementById('countBahan');
  if (countEl) countEl.textContent = filtered.length + ' items';
}

function filterStok() {
  var val = document.getElementById('filterSearch').value;
  renderStok(val);
}

function tambahStok(e) {
  e.preventDefault();

  var kodeLokasi = document.getElementById('inputKodeLokasi').value.trim();
  var kodeBarang = document.getElementById('inputKodeBarang').value.trim();
  var namaBarang = document.getElementById('inputNamaBarang').value.trim();
  var jenisBarang = document.getElementById('inputJenis').value;
  var edisi = document.getElementById('inputEdisi').value.trim();
  var stok = parseInt(document.getElementById('inputStok').value);

  if (!kodeLokasi || !kodeBarang || !namaBarang || !edisi || isNaN(stok)) {
    showToast('⚠️ Harap isi semua field dengan benar', 'error');
    return false;
  }

  // Add to data array
  var newItem = {
    kodeLokasi: kodeLokasi,
    kodeBarang: kodeBarang,
    namaBarang: namaBarang,
    jenisBarang: jenisBarang,
    edisi: edisi,
    stok: stok,
    cover: ''
  };
  dataBahanAjar.push(newItem);

  // Re-render
  renderStok();

  // Reset form
  document.getElementById('formTambah').reset();

  showToast('✅ Bahan ajar "' + namaBarang + '" berhasil ditambahkan!', 'success');
  return false;
}

// === SIDEBAR TOGGLE (Mobile) ===
function toggleSidebar() {
  var sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.classList.toggle('open');
}
