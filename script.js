
$(document).ready(function () {

    // DATA RUANGAN CADANGAN
    const dataCadangan = [
        {
            id: 1,
            nama: "Ruang Meeting A",
            kapasitas: 10,
            fasilitas: "AC, WiFi, Proyektor, Meja Meeting"
        },
        {
            id: 2,
            nama: "Ruang Meeting B",
            kapasitas: 20,
            fasilitas: "AC, WiFi, TV, Whiteboard"
        },
        {
            id: 3,
            nama: "Ruang Meeting C",
            kapasitas: 30,
            fasilitas: "AC, WiFi, Proyektor, Sound System"
        },
        {
            id: 4,
            nama: "Ruang Meeting D",
            kapasitas: 5,
            fasilitas: "AC, WiFi, Meja Diskusi"
        }
    ];

    let daftarRuangan = [];

    // MENGAMBIL DATA BOOKING DARI LOCAL STORAGE
    function ambilDataBooking() {
        try {
            const data = JSON.parse(
                localStorage.getItem("dataBooking")
            );

            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    let dataBooking = ambilDataBooking();

    // MENCEGAH HTML MASUK SEBAGAI KODE
    function escapeHTML(teks) {
        return String(teks).replace(/[&<>"']/g, function (karakter) {
            const simbol = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return simbol[karakter];
        });
    }

    // MENYIMPAN DATA BOOKING
    function simpanData() {
        try {
            localStorage.setItem(
                "dataBooking",
                JSON.stringify(dataBooking)
            );
            return true;
        } catch (error) {
            tampilkanNotifikasi(
                "Penyimpanan gagal. Periksa pengaturan browser.",
                "error"
            );
            return false;
        }
    }

    // MENAMPILKAN NOTIFIKASI
    function tampilkanNotifikasi(pesan, jenis) {
        $("#notifikasi")
            .removeClass("success error")
            .addClass(jenis)
            .text(pesan)
            .stop(true, true)
            .fadeIn(200);

        setTimeout(function () {
            $("#notifikasi").fadeOut(300);
        }, 4000);
    }

    // AJAX MENGAMBIL DATA JSON
    function muatDataRuangan() {

        $.ajax({
            url: "data/ruangan.json",
            method: "GET",
            dataType: "json",

            success: function (data) {
                daftarRuangan = data;

                tampilkanRuangan();
                isiPilihanRuangan();
            },

            error: function () {
                console.warn(
                    "AJAX gagal. Menggunakan data cadangan."
                );

                daftarRuangan = dataCadangan;

                tampilkanRuangan();
                isiPilihanRuangan();
            }
        });
    }

    // MENAMPILKAN KARTU RUANGAN
    function tampilkanRuangan() {

        let hasil = "";

        daftarRuangan.forEach(function (ruangan) {

            hasil += `
                <div class="room-card">
                    <h3>${escapeHTML(ruangan.nama)}</h3>

                    <p>
                        Kapasitas:
                        ${escapeHTML(ruangan.kapasitas)}
                        Orang
                    </p>

                    <p>
                        Fasilitas:
                        ${escapeHTML(ruangan.fasilitas)}
                    </p>

                    <button
                        type="button"
                        class="pilih-ruangan"
                        data-id="${ruangan.id}">
                        Pilih Ruangan
                    </button>
                </div>
            `;
        });

        $("#daftar-ruangan").html(hasil);
    }

    // MENGISI PILIHAN RUANGAN PADA FORM
    function isiPilihanRuangan() {

        let pilihan = '<option value="">Pilih ruangan</option>';

        daftarRuangan.forEach(function (ruangan) {

            pilihan += `
                <option value="${ruangan.id}">
                    ${escapeHTML(ruangan.nama)}
                </option>
            `;
        });

        $("#ruangan-pilihan").html(pilihan);
    }

    // TOMBOL PILIH RUANGAN
    $(document).on("click", ".pilih-ruangan", function () {

        const idRuangan = $(this).data("id");

        $("#ruangan-pilihan").val(String(idRuangan));

        $("html, body").animate({
            scrollTop: $("#booking").offset().top - 85
        }, 600);
    });

    // MENAMPILKAN DATA BOOKING
    function tampilkanBooking() {

        let hasil = "";

        if (dataBooking.length === 0) {

            hasil = `
                <tr>
                    <td colspan="5">
                        Belum ada pemesanan.
                    </td>
                </tr>
            `;

        } else {

            dataBooking.forEach(function (booking) {

                hasil += `
                    <tr>
                        <td>${escapeHTML(booking.nama)}</td>
                        <td>${escapeHTML(booking.namaRuangan)}</td>
                        <td>${escapeHTML(booking.tanggal)}</td>
                        <td>${escapeHTML(booking.jam)}</td>
                        <td>
                            <button
                                type="button"
                                class="btn-delete"
                                data-id="${booking.id}">
                                Hapus
                            </button>
                        </td>
                    </tr>
                `;
            });
        }

        $("#tabel-booking").html(hasil);

        tampilkanJadwal();
    }

    // MENAMPILKAN JADWAL BOOKING
    function tampilkanJadwal() {

        let hasil = "";

        if (dataBooking.length === 0) {

            hasil = `
                <tr>
                    <td colspan="4">
                        Belum ada jadwal pemesanan.
                    </td>
                </tr>
            `;

        } else {

            const jadwalUrut = [...dataBooking].sort(function (a, b) {
                return (
                    (a.tanggal + " " + a.jam).localeCompare(
                        b.tanggal + " " + b.jam
                    )
                );
            });

            jadwalUrut.forEach(function (booking) {

                hasil += `
                    <tr>
                        <td>${escapeHTML(booking.namaRuangan)}</td>
                        <td>${escapeHTML(booking.tanggal)}</td>
                        <td>${escapeHTML(booking.jam)}</td>
                        <td>${escapeHTML(booking.nama)}</td>
                    </tr>
                `;
            });
        }

        $("#tabel-jadwal").html(hasil);
    }

    // PROSES FORM BOOKING
    $("#form-booking").on("submit", function (event) {

        event.preventDefault();

        const nama = $("#nama").val().trim();
        const email = $("#email").val().trim();
        const telepon = $("#telepon").val().trim();
        const idRuangan = $("#ruangan-pilihan").val();
        const tanggal = $("#tanggal").val();
        const jam = $("#jam").val();
        const keperluan = $("#keperluan").val().trim();

        // VALIDASI INPUT
        if (
            !nama ||
            !email ||
            !telepon ||
            !idRuangan ||
            !tanggal ||
            !jam ||
            !keperluan
        ) {
            tampilkanNotifikasi(
                "Semua kolom wajib diisi!",
                "error"
            );
            return;
        }

        if (!/^[0-9+]{10,15}$/.test(telepon)) {
            tampilkanNotifikasi(
                "Nomor telepon harus berisi 10-15 angka.",
                "error"
            );
            return;
        }

        const tanggalHariIni = new Date();
        const tahun = tanggalHariIni.getFullYear();
        const bulan = String(
            tanggalHariIni.getMonth() + 1
        ).padStart(2, "0");
        const hari = String(
            tanggalHariIni.getDate()
        ).padStart(2, "0");

        const tanggalMinimum = `${tahun}-${bulan}-${hari}`;

        if (tanggal < tanggalMinimum) {
            tampilkanNotifikasi(
                "Tanggal booking tidak boleh di masa lalu.",
                "error"
            );
            return;
        }

        const ruanganDipilih = daftarRuangan.find(function (ruangan) {
            return String(ruangan.id) === String(idRuangan);
        });

        if (!ruanganDipilih) {
            tampilkanNotifikasi(
                "Ruangan tidak ditemukan.",
                "error"
            );
            return;
        }

        // CEK JADWAL YANG BENTROK
        const bentrok = dataBooking.some(function (booking) {

            return (
                String(booking.ruanganId) === String(idRuangan) &&
                booking.tanggal === tanggal &&
                booking.jam === jam
            );
        });

        if (bentrok) {
            tampilkanNotifikasi(
                "Ruangan sudah dipesan pada tanggal dan jam tersebut!",
                "error"
            );
            return;
        }

        // MEMBUAT DATA BOOKING
        const bookingBaru = {
            id: Date.now().toString(),
            nama: nama,
            email: email,
            telepon: telepon,
            ruanganId: idRuangan,
            namaRuangan: ruanganDipilih.nama,
            tanggal: tanggal,
            jam: jam,
            keperluan: keperluan
        };

        dataBooking.push(bookingBaru);

        // SIMPAN DATA
        if (!simpanData()) {
            dataBooking.pop();
            return;
        }

        // PERBARUI TABEL
        tampilkanBooking();

        // KOSONGKAN FORM
        this.reset();

        // NOTIFIKASI BERHASIL
        tampilkanNotifikasi(
            "Booking berhasil disimpan!",
            "success"
        );

        // PINDAH KE DATA BOOKING
        setTimeout(function () {
            $("html, body").animate({
                scrollTop: $("#data-booking").offset().top - 85
            }, 600);
        }, 500);
    });

    // MENGHAPUS DATA BOOKING
    $(document).on("click", ".btn-delete", function () {

        const id = String($(this).data("id"));

        const konfirmasi = confirm(
            "Apakah Anda yakin ingin menghapus booking ini?"
        );

        if (!konfirmasi) {
            return;
        }

        const dataLama = dataBooking;

        dataBooking = dataBooking.filter(function (booking) {
            return String(booking.id) !== id;
        });

        if (!simpanData()) {
            dataBooking = dataLama;
            return;
        }

        tampilkanBooking();

        tampilkanNotifikasi(
            "Data booking berhasil dihapus!",
            "success"
        );
    });

    // TANGGAL MINIMAL ADALAH HARI INI
    const sekarang = new Date();

    const tanggalSekarang =
        sekarang.getFullYear() + "-" +
        String(sekarang.getMonth() + 1).padStart(2, "0") + "-" +
        String(sekarang.getDate()).padStart(2, "0");

    $("#tanggal").attr("min", tanggalSekarang);

    // JALANKAN PROGRAM
    muatDataRuangan();
    tampilkanBooking();

});
