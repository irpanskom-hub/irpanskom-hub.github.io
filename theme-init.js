// Muat tema sebelum halaman digambar agar warna tidak berkedip.
try {
    if (localStorage.getItem("irpan-theme") === "light") {
        document.documentElement.classList.add("light-mode");
    }
    const savedAccent = localStorage.getItem("irpan-accent");
    if (savedAccent && ["sage", "ocean", "amber"].includes(savedAccent)) {
        document.documentElement.dataset.accent = savedAccent;
    }
} catch {
    // Halaman tetap memakai tema bawaan jika penyimpanan tidak tersedia.
}
