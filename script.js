'use strict';
/* =====================================================================
   ITCareer / NEXORA — script.js
   Data disimpan di LocalStorage. Autentikasi = MODE DEMO (lihat AuthService).
   ===================================================================== */

/* ---------- Utilitas ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch { /* abaikan */ } }
};
const isUrl = v => { try { return /^https?:$/.test(new URL(v).protocol); } catch { return false; } };
const ago = ts => {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'baru saja';
  if (s < 3600) return Math.floor(s / 60) + ' menit lalu';
  if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
  return Math.floor(s / 86400) + ' hari lalu';
};
const initials = n => (n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

const ICONS = {
  network: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12l-6 5M12 12l6 5"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  code: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  headset: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/>',
  cloud: '<path d="M7 18a4 4 0 010-8 5.5 5.5 0 0110.6 1.5A3.3 3.3 0 0117 18z"/>',
  pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  book: '<path d="M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6a3 3 0 00-3 3v13a2 2 0 012-2h7z"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>',
  folder: '<path d="M3 6a2 2 0 012-2h4l2 3h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 005 5L21 13l-8 8-4-4 8-8zM3 21l4-4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'
};
const ic = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* =====================================================================
   DATA
   ===================================================================== */
const HUE = { Infrastruktur: 212, Keamanan: 232, Pengembangan: 198, Dukungan: 222, Cloud: 190, Data: 205, Desain: 245 };

const CAREERS = [
  { id: 'network-engineer', name: 'Network Engineer', cat: 'Infrastruktur', icon: 'network',
    desc: 'Merancang, membangun, dan memelihara jaringan komputer agar komunikasi data berjalan cepat, stabil, dan aman.',
    duties: ['Merancang topologi dan skema IP jaringan', 'Mengonfigurasi router, switch, dan firewall', 'Memantau performa serta mengatasi gangguan jaringan', 'Mendokumentasikan konfigurasi dan perubahan'],
    skills: ['TCP/IP & subnetting', 'Routing & switching', 'VLAN, NAT, VPN', 'Troubleshooting'],
    tools: ['Cisco Packet Tracer', 'MikroTik WinBox', 'Wireshark', 'GNS3'],
    path: ['Teknisi Jaringan', 'Junior Network Engineer', 'Network Engineer', 'Senior Network Engineer', 'Network Architect'], learn: ['net', 'sec'] },
  { id: 'system-administrator', name: 'System Administrator', cat: 'Infrastruktur', icon: 'server',
    desc: 'Mengelola server, layanan, dan akun pengguna agar sistem perusahaan selalu tersedia dan terawat.',
    duties: ['Mengelola server Linux/Windows', 'Backup, patching, dan monitoring', 'Mengelola akun dan hak akses pengguna', 'Menjaga ketersediaan layanan'],
    skills: ['Linux & Windows Server', 'Scripting (Bash/PowerShell)', 'Dasar jaringan', 'Keamanan sistem'],
    tools: ['Ubuntu Server', 'Windows Server', 'Proxmox', 'Zabbix'],
    path: ['IT Support', 'Junior SysAdmin', 'System Administrator', 'Senior SysAdmin', 'Infrastructure Lead / DevOps'], learn: ['srv', 'net'] },
  { id: 'cybersecurity-analyst', name: 'Cybersecurity Analyst', cat: 'Keamanan', icon: 'shield',
    desc: 'Melindungi sistem dan data dari ancaman siber dengan memantau, menganalisis, dan merespons insiden keamanan.',
    duties: ['Memantau log dan alert keamanan', 'Menganalisis insiden dan kerentanan', 'Menyusun rekomendasi perbaikan', 'Edukasi keamanan untuk pengguna'],
    skills: ['Keamanan jaringan', 'Analisis log', 'Pemahaman ancaman & kerentanan', 'Berpikir kritis'],
    tools: ['Wireshark', 'Nmap', 'Wazuh / SIEM', 'Kali Linux (hanya dengan izin)'],
    path: ['IT Support', 'Junior SOC Analyst', 'Security Analyst', 'Security Engineer', 'Security Architect'], learn: ['sec', 'net'] },
  { id: 'frontend-developer', name: 'Frontend Developer', cat: 'Pengembangan', icon: 'layout',
    desc: 'Membangun tampilan website yang menarik, responsif, dan mudah digunakan di sisi pengguna.',
    duties: ['Menerjemahkan desain menjadi antarmuka', 'Memastikan tampilan responsif dan aksesibel', 'Mengintegrasikan API', 'Mengoptimalkan performa halaman'],
    skills: ['HTML, CSS, JavaScript', 'Responsive design', 'Git', 'Dasar UI/UX'],
    tools: ['VS Code', 'Chrome DevTools', 'Git & GitHub', 'Figma'],
    path: ['Junior Frontend', 'Frontend Developer', 'Senior Frontend', 'Tech Lead'], learn: ['web'] },
  { id: 'backend-developer', name: 'Backend Developer', cat: 'Pengembangan', icon: 'layers',
    desc: 'Membangun logika server, API, dan database yang menjadi mesin di balik aplikasi web dan mobile.',
    duties: ['Membangun REST API', 'Mengelola database', 'Menerapkan autentikasi dan keamanan', 'Deploy dan monitoring layanan'],
    skills: ['Satu bahasa backend (Node.js/PHP/Python)', 'SQL', 'REST API', 'Keamanan dasar'],
    tools: ['Node.js / Laravel / Django', 'MySQL / PostgreSQL', 'Postman', 'Docker'],
    path: ['Junior Backend', 'Backend Developer', 'Senior Backend', 'Software Architect'], learn: ['web', 'srv'] },
  { id: 'it-support', name: 'IT Support Specialist', cat: 'Dukungan', icon: 'headset',
    desc: 'Garda terdepan IT yang membantu pengguna menyelesaikan masalah perangkat, aplikasi, dan jaringan sehari-hari.',
    duties: ['Menangani tiket dan keluhan pengguna', 'Instalasi dan perawatan perangkat', 'Troubleshooting hardware dan software', 'Memberi edukasi penggunaan teknologi'],
    skills: ['Troubleshooting', 'Komunikasi', 'Sistem operasi', 'Dasar jaringan'],
    tools: ['Sistem tiket / helpdesk', 'Remote desktop', 'Windows & Linux', 'Antivirus'],
    path: ['Helpdesk', 'IT Support', 'Senior IT Support', 'SysAdmin / Network Engineer'], learn: ['hw', 'net'] },
  { id: 'cloud-engineer', name: 'Cloud Engineer', cat: 'Cloud', icon: 'cloud',
    desc: 'Merancang dan mengelola infrastruktur di platform cloud agar aplikasi mudah diskalakan dan efisien biaya.',
    duties: ['Mengelola infrastruktur cloud', 'Mengotomatisasi deployment', 'Mengoptimalkan biaya dan performa', 'Menjaga keamanan layanan cloud'],
    skills: ['Konsep cloud', 'Linux', 'Jaringan', 'Scripting & container dasar'],
    tools: ['AWS / Azure / GCP', 'Docker', 'Terraform', 'Linux'],
    path: ['SysAdmin', 'Junior Cloud Engineer', 'Cloud Engineer', 'Cloud Architect'], learn: ['cloud', 'srv'] },
  { id: 'database-administrator', name: 'Database Administrator', cat: 'Data', icon: 'database',
    desc: 'Menjaga basis data tetap cepat, aman, dan selalu dapat dipulihkan saat terjadi masalah.',
    duties: ['Backup dan restore database', 'Optimasi query dan performa', 'Mengatur hak akses data', 'Menjamin ketersediaan database'],
    skills: ['SQL', 'Desain basis data', 'Backup & recovery', 'Keamanan data'],
    tools: ['MySQL', 'PostgreSQL', 'MongoDB', 'DBeaver'],
    path: ['Junior DBA', 'Database Administrator', 'Senior DBA', 'Data Architect'], learn: ['web', 'srv'] },
  { id: 'ui-ux-designer', name: 'UI/UX Designer', cat: 'Desain', icon: 'pen',
    desc: 'Merancang pengalaman dan tampilan produk digital agar mudah dipahami dan menyenangkan dipakai.',
    duties: ['Riset kebutuhan pengguna', 'Membuat wireframe dan prototipe', 'Menyusun design system', 'Menguji kegunaan (usability test)'],
    skills: ['Prinsip desain visual', 'User research', 'Prototyping', 'Komunikasi'],
    tools: ['Figma', 'FigJam', 'Miro', 'Canva'],
    path: ['Junior Designer', 'UI/UX Designer', 'Senior Designer', 'Design Lead'], learn: ['web'] },
  { id: 'software-developer', name: 'Software Developer', cat: 'Pengembangan', icon: 'cpu',
    desc: 'Menganalisis kebutuhan lalu merancang, menulis, menguji, dan memelihara perangkat lunak.',
    duties: ['Menganalisis kebutuhan pengguna', 'Menulis dan menguji kode', 'Melakukan code review', 'Memelihara dan memperbaiki aplikasi'],
    skills: ['Pemrograman (Java/Python/C#/JS)', 'Struktur data & algoritma', 'Git', 'Testing'],
    tools: ['VS Code / IntelliJ', 'Git & GitHub', 'Docker', 'Jira'],
    path: ['Junior Developer', 'Software Developer', 'Senior Developer', 'Tech Lead / Architect'], learn: ['web'] }
];

/* Materi: [judul, ringkasan, [poin penting]] */
const CATS = [
  { id: 'net', name: 'Networking', icon: 'network', desc: 'Fondasi jaringan komputer untuk siswa TKJ.',
    topics: [
      ['Dasar Jaringan Komputer', 'Jaringan komputer menghubungkan dua perangkat atau lebih agar dapat bertukar data. Jaringan dikelompokkan berdasarkan jangkauan (LAN, MAN, WAN) dan bentuk hubungan (topologi star, bus, ring, mesh).', ['Model OSI 7 lapis dan TCP/IP 4 lapis', 'Perangkat dasar: router, switch, access point, kabel UTP', 'Protokol umum: HTTP, DNS, DHCP, FTP']],
      ['IP Address', 'IP Address adalah alamat logis perangkat dalam jaringan. IPv4 terdiri dari 32 bit yang ditulis dalam empat oktet, sedangkan IPv6 memakai 128 bit.', ['Rentang IP privat: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16', 'Subnet mask menentukan bagian network dan bagian host', 'Gateway adalah pintu keluar menuju jaringan lain']],
      ['Subnetting', 'Subnetting membagi satu blok jaringan menjadi beberapa subnet agar alamat IP lebih efisien dan lalu lintas lebih terkendali.', ['Jumlah host per subnet = 2^n − 2', 'Contoh: /24 = 254 host, /26 = 62 host, /30 = 2 host', 'Gunakan VLSM agar ukuran subnet sesuai kebutuhan']],
      ['Routing dan Switching', 'Switch meneruskan frame berdasarkan MAC address di Layer 2, sedangkan router meneruskan paket berdasarkan IP address di Layer 3.', ['VLAN memisahkan broadcast domain', 'Routing statis vs dinamis (RIP, OSPF)', 'Tabel routing menentukan jalur menuju tujuan']],
      ['Mikrotik', 'MikroTik adalah perangkat dengan sistem operasi RouterOS yang populer untuk jaringan sekolah, warnet, dan ISP kecil. Konfigurasi dapat dilakukan lewat WinBox, WebFig, atau terminal.', ['Konfigurasi dasar: IP address, DHCP server, NAT masquerade', 'Fitur umum: firewall, queue (manajemen bandwidth), hotspot', 'Selalu backup konfigurasi sebelum mengubah pengaturan']],
      ['Cisco', 'Cisco adalah vendor perangkat jaringan dengan sertifikasi CCNA yang dikenal industri. Latihan bisa dilakukan di Cisco Packet Tracer tanpa perangkat fisik.', ['Mode CLI: user EXEC, privileged EXEC, global configuration', 'Perintah dasar: show running-config, interface, ip address', 'Simpan konfigurasi dengan copy running-config startup-config']],
      ['Troubleshooting Jaringan', 'Troubleshooting dilakukan berurutan dari lapisan paling bawah: kabel dan perangkat, lalu IP, kemudian layanan.', ['Gunakan ping, tracert/traceroute, ipconfig/ifconfig, nslookup', 'Periksa fisik: kabel, lampu indikator port, daya', 'Dokumentasikan masalah dan solusi yang dipakai']]
    ],
    quiz: [
      { q: 'Berapa jumlah host yang dapat dipakai pada subnet /24?', o: ['254', '256', '255', '128'], a: 0 },
      { q: 'Perangkat yang meneruskan paket berdasarkan IP address adalah…', o: ['Router', 'Hub', 'Repeater', 'Kabel UTP'], a: 0 },
      { q: 'Perintah untuk menguji konektivitas ke host lain adalah…', o: ['ping', 'chmod', 'mkdir', 'format'], a: 0 }
    ] },
  { id: 'web', name: 'Web Development', icon: 'code', desc: 'Dari HTML sampai backend untuk membuat website.',
    topics: [
      ['HTML', 'HTML (HyperText Markup Language) adalah kerangka struktur halaman web. Gunakan elemen semantik agar halaman mudah dipahami mesin pencari dan pembaca layar.', ['Elemen semantik: header, nav, main, section, footer', 'Atribut penting: alt, href, src, id, class', 'Form: input, label, select, button']],
      ['CSS', 'CSS mengatur tampilan: warna, jarak, tata letak, dan animasi. Memahami box model adalah kunci menata elemen.', ['Box model: content, padding, border, margin', 'Layout modern dengan Flexbox dan Grid', 'Variabel CSS (custom properties) untuk tema']],
      ['JavaScript', 'JavaScript membuat halaman interaktif: merespons klik, memvalidasi form, dan mengubah isi halaman lewat DOM.', ['DOM dan event listener', 'Fetch API dan format JSON', 'Variabel let/const, fungsi, array, objek']],
      ['Responsive Web Design', 'Desain responsif membuat tampilan menyesuaikan ukuran layar HP, tablet, dan laptop.', ['Tag meta viewport', 'Media query dan pendekatan mobile-first', 'Satuan relatif: rem, %, vw']],
      ['Frontend Development', 'Frontend mencakup semua yang dilihat dan disentuh pengguna. Selain kode, perhatikan performa, aksesibilitas, dan kerja tim dengan Git.', ['Git dan GitHub untuk versi kode', 'Aksesibilitas: kontras warna, label, navigasi keyboard', 'Optimasi gambar dan performa muat halaman']],
      ['Backend Development', 'Backend memproses permintaan, menjalankan logika bisnis, dan berbicara dengan database.', ['REST API dan HTTP method (GET, POST, PUT, DELETE)', 'Pilihan bahasa: Node.js, PHP, Python', 'Validasi input dan hashing password']]
    ],
    quiz: [
      { q: 'Properti CSS untuk membuat layout fleksibel satu dimensi adalah…', o: ['display: flex', 'float: none', 'position: static', 'z-index'], a: 0 },
      { q: 'Method JavaScript untuk memilih elemen berdasarkan id adalah…', o: ['document.getElementById()', 'window.alert()', 'Math.random()', 'console.log()'], a: 0 },
      { q: 'Meta tag agar website responsif di HP adalah…', o: ['viewport', 'charset', 'author', 'keywords'], a: 0 }
    ] },
  { id: 'sec', name: 'Cybersecurity', icon: 'shield', desc: 'Dasar keamanan untuk melindungi sistem dan data.',
    topics: [
      ['Dasar Keamanan Jaringan', 'Keamanan informasi berdiri di atas tiga pilar: Confidentiality, Integrity, dan Availability (CIA triad).', ['Ancaman umum: malware, phishing, DoS, man-in-the-middle', 'Defense in depth: beberapa lapis pertahanan', 'Prinsip least privilege']],
      ['Keamanan Akun', 'Sebagian besar kebocoran akun terjadi karena kata sandi lemah dan phishing, bukan peretasan canggih.', ['Gunakan kata sandi panjang dan unik per akun', 'Aktifkan verifikasi dua langkah (2FA)', 'Waspadai tautan dan lampiran mencurigakan']],
      ['Firewall', 'Firewall menyaring lalu lintas jaringan berdasarkan aturan. Aturan dievaluasi berurutan sehingga urutan sangat penting.', ['Stateful vs stateless', 'Kebijakan default deny, izinkan seperlunya', 'Contoh: ufw/iptables di Linux, filter rule di MikroTik']],
      ['Enkripsi', 'Enkripsi mengubah data menjadi bentuk yang tidak terbaca tanpa kunci. Hashing berbeda: bersifat satu arah dan dipakai untuk menyimpan password.', ['Simetris (AES) vs asimetris (RSA)', 'Hash (SHA-256) bukan enkripsi', 'HTTPS memakai TLS untuk mengamankan koneksi web']],
      ['Pengenalan Keamanan Siber', 'Dunia keamanan siber terbagi antara tim bertahan (blue team) dan tim penguji (red team). Etika adalah syarat utama.', ['Kerentanan (CVE) dan pentingnya patching', 'Uji keamanan hanya dengan izin tertulis', 'Karier: SOC Analyst, Security Engineer, Pentester']]
    ],
    quiz: [
      { q: 'CIA triad terdiri dari…', o: ['Confidentiality, Integrity, Availability', 'Control, Input, Access', 'Cache, Index, Archive', 'Connect, Inspect, Alert'], a: 0 },
      { q: 'Teknik yang bersifat satu arah dan dipakai menyimpan password adalah…', o: ['Hashing', 'Enkripsi simetris', 'Kompresi', 'Enkapsulasi'], a: 0 },
      { q: 'Verifikasi dua langkah (2FA) berfungsi untuk…', o: ['Menambah lapisan verifikasi akun', 'Mempercepat internet', 'Menghapus malware', 'Menambah RAM'], a: 0 }
    ] },
  { id: 'hw', name: 'Hardware & Software', icon: 'cpu', desc: 'Mengenal, merakit, dan memperbaiki komputer.',
    topics: [
      ['Komponen Komputer', 'Komputer terdiri dari CPU, RAM, penyimpanan, motherboard, PSU, dan opsional GPU. Setiap komponen harus kompatibel.', ['SSD lebih cepat dari HDD', 'Cek kecocokan socket CPU dan tipe RAM', 'PSU harus cukup untuk total daya komponen']],
      ['Perakitan PC', 'Perakitan dilakukan berurutan dan hati-hati terhadap listrik statis (ESD).', ['Pasang CPU, RAM, dan cooler ke motherboard sebelum ke casing', 'Pasang thermal paste secukupnya', 'Lanjutkan PSU, storage, kabel, lalu uji POST']],
      ['Instalasi Sistem Operasi', 'Instalasi biasanya lewat flashdisk bootable dan pengaturan urutan boot di BIOS/UEFI.', ['Buat bootable USB (Rufus/Ventoy)', 'Atur boot order dan partisi disk', 'Backup data sebelum instalasi dan pasang driver sesudahnya']],
      ['Troubleshooting Hardware', 'Cari penyebab dengan mengisolasi komponen satu per satu.', ['Perhatikan kode beep POST', 'Tes dengan komponen pengganti yang diketahui baik', 'Periksa suhu, debu, dan kabel longgar']]
    ],
    quiz: [
      { q: 'Memori sementara yang cepat untuk menjalankan program adalah…', o: ['RAM', 'HDD', 'BIOS', 'PSU'], a: 0 },
      { q: 'Proses pengecekan hardware saat komputer dinyalakan disebut…', o: ['POST', 'Defrag', 'Format', 'Boot loader'], a: 0 },
      { q: 'Hal yang perlu dihindari saat merakit PC adalah…', o: ['Listrik statis (ESD)', 'Memakai obeng', 'Membaca manual', 'Memakai meja kerja'], a: 0 }
    ] },
  { id: 'srv', name: 'Server Administration', icon: 'server', desc: 'Mengelola Linux, Windows Server, dan virtualisasi.',
    topics: [
      ['Linux Server', 'Linux adalah pilihan utama untuk server karena stabil, ringan, dan fleksibel. Distro populer: Ubuntu Server, Debian, Rocky Linux.', ['Perintah dasar: ls, cd, chmod, systemctl, apt', 'Akses jarak jauh lewat SSH', 'Kelola user, grup, dan permission file']],
      ['Windows Server', 'Windows Server banyak dipakai di perusahaan untuk Active Directory, DNS, dan DHCP.', ['Active Directory untuk manajemen user terpusat', 'Group Policy mengatur kebijakan perangkat', 'Role dan feature lewat Server Manager']],
      ['Proxmox', 'Proxmox VE adalah platform virtualisasi open source untuk menjalankan banyak mesin virtual dan container.', ['VM berbasis KVM dan container LXC', 'Snapshot dan backup VM', 'Mudah dikelola lewat antarmuka web']],
      ['Virtualisasi', 'Virtualisasi memungkinkan satu mesin fisik menjalankan beberapa sistem operasi terisolasi.', ['Hypervisor tipe 1 (bare-metal) vs tipe 2 (hosted)', 'VirtualBox dan VMware untuk belajar', 'Manfaat: efisiensi, isolasi, dan mudah dipindahkan']],
      ['Manajemen Server', 'Server yang sehat butuh pemantauan, pembaruan, dan cadangan yang teratur.', ['Monitoring: Zabbix, Grafana', 'Aturan backup 3-2-1', 'Baca log dan terapkan update secara terjadwal']]
    ],
    quiz: [
      { q: 'Perintah Linux untuk mengelola layanan (service) pada systemd adalah…', o: ['systemctl', 'mkdir', 'echo', 'grep'], a: 0 },
      { q: 'Platform virtualisasi open source berbasis KVM adalah…', o: ['Proxmox VE', 'Photoshop', 'WinRAR', 'Notepad'], a: 0 },
      { q: 'Aturan backup 3-2-1 berarti…', o: ['3 salinan, 2 jenis media, 1 di lokasi lain', '3 server, 2 admin, 1 firewall', '3 hari, 2 jam, 1 menit', '3 user, 2 grup, 1 root'], a: 0 }
    ] },
  { id: 'cloud', name: 'Cloud Computing', icon: 'cloud', desc: 'Cloud, VPS, hosting, dan penyimpanan online.',
    topics: [
      ['Dasar Cloud Computing', 'Cloud computing menyediakan sumber daya komputasi lewat internet dengan sistem bayar sesuai pemakaian.', ['Model layanan: IaaS, PaaS, SaaS', 'Model penerapan: public, private, hybrid', 'Keunggulan: skalabel dan fleksibel']],
      ['VPS', 'VPS (Virtual Private Server) adalah server virtual dengan sumber daya khusus yang bisa kamu kelola penuh.', ['Pilih spesifikasi sesuai kebutuhan', 'Akses via SSH dan amankan dengan firewall', 'Rutin update sistem']],
      ['Hosting', 'Hosting adalah layanan penyimpanan website agar dapat diakses publik lewat domain.', ['Jenis: shared, VPS, dedicated, cloud', 'Domain dan DNS menghubungkan nama ke IP', 'SSL/TLS mengaktifkan HTTPS']],
      ['Cloud Storage', 'Cloud storage menyimpan file di server penyedia sehingga bisa diakses dari mana saja.', ['Object storage dan sinkronisasi file', 'Atur hak akses dan versioning', 'Sinkronisasi bukan pengganti backup']]
    ],
    quiz: [
      { q: 'Contoh layanan SaaS adalah…', o: ['Aplikasi email berbasis web', 'Kabel fiber optik', 'Motherboard server', 'Switch jaringan'], a: 0 },
      { q: 'IaaS menyediakan…', o: ['Infrastruktur virtual seperti VM dan storage', 'Aplikasi siap pakai', 'Desain antarmuka', 'Layanan cetak'], a: 0 },
      { q: 'Protokol yang mengamankan koneksi website adalah…', o: ['HTTPS', 'HTTP', 'FTP', 'Telnet'], a: 0 }
    ] }
];
const TOPIC_TOTAL = CATS.reduce((a, c) => a + c.topics.length, 0);
const topicId = (cat, i) => cat + '-' + i;

const JOBS = [
  { id: 'j1', company: 'Contoh Teknologi A', pos: 'Network Engineer Trainee', loc: 'Jakarta', type: 'Full-time', cat: 'Infrastruktur', deadline: '31 Jan 2027 (contoh)',
    desc: 'Membantu tim jaringan mengonfigurasi dan memantau perangkat jaringan kantor.', qual: ['Lulusan SMK TKJ / D3 / S1 terkait', 'Paham subnetting dan routing dasar', 'Bersedia belajar dan bekerja shift'], skills: ['Subnetting', 'MikroTik / Cisco', 'Troubleshooting'] },
  { id: 'j2', company: 'Contoh Digital B', pos: 'Magang IT Support', loc: 'Malang', type: 'Magang', cat: 'Dukungan', deadline: '15 Feb 2027 (contoh)',
    desc: 'Mendukung pengguna internal untuk masalah perangkat dan aplikasi.', qual: ['Mahasiswa/siswa tingkat akhir', 'Komunikasi baik', 'Durasi magang 3–6 bulan'], skills: ['Instalasi OS', 'Troubleshooting hardware', 'Komunikasi'] },
  { id: 'j3', company: 'Contoh Network C', pos: 'PKL Teknisi Jaringan', loc: 'Surabaya', type: 'PKL', cat: 'Infrastruktur', deadline: 'Dibuka sepanjang tahun (contoh)',
    desc: 'Program PKL untuk siswa SMK TKJ: pemasangan kabel, konfigurasi router, dan dokumentasi.', qual: ['Siswa SMK jurusan TKJ', 'Surat pengantar sekolah', 'Disiplin dan teliti'], skills: ['Crimping kabel UTP', 'Konfigurasi router dasar', 'Dokumentasi'] },
  { id: 'j4', company: 'Contoh Studio D', pos: 'Junior Frontend Developer', loc: 'Remote', type: 'Kontrak', cat: 'Pengembangan', deadline: '28 Feb 2027 (contoh)',
    desc: 'Mengembangkan antarmuka website responsif bersama tim produk.', qual: ['Portofolio proyek web', 'Paham Git', 'Mampu bekerja dalam tim'], skills: ['HTML', 'CSS', 'JavaScript', 'Git'] },
  { id: 'j5', company: 'Contoh Security E', pos: 'Junior Cybersecurity Analyst', loc: 'Bandung', type: 'Full-time', cat: 'Keamanan', deadline: '20 Jan 2027 (contoh)',
    desc: 'Memantau alert keamanan dan membantu analisis insiden.', qual: ['Paham dasar keamanan jaringan', 'Teliti dan analitis', 'Sertifikasi dasar menjadi nilai tambah'], skills: ['Analisis log', 'Wireshark', 'Dasar firewall'] },
  { id: 'j6', company: 'Contoh Cloud F', pos: 'Cloud Support Intern', loc: 'Remote', type: 'Magang', cat: 'Cloud', deadline: '10 Mar 2027 (contoh)',
    desc: 'Membantu operasional server cloud dan dokumentasi layanan.', qual: ['Mahasiswa IT', 'Familiar dengan Linux', 'Bisa bekerja remote'], skills: ['Linux', 'SSH', 'Konsep cloud'] },
  { id: 'j7', company: 'Contoh Infra G', pos: 'System Administrator Junior', loc: 'Yogyakarta', type: 'Full-time', cat: 'Infrastruktur', deadline: '5 Feb 2027 (contoh)',
    desc: 'Mengelola server Linux/Windows dan jadwal backup perusahaan.', qual: ['Pengalaman PKL/proyek server', 'Paham scripting dasar', 'Siap on-call bergilir'], skills: ['Linux Server', 'Windows Server', 'Bash'] },
  { id: 'j8', company: 'Contoh Kreatif H', pos: 'Magang UI/UX Designer', loc: 'Jakarta', type: 'Magang', cat: 'Desain', deadline: '25 Jan 2027 (contoh)',
    desc: 'Membantu membuat wireframe dan prototipe aplikasi.', qual: ['Portofolio desain (boleh proyek pribadi)', 'Familiar dengan Figma', 'Kreatif dan terbuka pada masukan'], skills: ['Figma', 'Wireframe', 'User research dasar'] }
];

const SAMPLE_PROJECTS = [
  { id: 's1', name: 'Website Sekolah', cat: 'Web Development', tools: ['HTML', 'CSS', 'JavaScript'], desc: 'Website profil sekolah dengan halaman jurusan, galeri kegiatan, dan formulir kontak yang responsif.', github: '', demo: '', icon: 'globe', sample: true },
  { id: 's2', name: 'Simulasi Jaringan Cisco Packet Tracer', cat: 'Networking', tools: ['Cisco Packet Tracer', 'VLAN', 'OSPF'], desc: 'Simulasi jaringan multi-lantai dengan VLAN, inter-VLAN routing, dan routing dinamis OSPF.', github: '', demo: '', icon: 'network', sample: true },
  { id: 's3', name: 'Konfigurasi Linux Server', cat: 'Server & Cloud', tools: ['Ubuntu Server', 'Nginx', 'SSH', 'UFW'], desc: 'Instalasi dan hardening Ubuntu Server: web server Nginx, akses SSH berbasis key, dan firewall UFW.', github: '', demo: '', icon: 'server', sample: true },
  { id: 's4', name: 'Website Toko Online', cat: 'Web Development', tools: ['HTML', 'CSS', 'JavaScript', 'LocalStorage'], desc: 'Toko online sederhana dengan katalog produk, keranjang belanja, dan simulasi checkout.', github: '', demo: '', icon: 'briefcase', sample: true },
  { id: 's5', name: 'Network Monitoring Dashboard', cat: 'Networking', tools: ['Grafana', 'Zabbix', 'SNMP'], desc: 'Dashboard pemantauan trafik dan status perangkat jaringan dengan notifikasi ketika perangkat terputus.', github: '', demo: '', icon: 'layers', sample: true }
];
const PROJ_CATS = ['Web Development', 'Networking', 'Server & Cloud', 'Cybersecurity', 'Desktop/Mobile', 'Lainnya'];

const ARTICLES = [
  { id: 'a1', tag: 'Karier', title: 'Skill Dasar yang Perlu Disiapkan Sebelum Masuk Industri IT', body: ['Industri IT menilai kemampuan teknis, tetapi juga cara kamu belajar dan berkomunikasi. Mulailah dari fondasi: jaringan dasar, sistem operasi, dan satu bahasa pemrograman atau scripting.', 'Biasakan mendokumentasikan pekerjaan. Catatan konfigurasi yang rapi menunjukkan kamu teliti dan membantu tim saat terjadi masalah.', 'Terakhir, latih soft skill: menjelaskan masalah teknis dengan bahasa sederhana adalah nilai tambah besar bagi pemula.'] },
  { id: 'a2', tag: 'Networking', title: 'Roadmap Belajar Jaringan untuk Pemula', body: ['Mulai dari konsep: model OSI, TCP/IP, dan IP Address. Setelah itu latih subnetting sampai lancar karena menjadi dasar hampir semua topik jaringan.', 'Praktikkan di simulator seperti Cisco Packet Tracer, lalu lanjut ke perangkat nyata seperti MikroTik.', 'Tutup dengan troubleshooting dan keamanan dasar, lalu pertimbangkan sertifikasi seperti CCNA atau MTCNA.'] },
  { id: 'a3', tag: 'Portofolio', title: 'Cara Menyusun Portofolio Pertama', body: ['Pilih 3–5 proyek yang paling kamu banggakan, tidak harus rumit. Proyek sekolah yang dikerjakan dengan rapi sudah cukup.', 'Untuk setiap proyek tuliskan masalah, solusi, tools, dan hasilnya. Sertakan tangkapan layar atau diagram jaringan.', 'Simpan kode di GitHub dan tambahkan README yang jelas agar mudah dipahami perekrut.'] }
];

const IQ = {
  'Umum': [
    ['Ceritakan tentang diri Anda.', 'Sebutkan nama, latar belakang pendidikan, minat di bidang IT, satu-dua pencapaian (mis. proyek atau PKL), dan alasan Anda tertarik pada posisi ini. Jaga agar tidak lebih dari 1–2 menit.'],
    ['Mengapa Anda tertarik bekerja di bidang IT?', 'Hubungkan dengan pengalaman nyata, misalnya ketika berhasil menyelesaikan konfigurasi jaringan di sekolah dan menyadari betapa menyenangkannya memecahkan masalah teknis.'],
    ['Apa kelebihan dan kekurangan Anda?', 'Sebutkan kelebihan yang relevan dengan contoh. Untuk kekurangan, pilih yang jujur dan nyata, lalu jelaskan usaha Anda memperbaikinya.'],
    ['Di mana Anda melihat diri Anda dalam 3–5 tahun?', 'Tunjukkan arah belajar yang jelas, misalnya menjadi Network Engineer yang menguasai routing dan keamanan, dan bagaimana posisi ini membantu Anda mencapainya.']
  ],
  'Jaringan': [
    ['Apa perbedaan switch dan router?', 'Switch menghubungkan perangkat dalam satu jaringan dan meneruskan frame berdasarkan MAC address (Layer 2). Router menghubungkan jaringan berbeda dan meneruskan paket berdasarkan IP address (Layer 3).'],
    ['Apa fungsi DHCP dan DNS?', 'DHCP memberikan konfigurasi IP otomatis kepada perangkat. DNS menerjemahkan nama domain menjadi alamat IP.'],
    ['Apa yang Anda lakukan jika komputer tidak bisa terhubung ke internet?', 'Periksa fisik (kabel/Wi-Fi), cek IP dengan ipconfig, ping gateway, ping IP publik, lalu ping nama domain untuk memeriksa DNS. Berjalan dari bawah ke atas lapisan.'],
    ['Jelaskan apa itu VLAN.', 'VLAN memisahkan satu switch fisik menjadi beberapa jaringan logis sehingga broadcast terbatas dan keamanan lebih baik.']
  ],
  'Web': [
    ['Apa perbedaan frontend dan backend?', 'Frontend adalah bagian yang dilihat dan digunakan pengguna di browser. Backend adalah logika server, API, dan database di belakangnya.'],
    ['Apa itu responsive design?', 'Pendekatan agar tampilan menyesuaikan berbagai ukuran layar menggunakan layout fleksibel, satuan relatif, dan media query.'],
    ['Apa fungsi Git?', 'Git mencatat riwayat perubahan kode, memudahkan kolaborasi lewat branch, dan memungkinkan kembali ke versi sebelumnya.'],
    ['Bagaimana menjaga keamanan form login?', 'Validasi input, hash password dengan algoritma yang kuat, gunakan HTTPS, batasi percobaan login, dan jangan menyimpan password sebagai teks biasa.']
  ],
  'Perilaku': [
    ['Ceritakan saat Anda menyelesaikan masalah sulit.', 'Gunakan format STAR: Situation, Task, Action, Result. Fokus pada langkah yang Anda ambil dan hasil yang terukur.'],
    ['Bagaimana Anda bekerja dalam tim?', 'Berikan contoh kerja kelompok: pembagian tugas, komunikasi, dan cara Anda menangani perbedaan pendapat.'],
    ['Apa yang Anda lakukan jika tidak tahu jawaban dari masalah teknis?', 'Jujur, cari di dokumentasi resmi, coba isolasi masalah, dan tanyakan kepada rekan setelah menyiapkan hal yang sudah dicoba.'],
    ['Bagaimana Anda mengatur prioritas ketika banyak tugas?', 'Nilai urgensi dan dampak, sampaikan kepada atasan bila perlu, dan kerjakan berurutan sambil menjaga komunikasi progres.']
  ]
};

const TIPS = [
  ['Panduan Membuat CV', ['Maksimal 1–2 halaman, rapi, dan konsisten', 'Tulis kontak yang aktif dan profesional', 'Soroti skill dan proyek yang relevan dengan posisi', 'Sertakan link GitHub/portofolio', 'Periksa ejaan sebelum mengirim']],
  ['Tips Wawancara', ['Pelajari perusahaan dan posisi yang dilamar', 'Latih jawaban dengan format STAR', 'Datang/masuk 10 menit lebih awal', 'Siapkan 2–3 pertanyaan untuk pewawancara', 'Jujur tentang hal yang belum Anda kuasai']],
  ['Cara Melamar Pekerjaan', ['Cari lowongan dari situs resmi perusahaan atau portal tepercaya', 'Sesuaikan CV dan surat lamaran untuk tiap posisi', 'Baca kualifikasi dengan teliti sebelum melamar', 'Catat lamaran yang sudah dikirim', 'Waspadai lowongan yang meminta biaya — itu tanda penipuan']],
  ['Etika Profesional', ['Tepat waktu dan bertanggung jawab', 'Jaga kerahasiaan data perusahaan dan pelanggan', 'Komunikasi sopan dan jelas', 'Akui kesalahan dan perbaiki', 'Gunakan akses sistem hanya sesuai wewenang']]
];
const INTERN = [
  ['Panduan Mencari Tempat PKL', ['Tentukan bidang yang ingin dipelajari (jaringan, server, support, web)', 'Daftar perusahaan, instansi, atau ISP lokal yang relevan', 'Minta surat pengantar dari sekolah', 'Kirim proposal singkat dan CV, lalu tindak lanjuti dengan sopan', 'Siapkan alternatif tempat PKL']],
  ['Persiapan Sebelum PKL', ['Pelajari dasar yang akan dipakai (jaringan, Linux, troubleshooting)', 'Siapkan buku catatan atau jurnal harian', 'Pahami aturan berpakaian dan jam kerja', 'Tanyakan pembimbing lapangan dan target kegiatan', 'Siapkan mental untuk belajar dari nol']],
  ['Tips Menghadapi Dunia Industri', ['Bertanya setelah mencoba sendiri', 'Catat prosedur dan konfigurasi yang dipelajari', 'Terima masukan dengan terbuka', 'Bangun relasi dengan rekan kerja', 'Tunjukkan inisiatif pada tugas kecil']]
];
const REPORT_TEMPLATE = `LAPORAN KEGIATAN HARIAN PKL

Nama        : ______________________
Sekolah     : ______________________
Tempat PKL  : ______________________
Tanggal     : ______________________

1. Kegiatan yang dilakukan
   - Contoh: Melakukan crimping kabel UTP (straight) untuk 10 unit PC.
   - Contoh: Mengonfigurasi IP static dan DHCP pada router.

2. Alat dan bahan
   - Crimping tool, kabel UTP, LAN tester, router.

3. Hasil / Output
   - Seluruh PC terhubung ke jaringan dan lolos uji ping.

4. Kendala dan solusi
   - Kendala : Beberapa kabel tidak lolos tes LAN tester.
   - Solusi  : Memeriksa urutan warna dan melakukan crimping ulang.

5. Pelajaran yang diperoleh
   - Pentingnya urutan kabel sesuai standar T568B.

Paraf pembimbing lapangan: ______________`;

/* =====================================================================
   STATE & PENYIMPANAN PER-PENGGUNA
   ===================================================================== */
let session = LS.get('nx_session', null);
const DEF = () => ({ bm: [], jobs: [], prog: {}, last: null, projects: [], act: [], quiz: {} });
function me() { if (!session) return null; const u = LS.get('nx_users', {})[session]; return u ? { email: session, ...u } : null; }
function ud() { return session ? Object.assign(DEF(), LS.get('nx_data_' + session, {})) : null; }
function sud(d) { if (!LS.set('nx_data_' + session, d)) { toast('Penyimpanan penuh. Hapus beberapa data/gambar.', 'error'); return false; } return true; }
function logAct(d, t) { d.act.unshift({ t, at: Date.now() }); d.act = d.act.slice(0, 15); }
function needLogin(msg) {
  if (session) return false;
  toast(msg || 'Silakan login terlebih dahulu untuk memakai fitur ini.', 'info');
  go('auth');
  return true;
}

/* =====================================================================
   AUTH SERVICE — MODE DEMO
   Akun disimpan di LocalStorage browser ini saja. Password di-hash (PBKDF2),
   tetapi ini BUKAN autentikasi sungguhan: data bisa dilihat/diubah siapa saja
   yang memegang browser, dan tidak ada server. Untuk produksi, ganti objek ini
   dengan Firebase Authentication atau Supabase Auth (signUp, signIn, signOut).
   ===================================================================== */
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let failCount = 0, lockUntil = 0;
const AuthService = {
  async hash(pw, saltB64) {
    if (!window.crypto || !crypto.subtle) throw new Error('Browser/konteks ini tidak mendukung Web Crypto. Buka lewat https:// atau localhost.');
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unb64(saltB64), iterations: 150000, hash: 'SHA-256' }, key, 256);
    return b64(bits);
  },
  async register(name, email, pw) {
    const users = LS.get('nx_users', {});
    if (users[email]) throw new Error('Email sudah terdaftar. Silakan login.');
    const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
    users[email] = { name, salt, hash: await this.hash(pw, salt), school: '', bio: '', avatar: '', created: Date.now() };
    if (!LS.set('nx_users', users)) throw new Error('Gagal menyimpan akun (penyimpanan penuh).');
    session = email; LS.set('nx_session', email);
    const d = ud(); logAct(d, 'Membuat akun ITCareer'); sud(d);
  },
  async login(email, pw) {
    if (Date.now() < lockUntil) throw new Error('Terlalu banyak percobaan. Coba lagi dalam ' + Math.ceil((lockUntil - Date.now()) / 1000) + ' detik.');
    const u = LS.get('nx_users', {})[email];
    const ok = u && (await this.hash(pw, u.salt)) === u.hash;
    if (!ok) { if (++failCount >= 5) { lockUntil = Date.now() + 30000; failCount = 0; } throw new Error('Email atau password salah.'); }
    failCount = 0; session = email; LS.set('nx_session', email);
  },
  logout() { session = null; LS.del('nx_session'); },
  updateProfile(patch) {
    const users = LS.get('nx_users', {}); users[session] = { ...users[session], ...patch };
    return LS.set('nx_users', users);
  }
};

