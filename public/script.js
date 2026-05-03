// Ambil elemen DOM
const select = document.getElementById('videoSelect');
const player = document.getElementById('player');
const videoContainer = document.getElementById('videoContainer');
const errorMessage = document.getElementById('errorMessage');

// Tampilkan pesan error
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

// Ambil daftar video dari server
async function loadVideos() {
    try {
        const response = await fetch('/api/videos');

        if (!response.ok) throw new Error('Gagal mengambil data dari server');

        const data = await response.json();

        // Kosongkan select
        select.innerHTML = '';

        if (!data.videos || data.videos.length === 0) {
            const option = document.createElement('option');
            option.textContent = '❌ Tidak ada video ditemukan';
            option.disabled = true;
            select.appendChild(option);
            select.disabled = false;
            return;
        }

        // Tambahkan option default
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = '📹 -- Pilih video --';
        select.appendChild(defaultOption);

        // Tambahkan semua video
        data.videos.forEach(vid => {
            const option = document.createElement('option');
            option.value = vid.file_id;
            const size = vid.file_size ? ` (${Math.round(vid.file_size / 1024 / 1024 * 10) / 10} MB)` : '';
            option.textContent = `${vid.file_name || 'Video'} - ${vid.width}x${vid.height}${size}`;
            select.appendChild(option);
        });

        select.disabled = false;

    } catch (error) {
        console.error('Error:', error);
        select.innerHTML = '<option>❌ Gagal memuat video</option>';
        select.disabled = false;
        showError('Gagal memuat daftar video. Pastikan server berjalan.');
    }
}

// Saat user memilih video
function onVideoSelect() {
    const fileId = select.value;

    if (fileId) {
        // Tampilkan video container
        videoContainer.style.display = 'block';

        // Set source video (via proxy server)
        player.src = `/api/video/${fileId}`;
        player.load();

        // Coba play (bisa gagal karena autoplay policy)
        player.play().catch(e => {
            console.log('Autoplay dicegah browser. User harus klik play manual.');
        });
    } else {
        // Sembunyikan video jika tidak ada pilihan
        videoContainer.style.display = 'none';
        player.src = '';
    }
}

// Event listener
select.addEventListener('change', onVideoSelect);

// Load video saat halaman dibuka
loadVideos();