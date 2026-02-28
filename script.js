// Fungsi untuk load antrian dari localStorage
function loadQueue() {
    const queue = JSON.parse(localStorage.getItem('clinicQueue')) || [];
    return queue;
}

// Fungsi untuk save antrian ke localStorage
function saveQueue(queue) {
    localStorage.setItem('clinicQueue', JSON.stringify(queue));
}

// Fungsi untuk update tampilan di index.html
function updatePublicView() {
    const queue = loadQueue();
    const called = queue.find(q => q.status === 'called');
    document.getElementById('currentCalled').textContent = called ? `${called.id} - ${called.name}` : 'Tidak ada';
    // Jika ada info antrian pribadi, update posisi (jika user sudah ambil antrian)
    if (document.getElementById('myNumber').textContent) {
        const myId = parseInt(document.getElementById('myNumber').textContent);
        const myItem = queue.find(q => q.id === myId);
        if (myItem) {
            const position = queue.filter(q => (q.status === 'waiting' || q.status === 'called') && q.id <= myId).length;
            document.getElementById('myPosition').textContent = position;
        }
    }
}

// Fungsi untuk ambil antrian (di index.html)
if (document.getElementById('queueForm')) {
    document.getElementById('queueForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const queue = loadQueue();
        const newId = queue.length > 0 ? queue[queue.length - 1].id + 1 : 1;
        const newQueueItem = {
            id: newId,
            name: name,
            status: 'waiting',
            timestamp: new Date().toISOString()
        };
        queue.push(newQueueItem);
        saveQueue(queue);
        document.getElementById('myNumber').textContent = newId;
        document.getElementById('myPosition').textContent = queue.filter(q => q.status === 'waiting' || q.status === 'called').length;
        document.getElementById('queueInfo').style.display = 'block';
        updatePublicView();
    });
    // Polling untuk update real-time setiap 5 detik
    setInterval(updatePublicView, 5000);
    updatePublicView(); // Load awal
}

// Fungsi untuk login admin (di admin.html)
if (document.getElementById('adminLogin')) {
    // Cek jika sudah login sebelumnya
    if (localStorage.getItem('isLoggedIn') === 'true') {
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('adminDashboard').style.display = 'block';
        updateAdminView();
    }

    document.getElementById('adminLogin').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        if (username === 'admin' && password === 'admin') {
            localStorage.setItem('isLoggedIn', 'true'); // Simpan status login
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('adminDashboard').style.display = 'block';
            updateAdminView();
        } else {
            alert('Username atau password salah!');
        }
    });
}

// Fungsi untuk logout admin
if (document.getElementById('logout')) {
    document.getElementById('logout').addEventListener('click', function() {
        localStorage.removeItem('isLoggedIn');
        location.reload(); // Refresh untuk kembali ke login
    });
}

// Fungsi untuk update tampilan admin
function updateAdminView() {
    const queue = loadQueue();
    const list = document.getElementById('queueList');
    list.innerHTML = '';
    queue.forEach(item => {
        const li = document.createElement('li');
        li.textContent = `${item.id} - ${item.name} (${item.status}) - ${new Date(item.timestamp).toLocaleString()}`;
        list.appendChild(li);
    });
}

// Fungsi untuk tombol admin (di admin.html)
if (document.getElementById('callNext')) {
    document.getElementById('callNext').addEventListener('click', function() {
        const queue = loadQueue();
        const next = queue.find(q => q.status === 'waiting');
        if (next) {
            next.status = 'called';
            saveQueue(queue);
            updateAdminView();
        }
    });

    document.getElementById('skip').addEventListener('click', function() {
        const queue = loadQueue();
        const called = queue.find(q => q.status === 'called');
        if (called) {
            called.status = 'skipped';
            saveQueue(queue);
            updateAdminView();
        }
    });

    document.getElementById('done').addEventListener('click', function() {
        const queue = loadQueue();
        const called = queue.find(q => q.status === 'called');
        if (called) {
            called.status = 'done';
            saveQueue(queue);
            updateAdminView();
        }
    });

    document.getElementById('reset').addEventListener('click', function() {
        if (confirm('Yakin reset antrian harian?')) {
            localStorage.removeItem('clinicQueue');
            updateAdminView();
        }
    });

    // Polling untuk update real-time setiap 5 detik
    setInterval(updateAdminView, 5000);
}