/* =====================================================================
   UI DASAR: toast, modal, router
   ===================================================================== */
function toast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = 'toast ' + type; el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 3200);
}
function openModal(html) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; document.body.style.overflow = 'hidden'; $('.modal-box').scrollTop = 0; }
function closeModal() { $('#modal').hidden = true; $('#modalBody').innerHTML = ''; document.body.style.overflow = ''; }
function confirmBox(msg, onOk) {
  openModal(`<h3>Konfirmasi</h3><p class="muted" style="margin:10px 0 20px">${esc(msg)}</p><div class="btn-row" style="margin:0"><button class="btn danger" id="cfOk">Ya, hapus</button><button class="btn ghost" data-act="closeModal">Batal</button></div>`);
  $('#cfOk').onclick = () => { closeModal(); onOk(); };
}

const PAGES = ['home', 'careers', 'learning', 'portfolio', 'prep', 'jobs', 'auth', 'dashboard'];
function go(p) { if (location.hash === '#/' + p) route(); else location.hash = '#/' + p; }
function curPage() { const p = (location.hash || '#/home').replace('#/', '').split('/')[0]; return PAGES.includes(p) ? p : 'home'; }
function route(keepScroll) {
  let p = curPage();
  if (p === 'dashboard' && !session) { p = 'auth'; history.replaceState(null, '', '#/auth'); toast('Login dulu untuk membuka Dashboard.', 'info'); }
  if (p === 'auth' && session) { p = 'dashboard'; history.replaceState(null, '', '#/dashboard'); }
  $$('.page').forEach(s => s.classList.toggle('active', s.id === 'page-' + p));
  $$('.menu a').forEach(a => a.classList.toggle('active', a.dataset.nav === p));
  $('#menu').classList.remove('open'); $('#burger').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false');
  renderNav();
  ({ home: renderHome, careers: renderCareers, learning: renderLearning, portfolio: renderPortfolio, prep: renderPrep, jobs: renderJobs, auth: renderAuth, dashboard: renderDashboard })[p]();
  if (!keepScroll) window.scrollTo({ top: 0, behavior: 'auto' });
  document.title = 'ITCareer — ' + ({ home: 'Your Future Starts in Technology', careers: 'Explore Careers', learning: 'Learning Center', portfolio: 'Project Portfolio', prep: 'Career Preparation', jobs: 'Job & Internship', auth: 'Login / Register', dashboard: 'Dashboard' })[p];
}
const refresh = () => route(true);

function renderNav() {
  const u = me();
  $('#navDash').hidden = !u;
  $('#authSlot').innerHTML = u
    ? `<span class="user-chip"><a href="#/dashboard" class="avatar" title="${esc(u.name)}">${u.avatar ? `<img class="avatar" src="${u.avatar}" alt="">` : esc(initials(u.name))}</a><button class="btn ghost sm" data-act="logout">Logout</button></span>`
    : '<a class="btn primary sm" href="#/auth">Login / Register</a>';
}

/* =====================================================================
   HOME
   ===================================================================== */
function countUp() {
  $$('.count').forEach(el => {
    const to = +el.dataset.to; let n = 0; const step = Math.max(1, Math.ceil(to / 30));
    const t = setInterval(() => { n = Math.min(to, n + step); el.textContent = n; if (n >= to) clearInterval(t); }, 28);
  });
}
function catCard(c) {
  const d = ud(); const done = d ? c.topics.filter((_, i) => d.prog[topicId(c.id, i)]).length : 0;
  const pct = Math.round(done / c.topics.length * 100);
  return `<article class="card col"><div class="card-body">
    <div style="color:var(--cyan)">${ic(c.icon, 30)}</div><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p>
    <div class="muted" style="font-size:13px">${c.topics.length} materi${d ? ' · ' + pct + '% selesai' : ''}</div>
    ${d ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ''}
    <div class="card-foot"><button class="btn ghost sm" data-act="openCat" data-id="${c.id}">Buka Kategori</button></div></div></article>`;
}
function renderHome() {
  const stats = [[CAREERS.length, 'Profesi IT', 'briefcase'], [CATS.length, 'Kategori Belajar', 'layers'], [TOPIC_TOTAL, 'Materi Pembelajaran', 'book'], [JOBS.length, 'Lowongan Contoh (DEMO)', 'search']];
  $('#statsRow').innerHTML = stats.map(([n, l, i]) => `<div class="stat card">${ic(i, 26)}<b class="count" data-to="${n}">0</b><span>${l}</span></div>`).join('');
  countUp();
  $('#homeCats').innerHTML = CATS.map(catCard).join('');
  $('#homeCareers').innerHTML = ['network-engineer', 'system-administrator', 'it-support'].map(id => careerCard(CAREERS.find(c => c.id === id))).join('');
  $('#homeProjects').innerHTML = SAMPLE_PROJECTS.slice(0, 3).map(p => projCard(p)).join('');
  $('#homeArticles').innerHTML = ARTICLES.map(a => `<article class="card col"><div class="card-body"><span class="chip" style="width:fit-content">${esc(a.tag)}</span><h3>${esc(a.title)}</h3><p>${esc(a.body[0].slice(0, 110))}…</p><div class="card-foot"><button class="btn ghost sm" data-act="article" data-id="${a.id}">Baca Artikel</button></div></div></article>`).join('');
}

/* =====================================================================
   EXPLORE CAREERS
   ===================================================================== */
const C = { q: '', cat: 'Semua', fav: false };
function careerCard(c) {
  const d = ud(); const on = d && d.bm.includes(c.id);
  return `<article class="card col"><div class="thumb" style="--h:${HUE[c.cat] || 215}">${ic(c.icon, 54)}<span class="chip tag">${esc(c.cat)}</span></div>
    <div class="card-body"><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p>
    <div class="card-foot"><button class="btn primary sm" data-act="careerDetail" data-id="${c.id}">View Details</button>
    <button class="btn ghost sm bm ${on ? 'on' : ''}" data-act="bmCareer" data-id="${c.id}" aria-label="Bookmark ${esc(c.name)}" aria-pressed="${!!on}">${on ? '★' : '☆'}</button></div></div></article>`;
}
function renderCareers() {
  const cats = ['Semua', ...new Set(CAREERS.map(c => c.cat))];
  $('#careerChips').innerHTML = cats.map(c => `<button class="chip ${C.cat === c ? 'on' : ''}" data-act="careerCat" data-id="${esc(c)}">${esc(c)}</button>`).join('');
  $('#careerFavBtn').classList.toggle('primary', C.fav); $('#careerFavBtn').classList.toggle('ghost', !C.fav);
  const d = ud(); const q = C.q.toLowerCase();
  const list = CAREERS.filter(c => (C.cat === 'Semua' || c.cat === C.cat) && (!C.fav || (d && d.bm.includes(c.id))) &&
    (!q || [c.name, c.desc, c.cat, ...c.skills, ...c.tools].join(' ').toLowerCase().includes(q)));
  $('#careerGrid').innerHTML = list.length ? list.map(careerCard).join('') : `<div class="empty-state">${C.fav && !d ? 'Login untuk melihat profesi favoritmu.' : 'Tidak ada profesi yang cocok.'}</div>`;
}
function careerDetail(id) {
  const c = CAREERS.find(x => x.id === id); if (!c) return;
  const d = ud(); const on = d && d.bm.includes(id);
  const list = a => `<ul class="plain">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  openModal(`<div class="thumb" style="--h:${HUE[c.cat]};border-radius:16px;margin-bottom:16px">${ic(c.icon, 60)}</div>
    <span class="chip">${esc(c.cat)}</span><h3 style="margin-top:8px">${esc(c.name)}</h3><p class="muted">${esc(c.desc)}</p>
    <h4>Tugas &amp; Tanggung Jawab</h4>${list(c.duties)}
    <h4>Skill yang Diperlukan</h4><div class="tags">${c.skills.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div>
    <h4>Tools yang Digunakan</h4><div class="tags">${c.tools.map(s => `<span class="chip sample">${esc(s)}</span>`).join('')}</div>
    <h4>Jenjang Karier</h4><div class="path">${c.path.map(p => `<span>${esc(p)}</span>`).join('<i>→</i>')}</div>
    <h4>Rekomendasi Pembelajaran</h4><div class="tags">${c.learn.map(l => { const k = CATS.find(x => x.id === l); return `<button class="chip" data-act="openCat" data-id="${l}">${esc(k.name)}</button>`; }).join('')}</div>
    <div class="btn-row"><button class="btn primary" data-act="bmCareer" data-id="${id}" data-modal="1">${on ? '★ Tersimpan di Favorit' : '☆ Simpan ke Favorit'}</button><button class="btn ghost" data-act="closeModal">Tutup</button></div>`);
}
function toggleBm(id, inModal) {
  if (needLogin('Login dulu untuk menyimpan profesi favorit.')) return;
  const d = ud(); const c = CAREERS.find(x => x.id === id); const i = d.bm.indexOf(id);
  if (i >= 0) { d.bm.splice(i, 1); toast('Dihapus dari favorit: ' + c.name); }
  else { d.bm.push(id); logAct(d, 'Menyimpan profesi ' + c.name); toast('Profesi disimpan ke favorit', 'success'); }
  sud(d); refresh(); if (inModal) careerDetail(id);
}

/* =====================================================================
   LEARNING CENTER
   ===================================================================== */
const L = { view: 'home', cat: null, topic: 0 };
let Q = null;
function renderLearning() {
  const body = $('#learnBody'); const d = ud(); const q = $('#learnSearch').value.trim().toLowerCase();
  const done = d ? Object.keys(d.prog).length : 0; const pct = Math.round(done / TOPIC_TOTAL * 100);
  if (q) {
    const res = [];
    CATS.forEach(c => c.topics.forEach((t, i) => { if ((t[0] + ' ' + t[1] + ' ' + t[2].join(' ')).toLowerCase().includes(q)) res.push({ c, i, t }); }));
    body.innerHTML = res.length ? res.map(r => topicRow(r.c, r.i, true)).join('') : '<div class="empty-state">Materi tidak ditemukan.</div>';
    return;
  }
  if (L.view === 'home') {
    let last = '';
    if (d && d.last) { const [cid, i] = d.last.split('-'); const c = CATS.find(x => x.id === cid); if (c && c.topics[i] && !d.prog[d.last]) last = `<div class="panel" style="margin-bottom:20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><span class="chip">Lanjutkan belajar</span><h3 style="margin-top:6px">${esc(c.topics[i][0])}</h3><p class="muted">${esc(c.name)}</p></div><button class="btn primary" data-act="openTopic" data-cat="${c.id}" data-i="${i}">Lanjutkan</button></div>`; }
    body.innerHTML = `${last}<div class="panel" style="margin-bottom:22px"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><b>Progress belajar</b><span class="muted">${d ? `${done}/${TOPIC_TOTAL} materi (${pct}%)` : 'Login untuk menyimpan progres'}</span></div><div class="bar"><i style="width:${d ? pct : 0}%"></i></div></div><div class="grid">${CATS.map(catCard).join('')}</div>`;
  } else if (L.view === 'cat') {
    const c = CATS.find(x => x.id === L.cat); const dn = d ? c.topics.filter((_, i) => d.prog[topicId(c.id, i)]).length : 0;
    body.innerHTML = `<button class="back" data-act="learnHome">← Semua kategori</button>
      <div class="panel" style="margin-bottom:20px"><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div style="color:var(--cyan)">${ic(c.icon, 38)}</div><div style="flex:1;min-width:200px"><h3 style="margin:0">${esc(c.name)}</h3><p class="muted">${esc(c.desc)}</p></div><button class="btn primary sm" data-act="startQuiz" data-id="${c.id}">Kuis ${esc(c.name)}</button></div>
      <div class="bar" style="margin-top:14px"><i style="width:${Math.round(dn / c.topics.length * 100)}%"></i></div></div>
      ${c.topics.map((_, i) => topicRow(c, i)).join('')}`;
  } else if (L.view === 'topic') {
    const c = CATS.find(x => x.id === L.cat); const t = c.topics[L.topic]; const id = topicId(c.id, L.topic); const isDone = d && d.prog[id];
    body.innerHTML = `<button class="back" data-act="openCat" data-id="${c.id}">← ${esc(c.name)}</button>
      <div class="panel"><span class="chip">${esc(c.name)} · Materi ${L.topic + 1}/${c.topics.length}</span><h2 style="margin:10px 0">${esc(t[0])}</h2><p class="big" style="color:#cbd5e1">${esc(t[1])}</p>
      <a class="video" href="https://www.youtube.com/results?search_query=${encodeURIComponent(t[0] + ' tutorial bahasa indonesia')}" target="_blank" rel="noopener"><span class="play">${ic('play', 22)}</span><span><b>Video tutorial</b><br><span class="muted" style="font-size:13px">Cari “${esc(t[0])}” di YouTube (tab baru)</span></span></a>
      <h4 style="color:var(--cyan);margin-bottom:6px">Poin Penting</h4><ul class="tip-list">${t[2].map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      <div class="btn-row"><button class="btn ${isDone ? 'ghost' : 'primary'}" data-act="markDone">${isDone ? '✓ Selesai — batalkan' : 'Tandai Selesai'}</button>
      ${L.topic > 0 ? `<button class="btn ghost" data-act="openTopic" data-cat="${c.id}" data-i="${L.topic - 1}">← Sebelumnya</button>` : ''}
      ${L.topic < c.topics.length - 1 ? `<button class="btn ghost" data-act="openTopic" data-cat="${c.id}" data-i="${L.topic + 1}">Berikutnya →</button>` : `<button class="btn ghost" data-act="startQuiz" data-id="${c.id}">Ambil Kuis</button>`}</div></div>`;
  } else if (L.view === 'quiz') renderQuiz();
}
function topicRow(c, i, showCat) {
  const d = ud(); const id = topicId(c.id, i); const isDone = d && d.prog[id]; const t = c.topics[i];
  return `<div class="topic-row card ${isDone ? 'done' : ''}" style="animation:none"><div class="num">${isDone ? '✓' : i + 1}</div><div class="info"><h4>${esc(t[0])}${showCat ? ` <span class="chip">${esc(c.name)}</span>` : ''}</h4><p>${esc(t[1].slice(0, 100))}…</p></div><button class="btn ${isDone ? 'ghost' : 'primary'} sm" data-act="openTopic" data-cat="${c.id}" data-i="${i}">${isDone ? 'Buka Lagi' : 'Mulai Belajar'}</button></div>`;
}
function openTopic(cat, i) {
  L.view = 'topic'; L.cat = cat; L.topic = +i; $('#learnSearch').value = '';
  const d = ud(); if (d) { d.last = topicId(cat, i); sud(d); }
  if (curPage() === 'learning') { renderLearning(); window.scrollTo({ top: 0, behavior: 'smooth' }); } else go('learning');
}
function markDone() {
  if (needLogin('Login dulu untuk menyimpan progres belajar.')) return;
  const d = ud(); const id = topicId(L.cat, L.topic); const t = CATS.find(c => c.id === L.cat).topics[L.topic][0];
  if (d.prog[id]) { delete d.prog[id]; toast('Status materi dibatalkan'); }
  else { d.prog[id] = Date.now(); logAct(d, 'Menyelesaikan materi: ' + t); toast('Materi berhasil diselesaikan 🎉', 'success'); }
  sud(d); renderLearning();
}
function startQuiz(cat) { Q = { cat, i: 0, score: 0, picked: null, done: false }; L.view = 'quiz'; L.cat = cat; $('#learnSearch').value = ''; if (curPage() === 'learning') { renderLearning(); window.scrollTo({ top: 0, behavior: 'smooth' }); } else go('learning'); }
function renderQuiz() {
  const c = CATS.find(x => x.id === Q.cat); const body = $('#learnBody');
  if (Q.done) {
    const pct = Math.round(Q.score / c.quiz.length * 100);
    body.innerHTML = `<div class="panel" style="text-align:center"><span class="chip">Hasil Kuis ${esc(c.name)}</span><div class="score">${pct}%</div><p class="big">Benar ${Q.score} dari ${c.quiz.length} pertanyaan</p><p class="muted">${pct === 100 ? 'Sempurna! Kamu menguasai dasar kategori ini.' : pct >= 60 ? 'Bagus! Ulangi materi yang masih kurang lancar.' : 'Jangan menyerah — pelajari materinya lagi lalu coba kembali.'}</p>${session ? '' : '<p class="hint">Login agar skor terbaikmu tersimpan.</p>'}<div class="btn-row center"><button class="btn primary" data-act="startQuiz" data-id="${c.id}">Ulangi Kuis</button><button class="btn ghost" data-act="openCat" data-id="${c.id}">Kembali ke Materi</button></div></div>`;
    return;
  }
  const q = c.quiz[Q.i];
  body.innerHTML = `<button class="back" data-act="openCat" data-id="${c.id}">← ${esc(c.name)}</button><div class="panel"><div style="display:flex;justify-content:space-between"><span class="chip">Pertanyaan ${Q.i + 1}/${c.quiz.length}</span><span class="muted">Skor: ${Q.score}</span></div>
    <h3 style="margin:16px 0">${esc(q.q)}</h3>
    ${q.o.map((o, k) => `<button class="opt ${Q.picked === null ? '' : k === q.a ? 'right' : k === Q.picked ? 'wrong' : ''}" data-act="quizAns" data-i="${k}" ${Q.picked !== null ? 'disabled' : ''}>${String.fromCharCode(65 + k)}. ${esc(o)}</button>`).join('')}
    ${Q.picked !== null ? `<p style="margin:10px 0;color:${Q.picked === q.a ? 'var(--ok)' : 'var(--bad)'}">${Q.picked === q.a ? 'Benar!' : 'Kurang tepat. Jawaban benar: ' + esc(q.o[q.a])}</p><button class="btn primary" data-act="quizNext">${Q.i < c.quiz.length - 1 ? 'Selanjutnya →' : 'Lihat Hasil'}</button>` : ''}</div>`;
}
function quizAns(k) {
  if (Q.picked !== null) return;
  const c = CATS.find(x => x.id === Q.cat); Q.picked = +k; if (+k === c.quiz[Q.i].a) Q.score++; renderQuiz();
}
function quizNext() {
  const c = CATS.find(x => x.id === Q.cat);
  if (Q.i < c.quiz.length - 1) { Q.i++; Q.picked = null; }
  else {
    Q.done = true; const d = ud();
    if (d) { const pct = Math.round(Q.score / c.quiz.length * 100); d.quiz[c.id] = Math.max(d.quiz[c.id] || 0, pct); logAct(d, `Menyelesaikan kuis ${c.name} (${pct}%)`); sud(d); }
  }
  renderQuiz();
}

/* =====================================================================
   PROJECT PORTFOLIO
   ===================================================================== */
const P = { q: '', cat: 'Semua' };
let projImg = '';
function allProjects() { const d = ud(); return [...(d ? d.projects : []), ...SAMPLE_PROJECTS]; }
function projCard(p, manage) {
  const own = !p.sample;
  return `<article class="card col"><div class="thumb" style="--h:${HUE.Pengembangan}">${p.img ? `<img src="${p.img}" alt="Gambar proyek ${esc(p.name)}">` : ic(p.icon || 'folder', 52)}<span class="chip ${p.sample ? 'sample' : 'ok'} tag">${p.sample ? 'Contoh' : 'Proyek saya'}</span></div>
    <div class="card-body"><span class="chip" style="width:fit-content">${esc(p.cat)}</span><h3>${esc(p.name)}</h3><p>${esc(p.desc.slice(0, 110))}${p.desc.length > 110 ? '…' : ''}</p>
    <div class="tags">${p.tools.slice(0, 4).map(t => `<span class="chip sample">${esc(t)}</span>`).join('')}</div>
    <div class="card-foot"><button class="btn primary sm" data-act="projView" data-id="${p.id}">View Project</button>${own && manage ? `<button class="btn ghost sm" data-act="projEdit" data-id="${p.id}">Edit</button><button class="btn danger sm" data-act="projDel" data-id="${p.id}">Delete</button>` : ''}</div></div></article>`;
}
function renderPortfolio() {
  $('#projChips').innerHTML = ['Semua', ...PROJ_CATS].map(c => `<button class="chip ${P.cat === c ? 'on' : ''}" data-act="projCat" data-id="${esc(c)}">${esc(c)}</button>`).join('');
  const q = P.q.toLowerCase();
  const list = allProjects().filter(p => (P.cat === 'Semua' || p.cat === P.cat) && (!q || [p.name, p.desc, p.cat, ...p.tools].join(' ').toLowerCase().includes(q)));
  $('#projGrid').innerHTML = list.length ? list.map(p => projCard(p, true)).join('') : '<div class="empty-state">Belum ada proyek yang cocok. Klik “+ Add Project”.</div>';
}
function projView(id) {
  const p = allProjects().find(x => x.id === id); if (!p) return;
  const link = (u, l) => u ? `<a class="btn ghost sm" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${l} ↗</a>` : '';
  openModal(`${p.img ? `<img class="modal-img" src="${p.img}" alt="">` : `<div class="thumb" style="--h:${HUE.Pengembangan};border-radius:16px;margin-bottom:14px">${ic(p.icon || 'folder', 56)}</div>`}
    <span class="chip">${esc(p.cat)}</span> ${p.sample ? '<span class="chip sample">Contoh</span>' : ''}<h3 style="margin-top:8px">${esc(p.name)}</h3><p class="muted" style="white-space:pre-wrap">${esc(p.desc)}</p>
    <h4>Tools</h4><div class="tags">${p.tools.map(t => `<span class="chip sample">${esc(t)}</span>`).join('')}</div>
    <div class="btn-row">${link(p.github, 'GitHub')}${link(p.demo, 'Demo Website')}${!p.github && !p.demo ? '<span class="muted">Belum ada link.</span>' : ''}</div>`);
}
function projForm(p) {
  if (needLogin('Login dulu untuk menambah proyek.')) return;
  const v = p || { name: '', desc: '', cat: '', tools: [], github: '', demo: '', img: '' }; projImg = v.img || '';
  openModal(`<h3>${p ? 'Edit Project' : 'Add Project'}</h3><form id="projForm" data-id="${p ? p.id : ''}" novalidate style="margin-top:14px">
    <label>Nama Proyek<input name="name" maxlength="80" value="${esc(v.name)}"><small class="err" data-for="name"></small></label>
    <label>Deskripsi<textarea name="desc" rows="4" maxlength="600">${esc(v.desc)}</textarea><small class="err" data-for="desc"></small></label>
    <label>Kategori Teknologi<select name="cat"><option value="">— Pilih kategori —</option>${PROJ_CATS.map(c => `<option ${v.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select><small class="err" data-for="cat"></small></label>
    <label>Tools <em>(pisahkan dengan koma)</em><input name="tools" value="${esc(v.tools.join(', '))}" placeholder="HTML, CSS, JavaScript"><small class="err" data-for="tools"></small></label>
    <label>Link GitHub <em>(opsional)</em><input name="github" value="${esc(v.github)}" placeholder="https://github.com/username/repo"><small class="err" data-for="github"></small></label>
    <label>Link Demo Website <em>(opsional)</em><input name="demo" value="${esc(v.demo)}" placeholder="https://contoh.com"><small class="err" data-for="demo"></small></label>
    <label>Gambar Proyek <em>(opsional, maks 3 MB)</em><input type="file" name="img" accept="image/*"><small class="err" data-for="img"></small></label>
    ${projImg ? '<img id="imgPrev" class="modal-img" style="max-height:140px" src="' + projImg + '" alt="">' : ''}
    <div class="btn-row"><button class="btn primary" type="submit">Save</button><button class="btn ghost" type="button" data-act="closeModal">Batal</button></div></form>`);
}
function setErrs(form, errs) {
  $$('.err', form).forEach(e => { e.textContent = errs[e.dataset.for] || ''; });
  const first = Object.keys(errs)[0]; if (first && form.elements[first]) form.elements[first].focus();
}
async function submitProject(form) {
  const f = new FormData(form); const v = Object.fromEntries([...f].filter(([k]) => k !== 'img')); const errs = {};
  v.name = (v.name || '').trim(); v.desc = (v.desc || '').trim();
  const tools = (v.tools || '').split(',').map(s => s.trim()).filter(Boolean);
  if (v.name.length < 3) errs.name = 'Nama proyek minimal 3 karakter.';
  if (v.desc.length < 20) errs.desc = 'Deskripsi minimal 20 karakter.';
  if (!v.cat) errs.cat = 'Pilih kategori teknologi.';
  if (!tools.length) errs.tools = 'Isi minimal satu tool.';
  if (v.github && (!isUrl(v.github) || !/github\.com/i.test(v.github))) errs.github = 'Masukkan URL GitHub yang valid (https://github.com/…).';
  if (v.demo && !isUrl(v.demo)) errs.demo = 'Masukkan URL yang valid diawali http:// atau https://.';
  const file = form.elements.img.files[0];
  if (file && !file.type.startsWith('image/')) errs.img = 'File harus berupa gambar.';
  else if (file && file.size > 3 * 1024 * 1024) errs.img = 'Ukuran gambar maksimal 3 MB.';
  setErrs(form, errs); if (Object.keys(errs).length) return;
  let img = projImg; if (file) { try { img = await resizeImage(file, 800); } catch { setErrs(form, { img: 'Gambar tidak dapat dibaca.' }); return; } }
  const d = ud(); const id = form.dataset.id;
  const obj = { id: id || 'p' + Date.now(), name: v.name, desc: v.desc, cat: v.cat, tools, github: v.github.trim(), demo: v.demo.trim(), img };
  if (id) { const i = d.projects.findIndex(x => x.id === id); d.projects[i] = obj; logAct(d, 'Mengubah proyek ' + obj.name); }
  else { d.projects.unshift(obj); logAct(d, 'Menambahkan proyek ' + obj.name); }
  if (!sud(d)) return;
  closeModal(); toast(id ? 'Proyek berhasil diperbarui' : 'Proyek berhasil ditambahkan', 'success'); refresh();
}
function resizeImage(file, max) {
  return new Promise((res, rej) => {
    const r = new FileReader(); r.onerror = rej;
    r.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)); const cv = document.createElement('canvas');
      cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      res(cv.toDataURL('image/jpeg', .82)); }; im.src = r.result; };
    r.readAsDataURL(file);
  });
}

/* =====================================================================
   CAREER PREPARATION
   ===================================================================== */
let prepInit = false, sim = { cat: 'Umum', list: [], i: 0, shown: false, answered: 0, active: false }, iqCat = 'Umum';
function renderPrep() {
  if (!prepInit) {
    prepInit = true;
    const cvKey = 'nx_cv_' + (session || 'guest'); const saved = LS.get(cvKey, null); const u = me();
    const f = $('#cvForm');
    if (saved) Object.entries(saved).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; });
    else if (u) { f.elements.fullName.value = u.name; f.elements.email.value = u.email; }
    $('#tab-tips').innerHTML = `<div class="grid">${TIPS.map(([t, l]) => `<div class="panel"><h3>${esc(t)}</h3><ul class="tip-list">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
    $('#tab-intern').innerHTML = `<div class="grid">${INTERN.map(([t, l]) => `<div class="panel"><h3>${esc(t)}</h3><ul class="tip-list">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
      <div class="panel" style="margin-top:20px"><h3>Contoh Laporan Kegiatan PKL</h3><pre class="code">${esc(REPORT_TEMPLATE)}</pre></div>`;
    renderInterview();
  }
}
function renderInterview() {
  const cats = Object.keys(IQ);
  $('#tab-interview').innerHTML = `<div class="two-col"><div><h3 style="margin-bottom:12px">Kumpulan Pertanyaan &amp; Contoh Jawaban</h3>
    <div class="chips">${cats.map(c => `<button class="chip ${iqCat === c ? 'on' : ''}" data-act="iqCat" data-id="${c}">${c}</button>`).join('')}</div>
    ${IQ[iqCat].map(([q, a]) => `<details><summary>${esc(q)}</summary><div class="ans">${esc(a)}</div></details>`).join('')}</div>
    <div class="panel sim" id="simBox"></div></div>`;
  renderSim();
}
function renderSim() {
  const b = $('#simBox'); if (!b) return;
  if (!sim.active) {
    b.innerHTML = `<h3>Simulasi Wawancara</h3><p class="muted" style="margin:8px 0 14px">Jawab 5 pertanyaan acak. Ketik jawabanmu, lalu bandingkan dengan contoh jawaban.</p>
      <label>Kategori<select id="simCat">${['Semua', ...Object.keys(IQ)].map(c => `<option ${sim.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label><button class="btn primary" data-act="simStart">Mulai Simulasi</button>`;
    return;
  }
  if (sim.i >= sim.list.length) {
    b.innerHTML = `<h3>Simulasi Selesai 🎉</h3><p class="muted" style="margin:10px 0">Kamu menjawab ${sim.answered} dari ${sim.list.length} pertanyaan. Ulangi untuk melatih jawaban yang masih kurang yakin.</p><button class="btn primary" data-act="simStart">Ulangi</button> <button class="btn ghost" data-act="simStop">Selesai</button>`;
    return;
  }
  const [q, a] = sim.list[sim.i];
  b.innerHTML = `<span class="chip">Pertanyaan ${sim.i + 1}/${sim.list.length}</span><p class="q">${esc(q)}</p>
    <textarea id="simAns" rows="4" placeholder="Ketik jawabanmu di sini…"></textarea>
    ${sim.shown ? `<div class="sample-ans"><b>Contoh jawaban:</b><br>${esc(a)}</div>` : ''}
    <div class="btn-row" style="margin-top:14px">${sim.shown ? '' : '<button class="btn ghost sm" data-act="simShow">Lihat Contoh Jawaban</button>'}<button class="btn primary sm" data-act="simNext">${sim.i < sim.list.length - 1 ? 'Pertanyaan Berikutnya' : 'Selesai'}</button></div>`;
}
function simStart() {
  const cat = $('#simCat') ? $('#simCat').value : sim.cat; sim.cat = cat;
  const pool = (cat === 'Semua' ? Object.values(IQ).flat() : IQ[cat]).slice();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  sim = { cat, list: pool.slice(0, 5), i: 0, shown: false, answered: 0, active: true }; renderSim();
}
function cvValidate(f) {
  const v = Object.fromEntries(new FormData(f)); const e = {};
  Object.keys(v).forEach(k => v[k] = v[k].trim());
  if (v.fullName.length < 3) e.fullName = 'Nama lengkap minimal 3 karakter.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) e.email = 'Masukkan email yang valid.';
  if (!/^[+\d][\d\s-]{7,18}$/.test(v.phone)) e.phone = 'Nomor telepon tidak valid (8–19 digit).';
  if (v.portfolio && !isUrl(v.portfolio)) e.portfolio = 'URL harus diawali http:// atau https://.';
  if (!v.edu) e.edu = 'Isi minimal satu riwayat pendidikan.';
  if (!v.skills.split(',').some(s => s.trim())) e.skills = 'Isi minimal satu skill.';
  if (v.summary.length < 20) e.summary = 'Deskripsi diri minimal 20 karakter.';
  return { v, e };
}
function buildCV(v) {
  const lines = t => t.split('\n').map(s => s.trim()).filter(Boolean);
  const list = t => `<ul>${lines(t).map(l => `<li>${esc(l)}</li>`).join('')}</ul>`;
  return `<div class="cv-head"><h2>${esc(v.fullName)}</h2><p>${[v.email, v.phone, v.portfolio].filter(Boolean).map(esc).join(' • ')}</p></div>
    <h4>Profil</h4><p>${esc(v.summary)}</p><h4>Pendidikan</h4>${list(v.edu)}${v.exp ? `<h4>Pengalaman</h4>${list(v.exp)}` : ''}
    <h4>Skill</h4><div class="cv-skills">${v.skills.split(',').map(s => s.trim()).filter(Boolean).map(s => `<span>${esc(s)}</span>`).join('')}</div>`;
}

/* =====================================================================
   JOBS
   ===================================================================== */
const J = { q: '', cat: '', loc: '', type: '', saved: false };
let jobInit = false;
function renderJobs() {
  if (!jobInit) {
    jobInit = true;
    const fill = (id, label, arr) => { $(id).innerHTML = `<option value="">${label}</option>` + [...new Set(arr)].map(x => `<option>${esc(x)}</option>`).join(''); };
    fill('#jobCat', 'Semua kategori', JOBS.map(j => j.cat)); fill('#jobLoc', 'Semua lokasi', JOBS.map(j => j.loc)); fill('#jobType', 'Semua jenis', JOBS.map(j => j.type));
  }
  $('#jobSaved').checked = J.saved;
  const d = ud(); const q = J.q.toLowerCase();
  const list = JOBS.filter(j => (!J.cat || j.cat === J.cat) && (!J.loc || j.loc === J.loc) && (!J.type || j.type === J.type) && (!J.saved || (d && d.jobs.includes(j.id))) &&
    (!q || [j.pos, j.company, j.desc, ...j.skills].join(' ').toLowerCase().includes(q)));
  $('#jobGrid').innerHTML = list.length ? list.map(j => {
    const on = d && d.jobs.includes(j.id);
    return `<article class="card col"><div class="card-body"><div class="tags"><span class="chip demo">DEMO</span><span class="chip">${esc(j.type)}</span></div><h3>${esc(j.pos)}</h3>
      <p><b style="color:#e2e8f0">${esc(j.company)}</b> · ${esc(j.loc)}</p><p>${esc(j.desc)}</p><div class="tags">${j.skills.slice(0, 3).map(s => `<span class="chip sample">${esc(s)}</span>`).join('')}</div>
      <div class="card-foot"><button class="btn primary sm" data-act="jobDetail" data-id="${j.id}">View Details</button><a class="btn ghost sm" href="${applyUrl(j)}" target="_blank" rel="noopener noreferrer">Apply Now</a><button class="btn ghost sm bm ${on ? 'on' : ''}" data-act="jobSave" data-id="${j.id}" aria-label="Save Job" title="Save Job" aria-pressed="${!!on}">${on ? '★' : '☆'}</button></div></div></article>`;
  }).join('') : `<div class="empty-state">${J.saved && !d ? 'Login untuk melihat lowongan tersimpan.' : 'Tidak ada lowongan yang cocok.'}</div>`;
}
const applyUrl = j => 'https://www.linkedin.com/jobs/search/?keywords=' + encodeURIComponent(j.pos);
function jobDetail(id) {
  const j = JOBS.find(x => x.id === id); if (!j) return; const d = ud(); const on = d && d.jobs.includes(id);
  openModal(`<div class="tags"><span class="chip demo">DEMO</span><span class="chip">${esc(j.type)}</span><span class="chip">${esc(j.cat)}</span></div><h3 style="margin-top:8px">${esc(j.pos)}</h3>
    <p class="muted">${esc(j.company)} (perusahaan fiktif) · ${esc(j.loc)}</p><h4>Deskripsi Pekerjaan</h4><p style="color:#cbd5e1">${esc(j.desc)}</p>
    <h4>Kualifikasi</h4><ul class="plain">${j.qual.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h4>Persyaratan Skill</h4><div class="tags">${j.skills.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div>
    <h4>Batas Pendaftaran</h4><p>${esc(j.deadline)}</p>
    <p class="hint" style="margin-top:14px">Ini data contoh. “Apply Now” membuka pencarian posisi serupa di LinkedIn, bukan lamaran ke perusahaan ini.</p>
    <div class="btn-row" style="margin-top:8px"><a class="btn primary" href="${applyUrl(j)}" target="_blank" rel="noopener noreferrer">Apply Now ↗</a><button class="btn ghost" data-act="jobSave" data-id="${id}" data-modal="1">${on ? '★ Tersimpan' : '☆ Save Job'}</button></div>`);
}
function toggleJob(id, inModal) {
  if (needLogin('Login dulu untuk menyimpan lowongan.')) return;
  const d = ud(); const j = JOBS.find(x => x.id === id); const i = d.jobs.indexOf(id);
  if (i >= 0) { d.jobs.splice(i, 1); toast('Lowongan dihapus dari tersimpan'); }
  else { d.jobs.push(id); logAct(d, 'Menyimpan lowongan ' + j.pos); toast('Lowongan berhasil disimpan', 'success'); }
  sud(d); refresh(); if (inModal) jobDetail(id);
}

/* =====================================================================
   AUTH & DASHBOARD
   ===================================================================== */
let authTab = 'login';
function renderAuth() {
  $('#authBox').innerHTML = `<div class="panel auth-card"><h2>${authTab === 'login' ? 'Selamat datang kembali' : 'Buat akun ITCareer'}</h2><p class="muted">Simpan progres belajar, proyek, dan lowongan favoritmu.</p>
    <div class="seg"><button class="${authTab === 'login' ? 'on' : ''}" data-act="authTab" data-id="login">Login</button><button class="${authTab === 'register' ? 'on' : ''}" data-act="authTab" data-id="register">Register</button></div>
    <div id="authErr"></div>
    <form id="authForm" novalidate>
      ${authTab === 'register' ? '<label>Nama Lengkap<input name="name" autocomplete="name" maxlength="60"><small class="err" data-for="name"></small></label>' : ''}
      <label>Email<input name="email" type="email" autocomplete="email"><small class="err" data-for="email"></small></label>
      <label>Password<input name="password" type="password" autocomplete="${authTab === 'login' ? 'current-password' : 'new-password'}"><small class="err" data-for="password"></small></label>
      ${authTab === 'register' ? '<label>Konfirmasi Password<input name="confirm" type="password" autocomplete="new-password"><small class="err" data-for="confirm"></small></label>' : ''}
      <button class="btn primary" style="width:100%" type="submit">${authTab === 'login' ? 'Login' : 'Daftar'}</button>
    </form>
    <p class="notice" style="margin:18px 0 0;font-size:13px"><b>MODE DEMO</b> Akun hanya disimpan di browser ini (tanpa server). Password di-hash, tetapi ini bukan autentikasi yang aman untuk produksi — jangan pakai password yang sama dengan akun pentingmu.</p></div>`;
}
async function submitAuth(form) {
  const v = Object.fromEntries(new FormData(form)); const e = {}; const em = (v.email || '').trim().toLowerCase();
  if (authTab === 'register' && (v.name || '').trim().length < 3) e.name = 'Nama minimal 3 karakter.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) e.email = 'Masukkan email yang valid.';
  if (authTab === 'register') {
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(v.password || '')) e.password = 'Minimal 8 karakter, kombinasi huruf dan angka.';
    if (v.confirm !== v.password) e.confirm = 'Konfirmasi password tidak sama.';
  } else if (!v.password) e.password = 'Password wajib diisi.';
  setErrs(form, e); $('#authErr').innerHTML = ''; if (Object.keys(e).length) return;
  const btn = $('button[type=submit]', form); btn.disabled = true;
  try {
    if (authTab === 'register') { await AuthService.register(v.name.trim(), em, v.password); toast('Akun berhasil dibuat. Selamat datang!', 'success'); }
    else { await AuthService.login(em, v.password); toast('Login berhasil', 'success'); }
    go('dashboard');
  } catch (err) { $('#authErr').innerHTML = `<div class="form-error">${esc(err.message)}</div>`; btn.disabled = false; }
}
function renderDashboard() {
  const u = me(); if (!u) return; const d = ud(); const done = Object.keys(d.prog).length; const pct = Math.round(done / TOPIC_TOTAL * 100);
  const scores = Object.values(d.quiz); const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const av = u.avatar ? `<img class="avatar lg" src="${u.avatar}" alt="Foto profil">` : `<div class="avatar lg">${esc(initials(u.name))}</div>`;
  $('#dashBody').innerHTML = `<div class="card dash-head" style="animation:none">${av}<div class="grow"><span class="eyebrow">Dashboard</span><h2 style="margin:8px 0 2px">Halo, ${esc(u.name)} 👋</h2><p class="muted">${esc(u.email)}${u.school ? ' · ' + esc(u.school) : ''}</p>${u.bio ? `<p style="margin-top:6px;color:#cbd5e1">${esc(u.bio)}</p>` : ''}</div>
      <div class="btn-row" style="margin:0"><button class="btn ghost sm" data-act="editProfile">Edit Profile</button><button class="btn primary sm" data-act="contLearn">Continue Learning</button><button class="btn ghost sm" data-act="myProjects">My Projects</button><button class="btn ghost sm" data-act="savedJobs">Saved Jobs</button></div></div>
    <div class="dash-stats">
      <div class="card"><b>${done}/${TOPIC_TOTAL}</b><span>Materi selesai (${pct}%)</span><div class="bar" style="margin-top:8px"><i style="width:${pct}%"></i></div></div>
      <div class="card"><b>${d.projects.length}</b><span>Proyek</span></div>
      <div class="card"><b>${d.bm.length}</b><span>Karier favorit</span></div>
      <div class="card"><b>${d.jobs.length}</b><span>Lowongan tersimpan</span></div>
      <div class="card"><b>${avg === null ? '—' : avg + '%'}</b><span>Rata-rata skor kuis</span></div></div>
    <div class="dash-cols">
      <div class="panel"><h3>Progress per Kategori</h3>${CATS.map(c => { const n = c.topics.filter((_, i) => d.prog[topicId(c.id, i)]).length; return `<div style="margin-bottom:12px"><div class="mini" style="border:0;padding:0 0 4px"><span>${esc(c.name)}</span><small>${n}/${c.topics.length}</small></div><div class="bar"><i style="width:${Math.round(n / c.topics.length * 100)}%"></i></div></div>`; }).join('')}</div>
      <div class="panel"><h3>Aktivitas Terbaru</h3>${d.act.length ? d.act.slice(0, 7).map(a => `<div class="mini"><span>${esc(a.t)}</span><small>${ago(a.at)}</small></div>`).join('') : '<p class="muted">Belum ada aktivitas.</p>'}</div>
      <div class="panel"><h3>Karier Favorit</h3>${d.bm.length ? d.bm.map(id => { const c = CAREERS.find(x => x.id === id); return c ? `<div class="mini"><button class="lnk" data-act="careerDetail" data-id="${id}">${esc(c.name)}</button><small>${esc(c.cat)}</small></div>` : ''; }).join('') : '<p class="muted">Belum ada. Jelajahi profesi dan tekan ☆.</p>'}</div>
      <div class="panel"><h3>Lowongan Tersimpan</h3>${d.jobs.length ? d.jobs.map(id => { const j = JOBS.find(x => x.id === id); return j ? `<div class="mini"><button class="lnk" data-act="jobDetail" data-id="${id}">${esc(j.pos)} <span class="chip demo">DEMO</span></button><small>${esc(j.loc)}</small></div>` : ''; }).join('') : '<p class="muted">Belum ada lowongan tersimpan.</p>'}</div>
    </div>`;
}
function profileForm() {
  const u = me(); let newAvatar = null;
  openModal(`<h3>Edit Profile</h3><form id="profForm" novalidate style="margin-top:14px">
    <label>Nama Lengkap<input name="name" maxlength="60" value="${esc(u.name)}"><small class="err" data-for="name"></small></label>
    <label>Email<input value="${esc(u.email)}" disabled></label>
    <label>Sekolah / Kampus <em>(opsional)</em><input name="school" maxlength="80" value="${esc(u.school || '')}"></label>
    <label>Bio singkat <em>(opsional)</em><textarea name="bio" rows="3" maxlength="200">${esc(u.bio || '')}</textarea><small class="err" data-for="bio"></small></label>
    <label>Foto Profil <em>(opsional)</em><input type="file" name="avatar" accept="image/*"><small class="err" data-for="avatar"></small></label>
    <div class="btn-row"><button class="btn primary" type="submit">Save</button><button class="btn ghost" type="button" data-act="closeModal">Batal</button></div></form>`);
  $('#profForm').dataset.avatar = newAvatar || '';
}
async function submitProfile(form) {
  const v = Object.fromEntries([...new FormData(form)].filter(([k]) => k !== 'avatar')); const e = {};
  if (v.name.trim().length < 3) e.name = 'Nama minimal 3 karakter.';
  const file = form.elements.avatar.files[0];
  if (file && !file.type.startsWith('image/')) e.avatar = 'File harus berupa gambar.';
  else if (file && file.size > 3 * 1024 * 1024) e.avatar = 'Ukuran maksimal 3 MB.';
  setErrs(form, e); if (Object.keys(e).length) return;
  const patch = { name: v.name.trim(), school: v.school.trim(), bio: v.bio.trim() };
  if (file) { try { patch.avatar = await resizeImage(file, 256); } catch { setErrs(form, { avatar: 'Gambar tidak dapat dibaca.' }); return; } }
  if (!AuthService.updateProfile(patch)) { toast('Gagal menyimpan profil (penyimpanan penuh).', 'error'); return; }
  const d = ud(); logAct(d, 'Memperbarui profil'); sud(d);
  closeModal(); toast('Profil berhasil diperbarui', 'success'); refresh();
}

/* =====================================================================
   GLOBAL SEARCH & KONTAK
   ===================================================================== */
function openSearch() {
  openModal(`<h3>Cari di ITCareer</h3><label class="search" style="margin:14px 0 8px"><span>⌕</span><input id="gq" type="search" placeholder="Profesi, materi, proyek, lowongan…" autocomplete="off"></label><div id="gres"></div>`);
  $('#gq').focus(); $('#gq').addEventListener('input', () => globalSearch($('#gq').value.trim().toLowerCase()));
}
function globalSearch(q) {
  const out = $('#gres'); if (q.length < 2) { out.innerHTML = '<p class="muted">Ketik minimal 2 huruf.</p>'; return; }
  const rows = [];
  CAREERS.filter(c => [c.name, c.desc, ...c.skills, ...c.tools].join(' ').toLowerCase().includes(q)).forEach(c => rows.push(['Profesi', c.name, 'careerDetail', `data-id="${c.id}"`]));
  CATS.forEach(c => c.topics.forEach((t, i) => { if ((t[0] + t[1]).toLowerCase().includes(q)) rows.push(['Materi', t[0], 'openTopic', `data-cat="${c.id}" data-i="${i}"`]); }));
  allProjects().filter(p => [p.name, p.desc, ...p.tools].join(' ').toLowerCase().includes(q)).forEach(p => rows.push(['Proyek', p.name, 'projView', `data-id="${p.id}"`]));
  JOBS.filter(j => [j.pos, j.company, ...j.skills].join(' ').toLowerCase().includes(q)).forEach(j => rows.push(['Lowongan', j.pos + ' (DEMO)', 'jobDetail', `data-id="${j.id}"`]));
  out.innerHTML = rows.length ? rows.slice(0, 20).map(r => `<button class="result" data-act="${r[2]}" ${r[3]}><small>${r[0]}</small>${esc(r[1])}</button>`).join('') : '<p class="muted">Tidak ada hasil.</p>';
}
function contactModal() {
  openModal(`<h3>Contact</h3><p class="muted" style="margin:8px 0 14px">Punya pertanyaan atau saran untuk ITCareer?</p><ul class="plain"><li>Email: hello@itcareer.example (contoh — ganti dengan email resmi)</li><li>Jam layanan: Senin–Jumat, 08.00–16.00 WIB</li></ul><div class="btn-row"><button class="btn ghost" data-act="closeModal">Tutup</button></div>`);
}

/* =====================================================================
   EVENT HANDLING
   ===================================================================== */
const ACT = {
  closeModal, openSearch, contact: contactModal,
  logout() { AuthService.logout(); toast('Kamu telah logout'); go('home'); },
  authTab(id) { authTab = id; renderAuth(); },
  careerCat(id) { C.cat = id; renderCareers(); },
  careerDetail(id) { careerDetail(id); },
  bmCareer(id, b) { toggleBm(id, !!b.dataset.modal); },
  openCat(id) { closeModal(); L.view = 'cat'; L.cat = id; $('#learnSearch').value = ''; if (curPage() === 'learning') { renderLearning(); window.scrollTo({ top: 0, behavior: 'smooth' }); } else go('learning'); },
  learnHome() { L.view = 'home'; renderLearning(); },
  openTopic(_, b) { closeModal(); openTopic(b.dataset.cat, b.dataset.i); },
  markDone, startQuiz(id) { startQuiz(id); }, quizAns(_, b) { quizAns(b.dataset.i); }, quizNext,
  projAdd() { projForm(); }, projCat(id) { P.cat = id; renderPortfolio(); },
  projView(id) { projView(id); },
  projEdit(id) { const p = ud().projects.find(x => x.id === id); if (p) projForm(p); },
  projDel(id) { confirmBox('Hapus proyek ini? Tindakan tidak dapat dibatalkan.', () => { const d = ud(); const p = d.projects.find(x => x.id === id); d.projects = d.projects.filter(x => x.id !== id); logAct(d, 'Menghapus proyek ' + (p ? p.name : '')); sud(d); toast('Proyek dihapus'); refresh(); }); },
  jobDetail(id) { jobDetail(id); }, jobSave(id, b) { toggleJob(id, !!b.dataset.modal); },
  article(id) { const a = ARTICLES.find(x => x.id === id); openModal(`<span class="chip">${esc(a.tag)}</span><h3 style="margin-top:8px">${esc(a.title)}</h3>${a.body.map(p => `<p style="color:#cbd5e1;margin-top:12px">${esc(p)}</p>`).join('')}<div class="btn-row"><button class="btn ghost" data-act="closeModal">Tutup</button></div>`); },
  iqCat(id) { iqCat = id; renderInterview(); },
  simStart, simStop() { sim.active = false; renderSim(); },
  simShow() { sim.shown = true; sim.typed = $('#simAns').value; renderSim(); $('#simAns').value = sim.typed || ''; },
  simNext() { const t = $('#simAns'); if (t && t.value.trim()) sim.answered++; sim.i++; sim.shown = false; renderSim(); },
  cvEdit() { $('#cvForm').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#cvForm').elements.fullName.focus(); },
  cvDownload() { window.print(); },
  editProfile: profileForm,
  contLearn() { const d = ud(); if (d && d.last) { const [c, i] = d.last.split('-'); openTopic(c, i); } else { toast('Mulai dari materi pertama!'); L.view = 'home'; go('learning'); } },
  myProjects() { P.cat = 'Semua'; P.q = ''; $('#projSearch').value = ''; go('portfolio'); },
  savedJobs() { J.saved = true; go('jobs'); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const fn = ACT[b.dataset.act]; if (!fn) return;
  if (b.tagName === 'A' && b.getAttribute('href') === '#') e.preventDefault();
  fn(b.dataset.id, b, e);
});
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.id === 'projForm') submitProject(f);
  else if (f.id === 'authForm') submitAuth(f);
  else if (f.id === 'profForm') submitProfile(f);
  else if (f.id === 'cvForm') {
    const { v, e: errs } = cvValidate(f); setErrs(f, errs); if (Object.keys(errs).length) return;
    LS.set('nx_cv_' + (session || 'guest'), v);
    const pv = $('#cvPreview'); pv.className = 'cv-sheet'; pv.innerHTML = buildCV(v);
    $('#cvActions').hidden = false; $('#cvHint').hidden = false; pv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    toast('CV berhasil dibuat', 'success');
  }
});
document.addEventListener('change', e => { if (e.target.closest('#projForm') && e.target.name === 'img') { const f = e.target.files[0]; if (!f) return; if (f.type.startsWith('image/') && f.size <= 3 * 1024 * 1024) resizeImage(f, 800).then(u => { let im = $('#imgPrev'); if (!im) { im = document.createElement('img'); im.id = 'imgPrev'; im.className = 'modal-img'; im.style.maxHeight = '140px'; e.target.closest('label').after(im); } im.src = u; }).catch(() => { }); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });

function bind() {
  $('#careerSearch').addEventListener('input', e => { C.q = e.target.value; renderCareers(); });
  $('#careerFavBtn').addEventListener('click', () => { if (!C.fav && needLogin('Login untuk melihat profesi favorit.')) return; C.fav = !C.fav; renderCareers(); });
  $('#learnSearch').addEventListener('input', () => renderLearning());
  $('#projSearch').addEventListener('input', e => { P.q = e.target.value; renderPortfolio(); });
  $('#jobSearch').addEventListener('input', e => { J.q = e.target.value; renderJobs(); });
  [['#jobCat', 'cat'], ['#jobLoc', 'loc'], ['#jobType', 'type']].forEach(([s, k]) => $(s).addEventListener('change', e => { J[k] = e.target.value; renderJobs(); }));
  $('#jobSaved').addEventListener('change', e => { if (e.target.checked && needLogin('Login untuk melihat lowongan tersimpan.')) { e.target.checked = false; return; } J.saved = e.target.checked; renderJobs(); });
  $('#prepTabs').addEventListener('click', e => {
    const t = e.target.closest('.tab'); if (!t) return;
    $$('.tab').forEach(x => x.classList.toggle('active', x === t));
    $$('.tabpanel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + t.dataset.tab));
  });
  $('#burger').addEventListener('click', () => { const o = $('#menu').classList.toggle('open'); $('#burger').classList.toggle('open', o); $('#burger').setAttribute('aria-expanded', o); });
  window.addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 20), { passive: true });
  window.addEventListener('hashchange', () => route());
  $('#year').textContent = new Date().getFullYear();
}

function setupScrollReveal() {
  const app = $('#app');
  if (!app || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  $$('.hero-title,.page-head h2,.sec-head h2', app).forEach(title => {
    const text = title.textContent.trim().replace(/\s+/g, ' ');
    title.setAttribute('aria-label', text);
    title.innerHTML = text.split(' ').map((word, index) =>
      `<span class="title-word" aria-hidden="true" style="--word-index:${index}">${esc(word)}</span>`
    ).join(' ');
  });

  const selector = '.hero-title,.page-head,.section,.toolbar,.card,.panel,.topic-row';
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

  const findRevealElements = node => {
    if (node.nodeType !== Node.ELEMENT_NODE) return [];
    const matches = node.matches(selector) ? [node] : [];
    matches.push(...node.querySelectorAll(selector));
    return matches;
  };
  const observeAdded = node => {
    findRevealElements(node).forEach(element => {
      element.classList.add('scroll-reveal');
      if (!element.classList.contains('is-visible')) revealObserver.observe(element);
    });
  };
  const unobserveRemoved = node => {
    findRevealElements(node).forEach(element => revealObserver.unobserve(element));
  };

  observeAdded(app);
  new MutationObserver(records => {
    records.forEach(record => {
      record.addedNodes.forEach(observeAdded);
      record.removedNodes.forEach(unobserveRemoved);
    });
  }).observe(app, { childList: true, subtree: true });
}

setupScrollReveal();
bind();
route();
window.addEventListener('load', () => setTimeout(() => $('#loader').classList.add('hide'), 650));
setTimeout(() => $('#loader').classList.add('hide'), 3000);