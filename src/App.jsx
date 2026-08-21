import React, { useState, useMemo, useEffect } from "react";
import {
  LayoutDashboard, ListChecks, CheckCircle2, Activity, Store, AlertTriangle,
  TrendingUp, Plus, ChevronDown, Bell, Clock, Check, X,
  Wallet, ShoppingCart, Users2, Megaphone, Settings2, ArrowRight,
  Upload, Printer, Download,
  ClipboardList, UserCog, MessageSquareText, Paperclip, FileImage,
  FileSpreadsheet, FileText, Receipt, Sparkles, Sunrise, Sun, Moon,
  Briefcase, Crown, MessageCircle, Send, Search, Users, ArrowLeft, Coffee, FlaskConical,
  Building2, Shield, Globe, LogOut, Droplets, Menu, Camera,
} from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import * as XLSX from "xlsx";

/* ---------------- design tokens ---------------- */
const INK = "#174E4A"; /* Deep Forest */
const PAPER = "#F7F4EE"; /* Warm Ivory */
const CARD = "#FFFFFF";
const LINE = "#E6DCC8"; /* Sand Beige, ditipiskan untuk garis/border */
const MUTED = "#8A8175";

const seedDivisions = [
  { id: "operasional", name: "Operasional", managerName: "Rega", lead: "Manager Operasional", color: "#2E6F63", Icon: Settings2 },
  { id: "keuangan", name: "Keuangan", managerName: "Ibnu", lead: "Manager Keuangan", color: "#B87333", Icon: Wallet },
  { id: "pembelanjaan", name: "Pembelanjaan", managerName: "Fathi", lead: "Manager Pembelanjaan", color: "#5B5A9C", Icon: ShoppingCart },
  { id: "hrd", name: "HRD", managerName: "Fikri", lead: "Manager HRD", color: "#A65361", Icon: Users2 },
  { id: "marketing", name: "Marketing / Media", managerName: "Rega", lead: "Manager Marketing", roleTitle: "Marketing Manager", taskDesc: "Memimpin perencanaan strategi pemasaran secara keseluruhan, menentukan arah branding, mengelola anggaran (budget), menganalisis tren pasar, serta memastikan efisiensi biaya produksi menu terhadap profitabilitas.", color: "#B8942E", Icon: Megaphone },
];
const NEW_DIVISION_COLORS = ["#3E7C8A", "#8A5A3E", "#6B7C3E", "#7C3E6B", "#3E5A7C", "#8A6B3E"];
const slugify = (text) => text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "divisi-" + Date.now();

// Memetakan tiap Direktur ke divisi domainnya, untuk membatasi ruang lingkup kelola pekerja di bawahnya
const DIRECTOR_DIVISION_MAP = {
  "direktur:coo": "operasional",
  "direktur:cfo": "keuangan",
  "direktur:cmo": "marketing",
  "direktur:csco": "pembelanjaan",
};
const seedCEO = {
  id: "ceo", name: "Denny Kurniawan", titleShort: "CEO", titleFull: "Chief Executive Officer",
  fungsiUtama: "Memimpin eksekusi strategi bisnis harian, mengoordinasikan seluruh Direksi (COO, CFO, CMO, CSCO), dan bertanggung jawab penuh atas kinerja perusahaan kepada Owner.",
  tanggungJawab: [
    "Mengoordinasikan dan menyelaraskan strategi keempat Direktur agar berjalan searah.",
    "Mengambil keputusan strategis & operasional harian tanpa perlu menunggu persetujuan Owner.",
    "Melaporkan kinerja keseluruhan perusahaan (operasional, keuangan, pemasaran, rantai pasok) kepada Owner secara berkala.",
  ],
};
const seedDirectors = [
  {
    id: "direktur:coo", name: "Rega", titleShort: "COO", titleFull: "Chief Operating Officer / Direktur Operasional",
    fungsiUtama: "Memastikan standar pelayanan (hospitality) dan kualitas produk konsisten di semua cabang.",
    tanggungJawab: [
      "Mengawasi kinerja Area Manager, Store Manager, dan seluruh kru outlet.",
      "Menyusun dan mengevaluasi Standar Operasional Prosedur (SOP) pelayanan dan dapur.",
      "Menjaga efisiensi biaya operasional di tingkat toko (labor cost, listrik, dll).",
    ],
  },
  {
    id: "direktur:cfo", name: "Ibnu", titleShort: "CFO", titleFull: "Chief Financial Officer / Direktur Keuangan",
    fungsiUtama: "Mengontrol pengeluaran, menetapkan anggaran, dan memastikan profitabilitas bisnis.",
    tanggungJawab: [
      "Memantau harga pokok penjualan (COGS/HPP) agar tidak membengkak.",
      "Mengelola strategi pendanaan untuk ekspansi atau pembukaan cabang baru.",
      "Menganalisis performa keuangan per outlet (kontribusi profit tiap cabang).",
    ],
  },
  {
    id: "direktur:cmo", name: "Rega", titleShort: "CMO", titleFull: "Chief Marketing Officer / Direktur Pemasaran",
    fungsiUtama: "Merancang strategi promosi, mengelola branding, dan memimpin tim marketing (termasuk struktur Manager Marketing).",
    tanggungJawab: [
      "Menganalisis tren pasar untuk pengembangan menu baru (R&D Marketing).",
      "Mengoptimalkan penjualan dari jalur digital (aplikasi online delivery, loyalty program).",
      "Merancang strategi promosi lokal untuk meningkatkan kunjungan ke gerai (Local Store Marketing).",
    ],
  },
  {
    id: "direktur:csco", name: "Fathi", titleShort: "CSCO", titleFull: "Chief Supply Chain Officer / Direktur Rantai Pasok",
    fungsiUtama: "Memastikan ketersediaan bahan baku berkualitas dengan harga terbaik dari pemasok hingga sampai ke outlet.",
    tanggungJawab: [
      "Mengelola hubungan dan negosiasi kontrak dengan petani, distributor, atau importir bahan makanan/minuman.",
      "Mengatur logistik, distribusi, dan penyimpanan bahan baku (cold chain management).",
      "Meminimalkan risiko bahan baku terbuang akibat kedaluwarsa (wastage control).",
    ],
  },
];

const BUSINESS_UNITS = ["Kopi Tekun", "Ramen Kane"];

const seedRnd = [
  {
    id: "rnd:tekun", name: "Bagas", businessUnit: "Kopi Tekun",
    roleTitle: "R&D Beverage & Snack Developer / Product Developer",
    taskDesc: "Meriset dan mengembangkan resep minuman kopi & snack baru, menjaga konsistensi rasa produk existing, serta menghitung food cost produk baru sebelum diluncurkan.",
  },
  {
    id: "rnd:ramen", name: "Kenzo", businessUnit: "Ramen Kane",
    roleTitle: "R&D Chef / Research & Development Chef",
    taskDesc: "Meriset dan mengembangkan resep kuah, topping, dan menu ramen baru, menjaga konsistensi rasa menu existing, serta menghitung food cost menu baru sebelum diluncurkan.",
  },
];


const seedAssistants = [
  { id: "asst:operasional:1", divisionId: "operasional", name: "Ricky", businessUnit: "Kopi Tekun", roleTitle: "Manager Area" },
  { id: "asst:operasional:2", divisionId: "operasional", name: "Hanif", businessUnit: "Kopi Tekun", roleTitle: "Manager Area" },
  { id: "asst:operasional:3", divisionId: "operasional", name: "Guruh", businessUnit: "Ramen Kane", roleTitle: "Manager Area" },
  { id: "asst:keuangan:1", divisionId: "keuangan", name: "Astry", roleTitle: "Staff Pembukuan & Pajak" },
  { id: "asst:keuangan:2", divisionId: "keuangan", name: "Age", roleTitle: "Kasir & Rekonsiliasi Kas Harian" },
  {
    id: "asst:marketing:1", divisionId: "marketing", name: "Fahmi",
    roleTitle: "Admin Medsos, Event & Partnership / KOL Specialist",
    taskDesc: "Mengelola community management media sosial (balas DM, komentar, dan mention akun TEKUN), mengatur kerja sama dengan influencer atau food reviewer, merancang acara di kafe (seperti live music, kelas seduh kopi/workshop), serta menjalin kemitraan strategis dengan brand lain.",
  },
  {
    id: "asst:marketing:2", divisionId: "marketing", name: "Herdi",
    roleTitle: "Graphic Designer",
    taskDesc: "Membuat materi desain grafis untuk kebutuhan promosi digital, poster di dalam toko, desain kemasan (cup kopi/pembungkus makanan), hingga papan menu (menu board).",
  },
  {
    id: "asst:marketing:3", divisionId: "marketing", name: "Rasyid",
    roleTitle: "Graphic Designer",
    taskDesc: "Membuat materi desain grafis untuk kebutuhan promosi digital, poster di dalam toko, desain kemasan (cup kopi/pembungkus makanan), hingga papan menu (menu board).",
  },
  {
    id: "asst:marketing:4", divisionId: "marketing", name: "Alvin",
    roleTitle: "Content Creator / Videographer & Photographer",
    taskDesc: "Memproduksi aset visual berkualitas tinggi berupa foto produk kopi, makanan pendamping, suasana kafe (ambience), serta video pendek atau reels yang menarik dan sesuai tren.",
  },
  {
    id: "asst:marketing:5", divisionId: "marketing", name: "Fern",
    roleTitle: "Digital & Social Media Specialist",
    taskDesc: "Mengelola seluruh platform media sosial (Instagram, TikTok, X), membuat jadwal konten harian, konten mingguan dan bulanan, serta menjalankan iklan berbayar (Meta Ads / TikTok Ads). Community management harian dilimpahkan kepada Fahmi (Admin Medsos).",
  },
  { id: "asst:pembelanjaan:1", divisionId: "pembelanjaan", name: "Asep", roleTitle: "Staff Purchasing/Procurement" },
  { id: "asst:pembelanjaan:2", divisionId: "pembelanjaan", name: "Dika", roleTitle: "Admin Gudang & Stok" },
  { id: "asst:pembelanjaan:3", divisionId: "pembelanjaan", name: "Ilham Syahputra", roleTitle: "Staff Purchasing Vendor" },
];
const assistantsByDivision = (assistants, divId) => assistants.filter(a => a.divisionId === divId);

const REGIONS = ["Jakarta", "Bandung", "Surabaya", "Semarang", "Medan", "Makassar", "Yogyakarta", "Denpasar"];
const SUPERVISOR_NAMES = [
  "Irpan Ali", "Yusup Supriadi", "Suhendar", "Muhamad Iqbal Syahroni", "Saepul Hidayat",
  "Sandi Trisela", "Tri Andika", "Irvan Maulana", "Aji Wijaya", "Rifki Sehabudin",
  "Huda Sulaeman", "Teguh Sahfrudin", "Adit Saputrojati", "Kiki Permana", "Aril Zaidan Furqon",
];
const ZONED_DIVISIONS = ["operasional", "keuangan", "pembelanjaan"];
const GERAI_TEKUN = [
  { name: "Gerai Tekun Cimanuk", crewCount: 6 },
  { name: "Gerai Tekun Cikajang", crewCount: 4 },
  { name: "Gerai Tekun Pahlawan", crewCount: 8 },
  { name: "Gerai Tekun Subang", crewCount: 4 },
  { name: "Gerai Tekun Tasikmalaya", crewCount: 4 },
  { name: "Gerai Tekun Sukabumi", crewCount: 4 },
  { name: "Gerai Tekun Cirebon", crewCount: 3 },
  { name: "Gerai Tekun Cijerah", crewCount: 3 },
  { name: "Gerai Tekun Wanaraja", crewCount: 4 },
  { name: "Gerai Tekun Cikutra", crewCount: 3 },
  { name: "Gerai Tekun Jatinangor", crewCount: 4 },
  { name: "Gerai Tekun Cimahi", crewCount: 5 },
  { name: "Gerai Tekun Cianjur", crewCount: 4 },
  { name: "Gerai Tekun Cibiru", crewCount: 4 },
  { name: "Gerai Tekun Cikuray", crewCount: 7 },
];
const seedOutletsKopiTekun = GERAI_TEKUN.map((g, i) => {
  const statusRoll = i % 7;
  const status = statusRoll === 0 ? "Bermasalah" : statusRoll <= 2 ? "Perhatian" : "Baik";
  return {
    id: `outlet-${i + 1}`,
    name: g.name,
    businessUnit: "Kopi Tekun",
    region: REGIONS[i % REGIONS.length],
    revenue: 38 + ((i * 37) % 55) + (status === "Bermasalah" ? -12 : 0),
    status,
    supervisor: SUPERVISOR_NAMES[i],
    noHp: "",
    crewCount: g.crewCount, // termasuk supervisor
    zones: {
      operasional: i < 8 ? "asst:operasional:1" : "asst:operasional:2",
      keuangan: i < 8 ? "asst:keuangan:1" : "asst:keuangan:2",
      pembelanjaan: i < 5 ? "asst:pembelanjaan:1" : i < 10 ? "asst:pembelanjaan:2" : "asst:pembelanjaan:3",
    },
  };
});
const seedOutletsRamenKane = [
  {
    id: "outlet-r1", name: "Ramen Kane Cimahi", businessUnit: "Ramen Kane",
    region: "Bandung", revenue: 42, status: "Baik", supervisor: "Agustian", noHp: "", crewCount: 11,
    zones: { operasional: "asst:operasional:3", keuangan: "asst:keuangan:2", pembelanjaan: "asst:pembelanjaan:3" },
  },
  {
    id: "outlet-r2", name: "Ramen Kane Cikuray", businessUnit: "Ramen Kane",
    region: "Bandung", revenue: 36, status: "Perhatian", supervisor: "Nur Muhamad Iqbal Maulana", noHp: "", crewCount: 16,
    zones: { operasional: "asst:operasional:3", keuangan: "asst:keuangan:2", pembelanjaan: "asst:pembelanjaan:3" },
  },
];
const seedOutlets = [...seedOutletsKopiTekun, ...seedOutletsRamenKane];
const outletBySupervisorName = (outlets, name) => outlets.find(o => o.name === name);
const POS_PROVIDERS = [
  { id: "moka", name: "Moka POS", color: "#E8604C" },
  { id: "pawoon", name: "Pawoon", color: "#2E6F63" },
  { id: "majoo", name: "Majoo", color: "#F5A623" },
  { id: "qasir", name: "Qasir", color: "#5B5A9C" },
  { id: "esb", name: "ESB POS", color: "#1FA7A0" },
  { id: "olsera", name: "Olsera", color: "#A6392E" },
  { id: "lainnya", name: "Lainnya (API kustom)", color: "#8A8175" },
];
function waReminderLink(noHp, message) {
  const digits = (noHp || "").replace(/[^\d]/g, "");
  const normalized = digits.startsWith("0") ? "62" + digits.slice(1) : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

const CREW_NAME_POOL = [
  "Dedi", "Ika", "Bayu", "Farah", "Galih", "Novi", "Taufik", "Wahyu", "Citra", "Ilham",
  "Reza", "Putri", "Dimas", "Sari", "Agung", "Melati", "Rian", "Dewi", "Fajar", "Anisa",
];

// Roster asli tiap gerai (di luar nama supervisor yang sudah tercatat di outlets.supervisor).
// Jabatan toko (Assistant/Crew/Casual/Helper) dicatat sebagai info tambahan — semua diperlakukan setara Crew di sistem checklist.
const CREW_ROSTER_DATA_SEED = {
  "Gerai Tekun Cimanuk": [
    { name: "Saepul Manan", jabatan: "Assistant" },
    { name: "Dikri Jamaludin", jabatan: "Crew" },
    { name: "Iqbal Ahmad Zaelani", jabatan: "Crew" },
    { name: "Parid Ridwan Septiadi", jabatan: "Crew" },
    { name: "Rafi Mochamad Miraj", jabatan: "Crew" },
  ],
  "Gerai Tekun Cikajang": [
    { name: "Riswan", jabatan: "Crew" },
    { name: "Cepi Nurul Hidayah", jabatan: "Crew" },
    { name: "Gani", jabatan: "Casual" },
  ],
  "Gerai Tekun Pahlawan": [
    { name: "Tono Mulyadi", jabatan: "Assistant" },
    { name: "Dikri Nurbayan", jabatan: "Crew" },
    { name: "Andri Rismayanto", jabatan: "Crew" },
    { name: "Imron Nurwahidin", jabatan: "Crew" },
    { name: "Taoupik Abdal Basit", jabatan: "Crew" },
    { name: "Abdul Jabar Hasanudin", jabatan: "Crew" },
    { name: "Jurizkyana Adisaputra", jabatan: "Crew" },
  ],
  "Gerai Tekun Subang": [
    { name: "Insan Kurnia", jabatan: "Crew" },
    { name: "Uus Faturohman", jabatan: "Crew" },
    { name: "Muhammad Hichael Al Ghiffari", jabatan: "Crew" },
  ],
  "Gerai Tekun Tasikmalaya": [
    { name: "Jajang Nurjaman", jabatan: "Crew" },
    { name: "Irzan Ramadhan", jabatan: "Crew" },
    { name: "Aditya Herdiansyah", jabatan: "Casual" },
  ],
  "Gerai Tekun Sukabumi": [
    { name: "Dede Rusnendi", jabatan: "Assistant" },
    { name: "Jijih Handayani", jabatan: "Crew" },
    { name: "Akhmad Suryanto", jabatan: "Crew" },
  ],
  "Gerai Tekun Cirebon": [
    { name: "Fahri Dwi Ananda Putra", jabatan: "Crew" },
    { name: "Agung Saputra", jabatan: "Casual" },
  ],
  "Gerai Tekun Cijerah": [
    { name: "Luthfi Fachrezi", jabatan: "Crew" },
    { name: "M Suryadin", jabatan: "Crew" },
  ],
  "Gerai Tekun Wanaraja": [
    { name: "Ilham Mulyana", jabatan: "Crew" },
    { name: "Reyhan Karan", jabatan: "Crew" },
    { name: "M Dzikri Paturrohman", jabatan: "Crew" },
  ],
  "Gerai Tekun Cikutra": [
    { name: "Muhammad Fauzi", jabatan: "Crew" },
    { name: "Kiki Cahyana Putra", jabatan: "Crew" },
  ],
  "Gerai Tekun Jatinangor": [
    { name: "Ridwan Setiawan", jabatan: "Crew" },
    { name: "Oktavian Nugraha", jabatan: "Crew" },
    { name: "Ribaldi Syahrul Rasyid", jabatan: "Crew" },
  ],
  "Gerai Tekun Cimahi": [
    { name: "Tedi Agustiana", jabatan: "Assistant" },
    { name: "Sandi", jabatan: "Crew" },
    { name: "Akmal Fauzi Yahya", jabatan: "Crew" },
    { name: "Arsya Alifian Widiatmoko", jabatan: "Casual" },
  ],
  "Gerai Tekun Cianjur": [
    { name: "Rian Abror Hidayat", jabatan: "Crew" },
    { name: "Tajri Almuharom", jabatan: "Crew" },
    { name: "Mochamad Rivan Ardian", jabatan: "Crew" },
  ],
  "Gerai Tekun Cibiru": [
    { name: "Ando Sandoval", jabatan: "Crew" },
    { name: "Agung Febriansyah", jabatan: "Crew" },
    { name: "Muhamad Zaki Abdul Muksin", jabatan: "Casual" },
  ],
  "Gerai Tekun Cikuray": [
    { name: "Syahrul Kurniawan", jabatan: "Crew" },
    { name: "Iyang Hermawan", jabatan: "Crew" },
    { name: "Muhammad Rama Destia", jabatan: "Crew" },
    { name: "Sandi Muhammad Rajib", jabatan: "Crew" },
    { name: "Diman", jabatan: "Crew" },
    { name: "Hendri", jabatan: "Crew" },
  ],
  "Ramen Kane Cimahi": [
    { name: "Axel Aurich Rahman", jabatan: "Crew" },
    { name: "Ricko Indrajati", jabatan: "Crew" },
    { name: "Sahrul Nujul Sidik", jabatan: "Crew" },
    { name: "David Febriansyah", jabatan: "Crew" },
    { name: "Hendy Purnama", jabatan: "Crew" },
    { name: "Agus Mulyadi", jabatan: "Crew" },
    { name: "Ramdan Kurniawan", jabatan: "Crew" },
    { name: "Dendi Triawan", jabatan: "Crew" },
    { name: "Mohamad Zaidaan Fadlurahman", jabatan: "Crew" },
    { name: "Mochamad Rendi Rizqi Ramadan", jabatan: "Helper" },
  ],
  "Ramen Kane Cikuray": [
    { name: "Nugi Anugrah Firdaus", jabatan: "Assistant" },
    { name: "Alif Rizal", jabatan: "Crew" },
    { name: "Muhammad Farhan", jabatan: "Crew" },
    { name: "Arya Ramadhan Batu Bara", jabatan: "Crew" },
    { name: "Hendra Gunawan", jabatan: "Crew" },
    { name: "Ripan Bagja Pura", jabatan: "Crew" },
    { name: "Dadan Mulyana", jabatan: "Crew" },
    { name: "Sandi Setiadi", jabatan: "Crew" },
    { name: "Muhammad Agam Batu Bara", jabatan: "Crew" },
    { name: "M Satria Fiqri Rajib", jabatan: "Crew" },
    { name: "M Rafli Agustian", jabatan: "Crew" },
    { name: "Muhamad Ilham Julqarnaen", jabatan: "Crew" },
    { name: "Dani Rohendi Darmawan", jabatan: "Crew" },
    { name: "Muhammad Farand Al Farisi", jabatan: "Crew" },
    { name: "Sandi Nur Ihsan", jabatan: "Casual" },
  ],
};

function crewRosterFor(rosterData, outletName, crewCount) {
  const real = rosterData[outletName];
  if (real) return real.map(p => p.name);
  // fallback generator untuk outlet baru yang belum terdaftar rosternya
  const totalCrew = Math.max(0, crewCount - 1);
  let seed = 0;
  for (let c = 0; c < outletName.length; c++) seed += outletName.charCodeAt(c);
  const roster = [];
  for (let i = 0; i < totalCrew; i++) {
    roster.push(CREW_NAME_POOL[(seed + i * 7) % CREW_NAME_POOL.length]);
  }
  return roster;
}
function computeWeeklyPerformance(outlets) {
  return outlets
    .map((o, i) => ({
      ...o,
      omzetMinggu: (o.revenue * 7 + (i % 3) * 4),
      pertumbuhan: ((i % 5) - 2) * 3.5,
      kehadiranRata: 88 + (i % 6),
      laporanMasuk: 5 + (i % 3),
      kendalaMinggu: o.status === "Bermasalah" ? 3 : o.status === "Perhatian" ? 1 : 0,
    }))
    .sort((a, b) => {
      const rank = { Bermasalah: 0, Perhatian: 1, Baik: 2 };
      return rank[a.status] - rank[b.status] || b.omzetMinggu - a.omzetMinggu;
    });
}

function aggregateTraffic(reports, outlets, windowDays) {
  const cutoff = windowDays * 24;
  return outlets.map(o => {
    const outletReports = reports.filter(r => r.outlet === o.name && hoursSince(r.submittedAt) <= cutoff);
    return {
      id: o.id,
      name: o.name,
      struk: outletReports.reduce((sum, r) => sum + (Number(r.jumlahStruk) || 0), 0),
      pengunjung: outletReports.reduce((sum, r) => sum + (Number(r.jumlahPengunjung) || 0), 0),
      laporanCount: outletReports.length,
    };
  });
}


const STATUS_COLOR = {
  "Belum Mulai": { bg: "#EFEAE0", fg: "#8A8175" },
  "Berjalan": { bg: "#E4EEEC", fg: "#2E6F63" },
  "Selesai": { bg: "#E5EEE0", fg: "#4C7A2E" },
  "Terlambat": { bg: "#F3E1DF", fg: "#A6392E" },
};
const OUTLET_STATUS_COLOR = {
  "Baik": "#4C7A2E",
  "Perhatian": "#B8942E",
  "Bermasalah": "#A6392E",
};

// ---------- Insight Bisnis: data simulasi, siap dihubungkan ke sistem kasir/POS ----------
const seedBusinessKPI = {
  harian: {
    omzetHariIni: 42500000,
    omzetKemarin: 39800000,
    jumlahTransaksi: 380,
    qtyTerjual: 512,
    cashSettlement: 42120000,
    wasteJumlah: 12,
    wasteNilai: 350000,
    komplain: 2,
  },
  mingguan: {
    target: { omzet: 100000000, transaksi: 4000, aov: 25000, foodCost: 32, laborCost: 20, repeatCustomer: 30 },
    actual: { omzet: 92000000, transaksi: 4200, aov: 21900, foodCost: 36, laborCost: 19, repeatCustomer: 22 },
    omzetPerHari: [
      { hari: "Sen", omzet: 11200000 }, { hari: "Sel", omzet: 10800000 }, { hari: "Rab", omzet: 11500000 },
      { hari: "Kam", omzet: 12100000 }, { hari: "Jum", omzet: 14800000 }, { hari: "Sab", omzet: 17200000 },
      { hari: "Min", omzet: 14400000 },
    ],
    customerBaru: 320, customerRepeat: 140,
    ratingReview: 4.6, jumlahReview: 128,
  },
  bulanan: {
    omzetBulanIni: 398000000, omzetBulanLalu: 361000000, omzetTahunLaluBulanSama: 312000000,
    channelBreakdown: [
      { channel: "Kasir", omzet: 186000000 },
      { channel: "App Tekun", omzet: 79600000 },
      { channel: "GrabFood", omzet: 63700000 },
      { channel: "GoFood", omzet: 47800000 },
      { channel: "ShopeeFood", omzet: 20900000 },
    ],
    dineIn: 55, takeaway: 27, delivery: 18, // persen
    trendBulanan: [
      { bulan: "Mar", omzet: 298000000, transaksi: 3180, laborCostPercent: 21.4 },
      { bulan: "Apr", omzet: 312000000, transaksi: 3350, laborCostPercent: 21.0 },
      { bulan: "Mei", omzet: 289000000, transaksi: 3090, laborCostPercent: 21.8 },
      { bulan: "Jun", omzet: 334000000, transaksi: 3620, laborCostPercent: 20.6 },
      { bulan: "Jul", omzet: 361000000, transaksi: 3890, laborCostPercent: 20.3 },
      { bulan: "Agu", omzet: 398000000, transaksi: 4280, laborCostPercent: 20.2 },
    ],
    sdm: {
      jumlahKaryawan: 118, payroll: 402000000, laborCostPercent: 20.2,
      absensiPercent: 96.4, keterlambatanKali: 34, overtimeJam: 212,
      komplainCustomer: 9, trainingSesi: 4, evaluasiSelesai: 22, evaluasiTotal: 26,
      turnoverPercent: 3.4, trainingCompletionPercent: 92, probationPassPercent: 85,
    },
  },
};

const SHIFT_START_TIME = "08:00"; // acuan jam masuk standar untuk deteksi keterlambatan
const SHIFT_END_TIME = "17:00"; // acuan jam pulang standar untuk deteksi lembur
const seedAttendanceRecords = [
  {
    id: "att1", submitterKey: "crew:Gerai Tekun Cimanuk:Dikri Jamaludin", submittedByLabel: "Dikri Jamaludin (Crew Gerai Tekun Cimanuk)",
    outlet: "Gerai Tekun Cimanuk", tanggal: "29 Jul 2026",
    clockIn: { time: "07:55", lat: -6.9147, lng: 107.6098 }, clockOut: { time: "16:10", lat: -6.9147, lng: 107.6098 },
    status: "Tepat Waktu", lateMinutes: 0,
  },
  {
    id: "att2", submitterKey: "crew:Gerai Tekun Pahlawan:Andri Rismayanto", submittedByLabel: "Andri Rismayanto (Crew Gerai Tekun Pahlawan)",
    outlet: "Gerai Tekun Pahlawan", tanggal: "29 Jul 2026",
    clockIn: { time: "08:22", lat: -7.2575, lng: 112.7521 }, clockOut: null,
    status: "Terlambat", lateMinutes: 22,
  },
];
const DAYS_OF_WEEK = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const JS_DAY_TO_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]; // getDay(): 0=Minggu..6=Sabtu
const LIBUR_LEVEL_LABEL = { lapangan: "Crew & Supervisor", asisten: "Assistant Manager & Marketing", manager: "Manager" };
const seedLiburPolicy = { lapangan: 1, asisten: 2, manager: 2 };
const seedJadwalLibur = [
  { submitterKey: "crew:Gerai Tekun Cimanuk:Saepul Manan", submittedByLabel: "Saepul Manan (Crew Gerai Tekun Cimanuk)", outlet: "Gerai Tekun Cimanuk", level: "lapangan", hari: ["Senin"] },
  { submitterKey: "crew:Gerai Tekun Cimanuk:Dikri Jamaludin", submittedByLabel: "Dikri Jamaludin (Crew Gerai Tekun Cimanuk)", outlet: "Gerai Tekun Cimanuk", level: "lapangan", hari: ["Kamis"] },
  { submitterKey: "asst:operasional:1", submittedByLabel: "Ricky (Asisten Operasional)", divisionId: "operasional", level: "asisten", hari: ["Selasa", "Jumat"] },
];
const seedLeaveRequests = [
  {
    id: "lv1", submitterKey: "crew:Gerai Tekun Cikajang:Rafi Mochamad Miraj", submittedByLabel: "Rafi Mochamad Miraj (Crew Gerai Tekun Cikajang)",
    outlet: "Gerai Tekun Cikajang", divisionId: null, level: "lapangan", jenis: "Sakit", tanggalMulai: "30 Jul 2026", tanggalSelesai: "30 Jul 2026",
    alasan: "Demam, sudah periksa ke klinik terdekat.", attachment: { name: "surat_sakit_rafi.jpg", kind: "image", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
];
const seedOvertimeRequests = [
  {
    id: "ot1", submitterKey: "asst:keuangan:1", submittedByLabel: "Astry (Asisten Keuangan)", divisionId: "keuangan",
    tanggal: "28 Jul 2026", jamMulai: "17:00", jamSelesai: "19:30",
    alasan: "Rekonsiliasi kas akhir bulan, ada selisih yang perlu ditelusuri sebelum tutup buku.",
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
];
const seedTasks = [
  { id: "t1", title: "Audit stok bahan baku Q3", division: "pembelanjaan", outlet: "Gerai Tekun Pahlawan", deadline: "2026-08-03", status: "Selesai",
    attachment: { name: "audit_stok_outlet03.xlsx", kind: "excel", url: "#" }, reviewStatus: "Menunggu Peninjauan", reviewNote: null, reviewedByLabel: null },
  { id: "t2", title: "Rekap absensi & lembur Juli", division: "hrd", outlet: "Semua Outlet", deadline: "2026-07-29", status: "Terlambat" },
  { id: "t3", title: "Rekonsiliasi kas 17 outlet", division: "keuangan", outlet: "Semua Outlet", deadline: "2026-08-05", status: "Belum Mulai" },
  { id: "t4", title: "SOP kebersihan dapur - refresh training", division: "operasional", outlet: "Gerai Tekun Cirebon", deadline: "2026-08-01", status: "Berjalan" },
  { id: "t5", title: "Campaign promo kemerdekaan", division: "marketing", outlet: "Semua Outlet", deadline: "2026-08-10", status: "Belum Mulai" },
  { id: "t6", title: "Evaluasi supplier baru wilayah Jawa Timur", division: "pembelanjaan", outlet: "Gerai Tekun Jatinangor", deadline: "2026-08-08", status: "Berjalan" },
  { id: "t7", title: "Wawancara kandidat kepala outlet", division: "hrd", outlet: "Gerai Tekun Cibiru", deadline: "2026-07-31", status: "Berjalan" },
  { id: "t8", title: "Laporan performa konten media sosial", division: "marketing", outlet: "Semua Outlet", deadline: "2026-07-30", status: "Selesai",
    attachment: { name: "laporan_performa_konten_juli.pdf", kind: "pdf", url: "#" }, reviewStatus: "Diterima", reviewNote: "Bagus, lanjutkan.", reviewedByLabel: "Owner" },
];

const seedApprovals = [
  { id: "a1", division: "keuangan", type: "Laporan Keuangan Bulanan", detail: "Laporan konsolidasi 17 outlet - Juli 2026", nominal: "Rp 1.240.000.000", status: "Pending", date: "29 Jul 2026" },
  { id: "a2", division: "pembelanjaan", type: "Permintaan Pembelian", detail: "Restock daging & sayur - Gerai Tekun Pahlawan, 09, 12", nominal: "Rp 86.500.000", status: "Pending", date: "29 Jul 2026" },
  { id: "a3", division: "hrd", type: "Pengajuan Rekrutmen", detail: "Tambah 2 kepala outlet baru (cabang 14 & 16)", nominal: "-", status: "Pending", date: "28 Jul 2026" },
  { id: "a4", division: "marketing", type: "Budget Campaign", detail: "Campaign promo kemerdekaan - iklan & konten", nominal: "Rp 45.000.000", status: "Disetujui", date: "26 Jul 2026" },
  { id: "a5", division: "operasional", type: "Permintaan Renovasi", detail: "Perbaikan area dapur Gerai Tekun Cirebon", nominal: "Rp 22.000.000", status: "Ditolak", date: "24 Jul 2026" },
];

const seedReports = [
  {
    id: "r1", outlet: "Gerai Tekun Pahlawan", tanggal: "28 Jul 2026", submittedAt: "2026-07-28T09:15:00",
    tujuan: ["pembelanjaan", "operasional"],
    ringkasan: "Operasional lancar, penjualan harian sesuai target. Stok bahan baku menipis untuk 2 hari ke depan.",
    kendala: "Perlu restock daging & sayur segera.",
    omzetHarian: "Rp 8.400.000", kehadiran: "9/10 staf hadir",
    jumlahStruk: 142, jumlahPengunjung: 168,
    reviewedBy: { operasional: true, keuangan: false, pembelanjaan: false, hrd: false, marketing: false },
    feedback: [{ division: "operasional", text: "Noted, koordinasi dengan pembelanjaan ya.", time: "28 Jul 2026, 10:02" }],
    attachment: null,
  },
  {
    id: "r2", outlet: "Gerai Tekun Cirebon", tanggal: "29 Jul 2026", submittedAt: "2026-07-29T08:30:00",
    tujuan: ["operasional", "keuangan"],
    ringkasan: "Renovasi dapur berjalan 70%. Penjualan sedikit turun karena kapasitas dapur terbatas sementara.",
    kendala: "Butuh perpanjangan waktu renovasi 3 hari.",
    omzetHarian: "Rp 5.100.000", kehadiran: "8/9 staf hadir",
    jumlahStruk: 89, jumlahPengunjung: 110,
    reviewedBy: { operasional: true, keuangan: true, pembelanjaan: false, hrd: false, marketing: false },
    feedback: [],
    attachment: null,
  },
  {
    id: "r3", outlet: "Gerai Tekun Cibiru", tanggal: "27 Jul 2026", submittedAt: "2026-07-27T14:00:00",
    tujuan: ["hrd"],
    ringkasan: "Kandidat kepala outlet baru sudah wawancara tahap 1. Omzet harian stabil.",
    kendala: "Tidak ada.",
    omzetHarian: "Rp 7.250.000", kehadiran: "7/7 staf hadir",
    jumlahStruk: 130, jumlahPengunjung: 145,
    reviewedBy: { operasional: false, keuangan: false, pembelanjaan: false, hrd: true, marketing: false },
    feedback: [],
    attachment: null,
  },
  {
    id: "r4", outlet: "Gerai Tekun Wanaraja", tanggal: "27 Jul 2026", submittedAt: "2026-07-27T11:20:00",
    tujuan: ["marketing", "keuangan"],
    ringkasan: "Promo lokal akhir pekan menaikkan transaksi 18%. Perlu dukungan konten untuk minggu depan.",
    kendala: "Tidak ada.",
    omzetHarian: "Rp 9.800.000", kehadiran: "10/10 staf hadir",
    jumlahStruk: 175, jumlahPengunjung: 210,
    reviewedBy: { operasional: false, keuangan: false, pembelanjaan: false, hrd: false, marketing: true },
    feedback: [{ division: "marketing", text: "Konten promo minggu depan sudah dijadwalkan.", time: "27 Jul 2026, 16:40" }],
    attachment: null,
  },
  {
    id: "r5", outlet: "Gerai Tekun Cimanuk", tanggal: "15 Jul 2026", submittedAt: "2026-07-15T10:00:00",
    tujuan: ["operasional"],
    ringkasan: "Operasional normal, tidak ada kendala berarti.",
    kendala: "Tidak ada.",
    omzetHarian: "Rp 6.000.000", kehadiran: "8/8 staf hadir",
    jumlahStruk: 120, jumlahPengunjung: 150,
    reviewedBy: { operasional: true, keuangan: false, pembelanjaan: false, hrd: false, marketing: false },
    feedback: [],
    attachment: null,
  },
  {
    id: "r6", outlet: "Gerai Tekun Tasikmalaya", tanggal: "10 Jul 2026", submittedAt: "2026-07-10T09:00:00",
    tujuan: ["keuangan"],
    ringkasan: "Penjualan stabil, rekonsiliasi kas harian sesuai.",
    kendala: "Tidak ada.",
    omzetHarian: "Rp 4.800.000", kehadiran: "6/7 staf hadir",
    jumlahStruk: 95, jumlahPengunjung: 118,
    reviewedBy: { operasional: false, keuangan: true, pembelanjaan: false, hrd: false, marketing: false },
    feedback: [],
    attachment: null,
  },
  {
    id: "r7", outlet: "Gerai Tekun Jatinangor", tanggal: "20 Jul 2026", submittedAt: "2026-07-20T09:00:00",
    tujuan: ["pembelanjaan"],
    ringkasan: "Kunjungan meningkat akhir pekan, stok masih aman.",
    kendala: "Tidak ada.",
    omzetHarian: "Rp 7.900.000", kehadiran: "9/9 staf hadir",
    jumlahStruk: 160, jumlahPengunjung: 190,
    reviewedBy: { operasional: false, keuangan: false, pembelanjaan: true, hrd: false, marketing: false },
    feedback: [],
    attachment: null,
  },
];

const FINANCE_REQUEST_TYPES = ["Permintaan Pembelian / Pembelanjaan", "Reimbursement", "Pengajuan Anggaran (RAB)", "Pembayaran Invoice Vendor", "Lainnya"];
const FINANCE_STATUS_META = {
  "Pending": { label: "Menunggu Keuangan", bg: "#EFEAE0", fg: "#8A8175" },
  "Menunggu Owner": { label: "Disetujui Keuangan · Menunggu Owner", bg: "#FCEFD2", fg: "#B8942E" },
  "Disetujui": { label: "Disetujui", bg: "#E5EEE0", fg: "#4C7A2E" },
  "Ditolak": { label: "Ditolak", bg: "#F3E1DF", fg: "#A6392E" },
};

const seedFinanceRequests = [
  {
    id: "f1",
    type: "Pengajuan Anggaran (RAB)",
    detail: "RAB campaign promo kemerdekaan — media sosial & cetak banner",
    nominal: "Rp 30.000.000",
    attachment: { name: "RAB_Campaign_Kemerdekaan.xlsx", kind: "excel", url: "#" },
    submitterKey: "marketing",
    submittedByLabel: "Rega (Manager Marketing)",
    submittedContext: "Marketing / Media",
    status: "Pending",
    date: "29 Jul 2026",
  },
  {
    id: "f2",
    type: "Pembayaran Invoice Vendor",
    detail: "Invoice perbaikan kulkas outlet",
    nominal: "Rp 4.200.000",
    attachment: { name: "invoice_kulkas_outlet01.pdf", kind: "pdf", url: "#" },
    submitterKey: "supervisor:Gerai Tekun Cimanuk",
    submittedByLabel: "Irpan Ali (Supervisor Gerai Tekun Cimanuk)",
    submittedContext: "Gerai Tekun Cimanuk",
    status: "Disetujui",
    date: "26 Jul 2026",
  },
  {
    id: "f3",
    type: "Permintaan Pembelian / Pembelanjaan",
    detail: "Restock kemasan & bahan baku tambahan menjelang akhir pekan",
    nominal: "Rp 12.500.000",
    attachment: { name: "RAB_restock_pembelanjaan.xlsx", kind: "excel", url: "#" },
    submitterKey: "pembelanjaan",
    submittedByLabel: "Fathi (Manager Pembelanjaan)",
    submittedContext: "Pembelanjaan",
    status: "Menunggu Owner",
    date: "28 Jul 2026",
  },
];

const SUPERVISOR_REQUEST_TYPES = ["Perbaikan / Maintenance Outlet", "Permintaan Tambahan Staf", "Dukungan Promosi Lokal", "Permintaan Training", "Lainnya"];

const seedSupervisorRequests = [
  {
    id: "sr1",
    tujuanDivisi: "operasional",
    type: "Perbaikan / Maintenance Outlet",
    detail: "AC ruang dapur mati total, perlu teknisi segera sebelum jam sibuk.",
    attachment: { name: "foto_ac_rusak.png", kind: "image", url: "#" },
    submitterKey: "supervisor:Gerai Tekun Cikajang",
    submittedByLabel: "Yusup Supriadi (Supervisor Gerai Tekun Cikajang)",
    submittedOutlet: "Gerai Tekun Cikajang",
    status: "Pending",
    date: "29 Jul 2026",
  },
  {
    id: "sr2",
    tujuanDivisi: "hrd",
    type: "Permintaan Tambahan Staf",
    detail: "Butuh tambahan 1 staf dapur untuk shift akhir pekan.",
    attachment: { name: "kebutuhan_staf_outlet04.pdf", kind: "pdf", url: "#" },
    submitterKey: "supervisor:Gerai Tekun Subang",
    submittedByLabel: "Muhamad Iqbal Syahroni (Supervisor Gerai Tekun Subang)",
    submittedOutlet: "Gerai Tekun Subang",
    status: "Disetujui",
    date: "27 Jul 2026",
  },
];

const CONTENT_TYPES = [
  { id: "Harian", label: "Harian", color: "#2E6F63" },
  { id: "Bulanan", label: "Bulanan", color: "#B8942E" },
  { id: "Tahunan", label: "Tahunan", color: "#5B5A9C" },
];
const contentTypeMeta = (id) => CONTENT_TYPES.find(t => t.id === id) || CONTENT_TYPES[0];

const seedContentCalendar = [
  {
    id: "cc1", jenis: "Harian", judul: "Konten Instagram Story — promo menu harian",
    periode: "30 Jul 2026", platform: "Instagram",
    assignedTo: "all", createdByLabel: "Rega (Manager Marketing)", status: "Berjalan",
  },
  {
    id: "cc2", jenis: "Harian", judul: "Syuting Reels TikTok — behind the scene dapur",
    periode: "31 Jul 2026", platform: "TikTok",
    assignedTo: "asst:marketing:4", createdByLabel: "Rega (Manager Marketing)", status: "Belum Mulai",
  },
  {
    id: "cc3", jenis: "Bulanan", judul: "Campaign konten Agustus — tema kemerdekaan (jadwal & ads)",
    periode: "Agustus 2026", platform: "Instagram & TikTok",
    assignedTo: "all", createdByLabel: "Rega (Manager Marketing)", status: "Berjalan",
  },
  {
    id: "cc4", jenis: "Bulanan", judul: "Desain menu board & poster promo Agustus",
    periode: "Agustus 2026", platform: "In-store",
    assignedTo: "asst:marketing:3", createdByLabel: "Rega (Manager Marketing)", status: "Selesai",
  },
  {
    id: "cc6", jenis: "Bulanan", judul: "Kelas seduh kopi bersama 2 food reviewer lokal",
    periode: "Agustus 2026", platform: "Event & KOL",
    assignedTo: "asst:marketing:1", createdByLabel: "Rega (Manager Marketing)", status: "Berjalan",
  },
  {
    id: "cc5", jenis: "Tahunan", judul: "Rencana kalender konten & campaign besar 2026",
    periode: "Tahun 2026", platform: "Semua platform",
    assignedTo: "all", createdByLabel: "Rega (Manager Marketing)", status: "Berjalan",
  },
];

const seedChatMessages = [
  { id: "m1", conversationId: "grp-all", senderKey: "owner", senderLabel: "Owner", text: "Selamat pagi tim, mohon pastikan laporan mingguan masuk sebelum Jumat sore ya.", time: "29 Jul 2026, 08:02" },
  { id: "m2", conversationId: "grp-all", senderKey: "operasional", senderLabel: "Rega (Manager Operasional)", text: "Siap, untuk Operasional aman semua.", time: "29 Jul 2026, 08:05" },
  { id: "m3", conversationId: "grp-all", senderKey: "keuangan", senderLabel: "Ibnu (Manager Keuangan)", text: "Noted, laporan keuangan Juli sedang direkap.", time: "29 Jul 2026, 08:10" },
  { id: "m4", conversationId: "grp-operasional", senderKey: "operasional", senderLabel: "Rega (Manager Operasional)", text: "Ricky, Hanif, Guruh — tolong cek checklist harian masing-masing sebelum jam 10 ya.", time: "29 Jul 2026, 07:40" },
  { id: "m5", conversationId: "grp-operasional", senderKey: "asst:operasional:1", senderLabel: "Ricky (Asisten Operasional)", text: "Siap Rega, Gerai Tekun Cikajang & 05 sudah aku kirim.", time: "29 Jul 2026, 07:55" },
  { id: "m6", conversationId: "grp-operasional", senderKey: "asst:operasional:3", senderLabel: "Guruh (Asisten Operasional)", text: "Ramen Kane Cimahi juga sudah, kaldu hari ini konsisten 👍", time: "29 Jul 2026, 08:12" },
  { id: "m7", conversationId: "dm:asst:keuangan:1|keuangan", senderKey: "asst:keuangan:1", senderLabel: "Astry (Asisten Keuangan)", text: "Pak Ibnu, checklist harian Gerai Tekun Cimanuk & 03 sudah saya kirim, mohon direview.", time: "29 Jul 2026, 09:20" },
  { id: "m8", conversationId: "dm:asst:keuangan:1|keuangan", senderKey: "keuangan", senderLabel: "Ibnu (Manager Keuangan)", text: "Oke Astry, nanti siang saya cek ya.", time: "29 Jul 2026, 09:30" },
];

const seedChatDMs = [
  { id: "dm:asst:keuangan:1|keuangan", type: "dm", keyA: "asst:keuangan:1", labelA: "Astry (Asisten Keuangan)", keyB: "keuangan", labelB: "Ibnu (Manager Keuangan)" },
];


const MANAGER_REPORT_STATUS_META = {
  "Menunggu Peninjauan": { bg: "#EFEAE0", fg: "#8A8175" },
  "Diterima": { bg: "#E5EEE0", fg: "#4C7A2E" },
  "Revisi": { bg: "#F3E1DF", fg: "#A6392E" },
};
const LEAVE_STATUS_META = {
  "Menunggu Peninjauan": { bg: "#EFEAE0", fg: "#8A8175" },
  "Disetujui": { bg: "#E5EEE0", fg: "#4C7A2E" },
  "Ditolak": { bg: "#F3E1DF", fg: "#A6392E" },
};

const WORK_LOCATIONS = ["Kantor", "Visit Cabang Gerai", "WFA (Work From Anywhere)"];

const seedWorkLocationLogs = [
  {
    id: "wl1", tanggal: "29 Jul 2026",
    submitterKey: "asst:operasional:1", submittedByLabel: "Ricky (Asisten Operasional)", divisionId: "operasional",
    lokasiKerja: "Visit Cabang Gerai", outletDikunjungi: "Gerai Tekun Cimanuk",
    waktuMulai: "08.30", ringkasanKerja: "Visit rutin cek kesiapan operasional & briefing pagi bersama supervisor Irpan Ali.",
    attachment: { name: "checkin_ricky_cimanuk_29jul.png", kind: "image", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "wl2", tanggal: "29 Jul 2026",
    submitterKey: "asst:keuangan:2", submittedByLabel: "Age (Asisten Keuangan)", divisionId: "keuangan",
    lokasiKerja: "WFA (Work From Anywhere)", outletDikunjungi: null,
    waktuMulai: "09.00", ringkasanKerja: "Rekonsiliasi kas outlet zona (Gerai Tekun Cirebon, Cijerah, Wanaraja, Cikutra, Jatinangor) dari rumah, koneksi ke sistem kasir online.",
    attachment: { name: "checkin_age_wfa_29jul.png", kind: "image", url: "#" },
    status: "Diterima", reviewedByLabel: "Ibnu (Manager Keuangan)", reviewNote: "Noted, hasil rekonsiliasi ditunggu sore ini.",
  },
  {
    id: "wl3", tanggal: "28 Jul 2026",
    submitterKey: "asst:marketing:5", submittedByLabel: "Fern (Digital & Social Media Specialist)", divisionId: "marketing",
    lokasiKerja: "Kantor", outletDikunjungi: null,
    waktuMulai: "09.00", ringkasanKerja: "Kerja dari kantor pusat: susun jadwal konten Agustus & review performa iklan minggu ini.",
    attachment: { name: "checkin_fern_kantor_28jul.png", kind: "image", url: "#" },
    status: "Diterima", reviewedByLabel: "Fikri (Manager HRD)", reviewNote: "Oke, tercatat.",
  },
];

const seedManagerDailyReports = [
  {
    id: "md1", divisionId: "operasional", managerLabel: "Rega (Manager Operasional)",
    tanggal: "29 Jul 2026",
    ringkasan: "Cek kondisi 17 outlet, tindak lanjuti keluhan AC Gerai Tekun Cikajang, koordinasi renovasi Gerai Tekun Cirebon.",
    attachment: { name: "laporan_harian_operasional_29jul.pdf", kind: "pdf", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "md2", divisionId: "keuangan", managerLabel: "Ibnu (Manager Keuangan)",
    tanggal: "29 Jul 2026",
    ringkasan: "Rekonsiliasi kas 17 outlet selesai, review RAB campaign Marketing, follow up invoice vendor.",
    attachment: { name: "rekap_keuangan_harian_29jul.xlsx", kind: "excel", url: "#" },
    status: "Diterima", reviewedByLabel: "Owner", reviewNote: "Lanjutkan, rapi.",
  },
  {
    id: "md3", divisionId: "marketing", managerLabel: "Rega (Manager Marketing)",
    tanggal: "28 Jul 2026",
    ringkasan: "Review progres konten Agustus, koordinasi campaign kemerdekaan, cek performa konten Juli.",
    attachment: { name: "laporan_marketing_28jul.png", kind: "image", url: "#" },
    status: "Revisi", reviewedByLabel: "Owner", reviewNote: "Tolong lampirkan data performa lengkap, bukan cuma screenshot.",
  },
];

const CHECKLIST_PERIODS = ["Harian", "Mingguan", "Bulanan"];

const KEUANGAN_CHECKLIST_TEMPLATES_SEED = {
  Harian: [
    { kategori: "Mengontrol Penjualan Harian", items: [
      "Memeriksa laporan penjualan setiap outlet",
      "Memastikan omzet sesuai dengan data POS",
      "Memastikan tidak ada transaksi yang hilang",
      "Memeriksa transaksi tunai, QRIS, debit, dan e-wallet",
    ]},
    { kategori: "Mengontrol Arus Kas", items: [
      "Memastikan saldo kas sesuai",
      "Memeriksa penerimaan dan pengeluaran harian",
      "Mengontrol kas kecil (petty cash)",
      "Menyetujui pengeluaran sesuai batas wewenang",
    ]},
    { kategori: "Mengawasi Pembayaran", items: [
      "Memastikan pembayaran supplier tepat waktu",
      "Memeriksa tagihan jatuh tempo",
      "Menyetujui pembayaran operasional",
    ]},
    { kategori: "Mengontrol Pengeluaran", items: [
      "Memastikan seluruh pengeluaran memiliki bukti",
      "Menolak pengeluaran yang tidak sesuai prosedur",
      "Mengawasi biaya operasional harian",
    ]},
    { kategori: "Memantau Laporan Keuangan Harian", items: [
      "Penjualan", "Pengeluaran", "Saldo kas", "Piutang", "Hutang",
    ]},
    { kategori: "Koordinasi dengan Divisi Lain", items: [
      "Purchasing terkait pembelian",
      "Gudang terkait stok",
      "Operasional terkait biaya",
    ]},
    { kategori: "Approval Asisten Manager & Manager Keuangan", items: [
      "Purchase Order", "Reimbursement", "Kas kecil", "Pengeluaran mendadak",
    ]},
  ],
  Mingguan: [
    { kategori: "Rekonsiliasi Keuangan", items: [
      "Mencocokkan kas dengan laporan penjualan",
      "Rekonsiliasi rekening bank",
      "Memastikan tidak ada selisih",
    ]},
    { kategori: "Analisis Biaya Operasional", items: [
      "Biaya listrik", "Biaya air", "Biaya gas", "Biaya bahan baku", "Biaya gaji", "Biaya marketing", "Biaya lainnya",
    ]},
    { kategori: "Analisis Food Cost", items: [
      "Membandingkan food cost aktual dengan target",
      "Mengidentifikasi penyebab pemborosan",
      "Berkoordinasi dengan Manager Operasional untuk tindakan perbaikan",
    ]},
    { kategori: "Mengontrol Piutang dan Hutang", items: [
      "Daftar supplier yang harus dibayar",
      "Piutang pelanggan (jika ada)",
      "Jadwal pembayaran",
    ]},
  ],
  Bulanan: [
    { kategori: "Menyusun Laporan Keuangan Lengkap", items: [
      "Laporan Laba Rugi", "Neraca", "Arus Kas (Cash Flow)", "Perubahan Modal", "Rekap Penjualan", "Rekap Pengeluaran",
    ]},
    { kategori: "Analisis Profitabilitas", items: [
      "Margin laba kotor", "Margin laba bersih", "Biaya operasional", "Pertumbuhan penjualan",
    ]},
    { kategori: "Audit Internal", items: [
      "Audit kas", "Audit stok", "Audit aset", "Audit dokumen",
    ]},
    { kategori: "Presentasi kepada Manager Keuangan", items: [
      "Menyampaikan kondisi keuangan perusahaan",
      "Menyampaikan pencapaian target laba",
      "Menyampaikan permasalahan keuangan",
      "Memberi solusi dan rekomendasi",
    ]},
  ],
};

const OPERASIONAL_CHECKLIST_TEMPLATES_KOPI = {
  Harian: [
    { kategori: "Memimpin Morning Briefing", items: [
      "Berdoa",
      "Review penjualan kemarin",
      "Review target yang tercapai dan yang belum tercapai",
      "Menyampaikan target omzet hari ini",
      "Menjelaskan promo yang sedang berjalan",
      "Menyampaikan reservasi/pesanan besar (jika ada)",
      "Mengingatkan SOP pelayanan, kebersihan, dan kualitas produk",
      "Memberikan motivasi kepada seluruh tim",
      "Menyampaikan informasi penting dari Owner/Direksi",
    ]},
    { kategori: "Memastikan Kesiapan Operasional", items: [
      "Kehadiran seluruh karyawan",
      "Kelengkapan seragam dan atribut kerja",
      "Kebersihan area makan, dapur, toilet, gudang, dan area parkir",
      "Kondisi mesin kasir, komputer, printer, internet, dan sistem POS",
      "Peralatan dapur & bar (mesin kopi, grinder, kompor, oven, freezer, kulkas)",
      "Ketersediaan bahan baku utama",
      "Ketersediaan bahan pendukung (kemasan, tisu, sedotan, dll.)",
    ]},
    { kategori: "Monitoring Penjualan", items: [
      "Memantau penjualan setiap 2–3 jam",
      "Membandingkan realisasi penjualan dengan target harian",
      "Mengidentifikasi jam ramai dan jam sepi",
      "Mengarahkan tim cross selling saat traffic rendah",
    ]},
    { kategori: "Monitoring Pelayanan", items: [
      "Kecepatan menyambut pelanggan",
      "Kecepatan pengambilan pesanan",
      "Waktu penyajian minuman dan makanan",
      "Keramahan karyawan",
      "Penampilan karyawan",
      "Kebersihan meja dan area konsumen",
      "Arahan/coaching bila pelayanan tidak sesuai standar",
    ]},
    { kategori: "Kontrol Kualitas Produk", items: [
      "Sampling rasa",
      "Sampling aroma",
      "Sampling suhu makanan",
      "Sampling porsi",
      "Sampling presentasi",
      "Sampling konsistensi resep",
      "Evaluasi bersama Head Barista/Kitchen bila ada ketidaksesuaian",
    ]},
    { kategori: "Mengontrol Food Cost", items: [
      "Tidak terjadi pemborosan bahan",
      "Tidak ada penggunaan bahan tanpa pencatatan",
      "Tidak ada produk dibuang tanpa laporan",
      "Stok bahan sesuai dengan penggunaan",
    ]},
    { kategori: "Mengontrol SDM", items: [
      "Tidak ada karyawan menganggur",
      "Pembagian tugas berjalan efektif",
      "Tidak terjadi konflik antar karyawan",
      "Jadwal istirahat sesuai aturan",
    ]},
    { kategori: "Menangani Komplain Pelanggan", items: [
      "Mendengarkan pelanggan",
      "Meminta maaf",
      "Memberikan solusi",
      "Memberikan kompensasi sesuai kebijakan perusahaan",
      "Membuat laporan komplain",
    ]},
    { kategori: "Koordinasi Antar Divisi", items: [
      "Finance: pengeluaran operasional, selisih kas, target laba",
      "Purchasing: barang akan habis, keterlambatan supplier, kualitas bahan",
      "HRD: kehadiran, karyawan bermasalah, rekrutmen",
      "Marketing: promo, event, campaign",
    ]},
    { kategori: "Monitoring Kebersihan (long sheet control tiap 2–3 jam)", items: [
      "Toilet dan mushola",
      "Area ngopi dan makan",
      "Dapur dan bar",
      "Gudang",
      "Tempat sampah",
      "Area parkir",
    ]},
    { kategori: "Penutupan Operasional", items: [
      "Kas sesuai",
      "Stok aman",
      "Outlet bersih",
      "Peralatan dimatikan",
      "Checklist closing selesai",
    ]},
    { kategori: "Laporan Harian kepada Owner", items: [
      "Omzet",
      "Jumlah transaksi",
      "Menu terlaris",
      "Kendala operasional",
      "Komplain pelanggan",
      "Kehadiran karyawan",
      "Food cost harian",
      "Rencana tindak lanjut",
    ]},
  ],
  Mingguan: [
    { kategori: "Senin — Review Penjualan", items: [
      "Penjualan per outlet", "Penjualan per menu", "Jam ramai", "Jam sepi",
    ]},
    { kategori: "Selasa — Audit SOP", items: [
      "Area bar dan kitchen", "Service", "Kasir", "Gudang",
    ]},
    { kategori: "Rabu — Audit Kebersihan", items: [
      "Dapur", "Freezer", "Gudang", "Toilet dan mushola", "Area makan", "Area parkir",
    ]},
    { kategori: "Kamis — Evaluasi SDM", items: [
      "Produktivitas", "Disiplin", "Kehadiran", "Kinerja Supervisor", "Kinerja crew outlet",
    ]},
    { kategori: "Jumat — Evaluasi Food Cost (bersama Finance & Head Bar/Kitchen)", items: [
      "Waste", "Selisih stok", "Over portion", "Produk rusak", "Expired",
    ]},
    { kategori: "Mystery Guest", items: [
      "Keramahan", "Kecepatan", "Kualitas makanan", "Kebersihan",
    ]},
    { kategori: "Weekly Meeting", items: [
      "Evaluasi target", "Kendala", "Solusi", "Target minggu depan",
    ]},
  ],
  Bulanan: [
    { kategori: "Evaluasi KPI", items: [
      "Supervisor", "Head Bar dan Kitchen", "Kasir", "Crew",
    ]},
    { kategori: "Analisis Penjualan", items: [
      "Omzet", "Growth", "Produk terbaik", "Produk terburuk", "Jam ramai", "Hari ramai",
    ]},
    { kategori: "Analisis Profit (bersama Finance)", items: [
      "Food Cost", "Labour Cost", "Operating Cost", "Gross Profit", "Net Profit",
    ]},
    { kategori: "Evaluasi Supplier", items: [
      "Harga", "Ketepatan pengiriman", "Kualitas", "Pelayanan",
    ]},
    { kategori: "Audit Besar", items: [
      "Gudang", "Aset", "Peralatan", "Inventaris", "Stok",
    ]},
    { kategori: "Pelatihan Karyawan", items: [
      "Service Excellent", "Leadership", "SOP", "Product Knowledge", "Complaint Handling",
    ]},
    { kategori: "Penyusunan Target Bulan Berikutnya", items: [
      "Omzet", "Food Cost", "Labour Cost", "Kepuasan pelanggan", "Komplain", "Efisiensi biaya",
    ]},
    { kategori: "Presentasi kepada Direksi / Owner", items: [
      "Ringkasan operasional", "Pencapaian target", "Analisis KPI", "Masalah utama",
      "Solusi", "Peluang peningkatan", "Kebutuhan investasi", "Rencana aksi bulan berikutnya",
    ]},
  ],
};

const OPERASIONAL_CHECKLIST_TEMPLATES_RAMEN = {
  Harian: [
    { kategori: "Memimpin Morning Briefing", items: [
      "Berdoa",
      "Review penjualan kemarin",
      "Review target yang tercapai dan yang belum tercapai",
      "Menyampaikan target omzet hari ini",
      "Menjelaskan promo yang sedang berjalan",
      "Menyampaikan reservasi/pesanan besar (jika ada)",
      "Mengingatkan SOP pelayanan, kebersihan, dan kualitas produk",
      "Memberikan motivasi kepada seluruh tim",
      "Menyampaikan informasi penting dari Owner/Direksi",
    ]},
    { kategori: "Memastikan Kesiapan Operasional", items: [
      "Kehadiran seluruh karyawan",
      "Kelengkapan seragam dan atribut kerja",
      "Kebersihan area makan, dapur, toilet, gudang, dan area parkir",
      "Kondisi mesin kasir, komputer, printer, internet, dan sistem POS",
      "Peralatan dapur (kompor, penggorengan, rice cooker, meat slicer, freezer, kulkas)",
      "Ketersediaan bahan baku utama (mie, kaldu, topping)",
      "Ketersediaan bahan pendukung (kemasan, tisu, sumpit, sendok, dll.)",
    ]},
    { kategori: "Monitoring Penjualan", items: [
      "Memantau penjualan setiap 2–3 jam",
      "Membandingkan realisasi penjualan dengan target harian",
      "Mengidentifikasi jam ramai dan jam sepi",
      "Mengarahkan tim cross selling saat traffic rendah",
    ]},
    { kategori: "Monitoring Pelayanan", items: [
      "Kecepatan menyambut pelanggan",
      "Kecepatan pengambilan pesanan",
      "Waktu penyajian ramen dan menu pendamping",
      "Keramahan karyawan",
      "Penampilan karyawan",
      "Kebersihan meja dan area konsumen",
      "Arahan/coaching bila pelayanan tidak sesuai standar",
    ]},
    { kategori: "Kontrol Kualitas Produk", items: [
      "Sampling rasa kuah/broth",
      "Sampling aroma",
      "Sampling suhu penyajian",
      "Sampling porsi",
      "Sampling presentasi",
      "Sampling konsistensi resep (kekentalan kuah, tekstur mie, topping)",
      "Evaluasi bersama Head Chef/Kitchen bila ada ketidaksesuaian",
    ]},
    { kategori: "Mengontrol Food Cost", items: [
      "Tidak terjadi pemborosan bahan",
      "Tidak ada penggunaan bahan tanpa pencatatan",
      "Tidak ada produk dibuang tanpa laporan",
      "Stok bahan sesuai dengan penggunaan",
    ]},
    { kategori: "Mengontrol SDM", items: [
      "Tidak ada karyawan menganggur",
      "Pembagian tugas berjalan efektif",
      "Tidak terjadi konflik antar karyawan",
      "Jadwal istirahat sesuai aturan",
    ]},
    { kategori: "Menangani Komplain Pelanggan", items: [
      "Mendengarkan pelanggan",
      "Meminta maaf",
      "Memberikan solusi",
      "Memberikan kompensasi sesuai kebijakan perusahaan",
      "Membuat laporan komplain",
    ]},
    { kategori: "Koordinasi Antar Divisi", items: [
      "Finance: pengeluaran operasional, selisih kas, target laba",
      "Purchasing: barang akan habis, keterlambatan supplier, kualitas bahan",
      "HRD: kehadiran, karyawan bermasalah, rekrutmen",
      "Marketing: promo, event, campaign",
    ]},
    { kategori: "Monitoring Kebersihan (long sheet control tiap 2–3 jam)", items: [
      "Toilet dan mushola",
      "Area makan",
      "Dapur dan area masak (kitchen)",
      "Gudang",
      "Tempat sampah",
      "Area parkir",
    ]},
    { kategori: "Penutupan Operasional", items: [
      "Kas sesuai",
      "Stok aman",
      "Outlet bersih",
      "Peralatan dimatikan",
      "Checklist closing selesai",
    ]},
    { kategori: "Laporan Harian kepada Owner", items: [
      "Omzet",
      "Jumlah transaksi",
      "Menu terlaris",
      "Kendala operasional",
      "Komplain pelanggan",
      "Kehadiran karyawan",
      "Food cost harian",
      "Rencana tindak lanjut",
    ]},
  ],
  Mingguan: [
    { kategori: "Senin — Review Penjualan", items: [
      "Penjualan per outlet", "Penjualan per menu", "Jam ramai", "Jam sepi",
    ]},
    { kategori: "Selasa — Audit SOP", items: [
      "Area dapur dan penyajian", "Service", "Kasir", "Gudang",
    ]},
    { kategori: "Rabu — Audit Kebersihan", items: [
      "Dapur", "Freezer", "Gudang", "Toilet dan mushola", "Area makan", "Area parkir",
    ]},
    { kategori: "Kamis — Evaluasi SDM", items: [
      "Produktivitas", "Disiplin", "Kehadiran", "Kinerja Supervisor", "Kinerja crew outlet",
    ]},
    { kategori: "Jumat — Evaluasi Food Cost (bersama Finance & Head Chef/Kitchen)", items: [
      "Waste", "Selisih stok", "Over portion", "Produk rusak", "Expired",
    ]},
    { kategori: "Mystery Guest", items: [
      "Keramahan", "Kecepatan", "Kualitas makanan", "Kebersihan",
    ]},
    { kategori: "Weekly Meeting", items: [
      "Evaluasi target", "Kendala", "Solusi", "Target minggu depan",
    ]},
  ],
  Bulanan: [
    { kategori: "Evaluasi KPI", items: [
      "Supervisor", "Head Chef/Kitchen", "Kasir", "Crew",
    ]},
    { kategori: "Analisis Penjualan", items: [
      "Omzet", "Growth", "Produk terbaik", "Produk terburuk", "Jam ramai", "Hari ramai",
    ]},
    { kategori: "Analisis Profit (bersama Finance)", items: [
      "Food Cost", "Labour Cost", "Operating Cost", "Gross Profit", "Net Profit",
    ]},
    { kategori: "Evaluasi Supplier", items: [
      "Harga", "Ketepatan pengiriman", "Kualitas", "Pelayanan",
    ]},
    { kategori: "Audit Besar", items: [
      "Gudang", "Aset", "Peralatan", "Inventaris", "Stok",
    ]},
    { kategori: "Pelatihan Karyawan", items: [
      "Service Excellent", "Leadership", "SOP", "Product Knowledge", "Complaint Handling",
    ]},
    { kategori: "Penyusunan Target Bulan Berikutnya", items: [
      "Omzet", "Food Cost", "Labour Cost", "Kepuasan pelanggan", "Komplain", "Efisiensi biaya",
    ]},
    { kategori: "Presentasi kepada Direksi / Owner", items: [
      "Ringkasan operasional", "Pencapaian target", "Analisis KPI", "Masalah utama",
      "Solusi", "Peluang peningkatan", "Kebutuhan investasi", "Rencana aksi bulan berikutnya",
    ]},
  ],
};

const OPERASIONAL_CHECKLIST_TEMPLATES_BY_UNIT_SEED = {
  "Kopi Tekun": OPERASIONAL_CHECKLIST_TEMPLATES_KOPI,
  "Ramen Kane": OPERASIONAL_CHECKLIST_TEMPLATES_RAMEN,
};

const SUPERVISOR_CHECKLIST_TEMPLATES_KOPI = {
  Harian: [
    { kategori: "Opening (Sebelum Buka)", items: [
      "Datang minimal 45–60 menit sebelum jam masuk",
      "Cek kebersihan area: lantai, meja, kursi, toilet, area outdoor",
      "Nyalakan & panaskan mesin espresso (±20–30 menit stabil)",
      "Kalibrasi grinder & cek rasa espresso pertama (dial-in)",
      "Cek suhu chiller & freezer, catat di log suhu",
      "Cek stok bahan harian (biji kopi, susu, sirup, gula, cup, sedotan, tisu, rivet, plastik)",
      "Siapkan bahan prep (es batu, susu, kopi, topping, garnish, dll.)",
      "Cek modal kasir (petty cash) & pastikan mesin kasir/POS berfungsi",
      "Cek kehadiran & kerapian seragam kru (grooming check)",
      "Briefing pagi 5–10 menit (target penjualan, promo aktif, pembagian tugas)",
      "Nyalakan audio, AC, lampu, signage — pastikan siap terima tamu",
    ]},
    { kategori: "Selama Operasional", items: [
      "Monitor kecepatan & kualitas penyajian",
      "Quality control acak: cicip minuman minimal 2–3x per shift",
      "Pastikan kru menerapkan SOP greeting & pelayanan pelanggan",
      "Cek kebersihan berkala setiap 2 jam (meja, bar, toilet)",
      "Pantau stok bahan cepat habis, lakukan prep susulan bila perlu",
      "Tangani komplain pelanggan langsung, catat di log komplain",
      "Pantau penjualan real-time vs target harian di POS",
      "Pastikan rotasi FIFO untuk bahan baku",
      "Awasi waste: catat produk gagal/tumpah/expired di form waste",
    ]},
    { kategori: "Closing (Setelah Tutup)", items: [
      "Bersihkan mesin espresso: backflush, steam wand & portafilter",
      "Bersihkan grinder, blender, dan semua peralatan bar",
      "Simpan bahan sisa sesuai standar penyimpanan, beri label tanggal",
      "Buang sampah, sapu & pel seluruh area",
      "Closing kasir: hitung uang, cocokkan dengan laporan POS, setor sesuai SOP",
      "Buat laporan harian: omzet, jumlah transaksi, produk terlaris, waste, komplain",
      "Cek & matikan semua peralatan listrik, gas, dan air",
      "Kunci outlet, pastikan listrik, gas, CCTV dalam kondisi aman",
      "Kirim laporan harian ke Asisten Manager Operasional",
    ]},
  ],
  Mingguan: [
    { kategori: "Stok & Pemesanan", items: [
      "Stock opname mingguan: bahan baku, packaging, dan perlengkapan",
      "Buat purchase order (PO) ke supplier untuk kebutuhan minggu depan",
      "Cek tanggal kedaluwarsa semua bahan, singkirkan yang mendekati expired",
      "Evaluasi waste mingguan: identifikasi penyebab & cara menguranginya",
    ]},
    { kategori: "Peralatan & Kebersihan Mendalam", items: [
      "Deep cleaning mesin espresso: rendam portafilter & basket, ganti gasket bila perlu",
      "Bersihkan hopper grinder & kalibrasi ulang",
      "Bersihkan chiller, freezer, dan showcase secara menyeluruh",
      "Cek kondisi peralatan: keran air, saluran pembuangan, AC, lampu",
      "Bersihkan area jarang tersentuh: bawah bar, belakang mesin, gudang, toilet, mushola",
      "Cek & bersihkan filter air / water filtration system",
    ]},
    { kategori: "Tim & Penjualan", items: [
      "Susun jadwal shift kru minggu depan (perhatikan jam ramai)",
      "Evaluasi performa kru: kecepatan, kualitas, attitude — beri feedback singkat",
      "Review penjualan mingguan vs target: produk terlaris & paling lambat",
      "Rapat singkat tim mingguan: evaluasi, info promo baru, motivasi",
      "Cek konsistensi rasa antar barista (kalibrasi bersama)",
      "Update materi promo di outlet (poster, tent card, menu board) jika ada",
    ]},
  ],
  Bulanan: [
    { kategori: "Keuangan & Laporan", items: [
      "Rekap laporan bulanan: omzet, HPP/COGS, waste, transaksi, rata-rata basket size",
      "Hitung food cost & beverage cost — bandingkan dengan target (35–45%)",
      "Rekonsiliasi kas, setoran bank, dan pembayaran digital (QRIS, e-wallet)",
      "Rekap absensi & lembur kru untuk penggajian",
      "Evaluasi biaya operasional: listrik, air, gas, internet — cari pemborosan",
    ]},
    { kategori: "Stok & Aset", items: [
      "Stock opname besar bulanan (fisik vs catatan sistem)",
      "Evaluasi supplier: kualitas, ketepatan pengiriman",
      "Inventarisasi aset & peralatan: catat yang rusak/perlu servis/diganti",
      "Servis berkala mesin espresso & ganti filter air sesuai jadwal",
      "Cek kondisi bangunan: cat, kebocoran, pest control",
    ]},
    { kategori: "Tim & Pengembangan", items: [
      "Evaluasi kinerja bulanan tiap kru (one-on-one singkat)",
      "Training/refresh SOP: menu baru, hospitality, atau skill barista",
      "Identifikasi kru berpotensi untuk dipromosikan/diberi tanggung jawab lebih",
      "Rencanakan kebutuhan rekrutmen jika ada kekurangan tenaga",
    ]},
    { kategori: "Bisnis & Pelanggan", items: [
      "Review menu: usulkan hapus menu lambat, dorong menu margin tinggi",
      "Evaluasi promo bulan lalu: efektif atau tidak, apa yang bisa diperbaiki",
      "Rencanakan usulan promo/campaign bulan depan bersama manajemen",
      "Cek ulasan pelanggan (Google Review, media sosial) & tindak lanjuti",
      "Bandingkan performa dengan kompetitor sekitar (harga, menu, keramaian)",
      "Laporan bulanan lengkap ke manager/owner: pencapaian, kendala, rekomendasi",
    ]},
  ],
};

const SUPERVISOR_CHECKLIST_TEMPLATES_RAMEN = {
  Harian: [
    { kategori: "Opening (Sebelum Buka)", items: [
      "Datang minimal 45–60 menit sebelum jam masuk",
      "Cek kebersihan area: lantai, meja, kursi, toilet, area outdoor",
      "Nyalakan kompor & mulai rebus kaldu/broth dasar (persiapan awal)",
      "Cek rasa kaldu/broth pertama hari itu (quality check dasar)",
      "Cek suhu chiller & freezer, catat di log suhu",
      "Cek stok bahan harian (mie, kaldu, topping seperti chashu/telur/nori/sayur, saus, kemasan)",
      "Siapkan bahan prep: potong topping, rebus telur, siapkan saus, dll.",
      "Cek modal kasir (petty cash) & pastikan mesin kasir/POS berfungsi",
      "Cek kehadiran & kerapian seragam kru (grooming check)",
      "Briefing pagi 5–10 menit (target penjualan, promo aktif, pembagian tugas)",
      "Nyalakan audio, AC, lampu, signage — pastikan siap terima tamu",
    ]},
    { kategori: "Selama Operasional", items: [
      "Monitor kecepatan & kualitas penyajian",
      "Quality control acak: cicip kuah/broth & cek konsistensi rasa minimal 2–3x per shift",
      "Pastikan kru menerapkan SOP greeting & pelayanan pelanggan",
      "Cek kebersihan berkala setiap 2 jam (meja, dapur, toilet)",
      "Pantau stok bahan cepat habis, lakukan prep susulan bila perlu",
      "Tangani komplain pelanggan langsung, catat di log komplain",
      "Pantau penjualan real-time vs target harian di POS",
      "Pastikan rotasi FIFO untuk bahan baku",
      "Awasi waste: catat produk gagal/tumpah/expired di form waste",
    ]},
    { kategori: "Closing (Setelah Tutup)", items: [
      "Bersihkan kompor, wajan, dan panci kaldu utama",
      "Bersihkan meat slicer dan seluruh peralatan dapur",
      "Simpan bahan sisa sesuai standar penyimpanan, beri label tanggal",
      "Buang sampah, sapu & pel seluruh area",
      "Closing kasir: hitung uang, cocokkan dengan laporan POS, setor sesuai SOP",
      "Buat laporan harian: omzet, jumlah transaksi, produk terlaris, waste, komplain",
      "Cek & matikan semua peralatan listrik, gas, dan air",
      "Kunci outlet, pastikan listrik, gas, CCTV dalam kondisi aman",
      "Kirim laporan harian ke Asisten Manager Operasional",
    ]},
  ],
  Mingguan: [
    { kategori: "Stok & Pemesanan", items: [
      "Stock opname mingguan: bahan baku, packaging, dan perlengkapan",
      "Buat purchase order (PO) ke supplier untuk kebutuhan minggu depan",
      "Cek tanggal kedaluwarsa semua bahan, singkirkan yang mendekati expired",
      "Evaluasi waste mingguan: identifikasi penyebab & cara menguranginya",
    ]},
    { kategori: "Peralatan & Kebersihan Mendalam", items: [
      "Deep cleaning kompor, wajan, dan panci kaldu besar",
      "Servis & asah pisau dapur, cek kondisi meat slicer",
      "Bersihkan chiller, freezer, dan showcase secara menyeluruh",
      "Cek kondisi peralatan: keran air, saluran pembuangan, AC, lampu",
      "Bersihkan area jarang tersentuh: bawah kompor, belakang dapur, gudang, toilet, mushola",
      "Cek & bersihkan filter air / water filtration system",
    ]},
    { kategori: "Tim & Penjualan", items: [
      "Susun jadwal shift kru minggu depan (perhatikan jam ramai)",
      "Evaluasi performa kru: kecepatan, kualitas, attitude — beri feedback singkat",
      "Review penjualan mingguan vs target: produk terlaris & paling lambat",
      "Rapat singkat tim mingguan: evaluasi, info promo baru, motivasi",
      "Cek konsistensi rasa kuah/broth antar shift (kalibrasi bersama)",
      "Update materi promo di outlet (poster, tent card, menu board) jika ada",
    ]},
  ],
  Bulanan: [
    { kategori: "Keuangan & Laporan", items: [
      "Rekap laporan bulanan: omzet, HPP/COGS, waste, transaksi, rata-rata basket size",
      "Hitung food cost & beverage cost — bandingkan dengan target (35–45%)",
      "Rekonsiliasi kas, setoran bank, dan pembayaran digital (QRIS, e-wallet)",
      "Rekap absensi & lembur kru untuk penggajian",
      "Evaluasi biaya operasional: listrik, air, gas, internet — cari pemborosan",
    ]},
    { kategori: "Stok & Aset", items: [
      "Stock opname besar bulanan (fisik vs catatan sistem)",
      "Evaluasi supplier: kualitas, ketepatan pengiriman",
      "Inventarisasi aset & peralatan: catat yang rusak/perlu servis/diganti",
      "Servis berkala peralatan dapur utama (kompor, exhaust, freezer)",
      "Cek kondisi bangunan: cat, kebocoran, pest control",
    ]},
    { kategori: "Tim & Pengembangan", items: [
      "Evaluasi kinerja bulanan tiap kru (one-on-one singkat)",
      "Training/refresh SOP: menu baru, hospitality, atau skill memasak",
      "Identifikasi kru berpotensi untuk dipromosikan/diberi tanggung jawab lebih",
      "Rencanakan kebutuhan rekrutmen jika ada kekurangan tenaga",
    ]},
    { kategori: "Bisnis & Pelanggan", items: [
      "Review menu: usulkan hapus menu lambat, dorong menu margin tinggi",
      "Evaluasi promo bulan lalu: efektif atau tidak, apa yang bisa diperbaiki",
      "Rencanakan usulan promo/campaign bulan depan bersama manajemen",
      "Cek ulasan pelanggan (Google Review, media sosial) & tindak lanjuti",
      "Bandingkan performa dengan kompetitor sekitar (harga, menu, keramaian)",
      "Laporan bulanan lengkap ke manager/owner: pencapaian, kendala, rekomendasi",
    ]},
  ],
};

const SUPERVISOR_CHECKLIST_TEMPLATES_BY_UNIT_SEED = {
  "Kopi Tekun": SUPERVISOR_CHECKLIST_TEMPLATES_KOPI,
  "Ramen Kane": SUPERVISOR_CHECKLIST_TEMPLATES_RAMEN,
};

const HRD_CHECKLIST_TEMPLATES_SEED = {
  Harian: [
    { kategori: "Kehadiran & Kedisiplinan", items: [
      "Cek absensi seluruh kru di semua outlet (masuk, terlambat, izin, sakit, alpa)",
      "Pastikan setiap shift terisi sesuai jadwal — koordinasi pengganti bila ada yang absen mendadak",
      "Catat keterlambatan & pelanggaran ringan di log kedisiplinan",
      "Verifikasi izin/sakit: pastikan ada surat keterangan atau konfirmasi resmi",
    ]},
    { kategori: "Monitoring & Komunikasi", items: [
      "Pantau grup komunikasi internal: respons pertanyaan kru soal jadwal, izin, atau kendala",
      "Koordinasi dengan supervisor outlet terkait isu SDM hari itu (konflik, performa, keluhan kru)",
      "Tindak lanjuti laporan insiden karyawan (jika ada) di hari yang sama",
      "Cek kelengkapan seragam & atribut kru baru yang mulai bekerja",
    ]},
    { kategori: "Administrasi", items: [
      "Update data absensi ke sistem/rekap penggajian",
      "Proses dokumen harian: surat izin, form lembur, pengajuan cuti yang masuk",
      "Arsipkan dokumen karyawan yang baru diterima (kontrak, KTP, dsb.)",
    ]},
  ],
  Mingguan: [
    { kategori: "Jadwal & Kebutuhan Tenaga Kerja", items: [
      "Review & sahkan jadwal shift minggu depan dari tiap supervisor",
      "Rekap lembur mingguan & pastikan sesuai kebijakan",
      "Identifikasi outlet yang kekurangan/kelebihan tenaga — atur rotasi bila perlu",
      "Pantau proses rekrutmen berjalan: screening CV, jadwalkan interview",
    ]},
    { kategori: "Performa & Pembinaan", items: [
      "Rekap kedisiplinan mingguan per outlet: keterlambatan, absensi, pelanggaran",
      "Follow-up kru bermasalah: teguran lisan/tertulis (SP) sesuai tahapan",
      "Kumpulkan feedback dari supervisor tentang performa kru",
      "Cek progres kru masa training/probation — beri catatan perkembangan",
      "Apresiasi kru berprestasi minggu ini",
    ]},
    { kategori: "Koordinasi", items: [
      "Meeting mingguan dengan supervisor/manajemen: bahas isu SDM & kebutuhan tim",
      "Update papan informasi/pengumuman internal (kebijakan baru, jadwal training)",
    ]},
  ],
  Bulanan: [
    { kategori: "Penggajian & Administrasi", items: [
      "Rekap final absensi, lembur, potongan, dan insentif untuk payroll",
      "Proses penggajian tepat waktu & pastikan slip gaji terdistribusi",
      "Bayarkan/laporkan BPJS Kesehatan & Ketenagakerjaan",
      "Cek kontrak kerja yang akan habis bulan depan: siapkan perpanjangan/evaluasi akhir",
      "Update database karyawan: data pribadi, jabatan, status kontrak",
      "Rekap cuti terpakai & sisa cuti tiap karyawan",
    ]},
    { kategori: "Evaluasi & Pengembangan", items: [
      "Penilaian kinerja bulanan seluruh kru (form KPI: kehadiran, kualitas kerja, attitude, kerja sama)",
      "One-on-one dengan kru yang perlu perhatian khusus (performa turun/kandidat promosi)",
      "Rencanakan & jalankan training bulanan: SOP, hospitality, skill barista, produk baru",
      "Evaluasi efektivitas training bulan lalu",
      "Identifikasi kandidat promosi (barista → head bar → supervisor) & susun jalur karier",
      "Tentukan & umumkan \"employee of the month\" beserta rewardnya",
    ]},
    { kategori: "Rekrutmen & Retensi", items: [
      "Analisis turnover bulanan: berapa yang resign, cari tahu penyebabnya (exit interview)",
      "Evaluasi kebutuhan tenaga kerja tiap outlet untuk bulan depan",
      "Review proses onboarding: apakah kru baru cepat beradaptasi?",
      "Rencanakan program retensi/kesejahteraan: gathering, insentif, jenjang karier",
    ]},
    { kategori: "Kebijakan & Kepatuhan", items: [
      "Review kepatuhan terhadap peraturan ketenagakerjaan (jam kerja, upah minimum, lembur)",
      "Evaluasi & perbarui SOP/peraturan perusahaan jika perlu",
      "Audit kelengkapan dokumen karyawan (kontrak, sertifikat, data BPJS)",
      "Laporan bulanan HRD ke owner: headcount, turnover, kedisiplinan, biaya SDM, rekomendasi",
    ]},
  ],
};

const PEMBELANJAAN_CHECKLIST_TEMPLATES_SEED = {
  Harian: [
    { kategori: "Monitoring Stok & Permintaan", items: [
      "Cek laporan stok harian dari tiap outlet (via sistem atau laporan supervisor)",
      "Identifikasi bahan yang menyentuh batas minimum stok (PAR level) — prioritaskan pemesanan",
      "Terima & verifikasi permintaan pembelian (purchase request) dari outlet/gudang",
      "Pantau bahan kritis harian: biji kopi, susu, es batu, cup & packaging",
    ]},
    { kategori: "Pemesanan & Penerimaan Barang", items: [
      "Buat & kirim purchase order (PO) ke supplier untuk kebutuhan mendesak",
      "Follow-up PO yang sudah dikirim: konfirmasi ketersediaan & jadwal kirim",
      "Awasi penerimaan barang: cocokkan fisik vs PO vs surat jalan (jumlah, jenis, kualitas)",
      "Tolak/retur barang yang tidak sesuai standar (rusak, mendekati expired, salah spek) & catat",
      "Pastikan barang masuk langsung disimpan sesuai standar (suhu, FIFO, label tanggal)",
    ]},
    { kategori: "Administrasi", items: [
      "Input semua transaksi pembelian hari itu ke sistem/pembukuan",
      "Arsipkan nota, invoice, & surat jalan",
      "Rekap pengeluaran belanja harian & laporkan ke keuangan/owner",
      "Catat kendala supplier hari itu (telat kirim, barang kurang, harga naik)",
    ]},
  ],
  Mingguan: [
    { kategori: "Perencanaan & Pemesanan", items: [
      "Rekap kebutuhan bahan semua outlet untuk minggu depan (berdasarkan tren penjualan)",
      "Buat PO mingguan terjadwal ke supplier utama",
      "Cek kalender promo/event: antisipasi lonjakan kebutuhan bahan untuk promo aktif",
      "Review PAR level tiap bahan — sesuaikan jika pola penjualan berubah",
    ]},
    { kategori: "Kontrol Harga & Supplier", items: [
      "Survei/bandingkan harga pasar untuk bahan utama (biji kopi, susu, gula, sirup)",
      "Catat pergerakan harga supplier — tandai kenaikan yang perlu dinegosiasi",
      "Evaluasi ketepatan kirim & kualitas supplier minggu ini",
      "Follow-up pembayaran ke supplier yang jatuh tempo (koordinasi dengan keuangan)",
    ]},
    { kategori: "Gudang & Kualitas", items: [
      "Spot check gudang/penyimpanan: kerapian, suhu chiller/freezer, penerapan FIFO",
      "Cek tanggal kedaluwarsa stok — tandai yang harus segera dipakai atau dimusnahkan",
      "Rekap selisih stok (fisik vs catatan) dari outlet — telusuri jika ada selisih besar",
      "Rekap waste bahan baku mingguan & identifikasi penyebab (over-order, penyimpanan salah)",
    ]},
  ],
  Bulanan: [
    { kategori: "Laporan & Analisis Biaya", items: [
      "Rekap total pembelanjaan bulanan per kategori (bahan baku, packaging, perlengkapan)",
      "Hitung & analisis COGS: bandingkan biaya bahan vs omzet (target food/beverage cost 25–35%)",
      "Bandingkan realisasi belanja vs budget bulanan — jelaskan penyimpangan",
      "Analisis bahan dengan biaya terbesar (top 10) — cari peluang efisiensi",
      "Rekonsiliasi hutang supplier dengan bagian keuangan",
    ]},
    { kategori: "Evaluasi & Negosiasi Supplier", items: [
      "Scorecard supplier bulanan: harga, kualitas, ketepatan waktu, layanan",
      "Negosiasi ulang harga/termin dengan supplier utama (manfaatkan volume 17 cabang)",
      "Cari & uji coba minimal 1 supplier alternatif untuk bahan kritis",
      "Review kontrak supplier yang akan berakhir — perpanjang atau ganti",
      "Evaluasi supplier lokal (misal petani kopi mitra): kualitas, kapasitas, harga",
    ]},
    { kategori: "Stock Opname & Aset", items: [
      "Stock opname besar bulanan bersama tim gudang (fisik vs sistem)",
      "Rekap total waste & kerugian bahan bulan ini — susun rencana penurunan",
      "Cek kondisi peralatan penyimpanan: chiller, freezer, rak, timbangan — jadwalkan servis",
      "Evaluasi kapasitas gudang vs kebutuhan (perlu tambah ruang/atur ulang?)",
    ]},
    { kategori: "Perencanaan", items: [
      "Susun budget & proyeksi kebutuhan pembelian bulan depan (musim, promo, menu baru)",
      "Koordinasi dengan tim produk/marketing: kebutuhan bahan menu baru atau promo mendatang",
      "Update SOP purchasing jika ada perubahan proses",
      "Laporan bulanan purchasing ke owner: total belanja, COGS, performa supplier, rekomendasi",
    ]},
  ],
};

const SUPERVISOR_PURCHASING_CHECKLIST_TEMPLATES_SEED = {
  Harian: [
    { kategori: "Monitoring Stok", items: [
      "Cek & catat stok bahan utama (biji kopi, susu, sirup, gula, cup, sedotan, tisu)",
      "Tandai bahan yang sudah menyentuh/di bawah PAR level",
      "Ajukan purchase request bila ada bahan mendesak",
    ]},
    { kategori: "Penerimaan Barang", items: [
      "Verifikasi barang masuk: cocokkan fisik vs surat jalan vs PO (jumlah, jenis, kualitas)",
      "Catat & laporkan barang yang ditolak/retur (rusak, salah spek, mendekati expired)",
      "Pastikan barang disimpan sesuai standar (suhu, FIFO, label tanggal)",
    ]},
    { kategori: "Kendala & Rekap", items: [
      "Catat kendala supplier hari itu (telat kirim, kurang jumlah, kualitas buruk)",
      "Update rekap stok akhir hari ke sistem/laporan",
    ]},
  ],
  Mingguan: [
    { kategori: "Stock Opname & Kedaluwarsa", items: [
      "Stock opname mingguan outlet (bahan baku, packaging, perlengkapan)",
      "Cek tanggal kedaluwarsa seluruh stok, laporkan yang mendekati expired",
      "Laporkan selisih stok (fisik vs sistem) jika ada",
    ]},
    { kategori: "Evaluasi & Perencanaan", items: [
      "Rekap waste bahan baku mingguan + penyebabnya (rusak, tumpah, over-prep)",
      "Review kebutuhan bahan minggu depan berdasarkan tren penjualan outlet",
    ]},
  ],
  Bulanan: [
    { kategori: "Stock Opname & Aset", items: [
      "Stock opname besar bulanan (fisik vs sistem), lampirkan hasil lengkap",
      "Rekap total waste & kerugian bahan bulan ini",
      "Evaluasi kondisi peralatan penyimpanan (chiller, freezer, rak) — laporkan yang rusak",
    ]},
    { kategori: "Evaluasi Supplier & Perencanaan", items: [
      "Evaluasi kualitas & ketepatan pengiriman supplier yang melayani outlet ini",
      "Proyeksi kebutuhan bahan bulan depan (termasuk kebutuhan promo/menu baru bila ada)",
    ]},
  ],
};

const MARKETING_CHECKLIST_TEMPLATES_BY_ROLE_SEED = {
  "Marketing Manager": {
    Harian: [
      { kategori: "Monitoring Strategi", items: [
        "Cek progres campaign & konten yang berjalan hari ini",
        "Cek performa iklan berbayar hari ini",
      ]},
      { kategori: "Koordinasi Tim", items: [
        "Cek update dari Digital & Social Media Specialist",
        "Cek update dari Content Creator & Graphic Designer",
        "Cek update dari Admin Medsos, Event & Partnership/KOL Specialist",
      ]},
      { kategori: "Anggaran", items: [
        "Cek pengeluaran marketing harian vs budget yang direncanakan",
      ]},
    ],
    Mingguan: [
      { kategori: "Perencanaan Strategi", items: [
        "Review kalender konten & campaign untuk minggu depan",
        "Evaluasi tren pasar & pergerakan kompetitor mingguan",
      ]},
      { kategori: "Evaluasi Tim", items: [
        "Evaluasi kinerja tiap spesialis di tim Marketing, beri feedback singkat",
      ]},
      { kategori: "Anggaran", items: [
        "Review realisasi budget mingguan vs rencana",
      ]},
    ],
    Bulanan: [
      { kategori: "Strategi & Branding", items: [
        "Evaluasi arah branding & positioning bulan ini",
        "Susun strategi campaign untuk bulan depan",
      ]},
      { kategori: "Analisis", items: [
        "Analisis tren pasar bulanan",
        "Analisis efisiensi biaya produksi menu terhadap profitabilitas",
      ]},
      { kategori: "Anggaran", items: [
        "Laporan realisasi budget marketing bulanan",
      ]},
      { kategori: "Presentasi kepada Direksi / Owner", items: [
        "Menyampaikan pencapaian strategi pemasaran bulan ini",
        "Menyampaikan kendala & rekomendasi",
      ]},
    ],
  },
  "Digital & Social Media Specialist": {
    Harian: [
      { kategori: "Monitoring & Posting", items: [
        "Cek jadwal konten hari ini sudah tayang di semua platform",
        "Posting Instagram/TikTok/X sesuai jadwal",
        "Cek performa story/reels 24 jam terakhir",
      ]},
      { kategori: "Koordinasi Community Management", items: [
        "Cek rekap komplain/pertanyaan pelanggan dari Fahmi (Admin Medsos)",
        "Arahkan isu yang butuh keputusan/eskalasi ke Manager terkait",
      ]},
      { kategori: "Iklan Berbayar", items: [
        "Cek performa iklan aktif (Meta Ads / TikTok Ads) hari ini",
        "Sesuaikan budget iklan bila perlu",
        "Cek CTR & engagement iklan berjalan",
      ]},
    ],
    Mingguan: [
      { kategori: "Perencanaan Konten", items: [
        "Susun jadwal konten minggu depan",
        "Koordinasi dengan Content Creator untuk kebutuhan aset visual",
        "Koordinasi dengan Graphic Designer untuk kebutuhan materi desain",
      ]},
      { kategori: "Analisis Performa", items: [
        "Rekap insight mingguan (reach, engagement, follower growth)",
        "Evaluasi konten terbaik & terburuk minggu ini",
      ]},
      { kategori: "Iklan Berbayar", items: [
        "Evaluasi campaign iklan mingguan",
        "Optimasi target audience & budget",
      ]},
    ],
    Bulanan: [
      { kategori: "Laporan & Analisis", items: [
        "Laporan performa bulanan seluruh platform",
        "Evaluasi strategi konten bulan berjalan",
        "Riset tren & benchmark kompetitor",
      ]},
      { kategori: "Perencanaan", items: [
        "Rencana campaign & budget iklan bulan depan",
        "Susun kalender konten bulan depan bersama tim",
        "Laporan bulanan ke Direksi/Owner",
      ]},
    ],
  },
  "Content Creator / Videographer & Photographer": {
    Harian: [
      { kategori: "Produksi", items: [
        "Syuting/foto sesuai jadwal hari ini",
        "Editing konten hasil shoot hari sebelumnya",
        "Quality check hasil editing sebelum dikirim",
      ]},
      { kategori: "Koordinasi", items: [
        "Cek brief dari Digital & Social Media Specialist",
        "Koordinasi lokasi/waktu shoot dengan outlet terkait",
      ]},
      { kategori: "Arsip", items: [
        "Backup file mentah hasil shoot hari ini",
        "Organisir & beri label file sesuai kategori",
      ]},
    ],
    Mingguan: [
      { kategori: "Perencanaan Produksi", items: [
        "Rencana shoot minggu depan (foto produk, ambience, reels)",
        "Konfirmasi jadwal shoot ke outlet yang dituju",
      ]},
      { kategori: "Review & Evaluasi", items: [
        "Review hasil konten minggu ini bersama tim",
        "Evaluasi konten yang performanya paling baik",
      ]},
      { kategori: "Peralatan", items: [
        "Maintenance alat (kamera, lighting, mic, gimbal, dll.)",
        "Cek kelengkapan & kondisi memory card/storage",
      ]},
    ],
    Bulanan: [
      { kategori: "Perencanaan", items: [
        "Kalender shoot bulan depan",
        "Koordinasi kebutuhan konten khusus (promo/campaign/menu baru)",
      ]},
      { kategori: "Evaluasi & Aset", items: [
        "Evaluasi kualitas konten visual bulan ini",
        "Restock/perawatan alat produksi",
        "Arsip & backup seluruh aset visual bulan ini",
      ]},
    ],
  },
  "Graphic Designer": {
    Harian: [
      { kategori: "Produksi Desain", items: [
        "Cek brief desain yang masuk hari ini",
        "Kerjakan desain (poster, feed, story template, dll.)",
        "Revisi desain sesuai feedback tim/manager",
      ]},
      { kategori: "Asset Management", items: [
        "Update asset library (logo, template, font, dll.)",
        "Simpan file desain sesuai standar penamaan & folder",
      ]},
    ],
    Mingguan: [
      { kategori: "Perencanaan Desain", items: [
        "Rencana kebutuhan desain minggu depan (promosi, event, dll.)",
        "Review desain bersama Manager Marketing",
      ]},
      { kategori: "Update Materi", items: [
        "Update papan menu jika ada perubahan produk/harga",
        "Update materi promo di outlet (poster, tent card) jika ada",
      ]},
    ],
    Bulanan: [
      { kategori: "Produksi Bulanan", items: [
        "Desain kemasan/menu board bulanan",
        "Desain materi campaign besar bulan ini",
      ]},
      { kategori: "Evaluasi & Arsip", items: [
        "Evaluasi konsistensi visual brand pada seluruh materi",
        "Arsip semua file desain bulan ini",
      ]},
    ],
  },
  "Admin Medsos, Event & Partnership / KOL Specialist": {
    Harian: [
      { kategori: "Community Management", items: [
        "Balas DM & komentar yang masuk",
        "Monitor mention & tag akun TEKUN",
        "Follow up pertanyaan pelanggan di media sosial",
      ]},
      { kategori: "Komunikasi & Follow Up", items: [
        "Follow up komunikasi dengan KOL/influencer yang sedang berjalan",
        "Balas pesan partnership yang masuk",
        "Update jadwal event mendatang",
      ]},
    ],
    Mingguan: [
      { kategori: "Riset & Kerja Sama", items: [
        "Riset & shortlist KOL/food reviewer baru",
        "Follow up kontrak kerja sama yang sedang berjalan",
      ]},
      { kategori: "Rekap Community Management", items: [
        "Rekap volume DM/komentar & rata-rata waktu respons minggu ini",
        "Identifikasi keluhan/pertanyaan berulang untuk ditindaklanjuti bersama Manager Marketing",
      ]},
      { kategori: "Event", items: [
        "Koordinasi persiapan event minggu ini/minggu depan",
        "Cek kesiapan lokasi, peralatan, dan tim untuk event",
      ]},
    ],
    Bulanan: [
      { kategori: "Evaluasi", items: [
        "Evaluasi hasil kerja sama KOL bulan ini (reach, konversi)",
        "Laporan event bulanan (jumlah peserta, feedback, biaya)",
      ]},
      { kategori: "Perencanaan", items: [
        "Rencana partnership & event bulan depan",
        "Laporan bulanan ke Manager Marketing/Owner",
      ]},
    ],
  },
};

const MANAGER_CHECKLIST_TEMPLATES_BY_DIVISION_SEED = {
  keuangan: {
    Harian: [
      { kategori: "Kontrol Kas & Transaksi", items: [
        "Review rekap kas seluruh outlet dari checklist asisten keuangan",
        "Cek transaksi mencurigakan atau selisih kas yang besar",
        "Approve pengeluaran yang melebihi batas wewenang asisten",
      ]},
      { kategori: "Approval", items: [
        "Approve/reject Purchase Order yang diajukan",
        "Approve/reject Reimbursement karyawan",
        "Approve/reject pengajuan kas kecil & pengeluaran mendadak",
      ]},
      { kategori: "Koordinasi Antar Divisi", items: [
        "Koordinasi dengan Purchasing terkait pembayaran supplier",
        "Koordinasi dengan Operasional terkait biaya operasional outlet",
      ]},
      { kategori: "Monitoring Tim", items: [
        "Review checklist harian Assistant Manager Keuangan (Astry & Age)",
        "Tindak lanjuti temuan atau selisih yang dilaporkan tim",
      ]},
    ],
    Mingguan: [
      { kategori: "Rekonsiliasi & Laporan", items: [
        "Review rekonsiliasi bank mingguan seluruh outlet",
        "Cek laporan food cost mingguan & bandingkan dengan target",
      ]},
      { kategori: "Piutang & Hutang", items: [
        "Review status piutang dan hutang perusahaan",
        "Follow up pembayaran ke supplier yang jatuh tempo",
      ]},
      { kategori: "Evaluasi Tim", items: [
        "Evaluasi kinerja Assistant Manager Keuangan",
        "Coaching/arahan bila ditemukan masalah dalam checklist tim",
      ]},
      { kategori: "Koordinasi", items: [
        "Rapat koordinasi mingguan dengan tim keuangan & divisi lain",
      ]},
    ],
    Bulanan: [
      { kategori: "Laporan Keuangan", items: [
        "Susun & review Laporan Laba Rugi bulanan",
        "Susun & review Neraca dan Arus Kas (Cash Flow) bulanan",
        "Rekap penjualan & pengeluaran seluruh outlet",
      ]},
      { kategori: "Analisis", items: [
        "Analisis profitabilitas: margin laba kotor & bersih",
        "Analisis pencapaian target laba bulan ini",
      ]},
      { kategori: "Audit Internal", items: [
        "Audit kas, stok, dan aset bulanan",
        "Audit dokumen & kelengkapan bukti transaksi",
      ]},
      { kategori: "Presentasi kepada Direksi / Owner", items: [
        "Menyampaikan kondisi keuangan perusahaan",
        "Menyampaikan pencapaian target laba",
        "Menyampaikan permasalahan keuangan",
        "Memberi solusi dan rekomendasi",
      ]},
    ],
  },
  pembelanjaan: {
    Harian: [
      { kategori: "Kontrol Pembelian", items: [
        "Review Purchase Order harian yang diajukan asisten",
        "Approve PO sesuai batas wewenang",
      ]},
      { kategori: "Monitoring Stok", items: [
        "Cek laporan stok kritis (di bawah PAR level) dari seluruh outlet",
        "Prioritaskan pemesanan untuk bahan mendesak",
      ]},
      { kategori: "Koordinasi Supplier", items: [
        "Follow up masalah supplier (telat kirim, kualitas buruk, harga naik)",
        "Koordinasi dengan Keuangan terkait pembayaran supplier",
      ]},
      { kategori: "Monitoring Tim", items: [
        "Review checklist harian Assistant Manager Pembelanjaan (Asep, Dika, Ilham)",
        "Tindak lanjuti temuan atau kendala yang dilaporkan tim",
      ]},
    ],
    Mingguan: [
      { kategori: "Evaluasi Harga & Supplier", items: [
        "Review pergerakan harga bahan utama minggu ini",
        "Evaluasi ketepatan kirim & kualitas supplier mingguan",
      ]},
      { kategori: "Perencanaan", items: [
        "Review rekap kebutuhan bahan seluruh outlet untuk minggu depan",
        "Approve PO mingguan terjadwal ke supplier utama",
      ]},
      { kategori: "Evaluasi Tim", items: [
        "Evaluasi kinerja Assistant Manager Pembelanjaan",
        "Coaching/arahan bila ditemukan masalah dalam checklist tim",
      ]},
      { kategori: "Koordinasi", items: [
        "Rapat koordinasi mingguan dengan tim pembelanjaan & divisi lain",
      ]},
    ],
    Bulanan: [
      { kategori: "Analisis Biaya", items: [
        "Analisis COGS & food/beverage cost bulanan (target 25–35%)",
        "Bandingkan realisasi belanja vs budget bulanan",
        "Analisis bahan dengan biaya terbesar (top 10) & peluang efisiensi",
      ]},
      { kategori: "Evaluasi Supplier", items: [
        "Scorecard supplier bulanan: harga, kualitas, ketepatan waktu, layanan",
        "Negosiasi ulang harga/termin dengan supplier utama",
      ]},
      { kategori: "Stock Opname & Aset", items: [
        "Review hasil stock opname besar bulanan (fisik vs sistem)",
        "Evaluasi kondisi peralatan penyimpanan & gudang",
      ]},
      { kategori: "Presentasi kepada Direksi / Owner", items: [
        "Menyampaikan total belanja & COGS bulan ini",
        "Menyampaikan performa supplier",
        "Menyampaikan permasalahan pembelanjaan",
        "Memberi solusi dan rekomendasi",
      ]},
    ],
  },
  operasional: {
    Harian: [
      { kategori: "Monitoring Outlet", items: [
        "Review checklist harian Assistant Manager Operasional & Supervisor",
        "Cek isu operasional/komplain pelanggan yang masuk hari ini",
        "Pastikan SOP pelayanan & kebersihan dijalankan di seluruh outlet",
      ]},
      { kategori: "Koordinasi Antar Divisi", items: [
        "Koordinasi dengan Keuangan terkait biaya operasional outlet",
        "Koordinasi dengan Pembelanjaan terkait ketersediaan stok",
      ]},
      { kategori: "Monitoring Tim", items: [
        "Review checklist Assistant Manager Operasional (Ricky & Hanif)",
        "Tindak lanjuti kendala yang dilaporkan Supervisor/Crew",
      ]},
    ],
    Mingguan: [
      { kategori: "Evaluasi Outlet", items: [
        "Evaluasi performa outlet mingguan (kualitas, kecepatan, kepatuhan SOP)",
        "Review hasil kunjungan outlet dari Assistant Manager",
      ]},
      { kategori: "Evaluasi Tim", items: [
        "Evaluasi kinerja Assistant Manager Operasional",
        "Coaching/arahan bila ditemukan masalah dalam checklist tim",
      ]},
      { kategori: "Koordinasi", items: [
        "Rapat koordinasi mingguan dengan tim operasional & divisi lain",
      ]},
    ],
    Bulanan: [
      { kategori: "Laporan Operasional", items: [
        "Susun & review laporan operasional bulanan seluruh outlet",
        "Rekap komplain & tingkat kepuasan pelanggan bulanan",
      ]},
      { kategori: "Analisis", items: [
        "Analisis outlet dengan performa terbaik & yang perlu perhatian",
        "Analisis pencapaian target operasional bulan ini",
      ]},
      { kategori: "Audit Internal", items: [
        "Audit kepatuhan SOP & kebersihan seluruh outlet",
      ]},
      { kategori: "Presentasi kepada Direksi / Owner", items: [
        "Menyampaikan kondisi operasional seluruh outlet",
        "Menyampaikan rencana perbaikan SOP bulan depan",
      ]},
    ],
  },
  hrd: {
    Harian: [
      { kategori: "Kepegawaian", items: [
        "Review absensi & kehadiran karyawan seluruh outlet",
        "Tindak lanjuti pengajuan izin/cuti karyawan",
        "Cek checklist crew terkait kedisiplinan (dari Supervisor)",
      ]},
      { kategori: "Koordinasi Antar Divisi", items: [
        "Koordinasi dengan Operasional terkait kebutuhan tenaga kerja outlet",
      ]},
    ],
    Mingguan: [
      { kategori: "Rekrutmen & Training", items: [
        "Update status rekrutmen posisi yang sedang dibuka",
        "Evaluasi progress training karyawan baru",
      ]},
      { kategori: "Evaluasi", items: [
        "Rekap & tindak lanjuti masalah SDM yang muncul minggu ini",
      ]},
      { kategori: "Koordinasi", items: [
        "Rapat koordinasi mingguan dengan divisi lain terkait kebutuhan SDM",
      ]},
    ],
    Bulanan: [
      { kategori: "Payroll & Administrasi", items: [
        "Review & finalisasi payroll bulanan",
        "Review tunjangan & benefit karyawan",
      ]},
      { kategori: "Evaluasi Kinerja", items: [
        "Evaluasi kinerja karyawan bulanan (seluruh outlet)",
        "Rekap turnover & alasan resign bulan ini",
      ]},
      { kategori: "Presentasi kepada Direksi / Owner", items: [
        "Menyampaikan kondisi SDM perusahaan",
        "Menyampaikan rencana rekrutmen & training bulan depan",
      ]},
    ],
  },
  marketing: {
    Harian: [
      { kategori: "Konten & Media Sosial", items: [
        "Review performa konten harian (Instagram, TikTok, dll)",
        "Cek & respon komentar/DM/komplain di media sosial",
      ]},
      { kategori: "Koordinasi Tim", items: [
        "Koordinasi dengan tim Marketing (Admin Medsos, Content Creator, Designer)",
        "Review progress kalender konten harian",
      ]},
    ],
    Mingguan: [
      { kategori: "Evaluasi Campaign", items: [
        "Evaluasi performa campaign/promo mingguan",
        "Review kalender konten minggu depan",
      ]},
      { kategori: "Analisis", items: [
        "Analisis engagement & pertumbuhan followers mingguan",
      ]},
      { kategori: "Koordinasi", items: [
        "Rapat koordinasi mingguan dengan tim Marketing & divisi lain",
      ]},
    ],
    Bulanan: [
      { kategori: "Laporan Marketing", items: [
        "Susun & review laporan performa marketing bulanan",
        "Evaluasi ROI tiap campaign yang berjalan",
      ]},
      { kategori: "Strategi", items: [
        "Rencana strategi konten & campaign bulan depan",
        "Evaluasi anggaran marketing vs realisasi",
      ]},
      { kategori: "Presentasi kepada Direksi / Owner", items: [
        "Menyampaikan performa marketing & branding bulan ini",
        "Menyampaikan rencana campaign bulan depan",
      ]},
    ],
  },
};

const RND_CHECKLIST_TEMPLATES_BY_UNIT_SEED = {
  "Kopi Tekun": {
    Harian: [
      { kategori: "Riset & Eksperimen", items: [
        "Uji coba resep minuman/snack baru sesuai rencana hari ini",
        "Catat hasil uji rasa & konsistensi (takaran, teknik, bahan)",
      ]},
      { kategori: "Quality Check", items: [
        "Cicipi produk existing untuk cek konsistensi rasa",
        "Cek kualitas sample bahan baku baru dari supplier (jika ada)",
      ]},
      { kategori: "Dokumentasi", items: [
        "Catat & simpan hasil eksperimen hari ini (resep, takaran, feedback)",
      ]},
    ],
    Mingguan: [
      { kategori: "Pengembangan Produk", items: [
        "Finalisasi minimal 1 resep baru untuk trial",
        "Uji coba resep di outlet pilot (jika sudah siap)",
      ]},
      { kategori: "Kolaborasi", items: [
        "Diskusi dengan Manager Operasional soal kelayakan produk baru",
        "Koordinasi dengan Purchasing soal ketersediaan & harga bahan",
      ]},
      { kategori: "Evaluasi", items: [
        "Review feedback pelanggan/tim soal produk existing",
      ]},
    ],
    Bulanan: [
      { kategori: "Launching Produk", items: [
        "Presentasi resep/menu baru ke Manager Operasional & Owner untuk approval",
      ]},
      { kategori: "Analisis & Costing", items: [
        "Riset tren minuman/snack kompetitor & pasar",
        "Hitung food cost produk baru, pastikan sesuai target margin",
      ]},
      { kategori: "Laporan", items: [
        "Laporan bulanan ke Manager Operasional/Owner: hasil riset, produk baru, rekomendasi",
      ]},
    ],
  },
  "Ramen Kane": {
    Harian: [
      { kategori: "Riset & Eksperimen", items: [
        "Uji coba resep kuah/topping/menu baru sesuai rencana hari ini",
        "Catat hasil uji rasa & konsistensi (takaran, teknik masak, bahan)",
      ]},
      { kategori: "Quality Check", items: [
        "Cicipi kuah/menu existing untuk cek konsistensi rasa",
        "Cek kualitas sample bahan baku baru dari supplier (jika ada)",
      ]},
      { kategori: "Dokumentasi", items: [
        "Catat & simpan hasil eksperimen hari ini (resep, takaran, teknik masak)",
      ]},
    ],
    Mingguan: [
      { kategori: "Pengembangan Menu", items: [
        "Finalisasi minimal 1 menu baru untuk trial",
        "Uji coba menu di outlet",
      ]},
      { kategori: "Kolaborasi", items: [
        "Diskusi dengan Manager Operasional soal kelayakan menu baru",
        "Koordinasi dengan Purchasing soal ketersediaan & harga bahan",
      ]},
      { kategori: "Evaluasi", items: [
        "Review feedback pelanggan/tim soal menu existing",
      ]},
    ],
    Bulanan: [
      { kategori: "Launching Menu", items: [
        "Presentasi menu baru ke Manager Operasional & Owner untuk approval",
      ]},
      { kategori: "Analisis & Costing", items: [
        "Riset tren ramen/kuliner Jepang, kompetitor & pasar",
        "Hitung food cost menu baru, pastikan sesuai target margin",
      ]},
      { kategori: "Laporan", items: [
        "Laporan bulanan ke Manager Operasional/Owner: hasil riset, menu baru, rekomendasi",
      ]},
    ],
  },
};

const CREW_CHECKLIST_TEMPLATES_SEED = {
  Harian: [
    { kategori: "Masuk Shift", items: [
      "Absen masuk (foto selfie di outlet)",
      "Ceklis kebersihan area tugas: meja, lantai, bar/toilet (+ foto)",
      "Cek stok bahan yang dipegang: cukup / menipis / habis",
    ]},
    { kategori: "Pulang Shift", items: [
      "Ceklis beres-beres: cuci peralatan, buang sampah, rapikan area",
      "Lapor waste: produk gagal/bahan terbuang (jenis + jumlah)",
      "Absen pulang",
    ]},
  ],
  Mingguan: [
    { kategori: "Stock Opname & Kebersihan", items: [
      "Ikut stock opname (hitung fisik area yang ditugaskan)",
      "Ceklis deep cleaning sesuai jadwal giliran (+ foto)",
      "Lapor alat rusak/perlu servis (jika ada)",
    ]},
  ],
  Bulanan: [
    { kategori: "Self-Assessment", items: [
      "Kehadiran (skala 1–5)",
      "Kebersihan (skala 1–5)",
      "Kerja sama (skala 1–5)",
      "Layanan (skala 1–5)",
    ]},
  ],
};

function checklistTotalItems(templates, periode) {
  return templates[periode].reduce((sum, g) => sum + g.items.length, 0);
}

const seedKeuanganChecklists = [
  {
    id: "kc1", periode: "Harian", tanggal: "29 Jul 2026", outlet: "Gerai Tekun Cimanuk",
    submitterKey: "asst:keuangan:1", submittedByLabel: "Astry (Asisten Keuangan)",
    checkedItems: [
      "Memeriksa laporan penjualan setiap outlet", "Memastikan omzet sesuai dengan data POS",
      "Memastikan tidak ada transaksi yang hilang", "Memeriksa transaksi tunai, QRIS, debit, dan e-wallet",
      "Memastikan saldo kas sesuai", "Memeriksa penerimaan dan pengeluaran harian", "Mengontrol kas kecil (petty cash)",
    ],
    catatan: "Gerai Tekun Cimanuk aman, tidak ada selisih kas.",
    attachment: { name: "checklist_harian_astry_outlet01_29jul.xlsx", kind: "excel", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "kc1b", periode: "Harian", tanggal: "29 Jul 2026", outlet: "Gerai Tekun Pahlawan",
    submitterKey: "asst:keuangan:1", submittedByLabel: "Astry (Asisten Keuangan)",
    checkedItems: [
      "Memeriksa laporan penjualan setiap outlet", "Memastikan omzet sesuai dengan data POS",
      "Memeriksa transaksi tunai, QRIS, debit, dan e-wallet", "Memastikan saldo kas sesuai",
    ],
    catatan: "Gerai Tekun Pahlawan ada selisih kas kecil Rp 25.000, sudah dikonfirmasi ke supervisor.",
    attachment: { name: "checklist_harian_astry_outlet03_29jul.png", kind: "image", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "kc2", periode: "Mingguan", tanggal: "27 Jul 2026", outlet: "Gerai Tekun Cimahi",
    submitterKey: "asst:keuangan:2", submittedByLabel: "Age (Asisten Keuangan)",
    checkedItems: [
      "Mencocokkan kas dengan laporan penjualan", "Rekonsiliasi rekening bank", "Memastikan tidak ada selisih",
      "Biaya listrik", "Biaya air", "Biaya gas", "Biaya bahan baku",
    ],
    catatan: "Rekonsiliasi bank Outlet 12 sudah balance.",
    attachment: { name: "rekonsiliasi_mingguan_age_outlet12_27jul.pdf", kind: "pdf", url: "#" },
    status: "Diterima", reviewedByLabel: "Ibnu (Manager Keuangan)", reviewNote: "Sip, lanjutkan.",
  },
];

const seedOperasionalChecklists = [
  {
    id: "oc1", periode: "Harian", tanggal: "29 Jul 2026", outlet: "Gerai Tekun Cikajang", businessUnit: "Kopi Tekun",
    submitterKey: "asst:operasional:1", submittedByLabel: "Ricky (Asisten Operasional)",
    checkedItems: [
      "Berdoa", "Review penjualan kemarin", "Menyampaikan target omzet hari ini",
      "Kehadiran seluruh karyawan", "Kelengkapan seragam dan atribut kerja",
      "Kondisi mesin kasir, komputer, printer, internet, dan sistem POS",
      "Memantau penjualan setiap 2–3 jam", "Kecepatan menyambut pelanggan",
      "Sampling rasa", "Sampling suhu makanan",
    ],
    catatan: "Briefing pagi lancar. AC ruang dapur masih menunggu teknisi (sudah diajukan ke Manager Operasional).",
    attachment: { name: "checklist_harian_ricky_outlet02_29jul.pdf", kind: "pdf", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "oc1b", periode: "Harian", tanggal: "29 Jul 2026", outlet: "Gerai Tekun Tasikmalaya", businessUnit: "Kopi Tekun",
    submitterKey: "asst:operasional:1", submittedByLabel: "Ricky (Asisten Operasional)",
    checkedItems: [
      "Berdoa", "Review penjualan kemarin", "Kehadiran seluruh karyawan",
      "Ketersediaan bahan baku utama", "Memantau penjualan setiap 2–3 jam",
      "Kas sesuai", "Stok aman", "Outlet bersih", "Peralatan dimatikan", "Checklist closing selesai",
    ],
    catatan: "Operasional normal sepanjang hari, tidak ada kendala berarti.",
    attachment: { name: "checklist_harian_ricky_outlet05_29jul.xlsx", kind: "excel", url: "#" },
    status: "Diterima", reviewedByLabel: "Rega (Manager Operasional)", reviewNote: "Lanjutkan, rapi.",
  },
  {
    id: "oc2", periode: "Mingguan", tanggal: "27 Jul 2026", outlet: "Gerai Tekun Cibiru", businessUnit: "Kopi Tekun",
    submitterKey: "asst:operasional:2", submittedByLabel: "Hanif (Asisten Operasional)",
    checkedItems: [
      "Penjualan per outlet", "Penjualan per menu", "Jam ramai",
      "Area bar dan kitchen", "Kasir",
      "Dapur", "Freezer", "Toilet dan mushola",
    ],
    catatan: "Audit SOP kasir Outlet 14 ditemukan 1 prosedur belum konsisten, sudah diarahkan ulang.",
    attachment: { name: "checklist_mingguan_hanif_outlet14_27jul.pdf", kind: "pdf", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "oc3", periode: "Harian", tanggal: "29 Jul 2026", outlet: "Ramen Kane Cimahi", businessUnit: "Ramen Kane",
    submitterKey: "asst:operasional:3", submittedByLabel: "Guruh (Asisten Operasional)",
    checkedItems: [
      "Berdoa", "Review penjualan kemarin", "Menyampaikan target omzet hari ini",
      "Kehadiran seluruh karyawan",
      "Peralatan dapur (kompor, penggorengan, rice cooker, meat slicer, freezer, kulkas)",
      "Ketersediaan bahan baku utama (mie, kaldu, topping)",
      "Sampling rasa kuah/broth", "Sampling konsistensi resep (kekentalan kuah, tekstur mie, topping)",
    ],
    catatan: "Kuah kaldu hari ini konsisten, stok mie & topping aman untuk hari ini.",
    attachment: { name: "checklist_harian_guruh_ramenkane01_29jul.pdf", kind: "pdf", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
];

const VISIT_STATUS_META = {
  "Ditugaskan": { bg: "#EFEAE0", fg: "#8A8175" },
  "Selesai Dikunjungi": { bg: "#FCEFD2", fg: "#B8942E" },
  "Diterima": { bg: "#E5EEE0", fg: "#4C7A2E" },
  "Revisi": { bg: "#F3E1DF", fg: "#A6392E" },
};

const seedOutletVisits = [
  {
    id: "ov1", outlet: "Gerai Tekun Sukabumi", bulan: "Agustus 2026",
    assignedToId: "asst:operasional:1", assignedToLabel: "Ricky (Asisten Operasional)",
    assignedByLabel: "Owner", catatanTugas: "Cek keluhan pelanggan soal waktu tunggu yang lama.",
    status: "Ditugaskan", laporanKunjungan: null, reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "ov2", outlet: "Gerai Tekun Cikuray", bulan: "Agustus 2026",
    assignedToId: "asst:operasional:2", assignedToLabel: "Hanif (Asisten Operasional)",
    assignedByLabel: "Rega (Manager Operasional)", catatanTugas: "Pastikan SOP kebersihan closing sudah dijalankan dengan benar.",
    status: "Selesai Dikunjungi",
    laporanKunjungan: {
      catatan: "Sudah dikunjungi, kondisi outlet baik, closing checklist rutin dijalankan supervisor.",
      attachment: { name: "kunjungan_outlet15_agustus.png", kind: "image", url: "#" },
      tanggal: "28 Jul 2026",
    },
    reviewedByLabel: null, reviewNote: null,
  },
];

const seedSupervisorChecklists = [
  {
    id: "sc1", periode: "Harian", tanggal: "29 Jul 2026", outlet: "Gerai Tekun Cimanuk", businessUnit: "Kopi Tekun",
    submitterKey: "supervisor:Gerai Tekun Cimanuk", submittedByLabel: "Irpan Ali (Supervisor Gerai Tekun Cimanuk)",
    checkedItems: [
      "Datang minimal 45–60 menit sebelum jam masuk",
      "Cek kebersihan area: lantai, meja, kursi, toilet, area outdoor",
      "Nyalakan & panaskan mesin espresso (±20–30 menit stabil)",
      "Cek stok bahan harian (biji kopi, susu, sirup, gula, cup, sedotan, tisu, rivet, plastik)",
      "Cek modal kasir (petty cash) & pastikan mesin kasir/POS berfungsi",
      "Briefing pagi 5–10 menit (target penjualan, promo aktif, pembagian tugas)",
      "Monitor kecepatan & kualitas penyajian",
      "Pantau penjualan real-time vs target harian di POS",
      "Closing kasir: hitung uang, cocokkan dengan laporan POS, setor sesuai SOP",
      "Kirim laporan harian ke Asisten Manager Operasional",
    ],
    catatan: "Operasional lancar, penjualan sesuai target harian.",
    attachment: { name: "checklist_harian_aril_outlet01_29jul.pdf", kind: "pdf", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "sc2", periode: "Mingguan", tanggal: "27 Jul 2026", outlet: "Gerai Tekun Cikajang", businessUnit: "Kopi Tekun",
    submitterKey: "supervisor:Gerai Tekun Cikajang", submittedByLabel: "Yusup Supriadi (Supervisor Gerai Tekun Cikajang)",
    checkedItems: [
      "Stock opname mingguan: bahan baku, packaging, dan perlengkapan",
      "Buat purchase order (PO) ke supplier untuk kebutuhan minggu depan",
      "Deep cleaning mesin espresso: rendam portafilter & basket, ganti gasket bila perlu",
      "Susun jadwal shift kru minggu depan (perhatikan jam ramai)",
      "Review penjualan mingguan vs target: produk terlaris & paling lambat",
    ],
    catatan: "Stok aman, PO sudah dikirim ke Purchasing.",
    attachment: { name: "checklist_mingguan_hendar_outlet02_27jul.xlsx", kind: "excel", url: "#" },
    status: "Diterima", reviewedByLabel: "Ricky (Asisten Operasional)", reviewNote: "Mantap, lanjutkan.",
  },
  {
    id: "sc3", periode: "Harian", tanggal: "29 Jul 2026", outlet: "Ramen Kane Cimahi", businessUnit: "Ramen Kane",
    submitterKey: "supervisor:Ramen Kane Cimahi", submittedByLabel: "Agustian (Supervisor Ramen Kane Cimahi)",
    checkedItems: [
      "Datang minimal 45–60 menit sebelum jam masuk",
      "Cek kebersihan area: lantai, meja, kursi, toilet, area outdoor",
      "Nyalakan kompor & mulai rebus kaldu/broth dasar (persiapan awal)",
      "Cek rasa kaldu/broth pertama hari itu (quality check dasar)",
      "Cek stok bahan harian (mie, kaldu, topping seperti chashu/telur/nori/sayur, saus, kemasan)",
      "Briefing pagi 5–10 menit (target penjualan, promo aktif, pembagian tugas)",
      "Quality control acak: cicip kuah/broth & cek konsistensi rasa minimal 2–3x per shift",
      "Kirim laporan harian ke Asisten Manager Operasional",
    ],
    catatan: "Kaldu hari ini konsisten, penjualan sesuai target harian.",
    attachment: { name: "checklist_harian_doni_ramenkane01_29jul.pdf", kind: "pdf", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
];

const seedHrdChecklists = [
  {
    id: "hc1", periode: "Harian", tanggal: "29 Jul 2026",
    submitterKey: "hrd", submittedByLabel: "Fikri (Manager HRD)",
    checkedItems: [
      "Cek absensi seluruh kru di semua outlet (masuk, terlambat, izin, sakit, alpa)",
      "Pastikan setiap shift terisi sesuai jadwal — koordinasi pengganti bila ada yang absen mendadak",
      "Catat keterlambatan & pelanggaran ringan di log kedisiplinan",
      "Pantau grup komunikasi internal: respons pertanyaan kru soal jadwal, izin, atau kendala",
      "Update data absensi ke sistem/rekap penggajian",
    ],
    catatan: "1 kru Gerai Tekun Subang izin sakit, sudah dikoordinasikan penggantinya dengan supervisor.",
    attachment: { name: "rekap_absensi_harian_29jul.xlsx", kind: "excel", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "hc2", periode: "Bulanan", tanggal: "27 Jul 2026",
    submitterKey: "hrd", submittedByLabel: "Fikri (Manager HRD)",
    checkedItems: [
      "Rekap final absensi, lembur, potongan, dan insentif untuk payroll",
      "Proses penggajian tepat waktu & pastikan slip gaji terdistribusi",
      "Bayarkan/laporkan BPJS Kesehatan & Ketenagakerjaan",
      "Penilaian kinerja bulanan seluruh kru (form KPI: kehadiran, kualitas kerja, attitude, kerja sama)",
      "Analisis turnover bulanan: berapa yang resign, cari tahu penyebabnya (exit interview)",
      "Laporan bulanan HRD ke owner: headcount, turnover, kedisiplinan, biaya SDM, rekomendasi",
    ],
    catatan: "Turnover Juli 2 orang (resign pribadi), payroll & BPJS sudah dibayarkan tepat waktu.",
    attachment: { name: "laporan_bulanan_hrd_juli.pdf", kind: "pdf", url: "#" },
    status: "Diterima", reviewedByLabel: "Owner", reviewNote: "Terima kasih, laporannya lengkap.",
  },
];

const seedPembelanjaanChecklists = [
  {
    id: "pc1", periode: "Harian", tanggal: "29 Jul 2026",
    submitterKey: "asst:pembelanjaan:1", submittedByLabel: "Asep (Asisten Pembelanjaan)",
    checkedItems: [
      "Cek laporan stok harian dari tiap outlet (via sistem atau laporan supervisor)",
      "Identifikasi bahan yang menyentuh batas minimum stok (PAR level) — prioritaskan pemesanan",
      "Buat & kirim purchase order (PO) ke supplier untuk kebutuhan mendesak",
      "Awasi penerimaan barang: cocokkan fisik vs PO vs surat jalan (jumlah, jenis, kualitas)",
      "Input semua transaksi pembelian hari itu ke sistem/pembukuan",
    ],
    catatan: "Susu & biji kopi outlet 03-06 sudah menyentuh PAR level, PO sudah dikirim ke supplier utama.",
    attachment: { name: "laporan_purchasing_harian_asep_29jul.xlsx", kind: "excel", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "pc2", periode: "Mingguan", tanggal: "27 Jul 2026",
    submitterKey: "asst:pembelanjaan:2", submittedByLabel: "Dika (Asisten Pembelanjaan)",
    checkedItems: [
      "Rekap kebutuhan bahan semua outlet untuk minggu depan (berdasarkan tren penjualan)",
      "Buat PO mingguan terjadwal ke supplier utama",
      "Survei/bandingkan harga pasar untuk bahan utama (biji kopi, susu, gula, sirup)",
      "Spot check gudang/penyimpanan: kerapian, suhu chiller/freezer, penerapan FIFO",
    ],
    catatan: "Harga gula naik 5% dari supplier utama, sudah dicatat untuk bahan negosiasi bulanan.",
    attachment: { name: "laporan_purchasing_mingguan_dika_27jul.pdf", kind: "pdf", url: "#" },
    status: "Diterima", reviewedByLabel: "Fathi (Manager Pembelanjaan)", reviewNote: "Noted soal harga gula, siap dibahas saat evaluasi supplier bulanan.",
  },
];

const seedSupervisorPurchasingChecklists = [
  {
    id: "spc1", periode: "Harian", tanggal: "29 Jul 2026", outlet: "Gerai Tekun Pahlawan",
    submitterKey: "supervisor:Gerai Tekun Pahlawan", submittedByLabel: "Suhendar (Supervisor Gerai Tekun Pahlawan)",
    checkedItems: [
      "Cek & catat stok bahan utama (biji kopi, susu, sirup, gula, cup, sedotan, tisu)",
      "Tandai bahan yang sudah menyentuh/di bawah PAR level",
      "Ajukan purchase request bila ada bahan mendesak",
      "Verifikasi barang masuk: cocokkan fisik vs surat jalan vs PO (jumlah, jenis, kualitas)",
      "Update rekap stok akhir hari ke sistem/laporan",
    ],
    catatan: "Stok susu tinggal untuk 1 hari, sudah ajukan purchase request mendesak.",
    attachment: { name: "checklist_purchasing_harian_ucup_outlet03_29jul.pdf", kind: "pdf", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "spc2", periode: "Mingguan", tanggal: "27 Jul 2026", outlet: "Gerai Tekun Wanaraja",
    submitterKey: "supervisor:Gerai Tekun Wanaraja", submittedByLabel: "Supervisor Gerai Tekun Wanaraja",
    checkedItems: [
      "Stock opname mingguan outlet (bahan baku, packaging, perlengkapan)",
      "Cek tanggal kedaluwarsa seluruh stok, laporkan yang mendekati expired",
      "Rekap waste bahan baku mingguan + penyebabnya (rusak, tumpah, over-prep)",
    ],
    catatan: "2 pack sirup mendekati expired, sudah diprioritaskan pemakaiannya minggu ini.",
    attachment: { name: "checklist_purchasing_mingguan_outlet09_27jul.xlsx", kind: "excel", url: "#" },
    status: "Diterima", reviewedByLabel: "Dika (Asisten Pembelanjaan)", reviewNote: "Baik, terima kasih sudah diprioritaskan.",
  },
];

const seedMarketingChecklists = [
  {
    id: "mc1", periode: "Harian", tanggal: "29 Jul 2026",
    submitterKey: "asst:marketing:5", submittedByLabel: "Fern (Digital & Social Media Specialist)", roleTitle: "Digital & Social Media Specialist",
    checkedItems: [
      "Cek jadwal konten hari ini sudah tayang di semua platform",
      "Posting Instagram/TikTok/X sesuai jadwal",
      "Cek performa story/reels 24 jam terakhir",
      "Cek performa iklan aktif (Meta Ads / TikTok Ads) hari ini",
    ],
    catatan: "Engagement Story hari ini naik, campaign iklan Instagram sesuai target harian.",
    attachment: { name: "laporan_medsos_harian_fern_29jul.pdf", kind: "pdf", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "mc3", periode: "Mingguan", tanggal: "27 Jul 2026",
    submitterKey: "marketing", submittedByLabel: "Rega (Manager Marketing)", roleTitle: "Marketing Manager",
    checkedItems: [
      "Review kalender konten & campaign untuk minggu depan",
      "Evaluasi tren pasar & pergerakan kompetitor mingguan",
      "Evaluasi kinerja tiap spesialis di tim Marketing, beri feedback singkat",
      "Review realisasi budget mingguan vs rencana",
    ],
    catatan: "Tim berjalan sesuai rencana, budget iklan minggu ini masih di bawah target — ada ruang untuk campaign tambahan.",
    attachment: { name: "laporan_marketing_mingguan_rega_27jul.pdf", kind: "pdf", url: "#" },
    status: "Diterima", reviewedByLabel: "Owner", reviewNote: "Baik, silakan lanjutkan campaign tambahan.",
  },
  {
    id: "mc2", periode: "Harian", tanggal: "29 Jul 2026",
    submitterKey: "asst:marketing:4", submittedByLabel: "Alvin (Content Creator)", roleTitle: "Content Creator / Videographer & Photographer",
    checkedItems: [
      "Syuting/foto sesuai jadwal hari ini",
      "Editing konten hasil shoot hari sebelumnya",
      "Cek brief dari Digital & Social Media Specialist",
      "Backup file mentah hasil shoot hari ini",
    ],
    catatan: "Selesai syuting reels behind the scene dapur, sudah masuk tahap editing.",
    attachment: { name: "log_produksi_alvin_29jul.png", kind: "image", url: "#" },
    status: "Diterima", reviewedByLabel: "Owner", reviewNote: "Hasil bagus, lanjutkan.",
  },
];

const seedManagerRoleChecklists = [
  {
    id: "mrc1", divisionId: "keuangan", periode: "Harian", tanggal: "29 Jul 2026",
    submitterKey: "keuangan", submittedByLabel: "Ibnu (Manager Keuangan)",
    checkedItems: [
      "Review rekap kas seluruh outlet dari checklist asisten keuangan",
      "Approve/reject Purchase Order yang diajukan",
      "Koordinasi dengan Purchasing terkait pembayaran supplier",
      "Review checklist harian Assistant Manager Keuangan (Astry & Age)",
    ],
    catatan: "Kas semua outlet aman, 2 PO sudah diapprove, koordinasi pembayaran supplier gula sudah dijadwalkan.",
    attachment: { name: "rekap_kas_harian_ibnu_29jul.xlsx", kind: "excel", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "mrc2", divisionId: "pembelanjaan", periode: "Mingguan", tanggal: "27 Jul 2026",
    submitterKey: "pembelanjaan", submittedByLabel: "Fathi (Manager Pembelanjaan)",
    checkedItems: [
      "Review pergerakan harga bahan utama minggu ini",
      "Evaluasi ketepatan kirim & kualitas supplier mingguan",
      "Approve PO mingguan terjadwal ke supplier utama",
      "Rapat koordinasi mingguan dengan tim pembelanjaan & divisi lain",
    ],
    catatan: "Harga gula naik 5%, sudah masuk agenda negosiasi bulanan. PO mingguan semua outlet sudah diapprove.",
    attachment: { name: "laporan_purchasing_mingguan_fathi_27jul.pdf", kind: "pdf", url: "#" },
    status: "Diterima", reviewedByLabel: "Owner", reviewNote: "Noted, terima kasih laporannya.",
  },
];

const seedRndChecklists = [
  {
    id: "rc1", periode: "Harian", tanggal: "29 Jul 2026",
    submitterKey: "rnd:tekun", submittedByLabel: "Bagas (R&D Beverage & Snack Developer)", businessUnit: "Kopi Tekun",
    checkedItems: [
      "Uji coba resep minuman/snack baru sesuai rencana hari ini",
      "Catat hasil uji rasa & konsistensi (takaran, teknik, bahan)",
      "Cicipi produk existing untuk cek konsistensi rasa",
    ],
    catatan: "Uji coba varian kopi gula aren dengan rasio baru, hasil lebih seimbang. Siap untuk trial minggu depan.",
    attachment: { name: "log_riset_bagas_29jul.pdf", kind: "pdf", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "rc2", periode: "Mingguan", tanggal: "27 Jul 2026",
    submitterKey: "rnd:ramen", submittedByLabel: "Kenzo (R&D Chef)", businessUnit: "Ramen Kane",
    checkedItems: [
      "Finalisasi minimal 1 menu baru untuk trial",
      "Diskusi dengan Manager Operasional soal kelayakan menu baru",
      "Review feedback pelanggan/tim soal menu existing",
    ],
    catatan: "Menu ramen pedas baru sudah difinalisasi, siap diajukan untuk trial di Ramen Kane Cimahi.",
    attachment: { name: "laporan_riset_kenzo_27jul.xlsx", kind: "excel", url: "#" },
    status: "Diterima", reviewedByLabel: "Rega (Manager Operasional)", reviewNote: "Menarik, siap dicoba minggu depan.",
  },
];

const seedCrewChecklists = [
  {
    id: "crc1", periode: "Harian", tanggal: "29 Jul 2026", outlet: "Gerai Tekun Cimanuk",
    submitterKey: "crew:Gerai Tekun Cimanuk:Dikri Jamaludin", submittedByLabel: "Dikri Jamaludin (Crew Gerai Tekun Cimanuk)",
    checkedItems: [
      "Absen masuk (foto selfie di outlet)",
      "Ceklis kebersihan area tugas: meja, lantai, bar/toilet (+ foto)",
      "Cek stok bahan yang dipegang: cukup / menipis / habis",
    ],
    catatan: "Stok susu menipis, sudah diinfokan ke supervisor. Area bar bersih dan siap buka.",
    attachment: { name: "absen_masuk_dikri_29jul.png", kind: "image", url: "#" },
    status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "crc2", periode: "Harian", tanggal: "28 Jul 2026", outlet: "Gerai Tekun Pahlawan",
    submitterKey: "crew:Gerai Tekun Pahlawan:Andri Rismayanto", submittedByLabel: "Andri Rismayanto (Crew Gerai Tekun Pahlawan)",
    checkedItems: [
      "Ceklis beres-beres: cuci peralatan, buang sampah, rapikan area",
      "Lapor waste: produk gagal/bahan terbuang (jenis + jumlah)",
      "Absen pulang",
    ],
    catatan: "Waste hari ini: 2 cup kopi gagal takar, 1 croissant kadaluwarsa.",
    attachment: { name: "closing_andri_28jul.png", kind: "image", url: "#" },
    status: "Diterima", reviewedByLabel: "Suhendar (Supervisor)", reviewNote: "Sip, terima kasih sudah lapor waste-nya.",
  },
];

const SHIFTS = [
  { id: "Opening", label: "Opening", Icon: Sunrise, color: "#B8942E" },
  { id: "Middle", label: "Middle", Icon: Sun, color: "#2E6F63" },
  { id: "Closing", label: "Closing", Icon: Moon, color: "#5B5A9C" },
];
const shiftMeta = (id) => SHIFTS.find(s => s.id === id) || SHIFTS[0];

const seedCleanlinessReports = [
  {
    id: "cl1", outlet: "Gerai Tekun Cimanuk", shift: "Opening", date: "29 Jul 2026",
    catatan: "Area dapur & kasir bersih, tidak ada temuan.",
    attachment: { name: "foto_opening_outlet01.png", kind: "image", url: "#" },
    submittedByLabel: "Irpan Ali (Supervisor Gerai Tekun Cimanuk)",
    reviewed: true, reviewedByLabel: "Rega (Manager Operasional)", reviewNote: "Mantap, pertahankan.",
  },
  {
    id: "cl2", outlet: "Gerai Tekun Cimanuk", shift: "Middle", date: "29 Jul 2026",
    catatan: "Toilet pelanggan sudah dibersihkan ulang jam 13.00.",
    attachment: { name: "checklist_middle_outlet01.xlsx", kind: "excel", url: "#" },
    submittedByLabel: "Irpan Ali (Supervisor Gerai Tekun Cimanuk)",
    reviewed: false, reviewedByLabel: null, reviewNote: null,
  },
  {
    id: "cl3", outlet: "Gerai Tekun Cikajang", shift: "Closing", date: "28 Jul 2026",
    catatan: "Semua peralatan dapur sudah dicuci & disimpan. Lantai dipel.",
    attachment: { name: "laporan_closing_outlet02.pdf", kind: "pdf", url: "#" },
    submittedByLabel: "Yusup Supriadi (Supervisor Gerai Tekun Cikajang)",
    reviewed: false, reviewedByLabel: null, reviewNote: null,
  },
];

// "Waktu sekarang" acuan prototipe — di produksi ini memakai jam server sebenarnya.
const NOW_REF = new Date("2026-07-29T20:00:00");
const POS_TOP_PRODUCTS = [
  { name: "Kopi Susu Gula Aren", qty: 87, revenue: 2175000 },
  { name: "Americano", qty: 64, revenue: 1280000 },
  { name: "Croissant Coklat", qty: 52, revenue: 1040000 },
  { name: "Es Teh Manis", qty: 48, revenue: 720000 },
  { name: "Roti Bakar Keju", qty: 41, revenue: 615000 },
];
const POS_SALES_PER_HOUR = [
  { jam: "07", omzet: 4 }, { jam: "08", omzet: 12 }, { jam: "09", omzet: 18 }, { jam: "10", omzet: 15 },
  { jam: "11", omzet: 22 }, { jam: "12", omzet: 34 }, { jam: "13", omzet: 29 }, { jam: "14", omzet: 19 },
  { jam: "15", omzet: 24 }, { jam: "16", omzet: 31 }, { jam: "17", omzet: 27 }, { jam: "18", omzet: 21 },
  { jam: "19", omzet: 16 }, { jam: "20", omzet: 9 },
];
function hoursSince(dateStr) {
  return (NOW_REF.getTime() - new Date(dateStr).getTime()) / 3600000;
}
function fmtElapsed(hrs) {
  if (hrs < 24) return `${Math.floor(hrs)} jam`;
  return `${Math.floor(hrs / 24)} hari ${Math.floor(hrs % 24)} jam`;
}
function isOverdue(report, divisionId, slaHours) {
  return report.tujuan.includes(divisionId) && !report.reviewedBy[divisionId] && hoursSince(report.submittedAt) > slaHours;
}

const SLA_OPTIONS = [12, 24, 48, 72];

const APPROVAL_TYPES = {
  operasional: "Permintaan Operasional",
  keuangan: "Laporan Keuangan",
  pembelanjaan: "Permintaan Pembelian",
  hrd: "Pengajuan HRD",
  marketing: "Budget Campaign",
};

function fmtNow() {
  return new Date().toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

function fileKind(file) {
  const name = (file.name || "").toLowerCase();
  if (file.type?.startsWith("image/") || /\.(jpg|jpeg|png|heic)$/.test(name)) return "image";
  if (file.type?.includes("pdf") || name.endsWith(".pdf")) return "pdf";
  if (/\.(xlsx|xls|csv)$/.test(name) || file.type?.includes("sheet")) return "excel";
  return "file";
}
const FILE_KIND_META = {
  image: { label: "Foto", Icon: FileImage, color: "#5B5A9C" },
  pdf: { label: "PDF", Icon: FileText, color: "#A6392E" },
  excel: { label: "Excel", Icon: FileSpreadsheet, color: "#2E6F63" },
  file: { label: "File", Icon: Paperclip, color: MUTED },
};

function FileAttachInput({ value, onChange, accentColor = "#1FA7A0", cameraMode = false }) {
  const inputId = useMemo(() => "file-" + Math.random().toString(36).slice(2), []);

  function handlePick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    onChange({ name: file.name, size: file.size, kind: fileKind(file), url: URL.createObjectURL(file) });
    e.target.value = "";
  }

  if (value) {
    const meta = FILE_KIND_META[value.kind] || FILE_KIND_META.file;
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}`, background: PAPER }}>
        <meta.Icon size={15} style={{ color: meta.color }} />
        <span className="flex-1 truncate">{value.name}</span>
        <Badge bg={meta.color + "1A"} fg={meta.color}>{meta.label}</Badge>
        <button type="button" onClick={() => onChange(null)} className="text-xs font-semibold" style={{ color: MUTED }}>Hapus</button>
      </div>
    );
  }
  return (
    <label htmlFor={inputId} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm cursor-pointer"
      style={{ border: `1px dashed ${accentColor}`, color: accentColor }}>
      {cameraMode ? <Camera size={14} /> : <Paperclip size={14} />}
      {cameraMode ? "Ambil Foto" : "Lampirkan foto / Excel / PDF"}
      {cameraMode ? (
        <input id={inputId} type="file" accept="image/*" capture="environment" onChange={handlePick} className="hidden" />
      ) : (
        <input id={inputId} type="file" accept="image/*,.pdf,.xlsx,.xls,.csv" onChange={handlePick} className="hidden" />
      )}
    </label>
  );
}

function AttachmentPreview({ attachment }) {
  if (!attachment) return null;
  const meta = FILE_KIND_META[attachment.kind] || FILE_KIND_META.file;
  return (
    <a href={attachment.url} target="_blank" rel="noreferrer"
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium mt-2 w-full max-w-[280px]"
      style={{ background: meta.color + "1A", color: meta.color }}>
      <meta.Icon size={13} className="shrink-0" />
      <span className="truncate min-w-0">{attachment.name}</span>
    </a>
  );
}

function Badge({ children, bg, fg, style }) {
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap"
      style={{ background: bg, color: fg, ...style }}
    >
      {children}
    </span>
  );
}

function PanduanKerjaCard({ label, roleTag, data, canEdit, onEdit, dark, accentColor }) {
  const [expanded, setExpanded] = useState(false);
  const bg = dark ? "#174E4A" : "#F7F4EE";
  const textMain = dark ? "#FFFFFF" : "#23201C";
  const textMuted = dark ? "#CFE3E0" : "#8A8175";
  const hasPengetahuan = data && data.pengetahuanDasar && data.pengetahuanDasar.trim().length > 0;
  return (
    <div className="rounded-xl p-3.5" style={{ background: bg, border: dark ? "none" : "1px solid #E6DCC8" }}>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="text-sm font-semibold" style={{ color: textMain }}>
          {label} {roleTag && <span style={{ fontWeight: 400, color: textMuted }}>({roleTag})</span>}
        </div>
        {canEdit && (
          <button onClick={onEdit} className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0"
            style={{ background: dark ? "#FFFFFF26" : (accentColor || "#174E4A") + "1A", color: dark ? "#FFFFFF" : (accentColor || "#174E4A") }}>
            Edit Panduan
          </button>
        )}
      </div>
      {data && data.ringkasan ? (
        <>
          <div className="text-xs font-semibold mb-0.5" style={{ color: textMuted }}>RINGKASAN JOB DESK</div>
          <div className="text-xs mb-2" style={{ color: textMuted }}>{data.ringkasan}</div>
          {data.tanggungJawab && data.tanggungJawab.length > 0 && (
            <>
              <div className="text-xs font-semibold mb-0.5 mt-2" style={{ color: textMuted }}>TANGGUNG JAWAB UTAMA</div>
              <ul className="text-xs space-y-1 pl-4" style={{ color: textMuted, listStyleType: "disc" }}>
                {data.tanggungJawab.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </>
          )}
          {hasPengetahuan && (
            <div className="mt-2.5 pt-2.5" style={{ borderTop: dark ? "1px solid #FFFFFF26" : "1px solid #E6DCC8" }}>
              <button onClick={() => setExpanded(e => !e)} className="text-xs font-semibold mb-1 flex items-center gap-1" style={{ color: dark ? "#7ED9C7" : (accentColor || "#174E4A") }}>
                {expanded ? "\u25BE" : "\u25B8"} PENGETAHUAN DASAR YANG PERLU DIKUASAI
              </button>
              {expanded && (
                <div className="text-xs whitespace-pre-wrap" style={{ color: textMuted, lineHeight: 1.6 }}>{data.pengetahuanDasar}</div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="text-xs italic" style={{ color: textMuted }}>Belum ada panduan kerja — {canEdit ? "klik Edit Panduan untuk menyusunnya." : "menunggu disusun oleh atasan."}</div>
      )}
    </div>
  );
}

function TekunApp() {
  const [role, setRole] = useState("owner"); // 'owner' | division id
  const [divisions, setDivisions] = useState(seedDivisions);
  const [panduanManagerByDiv, setPanduanManagerByDiv] = useState({}); // { divisionId: { ringkasan, tanggungJawab: [], pengetahuanDasar } }
  const [panduanAsistenByDiv, setPanduanAsistenByDiv] = useState({}); // { divisionId: { ringkasan, tanggungJawab: [], pengetahuanDasar } }
  const [panduanSupervisor, setPanduanSupervisor] = useState({
    ringkasan: "Memimpin operasional harian 1 outlet, memastikan checklist, kebersihan, dan pelayanan berjalan sesuai standar.",
    tanggungJawab: ["Buka & tutup outlet sesuai SOP.", "Pantau checklist harian crew, tindak lanjuti yang belum lapor.", "Eskalasi masalah ke Assistant Manager/Manager kalau di luar wewenang."],
    pengetahuanDasar: "",
  });
  const [panduanCrew, setPanduanCrew] = useState({
    ringkasan: "Menjalankan operasional harian outlet — pelayanan pelanggan, kebersihan, dan checklist sesuai jadwal shift.",
    tanggungJawab: ["Absen masuk tepat waktu, sesuai jadwal shift.", "Isi checklist harian sebelum shift berakhir.", "Laporkan ke Supervisor kalau ada kendala di lapangan."],
    pengetahuanDasar: "",
  });
  const [panduanEditTarget, setPanduanEditTarget] = useState(null); // { level, divisionId, label, roleTag }
  const [showOnboardingFor, setShowOnboardingFor] = useState(null); // { name, jabatan, outletName } | null
  const [showLeaderboard, setShowLeaderboard] = useState(true); // Owner bisa matikan — hindari tekanan kompetisi kalau tidak diinginkan
  const [expandKepatuhan, setExpandKepatuhan] = useState(false);
  const [expandKehadiran, setExpandKehadiran] = useState(false);
  const [panduanDraftRingkasan, setPanduanDraftRingkasan] = useState("");
  const [panduanDraftLangkah, setPanduanDraftLangkah] = useState([""]);
  const [panduanDraftPengetahuan, setPanduanDraftPengetahuan] = useState("");

  function getPanduanData(level, divisionId) {
    if (level === "ceo") return ceo ? { ringkasan: ceo.fungsiUtama, tanggungJawab: ceo.tanggungJawab, pengetahuanDasar: ceo.pengetahuanDasar || "" } : null;
    if (level === "direktur") { const d = directors.find(x => x.id === divisionId); return d ? { ringkasan: d.fungsiUtama, tanggungJawab: d.tanggungJawab, pengetahuanDasar: d.pengetahuanDasar || "" } : null; }
    if (level === "manager") return panduanManagerByDiv[divisionId] || null;
    if (level === "assistant") return panduanAsistenByDiv[divisionId] || null;
    if (level === "supervisor") return panduanSupervisor;
    if (level === "crew") return panduanCrew;
    return null;
  }
  function openPanduanEditor(level, divisionId, label, roleTag) {
    const current = getPanduanData(level, divisionId);
    setPanduanDraftRingkasan(current?.ringkasan || "");
    setPanduanDraftLangkah(current?.tanggungJawab?.length ? [...current.tanggungJawab] : [""]);
    setPanduanDraftPengetahuan(current?.pengetahuanDasar || "");
    setPanduanEditTarget({ level, divisionId, label, roleTag });
  }
  function savePanduanEditor() {
    const { level, divisionId } = panduanEditTarget;
    const cleanLangkah = panduanDraftLangkah.map(s => s.trim()).filter(Boolean);
    const payload = { ringkasan: panduanDraftRingkasan.trim(), tanggungJawab: cleanLangkah, pengetahuanDasar: panduanDraftPengetahuan.trim() };
    if (level === "ceo") {
      setCeo(c => ({ ...c, fungsiUtama: payload.ringkasan, tanggungJawab: payload.tanggungJawab, pengetahuanDasar: payload.pengetahuanDasar }));
    } else if (level === "direktur") {
      setDirectors(ds => ds.map(d => d.id === divisionId ? { ...d, fungsiUtama: payload.ringkasan, tanggungJawab: payload.tanggungJawab, pengetahuanDasar: payload.pengetahuanDasar } : d));
    } else if (level === "manager") {
      setPanduanManagerByDiv(p => ({ ...p, [divisionId]: payload }));
    } else if (level === "assistant") {
      setPanduanAsistenByDiv(p => ({ ...p, [divisionId]: payload }));
    } else if (level === "supervisor") {
      setPanduanSupervisor(payload);
    } else if (level === "crew") {
      setPanduanCrew(payload);
    }
    addLog(`Panduan kerja "${panduanEditTarget.label}" diperbarui.`);
    setPanduanEditTarget(null);
  }
  const divisionMap = Object.fromEntries(divisions.map(d => [d.id, d]));
  const [ceo, setCeo] = useState(seedCEO);
  const [directors, setDirectors] = useState(seedDirectors);
  const [showAddDirectorForm, setShowAddDirectorForm] = useState(false);
  const [showAddDivisionForm, setShowAddDivisionForm] = useState(false);
  const [rnd, setRnd] = useState(seedRnd);
  const [KEUANGAN_CHECKLIST_TEMPLATES, setKeuanganChecklistTemplates] = useState(KEUANGAN_CHECKLIST_TEMPLATES_SEED);
  const [OPERASIONAL_CHECKLIST_TEMPLATES_BY_UNIT, setOperasionalChecklistTemplatesByUnit] = useState(OPERASIONAL_CHECKLIST_TEMPLATES_BY_UNIT_SEED);
  const [SUPERVISOR_CHECKLIST_TEMPLATES_BY_UNIT, setSupervisorChecklistTemplatesByUnit] = useState(SUPERVISOR_CHECKLIST_TEMPLATES_BY_UNIT_SEED);
  const [HRD_CHECKLIST_TEMPLATES, setHrdChecklistTemplates] = useState(HRD_CHECKLIST_TEMPLATES_SEED);
  const [PEMBELANJAAN_CHECKLIST_TEMPLATES, setPembelanjaanChecklistTemplates] = useState(PEMBELANJAAN_CHECKLIST_TEMPLATES_SEED);
  const [SUPERVISOR_PURCHASING_CHECKLIST_TEMPLATES, setSupervisorPurchasingChecklistTemplates] = useState(SUPERVISOR_PURCHASING_CHECKLIST_TEMPLATES_SEED);
  const [MARKETING_CHECKLIST_TEMPLATES_BY_ROLE, setMarketingChecklistTemplatesByRole] = useState(MARKETING_CHECKLIST_TEMPLATES_BY_ROLE_SEED);
  const [MANAGER_CHECKLIST_TEMPLATES_BY_DIVISION, setManagerChecklistTemplatesByDivision] = useState(MANAGER_CHECKLIST_TEMPLATES_BY_DIVISION_SEED);
  const [RND_CHECKLIST_TEMPLATES_BY_UNIT, setRndChecklistTemplatesByUnit] = useState(RND_CHECKLIST_TEMPLATES_BY_UNIT_SEED);
  const [CREW_CHECKLIST_TEMPLATES, setCrewChecklistTemplates] = useState(CREW_CHECKLIST_TEMPLATES_SEED);
  const [showTemplateEditorFor, setShowTemplateEditorFor] = useState(null); // { kind, key, title, accentColor } | null
  const [tab, setTab] = useState("dashboard");
  const [tasks, setTasks] = useState(seedTasks);
  const [taskComments, setTaskComments] = useState({}); // { [taskId]: [{ id, author, text, time }] }
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [initiatives, setInitiatives] = useState([]); // { id, title, description, category, targetDate, status, authorLabel, authorDivisionId, createdAt }
  const [showInitiativeForm, setShowInitiativeForm] = useState(false);
  const [initiativeDraftTitle, setInitiativeDraftTitle] = useState("");
  const [initiativeDraftDesc, setInitiativeDraftDesc] = useState("");
  const [initiativeDraftCategory, setInitiativeDraftCategory] = useState("Efisiensi Operasional");
  const [initiativeDraftTarget, setInitiativeDraftTarget] = useState("");
  const [approvals, setApprovals] = useState(seedApprovals);
  const [log, setLog] = useState([
    { id: "l1", text: "Owner menyetujui Budget Campaign dari Marketing", time: "26 Jul 2026, 14:20" },
    { id: "l2", text: "Owner menolak Permintaan Renovasi dari Operasional", time: "24 Jul 2026, 09:05" },
  ]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showSupervisorTaskForm, setShowSupervisorTaskForm] = useState(false);
  const [showApprovalForm, setShowApprovalForm] = useState(false);
  const [rejectTarget, setRejectTarget] = useState(null); // { id, label } | null
  const [rejectReasonDraft, setRejectReasonDraft] = useState("");
  const [reajukanDraft, setReajukanDraft] = useState(null); // { type, detail, amount } | null untuk pre-fill form ajukan ulang
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [reports, setReports] = useState(seedReports);
  const [showReportForm, setShowReportForm] = useState(false);
  const [supervisorOutlet, setSupervisorOutlet] = useState(seedOutlets[0].name);
  const [crewOutlet, setCrewOutlet] = useState(seedOutlets[0].name);
  const [crewName, setCrewName] = useState(crewRosterFor(CREW_ROSTER_DATA_SEED, seedOutlets[0].name, seedOutlets[0].crewCount)[0] || "");
  const [reportOutletFilter, setReportOutletFilter] = useState("Semua Outlet");
  const [slaHours, setSlaHours] = useState(24);
  const [trafficPeriod, setTrafficPeriod] = useState("mingguan");
  const [outlets, setOutlets] = useState(seedOutlets);
  const [assistants, setAssistants] = useState(seedAssistants);
  const [crewRoster, setCrewRoster] = useState(CREW_ROSTER_DATA_SEED);
  const [showEmployeeManager, setShowEmployeeManager] = useState(false);
  const [insightPeriod, setInsightPeriod] = useState("Harian");
  const [businessKPI, setBusinessKPI] = useState(seedBusinessKPI);
  const [showKpiEditForm, setShowKpiEditForm] = useState(null); // "harian" | "mingguan" | "bulanan" | null
  const [companyName, setCompanyName] = useState("Kendali Tekun");
  const [companyLogoDataUrl, setCompanyLogoDataUrl] = useState(null);
  const [showCompanySettings, setShowCompanySettings] = useState(false);
  const [showImportExcel, setShowImportExcel] = useState(false);
  const [importPreview, setImportPreview] = useState(null);
  const [slipGajiCrewName, setSlipGajiCrewName] = useState("");
  const [slipGajiPeriode, setSlipGajiPeriode] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [gajiPokokMap, setGajiPokokMap] = useState({}); // { namaCrew: nominal }
  const [dataSourceMode, setDataSourceMode] = useState("manual"); // "manual" | "pos"
  const [posProvider, setPosProvider] = useState(null);
  const [posLastSync, setPosLastSync] = useState(null);
  const [showConnectPosModal, setShowConnectPosModal] = useState(false);
  const [posSyncing, setPosSyncing] = useState(false);
  const [showAddOutletForm, setShowAddOutletForm] = useState(false);
  const [showOutletList, setShowOutletList] = useState(false);
  const [showAddAssistantForm, setShowAddAssistantForm] = useState(false);
  const [financeRequests, setFinanceRequests] = useState(seedFinanceRequests);
  const [showFinanceForm, setShowFinanceForm] = useState(false);
  const [supervisorRequests, setSupervisorRequests] = useState(seedSupervisorRequests);
  const [showSupervisorRequestForm, setShowSupervisorRequestForm] = useState(false);
  const [cleanlinessReports, setCleanlinessReports] = useState(seedCleanlinessReports);
  const [showCleanlinessForm, setShowCleanlinessForm] = useState(false);
  const [contentCalendar, setContentCalendar] = useState(seedContentCalendar);
  const [showContentForm, setShowContentForm] = useState(false);
  const [contentTypeFilter, setContentTypeFilter] = useState("Harian");
  const [managerDailyReports, setManagerDailyReports] = useState(seedManagerDailyReports);
  const [showManagerReportForm, setShowManagerReportForm] = useState(false);
  const [keuanganChecklists, setKeuanganChecklists] = useState(seedKeuanganChecklists);
  const [showKeuanganChecklistForm, setShowKeuanganChecklistForm] = useState(false);
  const [keuanganChecklistPeriod, setKeuanganChecklistPeriod] = useState("Harian");
  const [keuanganChecklistOutletFilter, setKeuanganChecklistOutletFilter] = useState("Semua Outlet");
  const [operasionalChecklists, setOperasionalChecklists] = useState(seedOperasionalChecklists);
  const [showOperasionalChecklistForm, setShowOperasionalChecklistForm] = useState(false);
  const [operasionalChecklistPeriod, setOperasionalChecklistPeriod] = useState("Harian");
  const [operasionalChecklistOutletFilter, setOperasionalChecklistOutletFilter] = useState("Semua Outlet");
  const [outletVisits, setOutletVisits] = useState(seedOutletVisits);
  const [showAssignVisitForm, setShowAssignVisitForm] = useState(false);
  const [showVisitReportFormFor, setShowVisitReportFormFor] = useState(null);
  const [chatMessages, setChatMessages] = useState(seedChatMessages);
  const [chatDMs, setChatDMs] = useState(seedChatDMs);
  const [chatLastRead, setChatLastRead] = useState({});
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [chatDraft, setChatDraft] = useState("");
  const [chatSearch, setChatSearch] = useState("");
  const [showNewChatPicker, setShowNewChatPicker] = useState(false);
  const [supervisorChecklists, setSupervisorChecklists] = useState(seedSupervisorChecklists);
  const [showSupervisorChecklistForm, setShowSupervisorChecklistForm] = useState(false);
  const [supervisorChecklistPeriod, setSupervisorChecklistPeriod] = useState("Harian");
  const [supervisorChecklistOutletFilter, setSupervisorChecklistOutletFilter] = useState("Semua Outlet");
  const [hrdChecklists, setHrdChecklists] = useState(seedHrdChecklists);
  const [showHrdChecklistForm, setShowHrdChecklistForm] = useState(false);
  const [hrdChecklistPeriod, setHrdChecklistPeriod] = useState("Harian");
  const [pembelanjaanChecklists, setPembelanjaanChecklists] = useState(seedPembelanjaanChecklists);
  const [showPembelanjaanChecklistForm, setShowPembelanjaanChecklistForm] = useState(false);
  const [pembelanjaanChecklistPeriod, setPembelanjaanChecklistPeriod] = useState("Harian");
  const [supervisorPurchasingChecklists, setSupervisorPurchasingChecklists] = useState(seedSupervisorPurchasingChecklists);
  const [showSupervisorPurchasingChecklistForm, setShowSupervisorPurchasingChecklistForm] = useState(false);
  const [supervisorPurchasingChecklistPeriod, setSupervisorPurchasingChecklistPeriod] = useState("Harian");
  const [supervisorPurchasingChecklistOutletFilter, setSupervisorPurchasingChecklistOutletFilter] = useState("Semua Outlet");
  const [marketingChecklists, setMarketingChecklists] = useState(seedMarketingChecklists);
  const [showMarketingChecklistForm, setShowMarketingChecklistForm] = useState(false);
  const [marketingChecklistPeriod, setMarketingChecklistPeriod] = useState("Harian");
  const [managerRoleChecklists, setManagerRoleChecklists] = useState(seedManagerRoleChecklists);
  const [showManagerRoleChecklistForm, setShowManagerRoleChecklistForm] = useState(false);
  const [managerRoleChecklistPeriod, setManagerRoleChecklistPeriod] = useState("Harian");
  const [rndChecklists, setRndChecklists] = useState(seedRndChecklists);
  const [showRndChecklistForm, setShowRndChecklistForm] = useState(false);
  const [rndChecklistPeriod, setRndChecklistPeriod] = useState("Harian");
  const [crewChecklists, setCrewChecklists] = useState(seedCrewChecklists);
  const [showCrewChecklistForm, setShowCrewChecklistForm] = useState(false);
  const [crewChecklistPeriod, setCrewChecklistPeriod] = useState("Harian");
  const [crewChecklistOutletFilter, setCrewChecklistOutletFilter] = useState("Semua Outlet");
  const [workLocationLogs, setWorkLocationLogs] = useState(seedWorkLocationLogs);
  const [showWorkLocationForm, setShowWorkLocationForm] = useState(false);
  const [workLocationDivisionFilter, setWorkLocationDivisionFilter] = useState("Semua Divisi");
  const [attendanceRecords, setAttendanceRecords] = useState(seedAttendanceRecords);
  const [leaveRequests, setLeaveRequests] = useState(seedLeaveRequests);
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [liburPolicy, setLiburPolicy] = useState(seedLiburPolicy);
  const [jadwalLibur, setJadwalLibur] = useState(seedJadwalLibur);
  const [showLiburPolicyEditor, setShowLiburPolicyEditor] = useState(false);
  const [editingJadwalKey, setEditingJadwalKey] = useState(null);
  const [jadwalDraft, setJadwalDraft] = useState([]);
  const [overtimeRequests, setOvertimeRequests] = useState(seedOvertimeRequests);
  const [showOvertimeForm, setShowOvertimeForm] = useState(false);
  const [clockInPhoto, setClockInPhoto] = useState(null);
  const [showClockInCapture, setShowClockInCapture] = useState(false);
  const [showClockOutCapture, setShowClockOutCapture] = useState(false);

  const isRealOwner = role === "owner";
  const isCEO = role === "ceo";
  const isDirector = typeof role === "string" && role.startsWith("direktur:");
  const isOwner = isRealOwner || isCEO || isDirector; // CEO & Direktur diberi akses setara Owner untuk melihat semua
  const hasFullAccess = isRealOwner || isCEO; // akses TANPA batas divisi — beda dengan Direktur yang dibatasi ke divisinya sendiri
  const isSupervisor = role === "supervisor";
  const isCrew = role === "crew";
  const isAssistant = typeof role === "string" && role.startsWith("asst:");
  const isRnd = typeof role === "string" && role.startsWith("rnd:");
  const isManager = !isOwner && !isSupervisor && !isCrew && !isAssistant && !isRnd;
  const isManagerTeam = isManager || isAssistant;
  const myDivisionId = isManager ? role : isAssistant ? role.split(":")[1] : null;
  const currentDivision = myDivisionId ? divisionMap[myDivisionId] : null;
  const currentAssistant = isAssistant ? assistants.find(a => a.id === role) : null;
  const currentDirector = isDirector ? directors.find(d => d.id === role) : null;
  const myDirectorDivisionId = isDirector ? (DIRECTOR_DIVISION_MAP[role] || null) : null;
  function canEditPanduan(level, divisionId) {
    if (level === "ceo") return isRealOwner;
    if (level === "direktur") return isRealOwner || isCEO;
    if (level === "manager") return isRealOwner || isCEO || (isDirector && myDirectorDivisionId === divisionId);
    if (level === "assistant") return isRealOwner || isCEO || (isDirector && myDirectorDivisionId === divisionId) || (isManager && myDivisionId === divisionId);
    if (level === "supervisor") return isRealOwner || isCEO || isDirector || isManagerTeam;
    if (level === "crew") return isRealOwner || isCEO || isDirector || isManagerTeam || isSupervisor;
    return false;
  }
  const canManageOutlets = hasFullAccess || myDirectorDivisionId === "operasional"; // Owner, CEO, atau COO saja
  function canApproveLeaveRequest(r) {
    if (hasFullAccess) return true; // Owner & CEO selalu bisa
    if (r.level === "lapangan") return isHrdManager || isOperasionalManager; // Crew & Supervisor
    if (r.level === "asisten") return isManager && myDivisionId === r.divisionId; // Manager divisi yang sama
    if (r.level === "manager") return isDirector && myDirectorDivisionId === r.divisionId; // Direktur divisi yang sama (HRD tanpa Direktur → cuma Owner/CEO lewat hasFullAccess)
    return false;
  }
  function canManageJadwalLibur(entry) {
    if (hasFullAccess) return true;
    if (entry.level === "lapangan") return isHrdManager || isOperasionalManager || (isSupervisor && entry.outlet === supervisorOutlet);
    if (entry.level === "asisten") return isManager && myDivisionId === entry.divisionId;
    if (entry.level === "manager") return isDirector && myDirectorDivisionId === entry.divisionId;
    return false;
  }
  function isScheduledOffToday(submitterKey) {
    const entry = jadwalLibur.find(j => j.submitterKey === submitterKey);
    if (!entry) return false;
    const todayName = JS_DAY_TO_ID[new Date().getDay()];
    return entry.hari.includes(todayName);
  }
  function updateLiburPolicy(level, count) {
    setLiburPolicy(p => ({ ...p, [level]: count }));
    addLog(`${personLabel} memperbarui kebijakan libur ${LIBUR_LEVEL_LABEL[level]} menjadi ${count} hari/minggu`);
  }
  function saveJadwalLibur(submitterKey, hari, meta) {
    setJadwalLibur(js => {
      const exists = js.some(j => j.submitterKey === submitterKey);
      if (exists) return js.map(j => j.submitterKey === submitterKey ? { ...j, hari } : j);
      return [...js, { submitterKey, hari, ...meta }];
    });
    addLog(`${personLabel} mengatur jadwal libur untuk ${meta.submittedByLabel}: ${hari.join(", ")}`);
    setEditingJadwalKey(null);
  }
  const currentRnd = isRnd ? rnd.find(r => r.id === role) : null;
  const personLabel = isRealOwner ? "Owner"
    : isCEO ? `${ceo?.name} (CEO)`
    : isDirector ? `${currentDirector?.name} (${currentDirector?.titleShort} — ${currentDirector?.titleFull.split(" / ")[1] || "Direktur"})`
    : isManager ? `${currentDivision.managerName} (${currentDivision.lead})`
    : isAssistant ? `${currentAssistant.name} (Asisten ${currentDivision.name})`
    : isRnd ? `${currentRnd?.name} (${currentRnd?.roleTitle})`
    : isSupervisor ? `${outletBySupervisorName(outlets, supervisorOutlet)?.supervisor} (Supervisor ${supervisorOutlet})`
    : isCrew ? `${crewName} (Crew ${crewOutlet})`
    : "";

  const addLog = (text) => setLog(l => [{ id: "l" + Date.now(), text, time: fmtNow() }, ...l]);

  // ===== Pengaturan Perusahaan =====
  function handleLogoUpload(file) {
    const reader = new FileReader();
    reader.onload = (e) => setCompanyLogoDataUrl(e.target.result);
    reader.readAsDataURL(file);
  }

  // ===== Import Excel (bulk data pekerja) =====
  function handleImportExcelFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: "array" });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);
        const parsed = rows.map(r => ({
          name: r["Nama"] || r["nama"] || "",
          jabatan: r["Posisi"] || r["posisi"] || r["Jabatan"] || r["jabatan"] || "Crew",
          outlet: r["Lokasi"] || r["lokasi"] || r["Outlet"] || r["outlet"] || outlets[0]?.name || "",
          gajiPokok: Number(r["Gaji Pokok"] || r["gaji_pokok"] || 0),
        })).filter(r => r.name);
        setImportPreview(parsed);
      } catch (err) {
        setImportPreview({ error: "Gagal membaca file. Pastikan format .xlsx dengan kolom: Nama, Posisi, Lokasi, Gaji Pokok." });
      }
    };
    reader.readAsArrayBuffer(file);
  }
  function confirmImportExcel() {
    if (Array.isArray(importPreview)) {
      setCrewRoster(cr => {
        const updated = { ...cr };
        importPreview.forEach(r => {
          updated[r.outlet] = [...(updated[r.outlet] || []), { name: r.name, jabatan: r.jabatan }];
        });
        return updated;
      });
      setGajiPokokMap(gm => {
        const updated = { ...gm };
        importPreview.forEach(r => { updated[r.name] = r.gajiPokok; });
        return updated;
      });
      addLog(`${importPreview.length} data pekerja diimpor lewat Excel.`);
    }
    setImportPreview(null);
    setShowImportExcel(false);
  }

  // ===== Export Laporan (Excel & PDF) =====
  function exportInsightExcel() {
    const kpi = businessKPI[insightPeriod.toLowerCase()] || {};
    const rows = Object.entries(kpi).map(([key, val]) => ({ Metrik: key, Nilai: val }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Insight Bisnis");
    XLSX.writeFile(wb, `Insight_Bisnis_${companyName}_${insightPeriod}.xlsx`);
    addLog(`Laporan Insight Bisnis (${insightPeriod}) diekspor ke Excel.`);
  }
  function exportInsightPDF() {
    window.print();
  }

  // ===== Slip Gaji =====
  function getAllCrewNames() {
    const names = new Set();
    Object.values(crewRoster).forEach(list => list.forEach(c => names.add(c.name)));
    return Array.from(names).sort();
  }
  function hitungSlipGajiTekun(crewName, periode) {
    if (!crewName) return null;
    let jabatan = "Crew", outletName = "";
    for (const [outlet, list] of Object.entries(crewRoster)) {
      const found = list.find(c => c.name === crewName);
      if (found) { jabatan = found.jabatan; outletName = outlet; break; }
    }
    const [year, month] = periode.split("-").map(Number);
    const recordsBulanIni = attendanceRecords.filter(r => {
      if (!r.submitterKey || !r.submitterKey.includes(`:${crewName}`)) return false;
      const d = new Date(r.tanggal || Date.now());
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    });
    const totalTelat = recordsBulanIni.filter(r => r.status === "Terlambat").length;
    const totalLemburMenit = recordsBulanIni.reduce((s, r) => s + (r.overtimeStatus === "Dikonfirmasi" ? (r.overtimeMinutes || 0) : 0), 0);
    const potonganTelat = totalTelat * 25000;
    const tunjanganLembur = Math.round(totalLemburMenit / 60) * 20000;
    const gajiPokok = gajiPokokMap[crewName] || 0;
    const totalDiterima = gajiPokok - potonganTelat + tunjanganLembur;
    return { crewName, jabatan, outletName, periode, gajiPokok, totalTelat, potonganTelat, totalLemburMenit, tunjanganLembur, totalDiterima };
  }
  function exportSlipGajiPDF() {
    window.print();
  }

  const isZonedAssistant = isAssistant && ZONED_DIVISIONS.includes(myDivisionId);
  function inMyZone(outletName) {
    if (!isZonedAssistant) return true;
    const o = outlets.find(o => o.name === outletName);
    const zone = o?.zones?.[myDivisionId];
    if (!zone) return true;
    return zone === role;
  }

  const visibleTasks = isOwner ? tasks
    : isManagerTeam ? tasks.filter(t => t.division === myDivisionId && inMyZone(t.outlet))
    : isSupervisor ? tasks.filter(t => t.outlet === supervisorOutlet)
    : [];
  const pendingTaskCountMine = isSupervisor ? tasks.filter(t => t.outlet === supervisorOutlet && t.status !== "Selesai").length : 0;
  const visibleApprovals = isOwner ? approvals : isManagerTeam ? approvals.filter(a => a.division === myDivisionId) : [];

  const visibleReports = (isSupervisor
    ? reports.filter(r => r.outlet === supervisorOutlet)
    : isManagerTeam
      ? reports.filter(r => r.tujuan.includes(myDivisionId) && inMyZone(r.outlet) && (reportOutletFilter === "Semua Outlet" || r.outlet === reportOutletFilter))
      : isOwner
        ? (reportOutletFilter === "Semua Outlet" ? reports : reports.filter(r => r.outlet === reportOutletFilter))
        : []
  ).slice().sort((a, b) => {
    const aOver = isManagerTeam ? isOverdue(a, myDivisionId, slaHours) : a.tujuan.some(id => isOverdue(a, id, slaHours));
    const bOver = isManagerTeam ? isOverdue(b, myDivisionId, slaHours) : b.tujuan.some(id => isOverdue(b, id, slaHours));
    if (aOver !== bOver) return aOver ? -1 : 1;
    return hoursSince(b.submittedAt) - hoursSince(a.submittedAt) > 0 ? 1 : -1;
  });

  const pendingApprovalCount = approvals.filter(a => a.status === "Pending").length;
  const pendingLeaveLapanganCount = leaveRequests.filter(r => r.level === "lapangan" && r.status === "Menunggu Peninjauan").length;
  const pendingLeaveAtasCount = leaveRequests.filter(r => (r.level === "asisten" || r.level === "manager") && r.status === "Menunggu Peninjauan").length;
  const pendingOvertimeAutoCount = attendanceRecords.filter(a => a.overtimeStatus === "Menunggu Konfirmasi").length;
  const pendingOvertimeAjuanCount = overtimeRequests.filter(o => o.status === "Menunggu Peninjauan").length;
  const lateTaskCount = tasks.filter(t => t.status === "Terlambat").length;
  const runningTaskCount = tasks.filter(t => t.status === "Berjalan").length;
  const pendingReportCount = isManagerTeam
    ? reports.filter(r => r.tujuan.includes(myDivisionId) && inMyZone(r.outlet) && !r.reviewedBy[myDivisionId]).length
    : isOwner ? reports.filter(r => r.tujuan.some(t => !r.reviewedBy[t])).length : 0;

  // Skor Kepatuhan — rasio checklist diterima langsung (tanpa revisi) dibanding total submission
  function calcSkorKepatuhan(submitterKey) {
    const mine = crewChecklists.filter(c => c.submitterKey === submitterKey);
    if (mine.length === 0) return null;
    const diterima = mine.filter(c => c.status === "Diterima").length;
    return Math.round((diterima / mine.length) * 100);
  }
  const crewLeaderboard = crewChecklists.reduce((acc, c) => {
    if (!acc.find(x => x.key === c.submitterKey)) {
      const skor = calcSkorKepatuhan(c.submitterKey);
      if (skor !== null) acc.push({ key: c.submitterKey, name: c.submittedByLabel.split(" (")[0], outlet: c.outlet, skor });
    }
    return acc;
  }, []).sort((a, b) => b.skor - a.skor);

  const overdueReports = reports.filter(r => r.tujuan.some(t => isOverdue(r, t, slaHours)));
  const overdueCountOwner = overdueReports.length;
  const overdueCountMine = isManagerTeam ? reports.filter(r => isOverdue(r, myDivisionId, slaHours) && inMyZone(r.outlet)).length : 0;

  const isFinanceManager = isManager && myDivisionId === "keuangan";
  const canSubmitFinance = isSupervisor || (isManagerTeam && myDivisionId !== "keuangan");
  const canDecideFinanceAsKeuangan = isFinanceManager;
  const canDecideFinanceAsOwner = isOwner;
  const mySubmitterKey = isSupervisor ? `supervisor:${supervisorOutlet}` : isCrew ? `crew:${crewOutlet}:${crewName}` : role;
  const myChecklistSkor = isCrew ? calcSkorKepatuhan(mySubmitterKey) : null;
  const visibleFinanceRequests = (isOwner || isFinanceManager || (isAssistant && myDivisionId === "keuangan"))
    ? financeRequests
    : financeRequests.filter(f => f.submitterKey === mySubmitterKey);
  const pendingFinanceCount = financeRequests.filter(f => f.status === "Pending").length;
  const financeAwaitingOwnerCount = financeRequests.filter(f => f.status === "Menunggu Owner").length;

  const visibleSupervisorRequests = isOwner
    ? supervisorRequests
    : isManagerTeam
      ? supervisorRequests.filter(r => r.tujuanDivisi === myDivisionId && inMyZone(r.submittedOutlet))
      : isSupervisor
        ? supervisorRequests.filter(r => r.submitterKey === mySubmitterKey)
        : [];
  const pendingSupervisorReqMine = isManagerTeam
    ? supervisorRequests.filter(r => r.tujuanDivisi === myDivisionId && inMyZone(r.submittedOutlet) && r.status === "Pending").length
    : 0;
  const canDecideSupervisorReq = isManager;

  const isOperasionalTeam = isManagerTeam && myDivisionId === "operasional";
  const visibleCleanlinessReports = isOwner
    ? cleanlinessReports
    : isOperasionalTeam
      ? cleanlinessReports.filter(c => inMyZone(c.outlet))
      : isSupervisor
        ? cleanlinessReports.filter(c => c.outlet === supervisorOutlet)
        : [];
  const pendingCleanlinessCount = isOperasionalTeam ? cleanlinessReports.filter(c => !c.reviewed && inMyZone(c.outlet)).length : 0;
  const canReviewCleanliness = isOperasionalTeam;

  const isMarketingTeam = isManagerTeam && myDivisionId === "marketing";
  const canSeeZonePanel = isOwner || (isManagerTeam && ZONED_DIVISIONS.includes(myDivisionId));
  function canSeeZoneFor(divId) {
    return isOwner || (isManagerTeam && myDivisionId === divId);
  }
  function canEditZoneFor(divId) {
    return isOwner || (isManager && myDivisionId === divId);
  }
  const myZoneOutlets = isZonedAssistant ? outlets.filter(o => o.zones?.[myDivisionId] === role).map(o => o.name) : [];
  const canSeeContentCalendar = isOwner || isMarketingTeam;

  const canSeeManagerReports = isOwner || isManager;
  const visibleManagerReports = isOwner
    ? managerDailyReports
    : isManager
      ? managerDailyReports.filter(r => r.divisionId === myDivisionId)
      : [];
  const pendingManagerReportCount = isOwner ? managerDailyReports.filter(r => r.status === "Menunggu Peninjauan").length : 0;
  const canDecideManagerReport = isOwner;

  const isKeuanganAssistant = isAssistant && myDivisionId === "keuangan";
  const canSubmitKeuanganChecklist = isKeuanganAssistant;
  const canSeeKeuanganChecklist = isOwner || isFinanceManager || isKeuanganAssistant;
  const canReviewKeuanganChecklist = isOwner || isFinanceManager;
  const visibleKeuanganChecklists = (isOwner || isFinanceManager
    ? keuanganChecklists
    : keuanganChecklists.filter(c => c.submitterKey === role)
  ).filter(c => c.periode === keuanganChecklistPeriod && (keuanganChecklistOutletFilter === "Semua Outlet" || c.outlet === keuanganChecklistOutletFilter));
  const pendingKeuanganChecklistCount = (isOwner || isFinanceManager)
    ? keuanganChecklists.filter(c => c.status === "Menunggu Peninjauan").length
    : 0;

  const isOperasionalManager = isManager && myDivisionId === "operasional";
  const isOperasionalAssistant = isAssistant && myDivisionId === "operasional";
  const canSubmitOperasionalChecklist = isOperasionalAssistant;
  const canSeeOperasionalChecklist = isOwner || isOperasionalManager || isOperasionalAssistant;
  const canReviewOperasionalChecklist = isOwner || isOperasionalManager;
  const visibleOperasionalChecklists = (isOwner || isOperasionalManager
    ? operasionalChecklists
    : operasionalChecklists.filter(c => c.submitterKey === role)
  ).filter(c => c.periode === operasionalChecklistPeriod && (operasionalChecklistOutletFilter === "Semua Outlet" || c.outlet === operasionalChecklistOutletFilter));
  const pendingOperasionalChecklistCount = (isOwner || isOperasionalManager)
    ? operasionalChecklists.filter(c => c.status === "Menunggu Peninjauan").length
    : 0;

  const canAssignVisit = isOwner || isOperasionalManager;
  const canSeeVisits = isOwner || isOperasionalManager || isOperasionalAssistant;
  const visibleVisits = (isOwner || isOperasionalManager)
    ? outletVisits
    : outletVisits.filter(v => v.assignedToId === role);
  const pendingVisitReviewCount = (isOwner || isOperasionalManager)
    ? outletVisits.filter(v => v.status === "Selesai Dikunjungi").length
    : 0;
  const myPendingVisitCount = isOperasionalAssistant
    ? outletVisits.filter(v => v.assignedToId === role && v.status === "Ditugaskan").length
    : 0;

  const canSubmitSupervisorChecklist = isSupervisor;
  const canSeeSupervisorChecklist = isOwner || isOperasionalManager || isOperasionalAssistant || isSupervisor;
  function canReviewSupervisorChecklist(item) {
    return isOwner || isOperasionalManager || (isOperasionalAssistant && inMyZone(item.outlet));
  }
  const visibleSupervisorChecklists = (
    isOwner || isOperasionalManager
      ? supervisorChecklists
      : isOperasionalAssistant
        ? supervisorChecklists.filter(c => inMyZone(c.outlet))
        : isSupervisor
          ? supervisorChecklists.filter(c => c.submitterKey === mySubmitterKey)
          : []
  ).filter(c => c.periode === supervisorChecklistPeriod && (isSupervisor || supervisorChecklistOutletFilter === "Semua Outlet" || c.outlet === supervisorChecklistOutletFilter));
  const outletsBelumLaporHariIni = outlets.filter(o =>
    !supervisorChecklists.some(c => c.outlet === o.name && c.periode === "Harian")
  );
  const pendingSupervisorChecklistReviewCount = isOwner || isOperasionalManager
    ? supervisorChecklists.filter(c => c.status === "Menunggu Peninjauan").length
    : isOperasionalAssistant
      ? supervisorChecklists.filter(c => c.status === "Menunggu Peninjauan" && inMyZone(c.outlet)).length
      : 0;

  const isHrdManager = isManager && myDivisionId === "hrd";
  const canSubmitHrdChecklist = isHrdManager;
  const canSeeHrdChecklist = isOwner || isHrdManager;
  const canReviewHrdChecklist = isOwner;
  const visibleHrdChecklists = (isOwner || isHrdManager ? hrdChecklists : [])
    .filter(c => c.periode === hrdChecklistPeriod);
  const pendingHrdChecklistCount = isOwner ? hrdChecklists.filter(c => c.status === "Menunggu Peninjauan").length : 0;

  const isPembelanjaanManager = isManager && myDivisionId === "pembelanjaan";
  const isPembelanjaanAssistant = isAssistant && myDivisionId === "pembelanjaan";
  const canSubmitPembelanjaanChecklist = isPembelanjaanAssistant;
  const canSeePembelanjaanChecklist = isOwner || isPembelanjaanManager || isPembelanjaanAssistant;
  const canReviewPembelanjaanChecklist = isOwner || isPembelanjaanManager;
  const visiblePembelanjaanChecklists = (
    isOwner || isPembelanjaanManager
      ? pembelanjaanChecklists
      : isPembelanjaanAssistant
        ? pembelanjaanChecklists.filter(c => c.submitterKey === role)
        : []
  ).filter(c => c.periode === pembelanjaanChecklistPeriod);
  const pendingPembelanjaanChecklistCount = (isOwner || isPembelanjaanManager)
    ? pembelanjaanChecklists.filter(c => c.status === "Menunggu Peninjauan").length
    : 0;

  const canSubmitSupervisorPurchasingChecklist = isSupervisor;
  const canSeeSupervisorPurchasingChecklist = isOwner || isPembelanjaanManager || isPembelanjaanAssistant || isSupervisor;
  function canReviewSupervisorPurchasingChecklist(item) {
    return isOwner || isPembelanjaanManager || (isPembelanjaanAssistant && inMyZone(item.outlet));
  }
  const visibleSupervisorPurchasingChecklists = (
    isOwner || isPembelanjaanManager
      ? supervisorPurchasingChecklists
      : isPembelanjaanAssistant
        ? supervisorPurchasingChecklists.filter(c => inMyZone(c.outlet))
        : isSupervisor
          ? supervisorPurchasingChecklists.filter(c => c.submitterKey === mySubmitterKey)
          : []
  ).filter(c => c.periode === supervisorPurchasingChecklistPeriod && (isSupervisor || supervisorPurchasingChecklistOutletFilter === "Semua Outlet" || c.outlet === supervisorPurchasingChecklistOutletFilter));
  const pendingSupervisorPurchasingChecklistReviewCount = isOwner || isPembelanjaanManager
    ? supervisorPurchasingChecklists.filter(c => c.status === "Menunggu Peninjauan").length
    : isPembelanjaanAssistant
      ? supervisorPurchasingChecklists.filter(c => c.status === "Menunggu Peninjauan" && inMyZone(c.outlet)).length
      : 0;

  const isMarketingManager = isManager && myDivisionId === "marketing";
  const myMarketingRoleTitle = isMarketingManager
    ? currentDivision.roleTitle
    : (isAssistant && myDivisionId === "marketing") ? currentAssistant?.roleTitle : null;
  const canSubmitMarketingChecklist = isMarketingTeam;
  const canSeeMarketingChecklist = isOwner || isMarketingTeam;
  function canReviewMarketingChecklist(item) {
    return isOwner || (isMarketingManager && item.submitterKey !== role);
  }
  const visibleMarketingChecklists = (
    isOwner || isMarketingManager
      ? marketingChecklists
      : marketingChecklists.filter(c => c.submitterKey === role)
  ).filter(c => c.periode === marketingChecklistPeriod);
  const pendingMarketingChecklistCount = isOwner
    ? marketingChecklists.filter(c => c.status === "Menunggu Peninjauan").length
    : isMarketingManager
      ? marketingChecklists.filter(c => c.status === "Menunggu Peninjauan" && c.submitterKey !== role).length
      : 0;

  const MANAGER_CHECKLIST_DIVISIONS = ["operasional", "keuangan", "pembelanjaan", "hrd", "marketing"];
  const canSubmitManagerRoleChecklist = isManager && MANAGER_CHECKLIST_DIVISIONS.includes(myDivisionId);
  const canSeeManagerRoleChecklist = isOwner || isDirector || canSubmitManagerRoleChecklist;
  const visibleManagerRoleChecklists = (
    isOwner
      ? managerRoleChecklists
      : managerRoleChecklists.filter(c => c.divisionId === myDivisionId)
  ).filter(c => c.periode === managerRoleChecklistPeriod);
  const pendingManagerRoleChecklistCount = isOwner
    ? managerRoleChecklists.filter(c => c.status === "Menunggu Peninjauan").length
    : 0;

  const canSubmitRndChecklist = isRnd;
  const canSeeRndChecklist = isOwner || isOperasionalManager || isRnd;
  const canReviewRndChecklist = isOwner || isOperasionalManager;
  const visibleRndChecklists = (
    isOwner || isOperasionalManager
      ? rndChecklists
      : rndChecklists.filter(c => c.submitterKey === role)
  ).filter(c => c.periode === rndChecklistPeriod);
  const pendingRndChecklistCount = (isOwner || isOperasionalManager)
    ? rndChecklists.filter(c => c.status === "Menunggu Peninjauan").length
    : 0;

  const canSubmitCrewChecklist = isCrew;
  const canSeeCrewChecklist = isOwner || isOperasionalManager || isOperasionalAssistant || isHrdManager || isSupervisor || isCrew;
  function canReviewCrewChecklist(item) {
    if (isOwner || isOperasionalManager || isHrdManager) return true;
    if (isOperasionalAssistant) return inMyZone(item.outlet);
    if (isSupervisor) return item.outlet === supervisorOutlet;
    return false;
  }
  const visibleCrewChecklists = (
    isOwner || isOperasionalManager || isHrdManager
      ? crewChecklists
      : isOperasionalAssistant
        ? crewChecklists.filter(c => inMyZone(c.outlet))
        : isSupervisor
          ? crewChecklists.filter(c => c.outlet === supervisorOutlet)
          : isCrew
            ? crewChecklists.filter(c => c.submitterKey === mySubmitterKey)
            : []
  ).filter(c => c.periode === crewChecklistPeriod && (isCrew || crewChecklistOutletFilter === "Semua Outlet" || c.outlet === crewChecklistOutletFilter));
  const pendingCrewChecklistCount = isOwner || isOperasionalManager || isHrdManager
    ? crewChecklists.filter(c => c.status === "Menunggu Peninjauan").length
    : isOperasionalAssistant
      ? crewChecklists.filter(c => c.status === "Menunggu Peninjauan" && inMyZone(c.outlet)).length
      : isSupervisor
        ? crewChecklists.filter(c => c.status === "Menunggu Peninjauan" && c.outlet === supervisorOutlet).length
        : 0;

  const canSubmitWorkLocation = isAssistant || isMarketingManager;
  const canSeeWorkLocation = isOwner || isHrdManager || isManager || isAssistant;
  const canManageEmployees = isOwner || isHrdManager;
  const canEditBusinessKPI = isOwner || isHrdManager || isKeuanganAssistant || isOperasionalAssistant;
  function canReviewWorkLocation(item) {
    if (isOwner || isHrdManager) return true;
    if (isManager && myDivisionId === item.divisionId && item.submitterKey !== role) return true;
    return false;
  }
  const visibleWorkLocationLogs = (
    isOwner || isHrdManager
      ? workLocationLogs
      : isManager
        ? workLocationLogs.filter(l => l.divisionId === myDivisionId)
        : isAssistant || isMarketingManager
          ? workLocationLogs.filter(l => l.submitterKey === role)
          : []
  ).filter(l => isAssistant || isMarketingManager || workLocationDivisionFilter === "Semua Divisi" || l.divisionId === workLocationDivisionFilter);
  const pendingWorkLocationCount = isOwner || isHrdManager
    ? workLocationLogs.filter(l => l.status === "Menunggu Peninjauan").length
    : isManager
      ? workLocationLogs.filter(l => l.status === "Menunggu Peninjauan" && l.divisionId === myDivisionId && l.submitterKey !== role).length
      : 0;

  const canCreateContent = isManager && myDivisionId === "marketing";
  const contentCalendarFiltered = contentCalendar.filter(c => c.jenis === contentTypeFilter);
  function canEditContentStatus(item) {
    if (isManager && myDivisionId === "marketing") return true;
    if (isAssistant && myDivisionId === "marketing") return item.assignedTo === "all" || item.assignedTo === role;
    return false;
  }


  const chartData = outlets.map(o => ({ name: o.name.replace("Outlet ", "O"), Omzet: o.revenue }));
  const weeklyPerformance = computeWeeklyPerformance(outlets);
  const trafficData = aggregateTraffic(reports, outlets, trafficPeriod === "mingguan" ? 7 : 30)
    .filter(o => o.laporanCount > 0)
    .sort((a, b) => b.struk - a.struk);
  const trafficTotals = trafficData.reduce((acc, o) => ({ struk: acc.struk + o.struk, pengunjung: acc.pengunjung + o.pengunjung }), { struk: 0, pengunjung: 0 });

  function updateTaskStatus(id, status) {
    setTasks(ts => ts.map(t => t.id === id ? { ...t, status } : t));
    const t = tasks.find(t => t.id === id);
    addLog(`${personLabel} mengubah status "${t.title}" menjadi ${status}`);
  }

  function addTaskComment(taskId) {
    if (!commentDraft.trim()) return;
    setTaskComments(tc => ({
      ...tc,
      [taskId]: [...(tc[taskId] || []), { id: "cmt" + Date.now(), author: personLabel, text: commentDraft.trim(), time: new Date().toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) }],
    }));
    setCommentDraft("");
  }

  function addInitiative() {
    if (!initiativeDraftTitle.trim()) return;
    setInitiatives(is => [{
      id: "init" + Date.now(),
      title: initiativeDraftTitle.trim(),
      description: initiativeDraftDesc.trim(),
      category: initiativeDraftCategory,
      targetDate: initiativeDraftTarget,
      status: "Direncanakan",
      authorLabel: personLabel,
      authorDivisionId: isSupervisor ? "operasional" : isDirector ? myDirectorDivisionId : myDivisionId,
      createdAt: Date.now(),
    }, ...is]);
    addLog(`${personLabel} membuat inisiatif baru: "${initiativeDraftTitle.trim()}"`);
    setInitiativeDraftTitle(""); setInitiativeDraftDesc(""); setInitiativeDraftTarget(""); setInitiativeDraftCategory("Efisiensi Operasional");
    setShowInitiativeForm(false);
  }
  function updateInitiativeStatus(id, status) {
    setInitiatives(is => is.map(i => i.id === id ? { ...i, status } : i));
  }

  function addTask(newTask) {
    setTasks(ts => [{ id: "t" + Date.now(), status: "Belum Mulai", ...newTask }, ...ts]);
    const outletNote = newTask.outlet && newTask.outlet !== "Semua Outlet" ? ` untuk ${newTask.outlet}` : "";
    addLog(`${personLabel} menambahkan tugas baru${outletNote} (${divisionMap[newTask.division].name}): "${newTask.title}"`);
    setShowTaskForm(false);
    setShowSupervisorTaskForm(false);
  }

  function addApproval(newApproval) {
    setApprovals(as => [{ id: "a" + Date.now(), status: "Pending", date: "Hari ini", division: myDivisionId, ...newApproval }, ...as]);
    addLog(`${personLabel} mengajukan ${newApproval.type}: "${newApproval.detail}"`);
    setShowApprovalForm(false);
  }

  function decideApproval(id, decision, reason) {
    setApprovals(as => as.map(a => a.id === id ? { ...a, status: decision, rejectReason: decision === "Ditolak" ? (reason || "") : undefined } : a));
    const a = approvals.find(a => a.id === id);
    addLog(`Owner ${decision === "Disetujui" ? "menyetujui" : "menolak"} ${a.type} dari ${divisionMap[a.division].name}${decision === "Ditolak" && reason ? ` — alasan: ${reason}` : ""}`);
  }

  function addReport(newReport) {
    setReports(rs => [{
      id: "r" + Date.now(),
      outlet: supervisorOutlet,
      tanggal: "Hari ini",
      reviewedBy: Object.fromEntries(divisions.map(d => [d.id, false])),
      feedback: [],
      ...newReport,
    }, ...rs]);
    const tujuanNames = newReport.tujuan.map(id => divisionMap[id].name).join(", ");
    addLog(`Supervisor ${outletBySupervisorName(outlets, supervisorOutlet)?.supervisor} (${supervisorOutlet}) mengirim laporan kerja ke: ${tujuanNames}`);
    setShowReportForm(false);
  }

  function markReviewed(reportId, note) {
    setReports(rs => rs.map(r => r.id === reportId
      ? {
          ...r,
          reviewedBy: { ...r.reviewedBy, [myDivisionId]: true },
          feedback: note ? [...r.feedback, { division: myDivisionId, by: personLabel, text: note, time: fmtNow() }] : r.feedback,
        }
      : r));
    const r = reports.find(r => r.id === reportId);
    addLog(`${personLabel} menandai laporan ${r.outlet} (${r.tanggal}) sudah ditinjau`);
  }

  function addOutlet(newOutlet) {
    setOutlets(os => [...os, {
      id: "outlet-" + Date.now(),
      name: newOutlet.name,
      businessUnit: newOutlet.businessUnit || "Kopi Tekun",
      region: newOutlet.region,
      supervisor: newOutlet.supervisor,
      status: "Baik",
      revenue: 45,
      zones: {},
    }]);
    addLog(`${personLabel} membuka outlet baru: ${newOutlet.name} (${newOutlet.businessUnit || "Kopi Tekun"} — ${newOutlet.region}), supervisor ${newOutlet.supervisor}`);
    setShowAddOutletForm(false);
  }

  function removeOutlet(outletId) {
    const o = outlets.find(x => x.id === outletId);
    if (!o) return;
    setOutlets(os => os.filter(x => x.id !== outletId));
    addLog(`${personLabel} menutup outlet: ${o.name} (${o.businessUnit})`);
  }

  function setOutletZone(outletName, divisionId, assistantId) {
    setOutlets(os => os.map(o => o.name === outletName ? { ...o, zones: { ...o.zones, [divisionId]: assistantId || null } } : o));
    const label = assistantId ? assistants.find(a => a.id === assistantId)?.name : "Belum ditentukan";
    addLog(`${personLabel} mengatur zona ${divisionMap[divisionId].name} untuk ${outletName} menjadi: ${label}`);
  }

  function addDirector(newDirector) {
    const id = "direktur:" + Date.now();
    setDirectors(ds => [...ds, {
      id,
      name: newDirector.name,
      titleShort: newDirector.titleShort || "Direktur",
      titleFull: newDirector.titleFull || "Direktur",
      fungsiUtama: newDirector.fungsiUtama || "-",
      tanggungJawab: [],
    }]);
    addLog(`${personLabel} mengangkat Direktur baru: ${newDirector.name} (${newDirector.titleShort || "Direktur"})`);
    setShowAddDirectorForm(false);
  }

  function updateDirectorData(id, updates) {
    setDirectors(ds => ds.map(d => d.id === id ? { ...d, ...updates } : d));
    addLog(`${personLabel} memperbarui data Direktur: ${updates.name || directors.find(d => d.id === id)?.name}`);
  }

  function updateCeo(newName) {
    if (!newName || !newName.trim()) return;
    setCeo(c => ({ ...c, name: newName.trim() }));
    addLog(`${personLabel} memperbarui nama CEO menjadi ${newName.trim()}`);
  }

  function removeDirector(id) {
    const d = directors.find(d => d.id === id);
    setDirectors(ds => ds.filter(x => x.id !== id));
    addLog(`${personLabel} mencabut jabatan Direktur: ${d?.name} (${d?.titleShort})`);
  }

  function addDivision(newDivision) {
    const id = slugify(newDivision.name);
    const color = NEW_DIVISION_COLORS[divisions.length % NEW_DIVISION_COLORS.length];
    setDivisions(ds => [...ds, {
      id, name: newDivision.name, managerName: newDivision.managerName,
      lead: `Manager ${newDivision.name}`, color, Icon: Briefcase,
    }]);
    addLog(`${personLabel} membuka divisi baru "${newDivision.name}" dengan Manager: ${newDivision.managerName}`);
    setShowAddDivisionForm(false);
  }

  function addAssistant(newAssistant) {
    setAssistants(as => [...as, {
      id: "asst:" + newAssistant.divisionId + ":" + Date.now(),
      divisionId: newAssistant.divisionId,
      name: newAssistant.name,
      roleTitle: newAssistant.roleTitle || null,
      taskDesc: newAssistant.taskDesc || null,
    }]);
    addLog(`Owner menambahkan Assistant Manager baru: ${newAssistant.name}${newAssistant.roleTitle ? ` (${newAssistant.roleTitle})` : ""} untuk divisi ${divisionMap[newAssistant.divisionId].name}`);
    setShowAddAssistantForm(false);
  }

  // ---------- Kelola Data Pekerja (HRD / Direksi / Owner) ----------
  function updateManagerName(divisionId, newName) {
    if (!newName || !newName.trim()) return;
    setDivisions(ds => ds.map(d => d.id === divisionId ? { ...d, managerName: newName.trim() } : d));
    addLog(`${personLabel} mengubah nama Manager ${divisionMap[divisionId].name} menjadi ${newName.trim()}`);
  }

  function updateAssistantData(id, updates) {
    setAssistants(as => as.map(a => a.id === id ? { ...a, ...updates } : a));
    addLog(`${personLabel} memperbarui data Assistant Manager: ${updates.name || assistants.find(a => a.id === id)?.name}`);
  }

  function removeAssistant(id) {
    const a = assistants.find(a => a.id === id);
    setAssistants(as => as.filter(x => x.id !== id));
    addLog(`${personLabel} menghapus Assistant Manager: ${a?.name} (${divisionMap[a?.divisionId]?.name})`);
  }

  function updateOutletSupervisor(outletName, newName) {
    if (!newName || !newName.trim()) return;
    setOutlets(os => os.map(o => o.name === outletName ? { ...o, supervisor: newName.trim() } : o));
    addLog(`${personLabel} mengubah Supervisor ${outletName} menjadi ${newName.trim()}`);
  }

  function updateOutletPhone(outletName, newPhone) {
    setOutlets(os => os.map(o => o.name === outletName ? { ...o, noHp: newPhone.trim() } : o));
    addLog(`${personLabel} memperbarui nomor WA Supervisor ${outletName}`);
  }

  function addCrewMember(outletName, name, jabatan) {
    if (!name || !name.trim()) return;
    setCrewRoster(cr => ({
      ...cr,
      [outletName]: [...(cr[outletName] || []), { name: name.trim(), jabatan: jabatan || "Crew" }],
    }));
    setOutlets(os => os.map(o => o.name === outletName ? { ...o, crewCount: (o.crewCount || 1) + 1 } : o));
    addLog(`${personLabel} menambahkan pekerja baru di ${outletName}: ${name.trim()} (${jabatan || "Crew"})`);
    setShowOnboardingFor({ name: name.trim(), jabatan: jabatan || "Crew", outletName });
  }

  function updateCrewMember(outletName, index, updates) {
    setCrewRoster(cr => ({
      ...cr,
      [outletName]: (cr[outletName] || []).map((p, i) => i === index ? { ...p, ...updates } : p),
    }));
    addLog(`${personLabel} memperbarui data pekerja di ${outletName}`);
  }

  function removeCrewMember(outletName, index) {
    const removed = crewRoster[outletName]?.[index];
    setCrewRoster(cr => ({
      ...cr,
      [outletName]: (cr[outletName] || []).filter((_, i) => i !== index),
    }));
    setOutlets(os => os.map(o => o.name === outletName ? { ...o, crewCount: Math.max(1, (o.crewCount || 1) - 1) } : o));
    addLog(`${personLabel} menghapus pekerja di ${outletName}: ${removed?.name || "-"}`);
  }

  function updateBusinessKPI(periode, updates) {
    setBusinessKPI(k => ({ ...k, [periode]: { ...k[periode], ...updates } }));
    addLog(`${personLabel} memperbarui data Insight Bisnis (${periode}) secara manual`);
    setShowKpiEditForm(null);
  }

  function connectPos(provider) {
    setPosSyncing(true);
    setTimeout(() => {
      setPosProvider(provider);
      setDataSourceMode("pos");
      setPosLastSync(0);
      setPosSyncing(false);
      setShowConnectPosModal(false);
      addLog(`${personLabel} menghubungkan sumber data Insight Bisnis ke ${provider}`);
    }, 1400);
  }

  function syncPosNow() {
    setPosSyncing(true);
    setTimeout(() => {
      setPosLastSync(0);
      setPosSyncing(false);
      addLog(`Sinkronisasi data dari ${posProvider} berhasil (dipicu oleh ${personLabel})`);
    }, 900);
  }

  function disconnectPos() {
    setDataSourceMode("manual");
    setPosProvider(null);
    setPosLastSync(null);
    addLog(`${personLabel} memutuskan koneksi POS, kembali ke input data manual`);
  }

  function addFinanceRequest(newReq) {
    setFinanceRequests(fs => [{
      id: "f" + Date.now(),
      submitterKey: mySubmitterKey,
      submittedByLabel: personLabel,
      submittedContext: isSupervisor ? supervisorOutlet : currentDivision?.name,
      status: "Pending",
      date: "Hari ini",
      ...newReq,
    }, ...fs]);
    addLog(`${personLabel} mengajukan ${newReq.type} ke Manager Keuangan: "${newReq.detail}"`);
    setShowFinanceForm(false);
  }

  function decideFinanceAsKeuangan(id, decision) {
    setFinanceRequests(fs => fs.map(f => f.id === id
      ? { ...f, status: decision === "Disetujui" ? "Menunggu Owner" : "Ditolak" }
      : f));
    const f = financeRequests.find(f => f.id === id);
    addLog(`Manager Keuangan ${decision === "Disetujui" ? "menyetujui (diteruskan ke Owner)" : "menolak"} ${f.type} dari ${f.submittedByLabel}`);
  }

  function decideFinanceAsOwner(id, decision) {
    setFinanceRequests(fs => fs.map(f => f.id === id ? { ...f, status: decision } : f));
    const f = financeRequests.find(f => f.id === id);
    addLog(`Owner ${decision === "Disetujui" ? "menyetujui" : "menolak"} ${f.type} dari ${f.submittedByLabel} (sudah disetujui Manager Keuangan)`);
  }

  function addSupervisorRequest(newReq) {
    setSupervisorRequests(rs => [{
      id: "sr" + Date.now(),
      submitterKey: mySubmitterKey,
      submittedByLabel: personLabel,
      submittedOutlet: supervisorOutlet,
      status: "Pending",
      date: "Hari ini",
      ...newReq,
    }, ...rs]);
    addLog(`${personLabel} mengajukan ${newReq.type} ke ${divisionMap[newReq.tujuanDivisi].managerName} (${divisionMap[newReq.tujuanDivisi].lead}): "${newReq.detail}"`);
    setShowSupervisorRequestForm(false);
  }

  function decideSupervisorRequest(id, decision) {
    setSupervisorRequests(rs => rs.map(r => r.id === id ? { ...r, status: decision } : r));
    const r = supervisorRequests.find(r => r.id === id);
    addLog(`${personLabel} ${decision === "Disetujui" ? "menyetujui" : "menolak"} ${r.type} dari ${r.submittedByLabel}`);
  }

  function addCleanlinessReport(newReport) {
    setCleanlinessReports(cs => [{
      id: "cl" + Date.now(),
      outlet: supervisorOutlet,
      date: "Hari ini",
      submittedByLabel: personLabel,
      reviewed: false, reviewedByLabel: null, reviewNote: null,
      ...newReport,
    }, ...cs]);
    addLog(`${personLabel} mengirim laporan operasional outlet shift ${newReport.shift} untuk ${supervisorOutlet} ke Manager Operasional`);
    setShowCleanlinessForm(false);
  }

  function reviewCleanliness(id, note) {
    setCleanlinessReports(cs => cs.map(c => c.id === id
      ? { ...c, reviewed: true, reviewedByLabel: personLabel, reviewNote: note || null }
      : c));
    const c = cleanlinessReports.find(c => c.id === id);
    addLog(`${personLabel} meninjau laporan operasional outlet shift ${c.shift} — ${c.outlet}`);
  }

  function addContentItem(newItem) {
    setContentCalendar(cs => [{ id: "cc" + Date.now(), createdByLabel: personLabel, status: "Belum Mulai", ...newItem }, ...cs]);
    const assigneeLabel = newItem.assignedTo === "all" ? "semua asisten" : assistants.find(a => a.id === newItem.assignedTo)?.name || "asisten";
    addLog(`${personLabel} menugaskan konten kalender ${newItem.jenis} kepada ${assigneeLabel}: "${newItem.judul}"`);
    setShowContentForm(false);
  }

  function updateContentStatus(id, status) {
    setContentCalendar(cs => cs.map(c => c.id === id ? { ...c, status } : c));
    const c = contentCalendar.find(c => c.id === id);
    addLog(`${personLabel} mengubah status konten "${c.judul}" menjadi ${status}`);
  }

  function addManagerDailyReport(newReport) {
    setManagerDailyReports(rs => [{
      id: "md" + Date.now(),
      divisionId: myDivisionId,
      managerLabel: personLabel,
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newReport,
    }, ...rs]);
    addLog(`${personLabel} mengirim laporan kerja harian ke Direktur & Owner`);
    setShowManagerReportForm(false);
  }

  function decideManagerReport(id, decision, note) {
    setManagerDailyReports(rs => rs.map(r => r.id === id
      ? { ...r, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : r));
    const r = managerDailyReports.find(r => r.id === id);
    addLog(`${personLabel} menandai laporan harian ${r.managerLabel} (${r.tanggal}) sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function addKeuanganChecklist(newChecklist) {
    setKeuanganChecklists(cs => [{
      id: "kc" + Date.now(),
      submitterKey: role,
      submittedByLabel: personLabel,
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newChecklist,
    }, ...cs]);
    addLog(`${personLabel} mengirim checklist tugas ${newChecklist.periode.toLowerCase()} untuk ${newChecklist.outlet} ke Manager Keuangan, Direktur & Owner`);
    setShowKeuanganChecklistForm(false);
  }

  function decideKeuanganChecklist(id, decision, note) {
    setKeuanganChecklists(cs => cs.map(c => c.id === id
      ? { ...c, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : c));
    const c = keuanganChecklists.find(c => c.id === id);
    addLog(`${personLabel} menandai checklist ${c.periode.toLowerCase()} ${c.submittedByLabel} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function addOperasionalChecklist(newChecklist) {
    setOperasionalChecklists(cs => [{
      id: "oc" + Date.now(),
      submitterKey: role,
      submittedByLabel: personLabel,
      businessUnit: currentAssistant?.businessUnit || "Kopi Tekun",
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newChecklist,
    }, ...cs]);
    addLog(`${personLabel} mengirim checklist tugas ${newChecklist.periode.toLowerCase()} untuk ${newChecklist.outlet} ke Manager Operasional, Direktur & Owner`);
    setShowOperasionalChecklistForm(false);
  }

  function decideOperasionalChecklist(id, decision, note) {
    setOperasionalChecklists(cs => cs.map(c => c.id === id
      ? { ...c, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : c));
    const c = operasionalChecklists.find(c => c.id === id);
    addLog(`${personLabel} menandai checklist ${c.periode.toLowerCase()} ${c.submittedByLabel} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function assignVisit(newVisit) {
    setOutletVisits(vs => [{
      id: "ov" + Date.now(),
      assignedByLabel: personLabel,
      status: "Ditugaskan",
      laporanKunjungan: null,
      reviewedByLabel: null, reviewNote: null,
      ...newVisit,
    }, ...vs]);
    addLog(`${personLabel} menugaskan kunjungan ${newVisit.outlet} (${newVisit.bulan}) kepada ${newVisit.assignedToLabel}`);
    setShowAssignVisitForm(false);
  }

  function submitVisitReport(id, laporan) {
    setOutletVisits(vs => vs.map(v => v.id === id
      ? { ...v, status: "Selesai Dikunjungi", laporanKunjungan: laporan, reviewedByLabel: null, reviewNote: null }
      : v));
    const v = outletVisits.find(v => v.id === id);
    addLog(`${personLabel} melaporkan kunjungan ke ${v.outlet} (${v.bulan})`);
    setShowVisitReportFormFor(null);
  }

  function decideVisitReview(id, decision, note) {
    setOutletVisits(vs => vs.map(v => v.id === id
      ? { ...v, status: decision === "Diterima" ? "Diterima" : "Ditugaskan", reviewedByLabel: personLabel, reviewNote: note || null }
      : v));
    const v = outletVisits.find(v => v.id === id);
    addLog(`${personLabel} menandai laporan kunjungan ${v.outlet} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function addSupervisorChecklist(newChecklist) {
    setSupervisorChecklists(cs => [{
      id: "sc" + Date.now(),
      submitterKey: mySubmitterKey,
      submittedByLabel: personLabel,
      businessUnit: outletBySupervisorName(outlets, supervisorOutlet)?.businessUnit || "Kopi Tekun",
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newChecklist,
    }, ...cs]);
    addLog(`${personLabel} mengirim checklist tugas ${newChecklist.periode.toLowerCase()} ke Asisten Manager Operasional`);
    setShowSupervisorChecklistForm(false);
  }

  function decideSupervisorChecklist(id, decision, note) {
    setSupervisorChecklists(cs => cs.map(c => c.id === id
      ? { ...c, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : c));
    const c = supervisorChecklists.find(c => c.id === id);
    addLog(`${personLabel} menandai checklist ${c.periode.toLowerCase()} ${c.submittedByLabel} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function addHrdChecklist(newChecklist) {
    setHrdChecklists(cs => [{
      id: "hc" + Date.now(),
      submitterKey: "hrd",
      submittedByLabel: personLabel,
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newChecklist,
    }, ...cs]);
    addLog(`${personLabel} mengirim checklist tugas ${newChecklist.periode.toLowerCase()} ke Direksi & Owner`);
    setShowHrdChecklistForm(false);
  }

  function decideHrdChecklist(id, decision, note) {
    setHrdChecklists(cs => cs.map(c => c.id === id
      ? { ...c, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : c));
    const c = hrdChecklists.find(c => c.id === id);
    addLog(`${personLabel} menandai checklist HRD ${c.periode.toLowerCase()} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function addPembelanjaanChecklist(newChecklist) {
    setPembelanjaanChecklists(cs => [{
      id: "pc" + Date.now(),
      submitterKey: role,
      submittedByLabel: personLabel,
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newChecklist,
    }, ...cs]);
    addLog(`${personLabel} mengirim checklist tugas ${newChecklist.periode.toLowerCase()} ke Manager Pembelanjaan, Direksi & Owner`);
    setShowPembelanjaanChecklistForm(false);
  }

  function decidePembelanjaanChecklist(id, decision, note) {
    setPembelanjaanChecklists(cs => cs.map(c => c.id === id
      ? { ...c, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : c));
    const c = pembelanjaanChecklists.find(c => c.id === id);
    addLog(`${personLabel} menandai checklist ${c.periode.toLowerCase()} ${c.submittedByLabel} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function addSupervisorPurchasingChecklist(newChecklist) {
    setSupervisorPurchasingChecklists(cs => [{
      id: "spc" + Date.now(),
      submitterKey: mySubmitterKey,
      submittedByLabel: personLabel,
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newChecklist,
    }, ...cs]);
    addLog(`${personLabel} mengirim checklist tugas ${newChecklist.periode.toLowerCase()} ke Asisten Manager Pembelanjaan`);
    setShowSupervisorPurchasingChecklistForm(false);
  }

  function decideSupervisorPurchasingChecklist(id, decision, note) {
    setSupervisorPurchasingChecklists(cs => cs.map(c => c.id === id
      ? { ...c, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : c));
    const c = supervisorPurchasingChecklists.find(c => c.id === id);
    addLog(`${personLabel} menandai checklist ${c.periode.toLowerCase()} ${c.submittedByLabel} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function addMarketingChecklist(newChecklist) {
    setMarketingChecklists(cs => [{
      id: "mc" + Date.now(),
      submitterKey: role,
      submittedByLabel: personLabel,
      roleTitle: myMarketingRoleTitle,
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newChecklist,
    }, ...cs]);
    addLog(`${personLabel} mengirim checklist tugas ${newChecklist.periode.toLowerCase()} (${myMarketingRoleTitle}) ke Manager Marketing/Direksi & Owner`);
    setShowMarketingChecklistForm(false);
  }

  function decideMarketingChecklist(id, decision, note) {
    setMarketingChecklists(cs => cs.map(c => c.id === id
      ? { ...c, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : c));
    const c = marketingChecklists.find(c => c.id === id);
    addLog(`${personLabel} menandai checklist ${c.periode.toLowerCase()} ${c.submittedByLabel} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function addManagerRoleChecklist(newChecklist) {
    setManagerRoleChecklists(cs => [{
      id: "mrc" + Date.now(),
      divisionId: myDivisionId,
      submitterKey: role,
      submittedByLabel: personLabel,
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newChecklist,
    }, ...cs]);
    addLog(`${personLabel} mengirim checklist tugas ${newChecklist.periode.toLowerCase()} ke Direksi & Owner`);
    setShowManagerRoleChecklistForm(false);
  }

  function decideManagerRoleChecklist(id, decision, note) {
    setManagerRoleChecklists(cs => cs.map(c => c.id === id
      ? { ...c, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : c));
    const c = managerRoleChecklists.find(c => c.id === id);
    addLog(`${personLabel} menandai checklist ${c.periode.toLowerCase()} ${c.submittedByLabel} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function addRndChecklist(newChecklist) {
    setRndChecklists(cs => [{
      id: "rc" + Date.now(),
      submitterKey: role,
      submittedByLabel: personLabel,
      businessUnit: currentRnd?.businessUnit || "Kopi Tekun",
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newChecklist,
    }, ...cs]);
    addLog(`${personLabel} mengirim checklist tugas ${newChecklist.periode.toLowerCase()} ke Manager Operasional & Owner`);
    setShowRndChecklistForm(false);
  }

  function decideRndChecklist(id, decision, note) {
    setRndChecklists(cs => cs.map(c => c.id === id
      ? { ...c, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : c));
    const c = rndChecklists.find(c => c.id === id);
    addLog(`${personLabel} menandai checklist ${c.periode.toLowerCase()} ${c.submittedByLabel} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function addCrewChecklist(newChecklist) {
    setCrewChecklists(cs => [{
      id: "crc" + Date.now(),
      submitterKey: mySubmitterKey,
      submittedByLabel: `${crewName} (Crew ${crewOutlet})`,
      outlet: crewOutlet,
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newChecklist,
    }, ...cs]);
    addLog(`${crewName} (Crew ${crewOutlet}) mengirim checklist tugas ${newChecklist.periode.toLowerCase()} ke Supervisor, Manager Area Operasional & HRD`);
    setShowCrewChecklistForm(false);
  }

  function getLocationSafe() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) { resolve(null); return; }
      const timer = setTimeout(() => resolve(null), 3000);
      navigator.geolocation.getCurrentPosition(
        (pos) => { clearTimeout(timer); resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }); },
        () => { clearTimeout(timer); resolve(null); },
        { timeout: 3000 }
      );
    });
  }

  async function clockIn(photo) {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const coords = await getLocationSafe();
    const [startH, startM] = SHIFT_START_TIME.split(":").map(Number);
    const lateMinutes = Math.max(0, (now.getHours() * 60 + now.getMinutes()) - (startH * 60 + startM));
    const myOutlet = isSupervisor ? supervisorOutlet : crewOutlet;
    setAttendanceRecords(rs => [{
      id: "att" + Date.now(),
      submitterKey: mySubmitterKey,
      submittedByLabel: personLabel,
      outlet: myOutlet,
      tanggal: "Hari ini",
      clockIn: { time: timeStr, photo, ...(coords || {}) },
      clockOut: null,
      status: lateMinutes > 0 ? "Terlambat" : "Tepat Waktu",
      lateMinutes,
    }, ...rs]);
    addLog(`${personLabel} absen masuk jam ${timeStr}${lateMinutes > 0 ? ` (terlambat ${lateMinutes} menit)` : ""}`);
    setShowClockInCapture(false);
    setClockInPhoto(null);
  }

  function clockOut(photo) {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const [endH, endM] = SHIFT_END_TIME.split(":").map(Number);
    const overtimeMinutes = Math.max(0, (now.getHours() * 60 + now.getMinutes()) - (endH * 60 + endM));
    setAttendanceRecords(rs => rs.map(r =>
      (r.submitterKey === mySubmitterKey && !r.clockOut) ? {
        ...r, clockOut: { time: timeStr, photo },
        overtimeMinutes, overtimeStatus: overtimeMinutes > 0 ? "Menunggu Konfirmasi" : null,
      } : r
    ));
    addLog(`${personLabel} absen pulang jam ${timeStr}${overtimeMinutes > 0 ? ` (berpotensi lembur ${overtimeMinutes} menit)` : ""}`);
    setShowClockOutCapture(false);
    setClockInPhoto(null);
  }

  function decideOvertime(attendanceId, decision) {
    const r = attendanceRecords.find(x => x.id === attendanceId);
    setAttendanceRecords(rs => rs.map(x => x.id === attendanceId ? { ...x, overtimeStatus: decision } : x));
    addLog(`${personLabel} ${decision === "Dikonfirmasi" ? "mengonfirmasi" : "menolak"} lembur ${r?.submittedByLabel} (${r?.overtimeMinutes} menit)`);
  }

  function canDecideOvertime() {
    return hasFullAccess || isHrdManager || isOperasionalManager;
  }

  function addOvertimeRequest(newRequest) {
    setOvertimeRequests(os => [{
      id: "ot" + Date.now(),
      submitterKey: mySubmitterKey,
      submittedByLabel: personLabel,
      divisionId: myDivisionId,
      status: "Menunggu Peninjauan", reviewedByLabel: null, reviewNote: null,
      ...newRequest,
    }, ...os]);
    addLog(`${personLabel} mengajukan lembur (${newRequest.jamMulai}–${newRequest.jamSelesai}): ${newRequest.alasan}`);
    setShowOvertimeForm(false);
  }

  function decideOvertimeRequest(id, decision) {
    const o = overtimeRequests.find(x => x.id === id);
    setOvertimeRequests(os => os.map(x => x.id === id ? { ...x, status: decision, reviewedByLabel: personLabel } : x));
    addLog(`${personLabel} ${decision === "Disetujui" ? "menyetujui" : "menolak"} lembur ${o?.submittedByLabel} (${o?.jamMulai}–${o?.jamSelesai})`);
  }

  function canApproveOvertimeRequest(o) {
    if (hasFullAccess) return true;
    return isManager && myDivisionId === o.divisionId;
  }

  function addLeaveRequest(newRequest) {
    const myOutlet = isSupervisor ? supervisorOutlet : isCrew ? crewOutlet : null;
    const level = (isCrew || isSupervisor) ? "lapangan" : isAssistant ? "asisten" : isManager ? "manager" : "lain";
    setLeaveRequests(rs => [{
      id: "lv" + Date.now(),
      submitterKey: mySubmitterKey,
      submittedByLabel: personLabel,
      outlet: myOutlet,
      divisionId: myDivisionId,
      level,
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newRequest,
    }, ...rs]);
    addLog(`${personLabel} mengajukan ${newRequest.jenis.toLowerCase()} (${newRequest.tanggalMulai}${newRequest.tanggalMulai !== newRequest.tanggalSelesai ? ` – ${newRequest.tanggalSelesai}` : ""})`);
    setShowLeaveForm(false);
  }

  function decideLeaveRequest(id, decision, note) {
    setLeaveRequests(rs => rs.map(r => r.id === id ? { ...r, status: decision, reviewedByLabel: personLabel, reviewNote: note || null } : r));
    const r = leaveRequests.find(x => x.id === id);
    addLog(`${personLabel} ${decision === "Disetujui" ? "menyetujui" : "menolak"} pengajuan ${r?.jenis?.toLowerCase()} dari ${r?.submittedByLabel}`);
  }

  function decideCrewChecklist(id, decision, note) {
    setCrewChecklists(cs => cs.map(c => c.id === id
      ? { ...c, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : c));
    const c = crewChecklists.find(c => c.id === id);
    addLog(`${personLabel} menandai checklist ${c.periode.toLowerCase()} ${c.submittedByLabel} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function addWorkLocationLog(newLog) {
    setWorkLocationLogs(ls => [{
      id: "wl" + Date.now(),
      submitterKey: role,
      submittedByLabel: personLabel,
      divisionId: myDivisionId,
      tanggal: "Hari ini",
      status: "Menunggu Peninjauan",
      reviewedByLabel: null, reviewNote: null,
      ...newLog,
    }, ...ls]);
    addLog(`${personLabel} check-in kerja hari ini: ${newLog.lokasiKerja}${newLog.outletDikunjungi ? ` (${newLog.outletDikunjungi})` : ""}`);
    setShowWorkLocationForm(false);
  }

  function decideWorkLocationLog(id, decision, note) {
    setWorkLocationLogs(ls => ls.map(l => l.id === id
      ? { ...l, status: decision, reviewedByLabel: personLabel, reviewNote: note || null }
      : l));
    const l = workLocationLogs.find(l => l.id === id);
    addLog(`${personLabel} menandai check-in kerja ${l.submittedByLabel} sebagai ${decision}${note ? `: "${note}"` : ""}`);
  }

  function saveChecklistTemplate(newTemplate) {
    const { kind, key } = showTemplateEditorFor;
    switch (kind) {
      case "keuangan": setKeuanganChecklistTemplates(newTemplate); break;
      case "operasional": setOperasionalChecklistTemplatesByUnit(t => ({ ...t, [key]: newTemplate })); break;
      case "supervisor": setSupervisorChecklistTemplatesByUnit(t => ({ ...t, [key]: newTemplate })); break;
      case "hrd": setHrdChecklistTemplates(newTemplate); break;
      case "pembelanjaan": setPembelanjaanChecklistTemplates(newTemplate); break;
      case "supervisorPurchasing": setSupervisorPurchasingChecklistTemplates(newTemplate); break;
      case "marketing": setMarketingChecklistTemplatesByRole(t => ({ ...t, [key]: newTemplate })); break;
      case "managerRole": setManagerChecklistTemplatesByDivision(t => ({ ...t, [key]: newTemplate })); break;
      case "rnd": setRndChecklistTemplatesByUnit(t => ({ ...t, [key]: newTemplate })); break;
      case "crew": setCrewChecklistTemplates(newTemplate); break;
      default: break;
    }
    addLog(`${personLabel} memperbarui checklist tugas: ${showTemplateEditorFor.title}`);
    setShowTemplateEditorFor(null);
  }

  // ---------- Chat Tim ----------
  const myChatKey = mySubmitterKey;
  const peopleDirectory = [
    { key: "owner", label: "Owner", sub: "Owner" },
    ...(ceo ? [{ key: "ceo", label: `${ceo.name} (CEO)`, sub: ceo.titleFull }] : []),
    ...directors.map(d => ({ key: d.id, label: `${d.name} (${d.titleShort})`, sub: d.titleFull })),
    ...divisions.map(d => ({ key: d.id, label: `${d.managerName} (${d.lead})`, sub: d.name })),
    ...assistants.map(a => ({ key: a.id, label: `${a.name} (Asisten ${divisionMap[a.divisionId]?.name || ""})`, sub: divisionMap[a.divisionId]?.name || "" })),
    ...rnd.map(r => ({ key: r.id, label: `${r.name} (${r.roleTitle})`, sub: r.businessUnit })),
    ...outlets.map(o => ({ key: `supervisor:${o.name}`, label: `${o.supervisor} (Supervisor ${o.name})`, sub: o.businessUnit || "Outlet" })),
  ].filter(p => p.key !== myChatKey);

  const autoGroups = [
    { id: "grp-all", type: "group", name: "Semua Tim Manajemen", memberKeys: ["owner", ...(ceo ? ["ceo"] : []), ...directors.map(d => d.id), ...divisions.map(d => d.id)] },
    ...divisions.map(d => ({
      id: `grp-${d.id}`, type: "group", name: `Tim ${d.name}`,
      memberKeys: ["owner", ...directors.map(dir => dir.id), d.id, ...assistantsByDivision(assistants, d.id).map(a => a.id), ...(d.id === "operasional" ? rnd.map(r => r.id) : [])],
    })),
  ];
  const myAutoGroups = autoGroups.filter(g => g.memberKeys.includes(myChatKey));
  const myDMs = chatDMs.filter(dm => dm.keyA === myChatKey || dm.keyB === myChatKey);
  const allMyConversations = [...myAutoGroups, ...myDMs].map(c => {
    const msgs = chatMessages.filter(m => m.conversationId === c.id);
    const lastMsg = msgs[msgs.length - 1];
    const otherLabel = c.type === "dm" ? (c.keyA === myChatKey ? c.labelB : c.labelA) : null;
    const readKey = `${myChatKey}:${c.id}`;
    const lastReadAt = chatLastRead[readKey] || null;
    const unread = lastMsg && lastMsg.senderKey !== myChatKey && lastMsg.id !== lastReadAt;
    return { ...c, displayName: c.type === "group" ? c.name : otherLabel, lastMsg, unread };
  }).sort((a, b) => {
    const ta = a.lastMsg ? a.lastMsg.id : "";
    const tb = b.lastMsg ? b.lastMsg.id : "";
    return tb.localeCompare(ta);
  });
  const activeConversation = allMyConversations.find(c => c.id === activeConversationId) || null;
  const activeMessages = activeConversationId ? chatMessages.filter(m => m.conversationId === activeConversationId) : [];
  const totalUnreadChats = allMyConversations.filter(c => c.unread).length;

  function openConversation(id) {
    setActiveConversationId(id);
    const msgs = chatMessages.filter(m => m.conversationId === id);
    const lastMsg = msgs[msgs.length - 1];
    if (lastMsg) setChatLastRead(r => ({ ...r, [`${myChatKey}:${id}`]: lastMsg.id }));
  }

  function sendChatMessage() {
    if (!chatDraft.trim() || !activeConversationId) return;
    const msg = { id: "m" + Date.now(), conversationId: activeConversationId, senderKey: myChatKey, senderLabel: personLabel, text: chatDraft.trim(), time: fmtNow() };
    setChatMessages(ms => [...ms, msg]);
    setChatLastRead(r => ({ ...r, [`${myChatKey}:${activeConversationId}`]: msg.id }));
    setChatDraft("");
  }

  function startDM(otherKey, otherLabel) {
    const dmId = "dm:" + [myChatKey, otherKey].sort().join("|");
    if (!chatDMs.some(d => d.id === dmId)) {
      const [keyA, keyB] = [myChatKey, otherKey].sort();
      setChatDMs(dms => [...dms, {
        id: dmId, type: "dm", keyA, keyB,
        labelA: keyA === myChatKey ? personLabel : otherLabel,
        labelB: keyB === myChatKey ? personLabel : otherLabel,
      }]);
    }
    setShowNewChatPicker(false);
    setChatSearch("");
    openConversation(dmId);
  }

  const notifCount = (isOwner ? pendingApprovalCount + financeAwaitingOwnerCount + overdueCountOwner + pendingManagerReportCount + pendingKeuanganChecklistCount + pendingOperasionalChecklistCount + pendingVisitReviewCount + pendingSupervisorChecklistReviewCount + pendingHrdChecklistCount + pendingPembelanjaanChecklistCount + pendingSupervisorPurchasingChecklistReviewCount + pendingMarketingChecklistCount + pendingManagerRoleChecklistCount + pendingRndChecklistCount + pendingCrewChecklistCount + pendingWorkLocationCount
    : isFinanceManager ? overdueCountMine + pendingFinanceCount + pendingSupervisorReqMine + pendingKeuanganChecklistCount + pendingWorkLocationCount
    : isHrdManager ? pendingCrewChecklistCount + pendingWorkLocationCount
    : isOperasionalManager ? overdueCountMine + pendingSupervisorReqMine + pendingCleanlinessCount + pendingOperasionalChecklistCount + pendingVisitReviewCount + pendingSupervisorChecklistReviewCount + pendingRndChecklistCount + pendingCrewChecklistCount + pendingWorkLocationCount
    : isOperasionalAssistant ? overdueCountMine + myPendingVisitCount + pendingSupervisorChecklistReviewCount + pendingCrewChecklistCount
    : isPembelanjaanManager ? overdueCountMine + pendingSupervisorReqMine + pendingPembelanjaanChecklistCount + pendingSupervisorPurchasingChecklistReviewCount + pendingWorkLocationCount
    : isPembelanjaanAssistant ? overdueCountMine + pendingSupervisorPurchasingChecklistReviewCount
    : isMarketingManager ? overdueCountMine + pendingMarketingChecklistCount + pendingWorkLocationCount
    : isRnd ? pendingRndChecklistCount
    : isSupervisor ? pendingCrewChecklistCount
    : isManager ? overdueCountMine + pendingSupervisorReqMine
    : isManagerTeam ? overdueCountMine : 0) + totalUnreadChats;

  const NAV = [
    { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard, count: isOwner ? ((pendingApprovalCount + financeAwaitingOwnerCount + pendingLeaveLapanganCount + pendingLeaveAtasCount + pendingOvertimeAutoCount + pendingOvertimeAjuanCount) || null) : null, urgent: false },
    ...(isOwner || isManagerTeam
      ? [{ id: "insight", label: "Insight Bisnis", Icon: TrendingUp, count: null, urgent: false }]
      : []),
    { id: "tugas", label: "Tugas & Progress", Icon: ListChecks, count: isSupervisor ? pendingTaskCountMine : null, urgent: false },
    ...(!isCrew ? [{ id: "checklist", label: "Checklist", Icon: ListChecks, count: null, urgent: false }] : []),
    ...(isOwner || isDirector || isManagerTeam
      ? [{ id: "struktur", label: "Tim & Struktur", Icon: Users2, count: null, urgent: false }]
      : []),
    { id: "approval", label: "Approval Center", Icon: CheckCircle2, count: isOwner ? (pendingApprovalCount + financeAwaitingOwnerCount) : isFinanceManager ? (pendingFinanceCount + pendingSupervisorReqMine) : isManager ? pendingSupervisorReqMine : null, urgent: false },
    { id: "laporan", label: "Laporan Outlet", Icon: ClipboardList, count: isManagerTeam ? pendingReportCount : null, urgent: isManagerTeam ? overdueCountMine > 0 : false },
    ...(isOwner || isOperasionalTeam || isSupervisor
      ? [{ id: "kebersihan", label: "Laporan Operasional Harian", Icon: Sparkles, count: isOperasionalTeam ? pendingCleanlinessCount : null, urgent: false }]
      : []),
    { id: "chat", label: "Chat Tim", Icon: MessageCircle, count: totalUnreadChats > 0 ? totalUnreadChats : null, urgent: totalUnreadChats > 0 },
    { id: "log", label: "Log Aktivitas", Icon: Activity },
    ...(isOwner || isManagerTeam ? [{ id: "slipgaji", label: "Slip Gaji", Icon: Wallet, count: null, urgent: false }] : []),
    ...(isRealOwner ? [{ id: "pengaturan", label: "Pengaturan", Icon: Settings2, count: null, urgent: false }] : []),
  ];

  return (
    <div style={{ background: PAPER, color: INK, minHeight: "100vh", fontFamily: "'Poppins', sans-serif" }} className="flex">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=Space+Grotesk:wght@600;700&family=JetBrains+Mono:wght@600;700&display=swap');
        .font-display { font-family: 'Space Grotesk', sans-serif; font-weight: 600; }
        .font-mono-num { font-family: 'JetBrains Mono', monospace; }
        * { box-sizing: border-box; }
      `}</style>

      {/* ---------- Sidebar ---------- */}
      <aside style={{ background: INK, width: 250 }} className="no-print hidden md:flex text-white sticky top-0 h-screen flex-col shrink-0 z-20">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 overflow-hidden" style={{ background: "#1FA7A0" }}>
            {companyLogoDataUrl ? <img src={companyLogoDataUrl} alt="logo" className="w-full h-full object-contain" /> : <Coffee size={17} />}
          </div>
          <div className="min-w-0">
            <div className="font-display text-[16px] leading-none truncate">{companyName}</div>
            <div className="text-[10.5px] tracking-wide mt-1" style={{ color: "#CFE3E0" }}>{outlets.length} Outlet · {divisions.length} Divisi</div>
          </div>
        </div>

        <nav className="flex-1 px-3 mt-2 space-y-1 overflow-y-auto">
          {NAV.map(n => (
            <button key={n.id} onClick={() => setTab(n.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium"
              style={{ background: tab === n.id ? "#1FA7A0" : "transparent", color: tab === n.id ? "#FFFFFF" : "#B7ADA0" }}>
              <n.Icon size={16} />
              <span className="flex-1 text-left truncate">{n.label}</span>
              {!!n.count && (
                <span className="font-mono-num text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center" style={{ background: n.urgent ? "#A6392E" : "#FFFFFF33" }}>
                  {n.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      {/* ---------- Mobile nav drawer ---------- */}
      {mobileNavOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0" style={{ background: "rgba(23,20,17,0.5)" }} onClick={() => setMobileNavOpen(false)} />
          <div style={{ background: INK, width: 260 }} className="relative text-white h-full flex flex-col z-10 overflow-y-auto">
            <div className="flex items-center justify-between gap-2.5 px-5 py-5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#1FA7A0" }}>
                  <Coffee size={17} />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-[16px] leading-none">Kendali Tekun</div>
                  <div className="text-[10.5px] tracking-wide mt-1" style={{ color: "#CFE3E0" }}>{outlets.length} Outlet · {divisions.length} Divisi</div>
                </div>
              </div>
              <button onClick={() => setMobileNavOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#FFFFFF1A" }}>
                <X size={16} />
              </button>
            </div>
            <nav className="flex-1 px-3 mt-2 space-y-1 pb-5">
              {NAV.map(n => (
                <button key={n.id} onClick={() => { setTab(n.id); setMobileNavOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium"
                  style={{ background: tab === n.id ? "#1FA7A0" : "transparent", color: tab === n.id ? "#FFFFFF" : "#B7ADA0" }}>
                  <n.Icon size={16} />
                  <span className="flex-1 text-left truncate">{n.label}</span>
                  {!!n.count && (
                    <span className="font-mono-num text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center" style={{ background: n.urgent ? "#A6392E" : "#FFFFFF33" }}>
                      {n.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* ---------- Mobile top strip (hamburger + brand) ---------- */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 sticky top-0 z-20" style={{ background: INK }}>
          <button onClick={() => setMobileNavOpen(true)} className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-white" style={{ background: "#FFFFFF1A" }}>
            <Menu size={18} />
          </button>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#1FA7A0" }}>
            <Coffee size={15} />
          </div>
          <div className="font-display text-[15px] text-white truncate">Kendali Tekun</div>
        </div>
        {/* ---------- Top bar ---------- */}
        <header style={{ background: CARD, borderBottom: `1px solid ${LINE}` }} className="sticky top-0 z-20">
          <div className="px-4 md:px-6 py-3 md:py-3.5 flex items-center justify-between gap-3 flex-wrap">
            <div className="font-display text-[15px] md:text-[16px]" style={{ color: INK }}>
              {NAV.find(n => n.id === tab)?.label || ""}
            </div>

            <div className="flex items-center gap-2 md:gap-3 flex-wrap">
              <div className="relative shrink-0">
                <Bell size={18} style={{ color: MUTED }} />
                {notifCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center text-white" style={{ background: "#A6392E" }}>
                    {notifCount}
                  </span>
                )}
              </div>
              {isSupervisor && (
                <select
                  value={supervisorOutlet}
                  onChange={e => setSupervisorOutlet(e.target.value)}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium outline-none"
                  style={{ background: PAPER, color: INK, border: `1px solid ${LINE}` }}
                >
                  {outlets.map(o => <option key={o.id} value={o.name}>{o.name} · {o.supervisor}</option>)}
                </select>
              )}
              {isCrew && (
                <>
                  <select
                    value={crewOutlet}
                    onChange={e => { const newOutlet = e.target.value; setCrewOutlet(newOutlet); const ot = outlets.find(o => o.name === newOutlet); setCrewName(crewRosterFor(crewRoster, newOutlet, ot?.crewCount || 0)[0] || ""); }}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium outline-none"
                    style={{ background: PAPER, color: INK, border: `1px solid ${LINE}` }}
                  >
                    {outlets.map(o => <option key={o.id} value={o.name}>{o.name}</option>)}
                  </select>
                  <select
                    value={crewName}
                    onChange={e => setCrewName(e.target.value)}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium outline-none"
                    style={{ background: PAPER, color: INK, border: `1px solid ${LINE}` }}
                  >
                    {crewRosterFor(crewRoster, crewOutlet, outlets.find(o => o.name === crewOutlet)?.crewCount || 0).map(name => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </>
              )}
              <div className="relative shrink-0">
                <button
                  onClick={() => setRoleMenuOpen(o => !o)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium max-w-[150px] sm:max-w-none"
                  style={{ background: PAPER, color: INK, border: `1px solid ${LINE}` }}
                >
                  <span className="truncate">{isRealOwner ? "Anda: Owner" : isCEO ? `Login: ${ceo?.name} (CEO)` : isDirector ? `Login: ${currentDirector?.name} (${currentDirector?.titleShort})` : isRnd ? `Login: ${currentRnd?.name} (${currentRnd?.roleTitle})` : isSupervisor ? "Login: Supervisor Outlet" : isCrew ? `Login: ${crewName} (Crew)` : isAssistant ? `Login: ${currentAssistant.name} (Asisten)` : `Login: ${divisionMap[role].managerName} (${divisionMap[role].lead})`}</span>
                  <ChevronDown size={14} className="shrink-0" />
                </button>
                {roleMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 max-w-[85vw] rounded-xl overflow-hidden shadow-xl max-h-[70vh] overflow-y-auto" style={{ background: CARD, color: INK, border: `1px solid ${LINE}` }}>
                    <button onClick={() => { setRole("owner"); setRoleMenuOpen(false); setTab("dashboard"); }}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-black/5 font-medium">
                      Owner (akses penuh)
                    </button>
                    {ceo && <div style={{ borderTop: `1px solid ${LINE}` }} />}
                    {ceo && (
                      <button onClick={() => { setRole("ceo"); setRoleMenuOpen(false); setTab("dashboard"); }}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-black/5 flex items-center gap-2">
                        <Shield size={13} style={{ color: "#174E4A" }} />
                        <span>
                          {ceo.name} <span style={{ color: MUTED, fontWeight: 400 }}>(CEO)</span>
                          <div className="text-[11px] font-normal" style={{ color: MUTED }}>Membawahi seluruh Direksi — akses setara Owner</div>
                        </span>
                      </button>
                    )}
                    {directors.length > 0 && <div style={{ borderTop: `1px solid ${LINE}` }} />}
                    {directors.map(d => (
                      <button key={d.id} onClick={() => { setRole(d.id); setRoleMenuOpen(false); setTab("dashboard"); }}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-black/5 flex items-center gap-2">
                        <Crown size={13} style={{ color: "#23201C" }} />
                        <span>
                          {d.name} <span style={{ color: MUTED, fontWeight: 400 }}>({d.titleShort})</span>
                          <div className="text-[11px] font-normal" style={{ color: MUTED }}>{d.titleFull}</div>
                        </span>
                      </button>
                    ))}
                    <div style={{ borderTop: `1px solid ${LINE}` }} />
                    {divisions.map(d => {
                      const assts = assistantsByDivision(assistants, d.id);
                      return (
                        <div key={d.id}>
                          <button onClick={() => { setRole(d.id); setRoleMenuOpen(false); setTab("dashboard"); }}
                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-black/5 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                            {d.managerName} <span style={{ color: MUTED, fontWeight: 400 }}>({d.lead})</span>
                          </button>
                          {assts.map(a => (
                            <button key={a.id} onClick={() => { setRole(a.id); setRoleMenuOpen(false); setTab("dashboard"); }}
                              className="w-full text-left pl-9 pr-4 py-2 text-xs hover:bg-black/5 flex items-center gap-2" style={{ color: MUTED }}>
                              <span className="w-1.5 h-1.5 rounded-full" style={{ background: d.color, opacity: 0.5 }} />
                              {a.roleTitle ? `${a.name} — ${a.roleTitle}` : `Asisten: ${a.name}`}{a.businessUnit ? ` (${a.businessUnit})` : ""}
                            </button>
                          ))}
                        </div>
                      );
                    })}
                    {rnd.length > 0 && <div style={{ borderTop: `1px solid ${LINE}` }} />}
                    {rnd.map(r => (
                      <button key={r.id} onClick={() => { setRole(r.id); setRoleMenuOpen(false); setTab("dashboard"); }}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-black/5 flex items-center gap-2">
                        <FlaskConical size={13} style={{ color: "#2E6F63" }} />
                        {r.name} <span style={{ color: MUTED, fontWeight: 400 }}>({r.roleTitle} — {r.businessUnit})</span>
                      </button>
                    ))}
                    <div style={{ borderTop: `1px solid ${LINE}` }} />
                    <button onClick={() => { setRole("supervisor"); setRoleMenuOpen(false); setTab("laporan"); }}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-black/5 flex items-center gap-2">
                      <UserCog size={13} style={{ color: MUTED }} />
                      Supervisor Outlet (per cabang)
                    </button>
                    <button onClick={() => { setRole("crew"); setRoleMenuOpen(false); setTab("dashboard"); }}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-black/5 flex items-center gap-2">
                      <Users size={13} style={{ color: MUTED }} />
                      Crew Outlet (per cabang)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-[1400px] mx-auto px-6 py-8 w-full">

        {isCEO && (
          <div className="mb-6 px-4 py-3 rounded-xl flex items-start gap-2 text-sm" style={{ background: "#174E4A1A", color: "#174E4A" }}>
            <Shield size={16} className="mt-0.5" />
            <span>
              Anda login sebagai <strong>{ceo?.name}</strong>, <strong>{ceo?.titleFull}</strong> — akses Anda setara Owner, membawahi seluruh Direksi (COO, CFO, CMO, CSCO).
              <div className="mt-1">Fungsi utama: {ceo?.fungsiUtama}</div>
            </span>
          </div>
        )}
        {isDirector && (
          <div className="mb-6 px-4 py-3 rounded-xl flex items-start gap-2 text-sm" style={{ background: "#EFE7DA", color: "#6B5A3F" }}>
            <Crown size={16} className="mt-0.5" />
            <span>
              Anda login sebagai <strong>{currentDirector?.name}</strong>, <strong>{currentDirector?.titleFull}</strong> — akses Anda setara Owner untuk memantau seluruh divisi, manager, dan outlet.
              <div className="mt-1">Fungsi utama: {currentDirector?.fungsiUtama}</div>
            </span>
          </div>
        )}
        {isManager && (
          <div className="mb-6 px-4 py-3 rounded-xl flex items-start gap-2 text-sm" style={{ background: "#EFE7DA", color: "#6B5A3F" }}>
            <currentDivision.Icon size={16} className="mt-0.5 shrink-0" />
            <span>Anda sedang melihat sebagai <strong>{currentDivision.managerName} ({currentDivision.lead})</strong> — data yang tampil terbatas pada divisi Anda.</span>
          </div>
        )}
        {isAssistant && (
          <div className="mb-6 px-4 py-3 rounded-xl flex items-start gap-2 text-sm" style={{ background: "#EFE7DA", color: "#6B5A3F" }}>
            <currentDivision.Icon size={16} className="mt-0.5 shrink-0" />
            <span>
              Anda login sebagai <strong>{currentAssistant.name}</strong>{currentAssistant.roleTitle ? <> (<strong>{currentAssistant.roleTitle}</strong>)</> : ""}, Asisten Manager <strong>{currentDivision.name}</strong>{currentAssistant.businessUnit ? <> — unit bisnis <strong>{currentAssistant.businessUnit}</strong></> : ""} — bisa update tugas & meninjau laporan divisi ini, namun pengajuan approval ke Owner tetap lewat Manager.
              {isZonedAssistant && (
                myZoneOutlets.length > 0
                  ? <> Zona outlet Anda: <strong>{myZoneOutlets.join(", ")}</strong> — data outlet di luar zona ini tidak akan terlihat.</>
                  : <> Zona outlet Anda belum diatur oleh Manager Operasional — sementara ini Anda melihat semua outlet yang belum dizonakan.</>
              )}
            </span>
          </div>
        )}
        {isRnd && (
          <div className="mb-6 px-4 py-3 rounded-xl flex items-start gap-2 text-sm" style={{ background: "#EFE7DA", color: "#6B5A3F" }}>
            <FlaskConical size={16} className="mt-0.5 shrink-0" />
            <span>Anda login sebagai <strong>{currentRnd?.name}</strong>, <strong>{currentRnd?.roleTitle}</strong> — unit bisnis <strong>{currentRnd?.businessUnit}</strong>. Checklist tugas Anda dilaporkan ke Manager Operasional & Owner.</span>
          </div>
        )}
        {isSupervisor && (
          <div className="mb-6 px-4 py-3 rounded-xl flex items-start gap-2 text-sm" style={{ background: "#EFE7DA", color: "#6B5A3F" }}>
            <UserCog size={16} className="mt-0.5 shrink-0" />
            <span>Anda login sebagai Supervisor <strong>{outletBySupervisorName(outlets, supervisorOutlet)?.supervisor}</strong> — {supervisorOutlet}. Laporan Anda akan terlihat oleh divisi manager yang dituju.</span>
          </div>
        )}
        {isSupervisor && (
          <SupervisorAttendanceCard
            outletName={supervisorOutlet}
            myAttendance={attendanceRecords.find(a => a.submitterKey === mySubmitterKey)}
            showClockInCapture={showClockInCapture}
            showClockOutCapture={showClockOutCapture}
            onOpenClockIn={() => setShowClockInCapture(true)}
            onOpenClockOut={() => setShowClockOutCapture(true)}
            onCancelClock={() => { setShowClockInCapture(false); setShowClockOutCapture(false); }}
            onClockIn={clockIn}
            onClockOut={clockOut}
            myLeaveRequests={leaveRequests.filter(r => r.submitterKey === mySubmitterKey)}
            showLeaveForm={showLeaveForm}
            onOpenLeaveForm={() => setShowLeaveForm(true)}
            onCloseLeaveForm={() => setShowLeaveForm(false)}
            onSubmitLeave={addLeaveRequest}
          />
        )}
        {isCrew && (
          <div className="mb-6 px-4 py-3 rounded-xl flex items-start gap-2 text-sm" style={{ background: "#EFE7DA", color: "#6B5A3F" }}>
            <Users size={16} className="mt-0.5 shrink-0" />
            <span>Anda login sebagai Crew <strong>{crewName}</strong> — {crewOutlet}. Isi checklist harian secukupnya, maksimal 2–3 menit per shift. Laporan Anda dilihat oleh Supervisor, Manager Area Operasional & HRD.</span>
          </div>
        )}

        {/* ================= DASHBOARD ================= */}
        {tab === "dashboard" && isCrew && (
          <div className="space-y-4">
            <PanduanKerjaCard
              label="Panduan Kerja Saya" roleTag="Crew"
              data={getPanduanData("crew")}
              canEdit={false}
              onEdit={() => {}}
            />
            {myChecklistSkor !== null && (
              <div className="rounded-xl p-4" style={{ background: "#F7F4EE", border: "1px solid #E6DCC8" }}>
                <div className="flex items-center justify-between mb-1">
                  <div className="text-sm font-semibold">Skor Kepatuhan Saya</div>
                  <div className="font-mono-num font-bold text-lg" style={{ color: myChecklistSkor >= 90 ? "#4C7A2E" : myChecklistSkor >= 70 ? "#B8942E" : "#A6392E" }}>{myChecklistSkor}%</div>
                </div>
                <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "#E6DCC8" }}>
                  <div className="h-full rounded-full" style={{ width: `${myChecklistSkor}%`, background: myChecklistSkor >= 90 ? "#4C7A2E" : myChecklistSkor >= 70 ? "#B8942E" : "#A6392E" }} />
                </div>
                <div className="text-xs mt-1.5" style={{ color: "#8A8175" }}>Persentase checklist yang diterima langsung tanpa revisi.</div>
              </div>
            )}
            <CrewTodayView
            crewName={crewName}
            crewOutlet={crewOutlet}
            myChecklists={crewChecklists.filter(c => c.submitterKey === mySubmitterKey)}
            template={CREW_CHECKLIST_TEMPLATES}
            showForm={showCrewChecklistForm}
            onOpenForm={() => setShowCrewChecklistForm(true)}
            onCloseForm={() => setShowCrewChecklistForm(false)}
            onSubmit={addCrewChecklist}
            myAttendance={attendanceRecords.find(a => a.submitterKey === mySubmitterKey)}
            showClockInCapture={showClockInCapture}
            showClockOutCapture={showClockOutCapture}
            onOpenClockIn={() => setShowClockInCapture(true)}
            onOpenClockOut={() => setShowClockOutCapture(true)}
            onCancelClock={() => { setShowClockInCapture(false); setShowClockOutCapture(false); }}
            onClockIn={clockIn}
            onClockOut={clockOut}
            myLeaveRequests={leaveRequests.filter(r => r.submitterKey === mySubmitterKey)}
            showLeaveForm={showLeaveForm}
            onOpenLeaveForm={() => setShowLeaveForm(true)}
            onCloseLeaveForm={() => setShowLeaveForm(false)}
            onSubmitLeave={addLeaveRequest}
            />
          </div>
        )}

        {tab === "dashboard" && !isCrew && (
          <div className="space-y-8">
            {!isOwner && (isManager || isAssistant || isSupervisor) && (
              <PanduanKerjaCard
                label="Panduan Kerja Saya"
                roleTag={isManager ? `Manager ${currentDivision?.name || ""}` : isAssistant ? `Assistant Manager ${currentDivision?.name || ""}` : "Supervisor"}
                data={isManager ? getPanduanData("manager", myDivisionId) : isAssistant ? getPanduanData("assistant", myDivisionId) : getPanduanData("supervisor")}
                canEdit={false}
                onEdit={() => {}}
              />
            )}
            {isOwner && (() => {
              const totalApproval = pendingApprovalCount + financeAwaitingOwnerCount;

              const items = [
                { label: "Menunggu di Approval Center", count: totalApproval, tabTarget: "approval" },
                { label: "Cuti/Izin/Sakit — Crew & Supervisor", count: pendingLeaveLapanganCount, tabTarget: "dashboard" },
                { label: "Cuti/Izin/Sakit — Manager & Assistant", count: pendingLeaveAtasCount, tabTarget: "dashboard" },
                { label: "Lembur menunggu konfirmasi/persetujuan", count: pendingOvertimeAutoCount + pendingOvertimeAjuanCount, tabTarget: "dashboard" },
                { label: "Laporan Outlet lewat SLA, belum ditinjau", count: overdueCountOwner, tabTarget: "laporan" },
              ].filter(i => i.count > 0);

              if (items.length === 0) return null;
              const totalCount = items.reduce((s, i) => s + i.count, 0);

              return (
                <div className="rounded-2xl p-5" style={{ background: "#174E4A", color: "#fff" }}>
                  <div className="flex items-center gap-2 mb-3">
                    <Bell size={18} />
                    <div className="font-display text-lg">Perlu Perhatian Anda Hari Ini ({totalCount})</div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {items.map((it, i) => (
                      <button key={i} onClick={() => setTab(it.tabTarget)} className="flex items-center justify-between rounded-xl px-3 py-2 text-left" style={{ background: "#FFFFFF1A" }}>
                        <span className="text-sm">{it.label}</span>
                        <span className="font-mono-num font-bold text-sm px-2 py-0.5 rounded-lg shrink-0 ml-2" style={{ background: "#FFFFFF26" }}>{it.count}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {!isOwner && isManagerTeam && (() => {
              const items = [
                { label: "Laporan Outlet lewat SLA di divisi Anda", count: overdueCountMine, tabTarget: "laporan" },
                { label: "Laporan baru menunggu ditinjau", count: pendingReportCount, tabTarget: "laporan" },
                { label: "Pengajuan Supervisor menunggu persetujuan", count: pendingSupervisorReqMine, tabTarget: "approval" },
              ].filter(i => i.count > 0);

              if (items.length === 0) return null;
              const totalCount = items.reduce((s, i) => s + i.count, 0);

              return (
                <div className="rounded-2xl p-5" style={{ background: "#174E4A", color: "#fff" }}>
                  <div className="flex items-center gap-2 mb-3">
                    <Bell size={18} />
                    <div className="font-display text-lg">Perlu Perhatian Anda Hari Ini ({totalCount})</div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {items.map((it, i) => (
                      <button key={i} onClick={() => setTab(it.tabTarget)} className="flex items-center justify-between rounded-xl px-3 py-2 text-left" style={{ background: "#FFFFFF1A" }}>
                        <span className="text-sm">{it.label}</span>
                        <span className="font-mono-num font-bold text-sm px-2 py-0.5 rounded-lg shrink-0 ml-2" style={{ background: "#FFFFFF26" }}>{it.count}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { label: "Total Outlet", value: outlets.length, Icon: Store, color: "#2E6F63" },
                { label: "Tugas Berjalan", value: runningTaskCount, Icon: TrendingUp, color: "#B8942E" },
                { label: "Tugas Terlambat", value: lateTaskCount, Icon: AlertTriangle, color: "#A6392E" },
                { label: "Menunggu Approval", value: isOwner ? pendingApprovalCount + financeAwaitingOwnerCount : pendingApprovalCount, Icon: CheckCircle2, color: "#5B5A9C" },
                { label: "Laporan Terlambat Ditinjau", value: isOwner ? overdueCountOwner : overdueCountMine, Icon: Bell, color: "#A6392E" },
              ].map(k => (
                <div key={k.label} className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: k.color + "1A" }}>
                      <k.Icon size={17} style={{ color: k.color }} />
                    </div>
                  </div>
                  <div className="font-mono-num text-3xl font-bold">{k.value}</div>
                  <div className="text-xs mt-1" style={{ color: MUTED }}>{k.label}</div>
                </div>
              ))}
            </div>

            {isOwner && showLeaderboard && crewLeaderboard.length > 0 && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Leaderboard Kepatuhan Tim</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>Persentase checklist diterima langsung tanpa revisi — bisa dimatikan di Pengaturan.</div>
                  </div>
                </div>
                <div className="space-y-2 mt-3">
                  {crewLeaderboard.slice(0, 5).map((c, i) => (
                    <div key={c.key} className="flex items-center gap-3 rounded-xl px-3.5 py-2.5" style={{ background: PAPER }}>
                      <div className="w-6 text-center font-mono-num text-xs font-bold shrink-0" style={{ color: MUTED }}>{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{c.name}</div>
                        <div className="text-xs truncate" style={{ color: MUTED }}>{c.outlet}</div>
                      </div>
                      <div className="w-20 h-1.5 rounded-full overflow-hidden shrink-0" style={{ background: "#E6DCC8" }}>
                        <div className="h-full rounded-full" style={{ width: `${c.skor}%`, background: c.skor >= 90 ? "#4C7A2E" : c.skor >= 70 ? "#B8942E" : "#A6392E" }} />
                      </div>
                      <div className="font-mono-num text-sm font-bold w-12 text-right shrink-0" style={{ color: c.skor >= 90 ? "#4C7A2E" : c.skor >= 70 ? "#B8942E" : "#A6392E" }}>{c.skor}%</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(isOwner || isOperasionalManager) && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: outletsBelumLaporHariIni.length > 0 ? "#A6392E1A" : "#4C7A2E1A" }}>
                      <Bell size={17} style={{ color: outletsBelumLaporHariIni.length > 0 ? "#A6392E" : "#4C7A2E" }} />
                    </div>
                    <div>
                      <div className="font-display text-lg">Kepatuhan Supervisor Hari Ini</div>
                      <div className="text-xs mt-0.5" style={{ color: MUTED }}>Outlet yang belum kirim checklist harian supervisor.</div>
                    </div>
                  </div>
                  <div className="font-mono-num text-sm font-bold shrink-0" style={{ color: outletsBelumLaporHariIni.length > 0 ? "#A6392E" : "#4C7A2E" }}>
                    {outlets.length - outletsBelumLaporHariIni.length}/{outlets.length} sudah lapor
                  </div>
                </div>

                {outletsBelumLaporHariIni.length === 0 ? (
                  <div className="text-sm mt-3 flex items-center gap-2" style={{ color: "#4C7A2E" }}>
                    <Check size={15} /> Semua outlet sudah kirim checklist harian. Kerja bagus!
                  </div>
                ) : (
                  <div className="space-y-2 mt-3">
                    {(expandKepatuhan ? outletsBelumLaporHariIni : outletsBelumLaporHariIni.slice(0, 3)).map(o => (
                      <div key={o.id} className="flex items-center justify-between gap-3 rounded-xl p-3" style={{ background: PAPER }}>
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{o.name}</div>
                          <div className="text-xs truncate" style={{ color: MUTED }}>Supervisor: {o.supervisor}{o.noHp ? "" : " · Nomor WA belum diisi"}</div>
                        </div>
                        {o.noHp ? (
                          <a
                            href={waReminderLink(o.noHp, `Halo ${o.supervisor}, checklist harian ${o.name} hari ini belum masuk. Mohon segera diisi ya. Terima kasih — Kendali Tekun.`)}
                            target="_blank" rel="noreferrer"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white shrink-0" style={{ background: "#25D366" }}>
                            <MessageCircle size={13} /> Ingatkan via WA
                          </a>
                        ) : (
                          <button onClick={() => setShowEmployeeManager(true)}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                            + Isi No. WA
                          </button>
                        )}
                      </div>
                    ))}
                    {outletsBelumLaporHariIni.length > 3 && (
                      <button onClick={() => setExpandKepatuhan(e => !e)} className="text-xs font-semibold underline w-full text-center pt-1" style={{ color: "#2E6F63" }}>
                        {expandKepatuhan ? "Tampilkan lebih sedikit" : `Lihat ${outletsBelumLaporHariIni.length - 3} outlet lainnya`}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {(isOwner || isHrdManager || isOperasionalManager) && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#174E4A1A" }}>
                      <Clock size={17} style={{ color: "#174E4A" }} />
                    </div>
                    <div>
                      <div className="font-display text-lg">Rekap Kehadiran Hari Ini</div>
                      <div className="text-xs mt-0.5" style={{ color: MUTED }}>Clock-in/out Supervisor & Crew seluruh outlet — terlambat otomatis terdeteksi.</div>
                    </div>
                  </div>
                  <div className="font-mono-num text-sm font-bold shrink-0" style={{ color: attendanceRecords.some(a => a.status === "Terlambat") ? "#A6392E" : "#4C7A2E" }}>
                    {attendanceRecords.length} crew sudah absen
                  </div>
                </div>
                {attendanceRecords.length === 0 ? (
                  <div className="text-center text-sm py-6 rounded-xl mt-3" style={{ background: PAPER, color: MUTED }}>
                    Belum ada crew yang absen hari ini.
                  </div>
                ) : (
                  <div className="space-y-2 mt-3">
                    {(expandKehadiran ? attendanceRecords : attendanceRecords.slice(0, 3)).map(a => (
                      <div key={a.id} className="rounded-xl p-3" style={{ background: a.status === "Terlambat" ? "#F3E1DF" : "#F0F5EE" }}>
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div className="min-w-0">
                            <span className="text-sm font-medium">{a.submittedByLabel}</span>
                            <span className="text-xs ml-2" style={{ color: MUTED }}>{a.outlet}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs font-mono-num shrink-0">
                            <span>Masuk: <strong>{a.clockIn.time}</strong></span>
                            <span>Pulang: <strong>{a.clockOut ? a.clockOut.time : "—"}</strong></span>
                            <Badge bg={a.status === "Terlambat" ? "#F3E1DF" : "#E5EEE0"} fg={a.status === "Terlambat" ? "#A6392E" : "#4C7A2E"}>
                              {a.status === "Terlambat" ? `Terlambat ${a.lateMinutes}m` : "Tepat Waktu"}
                            </Badge>
                          </div>
                        </div>
                        {a.overtimeStatus && (
                          <div className="flex items-center justify-between gap-3 flex-wrap mt-2 pt-2" style={{ borderTop: `1px solid ${LINE}` }}>
                            <span className="text-xs font-mono-num" style={{ color: "#B8942E" }}>⏱ Lembur {a.overtimeMinutes} menit setelah jam pulang standar</span>
                            {a.overtimeStatus === "Menunggu Konfirmasi" && canDecideOvertime() ? (
                              <div className="flex gap-1.5 shrink-0">
                                <button onClick={() => decideOvertime(a.id, "Ditolak")} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: "#F3E1DF", color: "#A6392E" }}>Tolak</button>
                                <button onClick={() => decideOvertime(a.id, "Dikonfirmasi")} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: "#E5EEE0", color: "#4C7A2E" }}>Konfirmasi</button>
                              </div>
                            ) : (
                              <Badge bg={a.overtimeStatus === "Dikonfirmasi" ? "#E5EEE0" : a.overtimeStatus === "Ditolak" ? "#F3E1DF" : "#EFEAE0"} fg={a.overtimeStatus === "Dikonfirmasi" ? "#4C7A2E" : a.overtimeStatus === "Ditolak" ? "#A6392E" : "#8A8175"}>
                                {a.overtimeStatus}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                    {attendanceRecords.length > 3 && (
                      <button onClick={() => setExpandKehadiran(e => !e)} className="text-xs font-semibold underline w-full text-center pt-1" style={{ color: "#2E6F63" }}>
                        {expandKehadiran ? "Tampilkan lebih sedikit" : `Lihat ${attendanceRecords.length - 3} lainnya`}
                      </button>
                    )}
                  </div>
                )}

                {leaveRequests.filter(r => r.level === "lapangan").length > 0 && (
                  <div className="mt-4 pt-4" style={{ borderTop: `1px solid ${LINE}` }}>
                    <div className="text-sm font-semibold mb-2">Pengajuan Cuti / Izin / Sakit — Crew & Supervisor</div>
                    <div className="space-y-2">
                      {leaveRequests.filter(r => r.level === "lapangan").map(r => {
                        const meta = LEAVE_STATUS_META[r.status];
                        return (
                          <div key={r.id} className="rounded-xl p-3" style={{ background: PAPER }}>
                            <div className="flex items-start justify-between gap-3 flex-wrap">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                  <span className="text-sm font-medium">{r.submittedByLabel}</span>
                                  <Badge bg="#5B5A9C1A" fg="#5B5A9C">{r.jenis}</Badge>
                                  <span className="text-xs font-mono-num" style={{ color: MUTED }}>{r.tanggalMulai}{r.tanggalMulai !== r.tanggalSelesai ? ` – ${r.tanggalSelesai}` : ""}</span>
                                </div>
                                <div className="text-xs" style={{ color: "#4A443C" }}>{r.alasan}</div>
                                <AttachmentPreview attachment={r.attachment} />
                              </div>
                              <div className="shrink-0">
                                {r.status === "Menunggu Peninjauan" ? (
                                  <div className="flex gap-1.5">
                                    <button onClick={() => decideLeaveRequest(r.id, "Ditolak")} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#F3E1DF", color: "#A6392E" }}><X size={14} /></button>
                                    <button onClick={() => decideLeaveRequest(r.id, "Disetujui")} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#E5EEE0", color: "#4C7A2E" }}><Check size={14} /></button>
                                  </div>
                                ) : (
                                  <Badge bg={meta.bg} fg={meta.fg}>{r.status}</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}



          </div>
        )}

        {/* ================= CHECKLIST PER DIVISI ================= */}
        {tab === "checklist" && !isCrew && (
          <div className="space-y-4">
            {canSeeKeuanganChecklist && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Checklist Tugas Tim Keuangan</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canSubmitKeuanganChecklist
                        ? "Isi checklist tugas Harian/Mingguan/Bulanan per outlet zona Anda, laporkan ke Manager Keuangan, Direktur & Owner."
                        : "Checklist tugas tim keuangan per cabang outlet — hasil tiap cabang bisa berbeda dan dilaporkan terpisah."}
                    </div>
                  </div>
                  {canSubmitKeuanganChecklist && (
                    <button onClick={() => setShowKeuanganChecklistForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#1FA7A0" }}>
                      <Plus size={15} /> Isi Checklist
                    </button>
                  )}
                  {canReviewKeuanganChecklist && (
                    <button onClick={() => setShowTemplateEditorFor({ kind: "keuangan", key: null, title: "Tim Keuangan", accentColor: "#1FA7A0", templates: KEUANGAN_CHECKLIST_TEMPLATES })}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                      <Settings2 size={14} /> Kelola Checklist
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-3 mb-4">
                  <div className="flex gap-1 rounded-xl overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                    {CHECKLIST_PERIODS.map(p => (
                      <button key={p} onClick={() => setKeuanganChecklistPeriod(p)}
                        className="px-3 py-1.5 text-xs font-semibold"
                        style={{ background: keuanganChecklistPeriod === p ? "#1FA7A0" : "transparent", color: keuanganChecklistPeriod === p ? "#FFFFFF" : MUTED }}>
                        {p}
                      </button>
                    ))}
                  </div>
                  {!canSubmitKeuanganChecklist && (
                    <select
                      value={keuanganChecklistOutletFilter}
                      onChange={e => setKeuanganChecklistOutletFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl text-xs"
                      style={{ border: `1px solid ${LINE}` }}
                    >
                      <option>Semua Outlet</option>
                      {outlets.map(o => <option key={o.id} value={o.name}>{o.name}</option>)}
                    </select>
                  )}
                </div>

                {showKeuanganChecklistForm && canSubmitKeuanganChecklist && (
                  <AssistantChecklistForm
                    templates={KEUANGAN_CHECKLIST_TEMPLATES}
                    title="Tim Keuangan"
                    accentColor="#1FA7A0"
                    defaultPeriode={keuanganChecklistPeriod}
                    outletOptions={myZoneOutlets.length > 0 ? myZoneOutlets : outlets.map(o => o.name)}
                    onCancel={() => setShowKeuanganChecklistForm(false)}
                    onSubmit={addKeuanganChecklist}
                  />
                )}

                <div className="space-y-3">
                  {visibleKeuanganChecklists.map(c => {
                    const totalItems = checklistTotalItems(KEUANGAN_CHECKLIST_TEMPLATES, c.periode);
                    const meta = MANAGER_REPORT_STATUS_META[c.status];
                    return (
                      <div key={c.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <Badge bg="#5B5A9C1A" fg="#5B5A9C">{c.outlet}</Badge>
                              <span className="font-semibold text-sm">{c.submittedByLabel}</span>
                              <span className="text-xs font-mono-num" style={{ color: MUTED }}>{c.tanggal}</span>
                              <Badge bg="#1FA7A01A" fg="#1FA7A0"><span className="font-mono-num">{c.checkedItems.length}/{totalItems}</span> poin selesai</Badge>
                            </div>
                            {c.catatan && <div className="text-sm" style={{ color: "#4A443C" }}>{c.catatan}</div>}
                            <AttachmentPreview attachment={c.attachment} />
                            {c.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{c.reviewedByLabel}: "{c.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {c.status === "Menunggu Peninjauan" && canReviewKeuanganChecklist ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideKeuanganChecklist(c.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{c.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleKeuanganChecklists.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada checklist {keuanganChecklistPeriod.toLowerCase()}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeeOperasionalChecklist && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Checklist Tugas Manager Area Operasional</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canSubmitOperasionalChecklist
                        ? "Isi checklist tugas Harian/Mingguan/Bulanan per outlet zona Anda, laporkan ke Manager Operasional, Direktur & Owner."
                        : "Checklist tugas Manager Area operasional per cabang outlet — hasil tiap cabang bisa berbeda dan dilaporkan terpisah."}
                    </div>
                  </div>
                  {canSubmitOperasionalChecklist && (
                    <button onClick={() => setShowOperasionalChecklistForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#2E6F63" }}>
                      <Plus size={15} /> Isi Checklist
                    </button>
                  )}
                  {(isOwner || isOperasionalManager) && (
                    <>
                      <button onClick={() => setShowTemplateEditorFor({ kind: "operasional", key: "Kopi Tekun", title: "Manager Area Operasional — Kopi Tekun", accentColor: "#2E6F63", templates: OPERASIONAL_CHECKLIST_TEMPLATES_BY_UNIT["Kopi Tekun"] })}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                        <Settings2 size={14} /> Kelola (Kopi Tekun)
                      </button>
                      <button onClick={() => setShowTemplateEditorFor({ kind: "operasional", key: "Ramen Kane", title: "Manager Area Operasional — Ramen Kane", accentColor: "#2E6F63", templates: OPERASIONAL_CHECKLIST_TEMPLATES_BY_UNIT["Ramen Kane"] })}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                        <Settings2 size={14} /> Kelola (Ramen Kane)
                      </button>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-3 mb-4">
                  <div className="flex gap-1 rounded-xl overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                    {CHECKLIST_PERIODS.map(p => (
                      <button key={p} onClick={() => setOperasionalChecklistPeriod(p)}
                        className="px-3 py-1.5 text-xs font-semibold"
                        style={{ background: operasionalChecklistPeriod === p ? "#2E6F63" : "transparent", color: operasionalChecklistPeriod === p ? "#FFFFFF" : MUTED }}>
                        {p}
                      </button>
                    ))}
                  </div>
                  {!canSubmitOperasionalChecklist && (
                    <select
                      value={operasionalChecklistOutletFilter}
                      onChange={e => setOperasionalChecklistOutletFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl text-xs"
                      style={{ border: `1px solid ${LINE}` }}
                    >
                      <option>Semua Outlet</option>
                      {outlets.map(o => <option key={o.id} value={o.name}>{o.name}</option>)}
                    </select>
                  )}
                </div>

                {showOperasionalChecklistForm && canSubmitOperasionalChecklist && (
                  <AssistantChecklistForm
                    templates={OPERASIONAL_CHECKLIST_TEMPLATES_BY_UNIT[currentAssistant?.businessUnit || "Kopi Tekun"]}
                    title={`Manager Area Operasional — ${currentAssistant?.businessUnit || "Kopi Tekun"}`}
                    accentColor="#2E6F63"
                    defaultPeriode={operasionalChecklistPeriod}
                    outletOptions={myZoneOutlets.length > 0 ? myZoneOutlets : outlets.map(o => o.name)}
                    onCancel={() => setShowOperasionalChecklistForm(false)}
                    onSubmit={addOperasionalChecklist}
                  />
                )}

                <div className="space-y-3">
                  {visibleOperasionalChecklists.map(c => {
                    const totalItems = checklistTotalItems(OPERASIONAL_CHECKLIST_TEMPLATES_BY_UNIT[c.businessUnit || "Kopi Tekun"], c.periode);
                    const meta = MANAGER_REPORT_STATUS_META[c.status];
                    return (
                      <div key={c.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <Badge bg="#2E6F631A" fg="#2E6F63">{c.outlet}</Badge>
                              <span className="font-semibold text-sm">{c.submittedByLabel}</span>
                              <span className="text-xs font-mono-num" style={{ color: MUTED }}>{c.tanggal}</span>
                              <Badge bg="#2E6F631A" fg="#2E6F63"><span className="font-mono-num">{c.checkedItems.length}/{totalItems}</span> poin selesai</Badge>
                            </div>
                            {c.catatan && <div className="text-sm" style={{ color: "#4A443C" }}>{c.catatan}</div>}
                            <AttachmentPreview attachment={c.attachment} />
                            {c.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{c.reviewedByLabel}: "{c.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {c.status === "Menunggu Peninjauan" && canReviewOperasionalChecklist ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideOperasionalChecklist(c.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{c.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleOperasionalChecklists.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada checklist {operasionalChecklistPeriod.toLowerCase()}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeeVisits && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg flex items-center gap-2">
                      <Store size={18} style={{ color: "#2E6F63" }} />
                      Kunjungan Outlet Bulanan (Visit)
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canAssignVisit
                        ? "Tugaskan assistant manager operasional untuk mengunjungi outlet tertentu bulan ini."
                        : "Daftar outlet yang perlu Anda kunjungi bulan ini, sesuai penugasan Owner/Direktur/Manager Operasional."}
                    </div>
                  </div>
                  {canAssignVisit && (
                    <button onClick={() => setShowAssignVisitForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#2E6F63" }}>
                      <Plus size={15} /> Tugaskan Kunjungan
                    </button>
                  )}
                </div>

                {showAssignVisitForm && canAssignVisit && (
                  <AssignVisitForm
                    assistantOptions={assistantsByDivision(assistants, "operasional")}
                    outletOptions={outlets.map(o => o.name)}
                    onCancel={() => setShowAssignVisitForm(false)}
                    onSubmit={assignVisit}
                  />
                )}

                <div className="space-y-3 mt-3">
                  {visibleVisits.map(v => {
                    const meta = VISIT_STATUS_META[v.status];
                    const isMine = isOperasionalAssistant && v.assignedToId === role;
                    return (
                      <div key={v.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5" style={{ background: "#2E6F631A" }}>
                              <Store size={16} style={{ color: "#2E6F63" }} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                                <span className="font-semibold text-sm">{v.outlet}</span>
                                <Badge bg="#EFEAE0" fg={MUTED}>{v.bulan}</Badge>
                                <Badge bg="#2E6F631A" fg="#2E6F63">{v.assignedToLabel}</Badge>
                              </div>
                              <div className="text-xs" style={{ color: MUTED }}>Ditugaskan oleh {v.assignedByLabel}</div>
                              {v.catatanTugas && <div className="text-sm mt-1" style={{ color: "#4A443C" }}>{v.catatanTugas}</div>}
                              {v.laporanKunjungan && (
                                <div className="mt-2 pt-2" style={{ borderTop: `1px solid ${LINE}` }}>
                                  <div className="text-xs font-semibold mb-0.5" style={{ color: INK }}>Laporan kunjungan ({v.laporanKunjungan.tanggal})</div>
                                  <div className="text-sm" style={{ color: "#4A443C" }}>{v.laporanKunjungan.catatan}</div>
                                  <AttachmentPreview attachment={v.laporanKunjungan.attachment} />
                                </div>
                              )}
                              {v.reviewNote && (
                                <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                  <MessageSquareText size={12} className="mt-0.5" />
                                  <span>{v.reviewedByLabel}: "{v.reviewNote}"</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="shrink-0">
                            {v.status === "Ditugaskan" && isMine ? (
                              showVisitReportFormFor === v.id ? (
                                <VisitReportForm onCancel={() => setShowVisitReportFormFor(null)} onSubmit={laporan => submitVisitReport(v.id, laporan)} />
                              ) : (
                                <button onClick={() => setShowVisitReportFormFor(v.id)} className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white" style={{ background: "#2E6F63" }}>
                                  Laporkan Kunjungan
                                </button>
                              )
                            ) : v.status === "Selesai Dikunjungi" && (isOwner || isOperasionalManager) ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideVisitReview(v.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{v.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleVisits.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada penugasan kunjungan outlet.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeeSupervisorChecklist && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Checklist Tugas Supervisor Outlet</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canSubmitSupervisorChecklist
                        ? "Isi checklist tugas Harian/Mingguan/Bulanan outlet Anda, laporkan ke Manager Area Operasional."
                        : "Checklist tugas supervisor per outlet — dilaporkan ke Manager Area Operasional, Manager, Direktur & Owner."}
                    </div>
                  </div>
                  {canSubmitSupervisorChecklist && (
                    <button onClick={() => setShowSupervisorChecklistForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#2E6F63" }}>
                      <Plus size={15} /> Isi Checklist
                    </button>
                  )}
                  {(isOwner || isOperasionalManager || isOperasionalAssistant) && (
                    <>
                      <button onClick={() => setShowTemplateEditorFor({ kind: "supervisor", key: "Kopi Tekun", title: "Supervisor Outlet — Kopi Tekun", accentColor: "#2E6F63", templates: SUPERVISOR_CHECKLIST_TEMPLATES_BY_UNIT["Kopi Tekun"] })}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                        <Settings2 size={14} /> Kelola (Kopi Tekun)
                      </button>
                      <button onClick={() => setShowTemplateEditorFor({ kind: "supervisor", key: "Ramen Kane", title: "Supervisor Outlet — Ramen Kane", accentColor: "#2E6F63", templates: SUPERVISOR_CHECKLIST_TEMPLATES_BY_UNIT["Ramen Kane"] })}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                        <Settings2 size={14} /> Kelola (Ramen Kane)
                      </button>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-3 mb-4">
                  <div className="flex gap-1 rounded-xl overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                    {CHECKLIST_PERIODS.map(p => (
                      <button key={p} onClick={() => setSupervisorChecklistPeriod(p)}
                        className="px-3 py-1.5 text-xs font-semibold"
                        style={{ background: supervisorChecklistPeriod === p ? "#2E6F63" : "transparent", color: supervisorChecklistPeriod === p ? "#FFFFFF" : MUTED }}>
                        {p}
                      </button>
                    ))}
                  </div>
                  {!isSupervisor && (
                    <select
                      value={supervisorChecklistOutletFilter}
                      onChange={e => setSupervisorChecklistOutletFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl text-xs"
                      style={{ border: `1px solid ${LINE}` }}
                    >
                      <option>Semua Outlet</option>
                      {outlets.map(o => <option key={o.id} value={o.name}>{o.name}</option>)}
                    </select>
                  )}
                </div>

                {showSupervisorChecklistForm && canSubmitSupervisorChecklist && (
                  <AssistantChecklistForm
                    templates={SUPERVISOR_CHECKLIST_TEMPLATES_BY_UNIT[outletBySupervisorName(outlets, supervisorOutlet)?.businessUnit || "Kopi Tekun"]}
                    title={`Supervisor Outlet — ${outletBySupervisorName(outlets, supervisorOutlet)?.businessUnit || "Kopi Tekun"}`}
                    accentColor="#2E6F63"
                    defaultPeriode={supervisorChecklistPeriod}
                    outletOptions={[supervisorOutlet]}
                    onCancel={() => setShowSupervisorChecklistForm(false)}
                    onSubmit={addSupervisorChecklist}
                  />
                )}

                <div className="space-y-3">
                  {visibleSupervisorChecklists.map(c => {
                    const totalItems = checklistTotalItems(SUPERVISOR_CHECKLIST_TEMPLATES_BY_UNIT[c.businessUnit || "Kopi Tekun"], c.periode);
                    const meta = MANAGER_REPORT_STATUS_META[c.status];
                    return (
                      <div key={c.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <Badge bg="#2E6F631A" fg="#2E6F63">{c.outlet}</Badge>
                              <span className="font-semibold text-sm">{c.submittedByLabel}</span>
                              <span className="text-xs font-mono-num" style={{ color: MUTED }}>{c.tanggal}</span>
                              <Badge bg="#2E6F631A" fg="#2E6F63"><span className="font-mono-num">{c.checkedItems.length}/{totalItems}</span> poin selesai</Badge>
                            </div>
                            {c.catatan && <div className="text-sm" style={{ color: "#4A443C" }}>{c.catatan}</div>}
                            <AttachmentPreview attachment={c.attachment} />
                            {c.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{c.reviewedByLabel}: "{c.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {c.status === "Menunggu Peninjauan" && canReviewSupervisorChecklist(c) ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideSupervisorChecklist(c.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{c.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleSupervisorChecklists.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada checklist {supervisorChecklistPeriod.toLowerCase()}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeeCrewChecklist && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg flex items-center gap-2">
                      <Users size={18} style={{ color: "#2E6F63" }} />
                      Checklist Tugas Crew Outlet
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canSubmitCrewChecklist
                        ? "Absen, ceklis kebersihan, cek stok, dan lapor waste — maksimal 2–3 menit per shift."
                        : "Kontrol kinerja, kepatuhan, dan kedisiplinan crew tiap outlet — dilaporkan ke Supervisor, Manager Area Operasional & HRD."}
                    </div>
                  </div>
                  {canSubmitCrewChecklist && (
                    <button onClick={() => setShowCrewChecklistForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#2E6F63" }}>
                      <Plus size={15} /> Isi Checklist
                    </button>
                  )}
                  {(isOwner || isOperasionalManager || isOperasionalAssistant || isHrdManager || isSupervisor) && (
                    <button onClick={() => setShowTemplateEditorFor({ kind: "crew", key: null, title: "Crew Outlet", accentColor: "#2E6F63", templates: CREW_CHECKLIST_TEMPLATES })}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                      <Settings2 size={14} /> Kelola Checklist
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-3 mb-4">
                  <div className="flex gap-1 rounded-xl overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                    {CHECKLIST_PERIODS.map(p => (
                      <button key={p} onClick={() => setCrewChecklistPeriod(p)}
                        className="px-3 py-1.5 text-xs font-semibold"
                        style={{ background: crewChecklistPeriod === p ? "#2E6F63" : "transparent", color: crewChecklistPeriod === p ? "#FFFFFF" : MUTED }}>
                        {p}
                      </button>
                    ))}
                  </div>
                  {!isCrew && (
                    <select
                      value={crewChecklistOutletFilter}
                      onChange={e => setCrewChecklistOutletFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl text-xs"
                      style={{ border: `1px solid ${LINE}` }}
                    >
                      <option>Semua Outlet</option>
                      {outlets.map(o => <option key={o.id} value={o.name}>{o.name}</option>)}
                    </select>
                  )}
                </div>

                {showCrewChecklistForm && canSubmitCrewChecklist && (
                  <AssistantChecklistForm
                    templates={CREW_CHECKLIST_TEMPLATES}
                    title={`${crewName} — ${crewOutlet}`}
                    accentColor="#2E6F63"
                    defaultPeriode={crewChecklistPeriod}
                    onCancel={() => setShowCrewChecklistForm(false)}
                    onSubmit={addCrewChecklist}
                  />
                )}

                <div className="space-y-3">
                  {visibleCrewChecklists.map(c => {
                    const totalItems = checklistTotalItems(CREW_CHECKLIST_TEMPLATES, c.periode);
                    const meta = MANAGER_REPORT_STATUS_META[c.status];
                    return (
                      <div key={c.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <Badge bg="#2E6F631A" fg="#2E6F63">{c.outlet}</Badge>
                              <span className="font-semibold text-sm">{c.submittedByLabel}</span>
                              <span className="text-xs font-mono-num" style={{ color: MUTED }}>{c.tanggal}</span>
                              <Badge bg="#2E6F631A" fg="#2E6F63"><span className="font-mono-num">{c.checkedItems.length}/{totalItems}</span> poin selesai</Badge>
                            </div>
                            {c.catatan && <div className="text-sm" style={{ color: "#4A443C" }}>{c.catatan}</div>}
                            <AttachmentPreview attachment={c.attachment} />
                            {c.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{c.reviewedByLabel}: "{c.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {c.status === "Menunggu Peninjauan" && canReviewCrewChecklist(c) ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideCrewChecklist(c.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{c.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleCrewChecklists.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada checklist {crewChecklistPeriod.toLowerCase()}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeeHrdChecklist && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Checklist Tugas HRD</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canSubmitHrdChecklist
                        ? "Isi checklist tugas Harian/Mingguan/Bulanan dan laporkan ke Direksi & Owner."
                        : "Checklist tugas Manager HRD, dilaporkan langsung ke Direksi & Owner."}
                    </div>
                  </div>
                  {canSubmitHrdChecklist && (
                    <button onClick={() => setShowHrdChecklistForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: divisionMap.hrd.color }}>
                      <Plus size={15} /> Isi Checklist
                    </button>
                  )}
                  {isOwner && (
                    <button onClick={() => setShowTemplateEditorFor({ kind: "hrd", key: null, title: "Manager HRD", accentColor: divisionMap.hrd.color, templates: HRD_CHECKLIST_TEMPLATES })}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                      <Settings2 size={14} /> Kelola Checklist
                    </button>
                  )}
                </div>

                <div className="flex gap-1 mt-3 mb-4 rounded-xl overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                  {CHECKLIST_PERIODS.map(p => (
                    <button key={p} onClick={() => setHrdChecklistPeriod(p)}
                      className="px-3 py-1.5 text-xs font-semibold"
                      style={{ background: hrdChecklistPeriod === p ? divisionMap.hrd.color : "transparent", color: hrdChecklistPeriod === p ? "#FFFFFF" : MUTED }}>
                      {p}
                    </button>
                  ))}
                </div>

                {showHrdChecklistForm && canSubmitHrdChecklist && (
                  <AssistantChecklistForm
                    templates={HRD_CHECKLIST_TEMPLATES}
                    title="Manager HRD"
                    accentColor={divisionMap.hrd.color}
                    defaultPeriode={hrdChecklistPeriod}
                    onCancel={() => setShowHrdChecklistForm(false)}
                    onSubmit={addHrdChecklist}
                  />
                )}

                <div className="space-y-3">
                  {visibleHrdChecklists.map(c => {
                    const totalItems = checklistTotalItems(HRD_CHECKLIST_TEMPLATES, c.periode);
                    const meta = MANAGER_REPORT_STATUS_META[c.status];
                    return (
                      <div key={c.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <span className="font-semibold text-sm">{c.submittedByLabel}</span>
                              <span className="text-xs font-mono-num" style={{ color: MUTED }}>{c.tanggal}</span>
                              <Badge bg={divisionMap.hrd.color + "1A"} fg={divisionMap.hrd.color}><span className="font-mono-num">{c.checkedItems.length}/{totalItems}</span> poin selesai</Badge>
                            </div>
                            {c.catatan && <div className="text-sm" style={{ color: "#4A443C" }}>{c.catatan}</div>}
                            <AttachmentPreview attachment={c.attachment} />
                            {c.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{c.reviewedByLabel}: "{c.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {c.status === "Menunggu Peninjauan" && canReviewHrdChecklist ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideHrdChecklist(c.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{c.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleHrdChecklists.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada checklist {hrdChecklistPeriod.toLowerCase()}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeeManagerRoleChecklist && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Checklist Tugas Manager — Semua Divisi</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canSubmitManagerRoleChecklist
                        ? "Isi checklist tugas Harian/Mingguan/Bulanan dan laporkan langsung ke Direksi & Owner."
                        : "Checklist tugas seluruh lini manager (Operasional, Keuangan, Pembelanjaan, HRD, Marketing) — dikelola Owner & Direksi, dilaporkan langsung ke Direksi & Owner."}
                    </div>
                  </div>
                  {canSubmitManagerRoleChecklist && (
                    <button onClick={() => setShowManagerRoleChecklistForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: divisionMap[myDivisionId].color }}>
                      <Plus size={15} /> Isi Checklist
                    </button>
                  )}
                  {(hasFullAccess || myDirectorDivisionId) && (
                    <div className="flex flex-wrap gap-2">
                      {MANAGER_CHECKLIST_DIVISIONS.filter(divId => hasFullAccess || divId === myDirectorDivisionId).map(divId => (
                        <button key={divId} onClick={() => setShowTemplateEditorFor({ kind: "managerRole", key: divId, title: divisionMap[divId].lead, accentColor: divisionMap[divId].color, templates: MANAGER_CHECKLIST_TEMPLATES_BY_DIVISION[divId] })}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                          <Settings2 size={14} /> Kelola ({divisionMap[divId].name})
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-1 mt-3 mb-4 rounded-xl overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                  {CHECKLIST_PERIODS.map(p => (
                    <button key={p} onClick={() => setManagerRoleChecklistPeriod(p)}
                      className="px-3 py-1.5 text-xs font-semibold"
                      style={{ background: managerRoleChecklistPeriod === p ? "#5B5A9C" : "transparent", color: managerRoleChecklistPeriod === p ? "#FFFFFF" : MUTED }}>
                      {p}
                    </button>
                  ))}
                </div>

                {showManagerRoleChecklistForm && canSubmitManagerRoleChecklist && (
                  <AssistantChecklistForm
                    templates={MANAGER_CHECKLIST_TEMPLATES_BY_DIVISION[myDivisionId]}
                    title={currentDivision.lead}
                    accentColor={divisionMap[myDivisionId].color}
                    defaultPeriode={managerRoleChecklistPeriod}
                    onCancel={() => setShowManagerRoleChecklistForm(false)}
                    onSubmit={addManagerRoleChecklist}
                  />
                )}

                <div className="space-y-3">
                  {visibleManagerRoleChecklists.map(c => {
                    const d = divisionMap[c.divisionId];
                    const totalItems = checklistTotalItems(MANAGER_CHECKLIST_TEMPLATES_BY_DIVISION[c.divisionId], c.periode);
                    const meta = MANAGER_REPORT_STATUS_META[c.status];
                    return (
                      <div key={c.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <Badge bg={d.color + "1A"} fg={d.color}>{d.name}</Badge>
                              <span className="font-semibold text-sm">{c.submittedByLabel}</span>
                              <span className="text-xs font-mono-num" style={{ color: MUTED }}>{c.tanggal}</span>
                              <Badge bg={d.color + "1A"} fg={d.color}><span className="font-mono-num">{c.checkedItems.length}/{totalItems}</span> poin selesai</Badge>
                            </div>
                            {c.catatan && <div className="text-sm" style={{ color: "#4A443C" }}>{c.catatan}</div>}
                            <AttachmentPreview attachment={c.attachment} />
                            {c.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{c.reviewedByLabel}: "{c.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {c.status === "Menunggu Peninjauan" && (hasFullAccess || myDirectorDivisionId === c.divisionId) ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideManagerRoleChecklist(c.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{c.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleManagerRoleChecklists.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada checklist {managerRoleChecklistPeriod.toLowerCase()}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {(isManagerTeam || isDirector || hasFullAccess) && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Cuti / Izin / Sakit — Manager & Assistant Manager</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {isManagerTeam
                        ? "Ajukan cuti/izin/sakit — disetujui atasan langsung, otomatis tercatat untuk penggajian oleh HRD."
                        : "Pengajuan cuti/izin/sakit lini Manager & Assistant Manager seluruh divisi — untuk keperluan penggajian."}
                    </div>
                  </div>
                  {isManagerTeam && (
                    <button onClick={() => setShowLeaveForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#5B5A9C" }}>
                      <Plus size={15} /> Ajukan
                    </button>
                  )}
                </div>

                {showLeaveForm && isManagerTeam && (
                  <LeaveRequestForm onCancel={() => setShowLeaveForm(false)} onSubmit={addLeaveRequest} />
                )}

                <div className="space-y-3 mt-3">
                  {(() => {
                    const visibleLeaveRequests = leaveRequests.filter(r => (r.level === "asisten" || r.level === "manager") && (
                      hasFullAccess || isHrdManager || r.submitterKey === mySubmitterKey || canApproveLeaveRequest(r)
                    ));
                    if (visibleLeaveRequests.length === 0) {
                      return (
                        <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                          Belum ada pengajuan cuti/izin/sakit dari lini Manager/Assistant Manager.
                        </div>
                      );
                    }
                    return visibleLeaveRequests.map(r => {
                    const meta = LEAVE_STATUS_META[r.status];
                    const d = divisionMap[r.divisionId];
                    return (
                      <div key={r.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              {d && <Badge bg={d.color + "1A"} fg={d.color}>{d.name}</Badge>}
                              <span className="font-semibold text-sm">{r.submittedByLabel}</span>
                              <Badge bg="#5B5A9C1A" fg="#5B5A9C">{r.jenis}</Badge>
                              <span className="text-xs font-mono-num" style={{ color: MUTED }}>{r.tanggalMulai}{r.tanggalMulai !== r.tanggalSelesai ? ` – ${r.tanggalSelesai}` : ""}</span>
                            </div>
                            <div className="text-sm" style={{ color: "#4A443C" }}>{r.alasan}</div>
                            <AttachmentPreview attachment={r.attachment} />
                            {r.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{r.reviewedByLabel}: "{r.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {r.status === "Menunggu Peninjauan" && canApproveLeaveRequest(r) ? (
                              <div className="flex gap-2">
                                <button onClick={() => decideLeaveRequest(r.id, "Ditolak")} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#F3E1DF", color: "#A6392E" }}><X size={15} /></button>
                                <button onClick={() => decideLeaveRequest(r.id, "Disetujui")} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#E5EEE0", color: "#4C7A2E" }}><Check size={15} /></button>
                              </div>
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{r.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                    });
                  })()}
                </div>
              </div>
            )}

            {(isAssistant || isManager || hasFullAccess) && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Lembur — Assistant Manager & Marketing</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {isAssistant
                        ? "Ajukan lembur — disetujui Manager divisi, otomatis tercatat untuk penggajian oleh HRD."
                        : "Pengajuan lembur lini Assistant Manager & tim Marketing — untuk keperluan penggajian."}
                    </div>
                  </div>
                  {isAssistant && (
                    <button onClick={() => setShowOvertimeForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#B8942E" }}>
                      <Plus size={15} /> Ajukan
                    </button>
                  )}
                </div>

                {showOvertimeForm && isAssistant && (
                  <OvertimeRequestForm onCancel={() => setShowOvertimeForm(false)} onSubmit={addOvertimeRequest} />
                )}

                <div className="space-y-3 mt-3">
                  {(() => {
                    const visibleOvertime = overtimeRequests.filter(o => hasFullAccess || isHrdManager || o.submitterKey === mySubmitterKey || canApproveOvertimeRequest(o));
                    if (visibleOvertime.length === 0) {
                      return (
                        <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                          Belum ada pengajuan lembur dari Assistant Manager/Marketing.
                        </div>
                      );
                    }
                    return visibleOvertime.map(o => {
                      const d = divisionMap[o.divisionId];
                      return (
                        <div key={o.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                          <div className="flex items-start justify-between gap-4 flex-wrap">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                                {d && <Badge bg={d.color + "1A"} fg={d.color}>{d.name}</Badge>}
                                <span className="font-semibold text-sm">{o.submittedByLabel}</span>
                                <span className="text-xs font-mono-num" style={{ color: MUTED }}>{o.tanggal} · {o.jamMulai}–{o.jamSelesai}</span>
                              </div>
                              <div className="text-sm" style={{ color: "#4A443C" }}>{o.alasan}</div>
                            </div>
                            <div className="shrink-0">
                              {o.status === "Menunggu Peninjauan" && canApproveOvertimeRequest(o) ? (
                                <div className="flex gap-2">
                                  <button onClick={() => decideOvertimeRequest(o.id, "Ditolak")} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#F3E1DF", color: "#A6392E" }}><X size={15} /></button>
                                  <button onClick={() => decideOvertimeRequest(o.id, "Disetujui")} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#E5EEE0", color: "#4C7A2E" }}><Check size={15} /></button>
                                </div>
                              ) : (
                                <Badge bg={o.status === "Disetujui" ? "#E5EEE0" : o.status === "Ditolak" ? "#F3E1DF" : "#EFEAE0"} fg={o.status === "Disetujui" ? "#4C7A2E" : o.status === "Ditolak" ? "#A6392E" : "#8A8175"}>
                                  {o.status}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {(isHrdManager || isSupervisor || isManagerTeam || hasFullAccess) && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="font-display text-lg mb-1">Kebijakan & Jadwal Libur</div>
                <div className="text-xs mb-4" style={{ color: MUTED }}>
                  Hak libur mingguan tiap pekerja — jumlah hari sesuai kebijakan per level, hari bebas dipilih sesuai kebutuhan operasional (tidak harus Sabtu/Minggu), diatur atasan langsung. Hari libur terjadwal otomatis dikecualikan dari deteksi keterlambatan/mangkir.
                </div>

                <div className="grid sm:grid-cols-3 gap-3 mb-4">
                  {Object.keys(LIBUR_LEVEL_LABEL).map(level => (
                    <div key={level} className="rounded-xl p-3" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                      <div className="text-xs mb-1" style={{ color: MUTED }}>{LIBUR_LEVEL_LABEL[level]}</div>
                      {(isHrdManager || hasFullAccess) ? (
                        <div className="flex items-center gap-2">
                          <select value={liburPolicy[level]} onChange={e => updateLiburPolicy(level, Number(e.target.value))}
                            className="px-2 py-1 rounded-lg text-sm font-mono-num font-bold" style={{ border: `1px solid ${LINE}` }}>
                            <option value={1}>1</option>
                            <option value={2}>2</option>
                          </select>
                          <span className="text-xs" style={{ color: MUTED }}>hari/minggu</span>
                        </div>
                      ) : (
                        <div className="font-mono-num text-lg font-bold">{liburPolicy[level]} <span className="text-xs font-normal" style={{ color: MUTED }}>hari/minggu</span></div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  {jadwalLibur.filter(j => hasFullAccess || isHrdManager || canManageJadwalLibur(j) || j.submitterKey === mySubmitterKey).map(j => {
                    const isEditing = editingJadwalKey === j.submitterKey;
                    const canManage = canManageJadwalLibur(j);
                    return (
                      <div key={j.submitterKey} className="rounded-xl p-3" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div className="min-w-0">
                            <span className="text-sm font-medium">{j.submittedByLabel}</span>
                            <span className="text-xs ml-2" style={{ color: MUTED }}>{j.outlet || divisionMap[j.divisionId]?.name}</span>
                          </div>
                          {!isEditing && (
                            <div className="flex items-center gap-2 shrink-0 flex-wrap">
                              <div className="flex gap-1 flex-wrap">
                                {j.hari.map(h => <Badge key={h} bg="#5B5A9C1A" fg="#5B5A9C">{h}</Badge>)}
                              </div>
                              {canManage && (
                                <button onClick={() => { setEditingJadwalKey(j.submitterKey); setJadwalDraft(j.hari); }} className="text-xs font-semibold underline" style={{ color: MUTED }}>Ubah</button>
                              )}
                            </div>
                          )}
                        </div>
                        {isEditing && (
                          <div className="mt-2">
                            <div className="text-xs mb-1.5" style={{ color: MUTED }}>Pilih {liburPolicy[j.level]} hari:</div>
                            <div className="flex flex-wrap gap-1.5 mb-2">
                              {DAYS_OF_WEEK.map(d => {
                                const selected = jadwalDraft.includes(d);
                                return (
                                  <button key={d} type="button" onClick={() => {
                                    if (selected) setJadwalDraft(jadwalDraft.filter(x => x !== d));
                                    else if (jadwalDraft.length < liburPolicy[j.level]) setJadwalDraft([...jadwalDraft, d]);
                                  }}
                                    className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                                    style={{ background: selected ? "#5B5A9C" : "#FFFFFF", color: selected ? "#FFFFFF" : MUTED, border: `1px solid ${selected ? "#5B5A9C" : LINE}` }}>
                                    {d}
                                  </button>
                                );
                              })}
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => setEditingJadwalKey(null)} className="px-3 py-1.5 rounded-lg text-xs font-medium" style={{ color: MUTED }}>Batal</button>
                              <button onClick={() => saveJadwalLibur(j.submitterKey, jadwalDraft, j)} disabled={jadwalDraft.length !== liburPolicy[j.level]}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                                style={{ background: jadwalDraft.length === liburPolicy[j.level] ? "#5B5A9C" : "#D8CFC2", cursor: jadwalDraft.length === liburPolicy[j.level] ? "pointer" : "not-allowed" }}>
                                Simpan
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {jadwalLibur.length === 0 && (
                    <div className="text-center text-sm py-6 rounded-xl" style={{ background: PAPER, color: MUTED }}>Belum ada jadwal libur diatur.</div>
                  )}
                </div>
              </div>
            )}

            {canSeeRndChecklist && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg flex items-center gap-2">
                      <FlaskConical size={18} style={{ color: "#2E6F63" }} />
                      Checklist Tugas R&D
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canSubmitRndChecklist
                        ? `Isi checklist tugas Harian/Mingguan/Bulanan sesuai jabatan Anda (${currentRnd?.roleTitle}), laporkan ke Manager Operasional & Owner.`
                        : "Checklist tugas R&D Kopi Tekun & Ramen Kane — riset & pengembangan produk/menu baru."}
                    </div>
                  </div>
                  {canSubmitRndChecklist && (
                    <button onClick={() => setShowRndChecklistForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#2E6F63" }}>
                      <Plus size={15} /> Isi Checklist
                    </button>
                  )}
                  {(isOwner || isOperasionalManager) && (
                    <>
                      <button onClick={() => setShowTemplateEditorFor({ kind: "rnd", key: "Kopi Tekun", title: "R&D — Kopi Tekun", accentColor: "#2E6F63", templates: RND_CHECKLIST_TEMPLATES_BY_UNIT["Kopi Tekun"] })}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                        <Settings2 size={14} /> Kelola (Kopi Tekun)
                      </button>
                      <button onClick={() => setShowTemplateEditorFor({ kind: "rnd", key: "Ramen Kane", title: "R&D — Ramen Kane", accentColor: "#2E6F63", templates: RND_CHECKLIST_TEMPLATES_BY_UNIT["Ramen Kane"] })}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                        <Settings2 size={14} /> Kelola (Ramen Kane)
                      </button>
                    </>
                  )}
                </div>

                <div className="flex gap-1 mt-3 mb-4 rounded-xl overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                  {CHECKLIST_PERIODS.map(p => (
                    <button key={p} onClick={() => setRndChecklistPeriod(p)}
                      className="px-3 py-1.5 text-xs font-semibold"
                      style={{ background: rndChecklistPeriod === p ? "#2E6F63" : "transparent", color: rndChecklistPeriod === p ? "#FFFFFF" : MUTED }}>
                      {p}
                    </button>
                  ))}
                </div>

                {showRndChecklistForm && canSubmitRndChecklist && (
                  <AssistantChecklistForm
                    templates={RND_CHECKLIST_TEMPLATES_BY_UNIT[currentRnd?.businessUnit || "Kopi Tekun"]}
                    title={`${currentRnd?.roleTitle} — ${currentRnd?.businessUnit}`}
                    accentColor="#2E6F63"
                    defaultPeriode={rndChecklistPeriod}
                    onCancel={() => setShowRndChecklistForm(false)}
                    onSubmit={addRndChecklist}
                  />
                )}

                <div className="space-y-3">
                  {visibleRndChecklists.map(c => {
                    const totalItems = checklistTotalItems(RND_CHECKLIST_TEMPLATES_BY_UNIT[c.businessUnit || "Kopi Tekun"], c.periode);
                    const meta = MANAGER_REPORT_STATUS_META[c.status];
                    return (
                      <div key={c.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <Badge bg="#2E6F631A" fg="#2E6F63">{c.businessUnit}</Badge>
                              <span className="font-semibold text-sm">{c.submittedByLabel}</span>
                              <span className="text-xs font-mono-num" style={{ color: MUTED }}>{c.tanggal}</span>
                              <Badge bg="#2E6F631A" fg="#2E6F63"><span className="font-mono-num">{c.checkedItems.length}/{totalItems}</span> poin selesai</Badge>
                            </div>
                            {c.catatan && <div className="text-sm" style={{ color: "#4A443C" }}>{c.catatan}</div>}
                            <AttachmentPreview attachment={c.attachment} />
                            {c.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{c.reviewedByLabel}: "{c.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {c.status === "Menunggu Peninjauan" && canReviewRndChecklist ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideRndChecklist(c.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{c.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleRndChecklists.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada checklist {rndChecklistPeriod.toLowerCase()}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeePembelanjaanChecklist && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Checklist Tugas Tim Pembelanjaan</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canSubmitPembelanjaanChecklist
                        ? "Isi checklist tugas Harian/Mingguan/Bulanan dan laporkan ke Manager Pembelanjaan, Direksi & Owner."
                        : "Checklist tugas tim pembelanjaan — memastikan pasokan bahan baku & kontrol harga terjaga."}
                    </div>
                  </div>
                  {canSubmitPembelanjaanChecklist && (
                    <button onClick={() => setShowPembelanjaanChecklistForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: divisionMap.pembelanjaan.color }}>
                      <Plus size={15} /> Isi Checklist
                    </button>
                  )}
                  {(isOwner || isPembelanjaanManager) && (
                    <button onClick={() => setShowTemplateEditorFor({ kind: "pembelanjaan", key: null, title: "Tim Pembelanjaan", accentColor: divisionMap.pembelanjaan.color, templates: PEMBELANJAAN_CHECKLIST_TEMPLATES })}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                      <Settings2 size={14} /> Kelola Checklist
                    </button>
                  )}
                </div>

                <div className="flex gap-1 mt-3 mb-4 rounded-xl overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                  {CHECKLIST_PERIODS.map(p => (
                    <button key={p} onClick={() => setPembelanjaanChecklistPeriod(p)}
                      className="px-3 py-1.5 text-xs font-semibold"
                      style={{ background: pembelanjaanChecklistPeriod === p ? divisionMap.pembelanjaan.color : "transparent", color: pembelanjaanChecklistPeriod === p ? "#FFFFFF" : MUTED }}>
                      {p}
                    </button>
                  ))}
                </div>

                {showPembelanjaanChecklistForm && canSubmitPembelanjaanChecklist && (
                  <AssistantChecklistForm
                    templates={PEMBELANJAAN_CHECKLIST_TEMPLATES}
                    title="Tim Pembelanjaan"
                    accentColor={divisionMap.pembelanjaan.color}
                    defaultPeriode={pembelanjaanChecklistPeriod}
                    onCancel={() => setShowPembelanjaanChecklistForm(false)}
                    onSubmit={addPembelanjaanChecklist}
                  />
                )}

                <div className="space-y-3">
                  {visiblePembelanjaanChecklists.map(c => {
                    const totalItems = checklistTotalItems(PEMBELANJAAN_CHECKLIST_TEMPLATES, c.periode);
                    const meta = MANAGER_REPORT_STATUS_META[c.status];
                    return (
                      <div key={c.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <span className="font-semibold text-sm">{c.submittedByLabel}</span>
                              <span className="text-xs font-mono-num" style={{ color: MUTED }}>{c.tanggal}</span>
                              <Badge bg={divisionMap.pembelanjaan.color + "1A"} fg={divisionMap.pembelanjaan.color}><span className="font-mono-num">{c.checkedItems.length}/{totalItems}</span> poin selesai</Badge>
                            </div>
                            {c.catatan && <div className="text-sm" style={{ color: "#4A443C" }}>{c.catatan}</div>}
                            <AttachmentPreview attachment={c.attachment} />
                            {c.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{c.reviewedByLabel}: "{c.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {c.status === "Menunggu Peninjauan" && canReviewPembelanjaanChecklist ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decidePembelanjaanChecklist(c.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{c.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visiblePembelanjaanChecklists.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada checklist {pembelanjaanChecklistPeriod.toLowerCase()}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeeSupervisorPurchasingChecklist && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Checklist Tugas Supervisor — Purchasing</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canSubmitSupervisorPurchasingChecklist
                        ? "Isi checklist stok & penerimaan barang outlet Anda, laporkan ke Asisten Manager Pembelanjaan."
                        : "Checklist stok, penerimaan barang, dan kendala supplier per outlet — dilaporkan ke Asisten Manager Pembelanjaan."}
                    </div>
                  </div>
                  {canSubmitSupervisorPurchasingChecklist && (
                    <button onClick={() => setShowSupervisorPurchasingChecklistForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: divisionMap.pembelanjaan.color }}>
                      <Plus size={15} /> Isi Checklist
                    </button>
                  )}
                  {(isOwner || isPembelanjaanManager || isPembelanjaanAssistant) && (
                    <button onClick={() => setShowTemplateEditorFor({ kind: "supervisorPurchasing", key: null, title: "Supervisor Outlet — Purchasing", accentColor: divisionMap.pembelanjaan.color, templates: SUPERVISOR_PURCHASING_CHECKLIST_TEMPLATES })}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                      <Settings2 size={14} /> Kelola Checklist
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-3 mb-4">
                  <div className="flex gap-1 rounded-xl overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                    {CHECKLIST_PERIODS.map(p => (
                      <button key={p} onClick={() => setSupervisorPurchasingChecklistPeriod(p)}
                        className="px-3 py-1.5 text-xs font-semibold"
                        style={{ background: supervisorPurchasingChecklistPeriod === p ? divisionMap.pembelanjaan.color : "transparent", color: supervisorPurchasingChecklistPeriod === p ? "#FFFFFF" : MUTED }}>
                        {p}
                      </button>
                    ))}
                  </div>
                  {!isSupervisor && (
                    <select
                      value={supervisorPurchasingChecklistOutletFilter}
                      onChange={e => setSupervisorPurchasingChecklistOutletFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl text-xs"
                      style={{ border: `1px solid ${LINE}` }}
                    >
                      <option>Semua Outlet</option>
                      {outlets.map(o => <option key={o.id} value={o.name}>{o.name}</option>)}
                    </select>
                  )}
                </div>

                {showSupervisorPurchasingChecklistForm && canSubmitSupervisorPurchasingChecklist && (
                  <AssistantChecklistForm
                    templates={SUPERVISOR_PURCHASING_CHECKLIST_TEMPLATES}
                    title="Supervisor Outlet (Purchasing)"
                    accentColor={divisionMap.pembelanjaan.color}
                    defaultPeriode={supervisorPurchasingChecklistPeriod}
                    outletOptions={[supervisorOutlet]}
                    onCancel={() => setShowSupervisorPurchasingChecklistForm(false)}
                    onSubmit={addSupervisorPurchasingChecklist}
                  />
                )}

                <div className="space-y-3">
                  {visibleSupervisorPurchasingChecklists.map(c => {
                    const totalItems = checklistTotalItems(SUPERVISOR_PURCHASING_CHECKLIST_TEMPLATES, c.periode);
                    const meta = MANAGER_REPORT_STATUS_META[c.status];
                    return (
                      <div key={c.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <Badge bg={divisionMap.pembelanjaan.color + "1A"} fg={divisionMap.pembelanjaan.color}>{c.outlet}</Badge>
                              <span className="font-semibold text-sm">{c.submittedByLabel}</span>
                              <span className="text-xs font-mono-num" style={{ color: MUTED }}>{c.tanggal}</span>
                              <Badge bg={divisionMap.pembelanjaan.color + "1A"} fg={divisionMap.pembelanjaan.color}><span className="font-mono-num">{c.checkedItems.length}/{totalItems}</span> poin selesai</Badge>
                            </div>
                            {c.catatan && <div className="text-sm" style={{ color: "#4A443C" }}>{c.catatan}</div>}
                            <AttachmentPreview attachment={c.attachment} />
                            {c.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{c.reviewedByLabel}: "{c.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {c.status === "Menunggu Peninjauan" && canReviewSupervisorPurchasingChecklist(c) ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideSupervisorPurchasingChecklist(c.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{c.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleSupervisorPurchasingChecklists.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada checklist {supervisorPurchasingChecklistPeriod.toLowerCase()}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeeWorkLocation && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg flex items-center gap-2">
                      <Store size={18} style={{ color: "#5B5A9C" }} />
                      Kontrol Lokasi & Presensi Kerja Fleksibel
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canSubmitWorkLocation
                        ? "Check-in lokasi kerja hari ini: Kantor / Visit Cabang Gerai / WFA — wajib lampiran bukti."
                        : "Kontrol lokasi & aktivitas kerja lini Assistant Manager dan tim Marketing yang bekerja fleksibel."}
                    </div>
                  </div>
                  {canSubmitWorkLocation && (
                    <button onClick={() => setShowWorkLocationForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#5B5A9C" }}>
                      <Plus size={15} /> Check-in Hari Ini
                    </button>
                  )}
                </div>

                {(isHrdManager || hasFullAccess) && (() => {
                  const belumLapor = assistants.filter(a =>
                    !workLocationLogs.some(l => l.submitterKey === a.id) &&
                    !leaveRequests.some(r => r.submitterKey === a.id) &&
                    !isScheduledOffToday(a.id)
                  );
                  if (belumLapor.length === 0) return null;
                  return (
                    <div className="mt-3 rounded-xl p-3" style={{ background: "#F3E1DF", border: "1px solid #E7B3AC" }}>
                      <div className="text-xs font-semibold flex items-center gap-1.5 mb-1" style={{ color: "#A6392E" }}>
                        <AlertTriangle size={13} /> Belum Lapor Hari Ini ({belumLapor.length}) — belum check-in, belum izin/cuti, & bukan jadwal libur
                      </div>
                      <div className="text-xs" style={{ color: "#7A2820" }}>
                        {belumLapor.map(a => `${a.name} (${divisionMap[a.divisionId]?.name || "-"})`).join(", ")}
                      </div>
                    </div>
                  );
                })()}

                {!canSubmitWorkLocation && (
                  <div className="mt-3 mb-1">
                    <select
                      value={workLocationDivisionFilter}
                      onChange={e => setWorkLocationDivisionFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl text-xs"
                      style={{ border: `1px solid ${LINE}` }}
                    >
                      <option>Semua Divisi</option>
                      {divisions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                )}

                {showWorkLocationForm && canSubmitWorkLocation && (
                  <WorkLocationForm outlets={outlets} accentColor="#5B5A9C" onCancel={() => setShowWorkLocationForm(false)} onSubmit={addWorkLocationLog} />
                )}

                <div className="space-y-3 mt-3">
                  {visibleWorkLocationLogs.map(l => {
                    const d = divisionMap[l.divisionId];
                    const meta = MANAGER_REPORT_STATUS_META[l.status];
                    return (
                      <div key={l.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              {d && <Badge bg={d.color + "1A"} fg={d.color}>{d.name}</Badge>}
                              <Badge bg="#5B5A9C1A" fg="#5B5A9C">{l.lokasiKerja}{l.outletDikunjungi ? ` — ${l.outletDikunjungi}` : ""}</Badge>
                              <span className="font-semibold text-sm">{l.submittedByLabel}</span>
                              <span className="text-xs" style={{ color: MUTED }}>{l.tanggal} · mulai {l.waktuMulai}</span>
                            </div>
                            <div className="text-sm" style={{ color: "#4A443C" }}>{l.ringkasanKerja}</div>
                            <AttachmentPreview attachment={l.attachment} />
                            {l.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{l.reviewedByLabel}: "{l.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {l.status === "Menunggu Peninjauan" && canReviewWorkLocation(l) ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideWorkLocationLog(l.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{l.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleWorkLocationLogs.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada check-in hari ini.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeeManagerReports && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Laporan Kerja Harian Manager</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {isOwner
                        ? "Laporan kerja harian dari seluruh lini manager — tinjau dan tandai Diterima atau perlu Revisi."
                        : "Laporkan pekerjaan harian Anda ke Direktur & Owner, lengkap dengan lampiran foto/PDF/Excel."}
                    </div>
                  </div>
                  {isManager && (
                    <button onClick={() => setShowManagerReportForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: currentDivision.color }}>
                      <Plus size={15} /> Kirim Laporan Hari Ini
                    </button>
                  )}
                </div>

                {showManagerReportForm && isManager && (
                  <ManagerDailyReportForm onCancel={() => setShowManagerReportForm(false)} onSubmit={addManagerDailyReport} accentColor={currentDivision.color} />
                )}

                <div className="space-y-3 mt-3">
                  {visibleManagerReports.map(r => {
                    const d = divisionMap[r.divisionId];
                    const meta = MANAGER_REPORT_STATUS_META[r.status];
                    return (
                      <div key={r.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5" style={{ background: d.color + "1A" }}>
                              <d.Icon size={16} style={{ color: d.color }} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                                <span className="font-semibold text-sm">{r.managerLabel}</span>
                                <span className="text-xs" style={{ color: MUTED }}>{r.tanggal}</span>
                              </div>
                              <div className="text-sm" style={{ color: "#4A443C" }}>{r.ringkasan}</div>
                              <AttachmentPreview attachment={r.attachment} />
                              {r.reviewNote && (
                                <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                  <MessageSquareText size={12} className="mt-0.5" />
                                  <span>{r.reviewedByLabel}: "{r.reviewNote}"</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="shrink-0">
                            {r.status === "Menunggu Peninjauan" && canDecideManagerReport ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideManagerReport(r.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{r.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleManagerReports.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada laporan kerja harian.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeeContentCalendar && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="font-display text-lg mb-1">Struktur Tim Marketing</div>
                <div className="text-xs mb-4" style={{ color: MUTED }}>Manager & 4 peran spesialis di divisi Marketing, masing-masing dengan fokus tugas berbeda.</div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="rounded-xl p-3.5" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0" style={{ background: divisionMap.marketing.color + "1A" }}>
                        <Crown size={13} style={{ color: divisionMap.marketing.color }} />
                      </div>
                      <div className="text-sm font-semibold">{divisionMap.marketing.managerName} <span style={{ fontWeight: 400, color: MUTED }}>(Manager Marketing)</span></div>
                    </div>
                    <div className="text-xs font-semibold mb-1" style={{ color: divisionMap.marketing.color }}>{divisionMap.marketing.roleTitle}</div>
                    <div className="text-xs" style={{ color: MUTED }}>{divisionMap.marketing.taskDesc}</div>
                  </div>
                  {assistantsByDivision(assistants, "marketing").map(a => (
                    <div key={a.id} className="rounded-xl p-3.5" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0" style={{ background: divisionMap.marketing.color + "1A" }}>
                          <UserCog size={13} style={{ color: divisionMap.marketing.color }} />
                        </div>
                        <div className="text-sm font-semibold">{a.name}</div>
                      </div>
                      <div className="text-xs font-semibold mb-1" style={{ color: divisionMap.marketing.color }}>{a.roleTitle}</div>
                      <div className="text-xs" style={{ color: MUTED }}>{a.taskDesc}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {canSeeMarketingChecklist && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Checklist Tugas Tim Marketing</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canSubmitMarketingChecklist
                        ? `Isi checklist Harian/Mingguan/Bulanan sesuai jabatan Anda (${myMarketingRoleTitle}).`
                        : "Checklist tugas tiap jabatan di tim Marketing — Digital & Social, Content Creator, Graphic Designer, dan Admin/Event/KOL."}
                    </div>
                  </div>
                  {canSubmitMarketingChecklist && (
                    <button onClick={() => setShowMarketingChecklistForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: divisionMap.marketing.color }}>
                      <Plus size={15} /> Isi Checklist
                    </button>
                  )}
                  {(isOwner || isMarketingManager) && (
                    <div className="flex gap-1.5 flex-wrap">
                      {Object.keys(MARKETING_CHECKLIST_TEMPLATES_BY_ROLE).map(rt => (
                        <button key={rt} onClick={() => setShowTemplateEditorFor({ kind: "marketing", key: rt, title: rt, accentColor: divisionMap.marketing.color, templates: MARKETING_CHECKLIST_TEMPLATES_BY_ROLE[rt] })}
                          className="flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                          <Settings2 size={12} /> {rt.split(" / ")[0].split(",")[0]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-1 mt-3 mb-4 rounded-xl overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                  {CHECKLIST_PERIODS.map(p => (
                    <button key={p} onClick={() => setMarketingChecklistPeriod(p)}
                      className="px-3 py-1.5 text-xs font-semibold"
                      style={{ background: marketingChecklistPeriod === p ? divisionMap.marketing.color : "transparent", color: marketingChecklistPeriod === p ? "#FFFFFF" : MUTED }}>
                      {p}
                    </button>
                  ))}
                </div>

                {showMarketingChecklistForm && canSubmitMarketingChecklist && myMarketingRoleTitle && (
                  <AssistantChecklistForm
                    templates={MARKETING_CHECKLIST_TEMPLATES_BY_ROLE[myMarketingRoleTitle]}
                    title={myMarketingRoleTitle}
                    accentColor={divisionMap.marketing.color}
                    defaultPeriode={marketingChecklistPeriod}
                    onCancel={() => setShowMarketingChecklistForm(false)}
                    onSubmit={addMarketingChecklist}
                  />
                )}

                <div className="space-y-3">
                  {visibleMarketingChecklists.map(c => {
                    const totalItems = checklistTotalItems(MARKETING_CHECKLIST_TEMPLATES_BY_ROLE[c.roleTitle], c.periode);
                    const meta = MANAGER_REPORT_STATUS_META[c.status];
                    return (
                      <div key={c.id} className="rounded-2xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <Badge bg={divisionMap.marketing.color + "1A"} fg={divisionMap.marketing.color}>{c.roleTitle}</Badge>
                              <span className="font-semibold text-sm">{c.submittedByLabel}</span>
                              <span className="text-xs font-mono-num" style={{ color: MUTED }}>{c.tanggal}</span>
                              <Badge bg={divisionMap.marketing.color + "1A"} fg={divisionMap.marketing.color}><span className="font-mono-num">{c.checkedItems.length}/{totalItems}</span> poin selesai</Badge>
                            </div>
                            {c.catatan && <div className="text-sm" style={{ color: "#4A443C" }}>{c.catatan}</div>}
                            <AttachmentPreview attachment={c.attachment} />
                            {c.reviewNote && (
                              <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: meta.fg }}>
                                <MessageSquareText size={12} className="mt-0.5" />
                                <span>{c.reviewedByLabel}: "{c.reviewNote}"</span>
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {c.status === "Menunggu Peninjauan" && canReviewMarketingChecklist(c) ? (
                              <ManagerReportReviewButtons onDecide={(decision, note) => decideMarketingChecklist(c.id, decision, note)} />
                            ) : (
                              <Badge bg={meta.bg} fg={meta.fg}>{c.status}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {visibleMarketingChecklists.length === 0 && (
                    <div className="text-center text-sm py-8 rounded-2xl" style={{ background: PAPER, border: `1px solid ${LINE}`, color: MUTED }}>
                      Belum ada checklist {marketingChecklistPeriod.toLowerCase()}.
                    </div>
                  )}
                </div>
              </div>
            )}

            {canSeeContentCalendar && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Kalender Konten Marketing</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {canCreateContent
                        ? "Susun & tugaskan konten harian/bulanan/tahunan ke assistant manager marketing."
                        : isAssistant && myDivisionId === "marketing"
                          ? "Kerjakan tugas konten yang diberikan Manager Marketing, lalu laporkan progresnya di sini."
                          : "Progres konten harian, bulanan, dan tahunan yang ditugaskan Manager Marketing ke tiap asisten."}
                    </div>
                  </div>
                  {canCreateContent && (
                    <button onClick={() => setShowContentForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#B8942E" }}>
                      <Plus size={15} /> Tugaskan Konten
                    </button>
                  )}
                </div>

                <div className="flex gap-1 mt-3 mb-4 rounded-xl overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                  {CONTENT_TYPES.map(t => (
                    <button key={t.id} onClick={() => setContentTypeFilter(t.id)}
                      className="px-3 py-1.5 text-xs font-semibold"
                      style={{ background: contentTypeFilter === t.id ? t.color : "transparent", color: contentTypeFilter === t.id ? "#FFFFFF" : MUTED }}>
                      {t.label}
                    </button>
                  ))}
                </div>

                {showContentForm && canCreateContent && (
                  <ContentCalendarForm
                    assistantOptions={assistantsByDivision(assistants, "marketing")}
                    onCancel={() => setShowContentForm(false)}
                    onSubmit={addContentItem}
                    defaultJenis={contentTypeFilter}
                  />
                )}

                <div className="rounded-xl overflow-hidden mt-3" style={{ border: `1px solid ${LINE}` }}>
                  <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr style={{ background: PAPER, color: MUTED }} className="text-left text-xs uppercase tracking-wide">
                        <th className="px-4 py-2.5 font-semibold">Konten</th>
                        <th className="px-4 py-2.5 font-semibold">Periode</th>
                        <th className="px-4 py-2.5 font-semibold">Ditugaskan ke</th>
                        <th className="px-4 py-2.5 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contentCalendarFiltered.map(c => {
                        const assigneeObj = c.assignedTo === "all" ? null : assistants.find(a => a.id === c.assignedTo);
                        const assigneeName = c.assignedTo === "all" ? "Semua Asisten" : (assigneeObj ? `${assigneeObj.name}${assigneeObj.roleTitle ? ` — ${assigneeObj.roleTitle}` : ""}` : "—");
                        const editable = canEditContentStatus(c);
                        return (
                          <tr key={c.id} style={{ borderTop: `1px solid ${LINE}` }}>
                            <td className="px-4 py-2.5 font-medium">
                              {c.judul}
                              {c.platform && c.platform !== "-" && <div className="text-xs font-normal mt-0.5" style={{ color: MUTED }}>{c.platform}</div>}
                              <AttachmentPreview attachment={c.attachment} />
                            </td>
                            <td className="px-4 py-2.5" style={{ color: MUTED }}>{c.periode}</td>
                            <td className="px-4 py-2.5">
                              <Badge bg="#EFEAE0" fg={MUTED}>{assigneeName}</Badge>
                            </td>
                            <td className="px-4 py-2.5">
                              {editable ? (
                                <select
                                  value={c.status}
                                  onChange={e => updateContentStatus(c.id, e.target.value)}
                                  className="text-xs font-semibold rounded-full px-2.5 py-1 border-0 outline-none"
                                  style={{ background: STATUS_COLOR[c.status].bg, color: STATUS_COLOR[c.status].fg }}
                                >
                                  {Object.keys(STATUS_COLOR).map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                              ) : (
                                <Badge bg={STATUS_COLOR[c.status].bg} fg={STATUS_COLOR[c.status].fg}>{c.status}</Badge>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {contentCalendarFiltered.length === 0 && (
                        <tr><td colSpan={4} className="px-4 py-6 text-center text-sm" style={{ color: MUTED }}>Belum ada konten {contentTypeFilter.toLowerCase()}.</td></tr>
                      )}
                    </tbody>
                  </table>
                  </div>
                </div>
              </div>
            )}

            {(isOwner || isManagerTeam) && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="font-display text-lg mb-1">Omzet per Outlet (juta Rp, bulan berjalan)</div>
                <div className="text-xs mb-4" style={{ color: MUTED }}>Data simulasi — hubungkan ke sistem kasir/POS untuk data real-time.</div>
                <div style={{ width: "100%", height: 220 }}>
                  <ResponsiveContainer>
                    <BarChart data={chartData}>
                      <CartesianGrid vertical={false} stroke={LINE} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: MUTED }} axisLine={{ stroke: LINE }} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 12 }} />
                      <Bar dataKey="Omzet" fill="#1FA7A0" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {(isOwner || isManagerTeam) && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Struk & Pengunjung Konsumen</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>Direkap otomatis dari laporan harian supervisor per outlet.</div>
                  </div>
                  <div className="flex rounded-xl overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
                    {["mingguan", "bulanan"].map(p => (
                      <button key={p} onClick={() => setTrafficPeriod(p)}
                        className="px-3 py-1.5 text-xs font-semibold capitalize"
                        style={{ background: trafficPeriod === p ? "#1FA7A0" : "transparent", color: trafficPeriod === p ? "#FFFFFF" : MUTED }}>
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-6 mb-4">
                  <div>
                    <div className="text-xs" style={{ color: MUTED }}>Total Struk / Nota</div>
                    <div className="font-display text-2xl">{trafficTotals.struk.toLocaleString("id-ID")}</div>
                  </div>
                  <div>
                    <div className="text-xs" style={{ color: MUTED }}>Total Pengunjung</div>
                    <div className="font-display text-2xl">{trafficTotals.pengunjung.toLocaleString("id-ID")}</div>
                  </div>
                </div>

                {trafficData.length > 0 ? (
                  <div style={{ width: "100%", height: 240 }}>
                    <ResponsiveContainer>
                      <BarChart data={trafficData.map(o => ({ name: o.name.replace("Outlet ", "O"), Struk: o.struk, Pengunjung: o.pengunjung }))}>
                        <CartesianGrid vertical={false} stroke={LINE} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: MUTED }} axisLine={{ stroke: LINE }} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 12 }} />
                        <Bar dataKey="Struk" fill="#5B5A9C" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Pengunjung" fill="#2E6F63" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="text-center text-sm py-10" style={{ color: MUTED }}>
                    Belum ada laporan supervisor berisi data struk/pengunjung pada periode {trafficPeriod} ini.
                  </div>
                )}
              </div>
            )}

            <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
              <div className="font-display text-lg mb-4">Status {outlets.length} Outlet</div>
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-3">
                {outlets.map(o => (
                  <div key={o.id} className="rounded-xl px-3 py-3 text-center" style={{ background: PAPER, border: `1px solid ${LINE}` }} title={`${o.region} · ${o.status}`}>
                    <div className="w-2 h-2 rounded-full mx-auto mb-1.5" style={{ background: OUTLET_STATUS_COLOR[o.status] }} />
                    <div className="text-xs font-semibold">{o.name}</div>
                    <div className="text-[10px]" style={{ color: MUTED }}>{o.region}</div>
                  </div>
                ))}
              </div>
              <div className="flex gap-4 mt-4 text-xs" style={{ color: MUTED }}>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: OUTLET_STATUS_COLOR.Baik }} />Baik</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: OUTLET_STATUS_COLOR.Perhatian }} />Perlu perhatian</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: OUTLET_STATUS_COLOR.Bermasalah }} />Bermasalah</span>
              </div>
            </div>

            {(isOwner || isManagerTeam) && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="font-display text-lg mb-1">Ringkasan Mingguan Performa Outlet</div>
                <div className="text-xs mb-4" style={{ color: MUTED }}>Berdasarkan omzet & laporan supervisor minggu ini · diurutkan dari outlet yang paling perlu perhatian. Terlihat oleh seluruh lini manager.</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr style={{ background: PAPER, color: MUTED }} className="text-left text-xs uppercase tracking-wide">
                        <th className="px-4 py-2.5 font-semibold">Outlet</th>
                        <th className="px-4 py-2.5 font-semibold">Supervisor</th>
                        <th className="px-4 py-2.5 font-semibold">Omzet Minggu Ini</th>
                        <th className="px-4 py-2.5 font-semibold">Pertumbuhan</th>
                        <th className="px-4 py-2.5 font-semibold">Kehadiran Rata²</th>
                        <th className="px-4 py-2.5 font-semibold">Laporan Masuk</th>
                        <th className="px-4 py-2.5 font-semibold">Kendala</th>
                        <th className="px-4 py-2.5 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {weeklyPerformance.map(o => (
                        <tr key={o.id} style={{ borderTop: `1px solid ${LINE}` }} className="hover:bg-black/[0.015] transition-colors">
                          <td className="px-4 py-2.5 font-medium">{o.name}</td>
                          <td className="px-4 py-2.5" style={{ color: MUTED }}>{o.supervisor}</td>
                          <td className="px-4 py-2.5 font-mono-num">Rp {o.omzetMinggu} jt</td>
                          <td className="px-4 py-2.5">
                            <span className="font-mono-num" style={{ color: o.pertumbuhan >= 0 ? "#4C7A2E" : "#A6392E", fontWeight: 600 }}>
                              {o.pertumbuhan >= 0 ? "+" : ""}{o.pertumbuhan.toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-mono-num" style={{ color: MUTED }}>{o.kehadiranRata}%</td>
                          <td className="px-4 py-2.5 font-mono-num" style={{ color: MUTED }}>{o.laporanMasuk} laporan</td>
                          <td className="px-4 py-2.5 font-mono-num" style={{ color: MUTED }}>{o.kendalaMinggu > 0 ? `${o.kendalaMinggu} kendala` : "—"}</td>
                          <td className="px-4 py-2.5">
                            <Badge bg={OUTLET_STATUS_COLOR[o.status] + "1A"} fg={OUTLET_STATUS_COLOR[o.status]}>{o.status}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= INSIGHT BISNIS ================= */}
        {/* ================= TIM & STRUKTUR ================= */}
        {tab === "struktur" && (isOwner || isDirector || isManagerTeam) && (
          <div className="space-y-4">
            {isOwner && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display text-lg">Kelola Outlet & Tim</div>
                    <div className="text-xs" style={{ color: MUTED }}>Buka cabang baru, tambah divisi/manager, direktur, atau assistant manager tanpa perlu bantuan developer.</div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {canManageOutlets && (
                      <>
                        <button onClick={() => { setShowAddOutletForm(s => !s); setShowAddAssistantForm(false); setShowAddDirectorForm(false); setShowAddDivisionForm(false); }}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#2E6F63" }}>
                          <Plus size={15} /> Tambah Outlet
                        </button>
                        <button onClick={() => setShowOutletList(s => !s)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                          <Settings2 size={15} /> {showOutletList ? "Tutup" : "Kelola"} Outlet
                        </button>
                      </>
                    )}
                    <button onClick={() => { setShowAddAssistantForm(s => !s); setShowAddOutletForm(false); setShowAddDirectorForm(false); setShowAddDivisionForm(false); }}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#5B5A9C" }}>
                      <Plus size={15} /> Tambah Assistant Manager
                    </button>
                    {hasFullAccess && (
                      <>
                        <button onClick={() => { setShowAddDivisionForm(s => !s); setShowAddOutletForm(false); setShowAddAssistantForm(false); setShowAddDirectorForm(false); }}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#1FA7A0" }}>
                          <Plus size={15} /> Tambah Manager (Divisi Baru)
                        </button>
                        <button onClick={() => { setShowAddDirectorForm(s => !s); setShowAddOutletForm(false); setShowAddAssistantForm(false); setShowAddDivisionForm(false); }}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#23201C" }}>
                          <Crown size={15} /> Tambah Direktur
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {showAddOutletForm && canManageOutlets && (
                  <AddOutletForm onCancel={() => setShowAddOutletForm(false)} onSubmit={addOutlet} nextNumber={outlets.length + 1} />
                )}
                {showOutletList && canManageOutlets && (
                  <div className="rounded-xl p-3.5 mt-3" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                    <div className="text-xs font-semibold mb-2" style={{ color: MUTED }}>{outlets.length} outlet terdaftar — klik hapus untuk menutup outlet.</div>
                    <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                      {outlets.map(o => (
                        <div key={o.id} className="flex items-center justify-between gap-3 rounded-lg px-3 py-2" style={{ background: CARD }}>
                          <div className="min-w-0">
                            <span className="text-sm font-medium truncate">{o.name}</span>
                            <span className="text-xs ml-2" style={{ color: MUTED }}>{o.businessUnit} · {o.region}</span>
                          </div>
                          <button onClick={() => removeOutlet(o.id)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#F3E1DF", color: "#A6392E" }}>
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                      {outlets.length === 0 && <div className="text-xs text-center py-3" style={{ color: MUTED }}>Belum ada outlet.</div>}
                    </div>
                  </div>
                )}
                {showAddAssistantForm && (
                  <AddAssistantForm divisions={divisions} onCancel={() => setShowAddAssistantForm(false)} onSubmit={addAssistant} />
                )}
                {showAddDivisionForm && hasFullAccess && (
                  <AddDivisionForm onCancel={() => setShowAddDivisionForm(false)} onSubmit={addDivision} />
                )}
                {showAddDirectorForm && hasFullAccess && (
                  <AddDirectorForm onCancel={() => setShowAddDirectorForm(false)} onSubmit={addDirector} />
                )}
              </div>
            )}

            {canManageEmployees && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <div className="font-display text-lg">Kelola Data Pekerja</div>
                    <div className="text-xs" style={{ color: MUTED }}>Ubah, tambah, atau kurangi data Direksi, Manager, Assistant Manager, Supervisor, dan Crew di seluruh gerai — untuk HRD, Direksi & Owner.</div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => setShowImportExcel(s => !s)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold" style={{ border: `1.5px solid ${"#1FA7A0"}`, color: "#1FA7A0" }}>
                      <Upload size={14} /> Import Excel
                    </button>
                    <button onClick={() => setShowEmployeeManager(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#A65361" }}>
                      <Users2 size={15} /> Buka Kelola Data Pekerja
                    </button>
                  </div>
                </div>

                {showImportExcel && (
                  <div className="rounded-xl p-4 mt-3" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                    <div className="text-xs font-semibold mb-2" style={{ color: "#1FA7A0" }}>Import Data Pekerja dari Excel</div>
                    <div className="text-[11px] mb-2" style={{ color: MUTED }}>Format kolom: <b>Nama</b>, <b>Posisi</b>, <b>Lokasi</b> (nama gerai persis), <b>Gaji Pokok</b> — baris pertama header.</div>
                    <input type="file" accept=".xlsx,.xls" onChange={e => e.target.files[0] && handleImportExcelFile(e.target.files[0])} className="text-xs mb-2" />
                    {importPreview && importPreview.error && (
                      <div className="text-xs rounded-lg p-2 mt-2" style={{ background: "#F3E1DF", color: "#A6392E" }}>{importPreview.error}</div>
                    )}
                    {Array.isArray(importPreview) && (
                      <div className="mt-2">
                        <div className="text-xs font-semibold mb-1">Pratinjau ({importPreview.length} baris ditemukan):</div>
                        <div className="max-h-40 overflow-y-auto space-y-1">
                          {importPreview.map((r, i) => (
                            <div key={i} className="text-[11px] rounded-lg px-2 py-1" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                              {r.name} — {r.jabatan} — {r.outlet} — Rp{(r.gajiPokok || 0).toLocaleString("id-ID")}
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2 mt-2">
                          <button onClick={confirmImportExcel} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: "#1FA7A0" }}>Konfirmasi Import</button>
                          <button onClick={() => { setImportPreview(null); setShowImportExcel(false); }} className="px-3 py-1.5 rounded-lg text-xs font-medium" style={{ color: MUTED }}>Batal</button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}



            {isOwner && (ceo || directors.length > 0) && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="font-display text-lg mb-1">Struktur Direksi</div>
                <div className="text-xs mb-4" style={{ color: MUTED }}>
                  {ceo ? "CEO memimpin & mengoordinasikan 4 posisi C-level di bawahnya, di atas lini manager." : "4 posisi C-level yang mengontrol arah perusahaan secara menyeluruh, di atas lini manager."}
                </div>

                {ceo && (
                  <div className="rounded-xl p-4 mb-3" style={{ background: "#174E4A", color: "#FFFFFF" }}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#FFFFFF26" }}>
                          <Shield size={15} />
                        </div>
                        <div className="text-sm font-semibold">{ceo.name} <span style={{ fontWeight: 400, color: "#CFE3E0" }}>(CEO)</span></div>
                      </div>
                      {canEditPanduan("ceo") && (
                        <button onClick={() => openPanduanEditor("ceo", null, "Panduan Kerja CEO", "CEO")}
                          className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0" style={{ background: "#FFFFFF26" }}>
                          Edit Panduan
                        </button>
                      )}
                    </div>
                    <div className="text-xs font-semibold mb-1" style={{ color: "#CFE3E0" }}>{ceo.titleFull}</div>
                    <div className="text-xs mb-2" style={{ color: "#E4EFEC" }}>{ceo.fungsiUtama}</div>
                    <ul className="text-xs space-y-1 pl-4" style={{ color: "#CFE3E0", listStyleType: "disc" }}>
                      {ceo.tanggungJawab.map((t, i) => <li key={i}>{t}</li>)}
                    </ul>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  {directors.map(d => (
                    <div key={d.id} className="rounded-xl p-3.5" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#23201C1A" }}>
                            <Crown size={13} style={{ color: "#23201C" }} />
                          </div>
                          <div className="text-sm font-semibold">{d.name} <span style={{ fontWeight: 400, color: MUTED }}>({d.titleShort})</span></div>
                        </div>
                        {canEditPanduan("direktur") && (
                          <button onClick={() => openPanduanEditor("direktur", d.id, `Panduan Kerja ${d.titleShort}`, d.titleShort)}
                            className="text-xs font-semibold px-2 py-1 rounded-lg shrink-0" style={{ background: "#174E4A1A", color: "#174E4A" }}>
                            Edit
                          </button>
                        )}
                      </div>
                      <div className="text-xs font-semibold mb-1" style={{ color: "#23201C" }}>{d.titleFull}</div>
                      <div className="text-xs mb-2" style={{ color: MUTED }}>{d.fungsiUtama}</div>
                      <ul className="text-xs space-y-1 pl-4" style={{ color: MUTED, listStyleType: "disc" }}>
                        {d.tanggungJawab.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isOwner && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="font-display text-lg mb-1">Panduan Kerja Manager & Assistant Manager</div>
                <div className="text-xs mb-4" style={{ color: MUTED }}>Disusun oleh Direktur/Manager terkait — supaya tiap divisi punya acuan kerja yang jelas, bukan cuma tugas lisan.</div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {divisions.map(dv => (
                    <div key={dv.id}>
                      <PanduanKerjaCard
                        label={`Manager ${dv.name}`} roleTag={dv.managerName}
                        data={getPanduanData("manager", dv.id)}
                        canEdit={canEditPanduan("manager", dv.id)}
                        onEdit={() => openPanduanEditor("manager", dv.id, `Panduan Kerja Manager ${dv.name}`, dv.managerName)}
                        accentColor={dv.color}
                      />
                      <div className="mt-2">
                        <PanduanKerjaCard
                          label={`Assistant Manager ${dv.name}`} roleTag={null}
                          data={getPanduanData("assistant", dv.id)}
                          canEdit={canEditPanduan("assistant", dv.id)}
                          onEdit={() => openPanduanEditor("assistant", dv.id, `Panduan Kerja Assistant Manager ${dv.name}`, "Assistant Manager")}
                          accentColor={dv.color}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isOwner && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="font-display text-lg mb-1">Panduan Kerja Supervisor & Crew</div>
                <div className="text-xs mb-4" style={{ color: MUTED }}>Panduan umum untuk seluruh outlet — disusun oleh line manajemen di atasnya.</div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <PanduanKerjaCard
                    label="Supervisor" roleTag="Semua Outlet"
                    data={getPanduanData("supervisor")}
                    canEdit={canEditPanduan("supervisor")}
                    onEdit={() => openPanduanEditor("supervisor", null, "Panduan Kerja Supervisor", "Semua Outlet")}
                  />
                  <PanduanKerjaCard
                    label="Crew" roleTag="Semua Outlet"
                    data={getPanduanData("crew")}
                    canEdit={canEditPanduan("crew")}
                    onEdit={() => openPanduanEditor("crew", null, "Panduan Kerja Crew", "Semua Outlet")}
                  />
                </div>
              </div>
            )}

            {isOwner && (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {divisions.map(d => {
                  const dTasks = tasks.filter(t => t.division === d.id);
                  const dPending = approvals.filter(a => a.division === d.id && a.status === "Pending").length;
                  const dAssts = assistantsByDivision(assistants, d.id);
                  return (
                    <div key={d.id} className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}`, borderTop: `3px solid ${d.color}` }}>
                      <div className="flex items-center gap-2 mb-2">
                        <d.Icon size={15} style={{ color: d.color }} />
                        <span className="text-sm font-semibold">{d.name}</span>
                      </div>
                      <div className="text-xs" style={{ color: MUTED }}>{d.managerName} · {d.lead}</div>
                      {dAssts.length > 0 && (
                        <div className="text-xs mt-0.5" style={{ color: MUTED }}>{dAssts.length} asisten manager</div>
                      )}
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span>Tugas aktif</span><strong className="font-mono-num">{dTasks.filter(t => t.status !== "Selesai").length}</strong>
                      </div>
                      <div className="flex items-center justify-between text-xs mt-1">
                        <span>Menunggu approval</span><strong className="font-mono-num" style={{ color: dPending ? "#A6392E" : INK }}>{dPending}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {canSeeZonePanel && (
              <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                <div className="font-display text-lg mb-1">Zona Outlet Assistant Manager</div>
                <div className="text-xs mb-4" style={{ color: MUTED }}>
                  Centang outlet mana saja yang dikontrol tiap assistant manager. Satu outlet hanya bisa dipegang satu assistant per divisi — assistant manager yang satu tidak akan melihat data outlet milik assistant manager lain.
                </div>
                <div className="space-y-5">
                  {ZONED_DIVISIONS.filter(canSeeZoneFor).map(divId => {
                    const d = divisionMap[divId];
                    const editableHere = canEditZoneFor(divId);
                    const divAssistants = assistantsByDivision(assistants, divId);
                    return (
                      <div key={divId}>
                        <div className="flex items-center gap-2 mb-2">
                          <d.Icon size={15} style={{ color: d.color }} />
                          <span className="text-sm font-semibold">{d.name}</span>
                          {!editableHere && <Badge bg="#EFEAE0" fg={MUTED}>Lihat saja</Badge>}
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          {divAssistants.map(a => {
                            const myOutlets = outlets.filter(o => o.zones?.[divId] === a.id);
                            return (
                              <div key={a.id} className="rounded-xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm font-semibold">{a.name}</span>
                                  <Badge bg={d.color + "1A"} fg={d.color}>{myOutlets.length} outlet</Badge>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1.5 max-h-52 overflow-y-auto pr-1">
                                  {outlets.map(o => {
                                    const checked = o.zones?.[divId] === a.id;
                                    const heldByOther = o.zones?.[divId] && o.zones[divId] !== a.id;
                                    return (
                                      <label key={o.id} className="flex items-center gap-1.5 text-xs" style={{ opacity: heldByOther && editableHere ? 0.45 : 1 }}>
                                        <input
                                          type="checkbox"
                                          checked={checked}
                                          disabled={!editableHere}
                                          onChange={() => setOutletZone(o.name, divId, checked ? null : a.id)}
                                          style={{ accentColor: d.color }}
                                        />
                                        {o.name}
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {outlets.some(o => !o.zones?.[divId]) && (
                          <div className="text-xs mt-2" style={{ color: MUTED }}>
                            Belum ditentukan: {outlets.filter(o => !o.zones?.[divId]).map(o => o.name).join(", ")}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "insight" && (isOwner || isManagerTeam) && (
          <div className="space-y-4">
            <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
              <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#1FA7A01A" }}>
                    <TrendingUp size={17} style={{ color: "#1FA7A0" }} />
                  </div>
                  <div>
                    <div className="font-display text-lg">Insight Bisnis</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {insightPeriod === "Harian" && "Apa yang terjadi hari ini? — dilihat Owner & Manager."}
                      {insightPeriod === "Mingguan" && "Kenapa angka tersebut terjadi? — dilihat Owner, Direksi & Manager."}
                      {insightPeriod === "Bulanan" && "Apa yang harus kita ubah bulan depan? — dilihat Owner & Direksi."}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex gap-1 rounded-lg overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
                    {["Harian", "Mingguan", ...(isOwner ? ["Bulanan"] : [])].map(p => (
                      <button key={p} onClick={() => setInsightPeriod(p)}
                        className="px-3 py-1.5 text-xs font-semibold"
                        style={{ background: insightPeriod === p ? "#1FA7A0" : "transparent", color: insightPeriod === p ? "#FFFFFF" : MUTED }}>
                        {p}
                      </button>
                    ))}
                  </div>
                  {canEditBusinessKPI && dataSourceMode === "manual" && (
                    <>
                      <button onClick={() => setShowKpiEditForm(insightPeriod.toLowerCase())}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white shrink-0" style={{ background: "#1FA7A0" }}>
                        <Settings2 size={13} /> Input Data Manual
                      </button>
                      <button onClick={() => setShowConnectPosModal(true)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shrink-0" style={{ border: `1px dashed #1FA7A0`, color: "#1FA7A0" }}>
                        <Wallet size={13} /> Hubungkan POS
                      </button>
                    </>
                  )}
                  {canEditBusinessKPI && dataSourceMode === "pos" && (
                    <>
                      <button onClick={syncPosNow} disabled={posSyncing}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white shrink-0" style={{ background: "#1FA7A0", opacity: posSyncing ? 0.7 : 1 }}>
                        {posSyncing ? "Menyinkron…" : "Sinkronkan Sekarang"}
                      </button>
                      <button onClick={() => setShowKpiEditForm(insightPeriod.toLowerCase())}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shrink-0" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                        Koreksi Manual
                      </button>
                    </>
                  )}
                  <button onClick={exportInsightExcel} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shrink-0 no-print" style={{ border: `1.5px solid ${"#1FA7A0"}`, color: "#1FA7A0" }}>
                    <FileSpreadsheet size={13} /> Export Excel
                  </button>
                  <button onClick={exportInsightPDF} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shrink-0 no-print" style={{ border: `1.5px solid ${"#1FA7A0"}`, color: "#1FA7A0" }}>
                    <Printer size={13} /> Export PDF
                  </button>
                </div>
              </div>
              {dataSourceMode === "pos" ? (
                <div className="flex items-start justify-between flex-wrap gap-2 mt-2">
                  <div className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0 mt-1" style={{ background: "#4C7A2E" }} />
                    <div className="text-[11px] leading-relaxed" style={{ color: "#4C7A2E" }}>
                      <div>Tersambung ke <strong>{posProvider}</strong></div>
                      <div>Sinkron terakhir: baru saja</div>
                    </div>
                  </div>
                  <button onClick={disconnectPos} className="text-[11px] font-medium underline shrink-0" style={{ color: MUTED }}>Putuskan koneksi</button>
                </div>
              ) : (
                <div className="text-[11px] mt-2" style={{ color: MUTED }}>Belum terhubung ke sistem kasir/POS — Assistant Manager Keuangan, Assistant Manager Operasional & HRD mengisi angka ini secara manual setiap hari/minggu/bulan.</div>
              )}
            </div>

            {isZonedAssistant && (() => {
              const myOutlets = outlets.filter(o => o.zones?.[myDivisionId] === role);
              if (myOutlets.length === 0) return null;
              const myOutletNames = new Set(myOutlets.map(o => o.name));
              const myPerf = weeklyPerformance.filter(p => myOutletNames.has(p.name));
              const myTotalOmzet = myPerf.reduce((s, p) => s + p.omzetMinggu, 0);
              const companyTotalOmzet = weeklyPerformance.reduce((s, p) => s + p.omzetMinggu, 0);
              const myAvgPerOutlet = myTotalOmzet / myPerf.length;
              const companyAvgPerOutlet = companyTotalOmzet / weeklyPerformance.length;
              const diffPercent = companyAvgPerOutlet > 0 ? ((myAvgPerOutlet - companyAvgPerOutlet) / companyAvgPerOutlet) * 100 : 0;
              const needsAttention = myPerf.filter(p => p.status !== "Baik");

              return (
                <div className="rounded-2xl p-5" style={{ background: CARD, border: "2px solid #1FA7A0" }}>
                  <div className="flex items-center gap-2 mb-1">
                    <Store size={18} style={{ color: "#1FA7A0" }} />
                    <div className="font-display text-lg">Ringkasan Performa Zona Saya</div>
                  </div>
                  <div className="text-xs mb-4" style={{ color: MUTED }}>{myOutlets.length} outlet di zona Anda minggu ini — dibandingkan rata-rata seluruh perusahaan, supaya lebih mudah ambil keputusan untuk zona Anda sendiri.</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="rounded-xl p-3" style={{ background: PAPER }}>
                      <div className="text-xs mb-1" style={{ color: MUTED }}>Outlet di Zona</div>
                      <div className="font-mono-num text-xl font-bold">{myOutlets.length}</div>
                    </div>
                    <div className="rounded-xl p-3" style={{ background: PAPER }}>
                      <div className="text-xs mb-1" style={{ color: MUTED }}>Omzet Zona Minggu Ini</div>
                      <div className="font-mono-num text-xl font-bold" style={{ color: "#1FA7A0" }}>Rp{myTotalOmzet} jt</div>
                    </div>
                    <div className="rounded-xl p-3" style={{ background: PAPER }}>
                      <div className="text-xs mb-1" style={{ color: MUTED }}>Rata-rata/Outlet vs Perusahaan</div>
                      <div className="font-mono-num text-xl font-bold" style={{ color: diffPercent >= 0 ? "#4C7A2E" : "#A6392E" }}>{diffPercent >= 0 ? "+" : ""}{diffPercent.toFixed(1)}%</div>
                    </div>
                    <div className="rounded-xl p-3" style={{ background: PAPER }}>
                      <div className="text-xs mb-1" style={{ color: MUTED }}>Perlu Perhatian</div>
                      <div className="font-mono-num text-xl font-bold" style={{ color: needsAttention.length > 0 ? "#A6392E" : "#4C7A2E" }}>{needsAttention.length} outlet</div>
                    </div>
                  </div>
                  {needsAttention.length > 0 && (
                    <div className="mt-3 text-xs" style={{ color: MUTED }}>
                      Perlu ditindaklanjuti: {needsAttention.map(p => `${p.name} (${p.status})`).join(", ")}
                    </div>
                  )}
                </div>
              );
            })()}

            {showConnectPosModal && (
              <ConnectPosModal syncing={posSyncing} onCancel={() => setShowConnectPosModal(false)} onConnect={connectPos} />
            )}
            {showKpiEditForm === "harian" && (
              <HarianKPIForm data={businessKPI.harian} onCancel={() => setShowKpiEditForm(null)} onSubmit={d => updateBusinessKPI("harian", d)} />
            )}
            {showKpiEditForm === "mingguan" && (
              <MingguanKPIForm data={businessKPI.mingguan} onCancel={() => setShowKpiEditForm(null)} onSubmit={d => updateBusinessKPI("mingguan", d)} />
            )}
            {showKpiEditForm === "bulanan" && (
              <BulananKPIForm data={businessKPI.bulanan} onCancel={() => setShowKpiEditForm(null)} onSubmit={d => updateBusinessKPI("bulanan", d)} />
            )}

            {insightPeriod === "Harian" && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: "Omzet Hari Ini", value: `Rp${(businessKPI.harian.omzetHariIni / 1000000).toFixed(1)} jt`, sub: `${businessKPI.harian.omzetHariIni >= businessKPI.harian.omzetKemarin ? "+" : ""}${(((businessKPI.harian.omzetHariIni - businessKPI.harian.omzetKemarin) / businessKPI.harian.omzetKemarin) * 100).toFixed(1)}% vs kemarin`, color: "#1FA7A0" },
                    { label: "Jumlah Transaksi", value: businessKPI.harian.jumlahTransaksi.toLocaleString("id-ID"), sub: "struk hari ini", color: "#5B5A9C" },
                    { label: "AOV", value: `Rp${Math.round(businessKPI.harian.omzetHariIni / businessKPI.harian.jumlahTransaksi).toLocaleString("id-ID")}`, sub: "rata-rata / transaksi", color: "#B8942E" },
                    { label: "Qty Produk Terjual", value: businessKPI.harian.qtyTerjual.toLocaleString("id-ID"), sub: "item terjual", color: "#2E6F63" },
                    { label: "Cash / Settlement", value: `Rp${(businessKPI.harian.cashSettlement / 1000000).toFixed(1)} jt`, sub: "sudah settle ke rekening", color: "#174E4A" },
                    { label: "Waste", value: `${businessKPI.harian.wasteJumlah} item`, sub: `≈ Rp${(businessKPI.harian.wasteNilai / 1000).toFixed(0)}rb`, color: "#A6392E" },
                    { label: "Komplain", value: businessKPI.harian.komplain, sub: "komplain hari ini", color: "#A6392E" },
                  ].map((k, i) => (
                    <div key={i} className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                      <div className="text-xs mb-1.5" style={{ color: MUTED }}>{k.label}</div>
                      <div className="font-mono-num text-xl font-bold" style={{ color: k.color }}>{k.value}</div>
                      <div className="text-[11px] mt-1" style={{ color: MUTED }}>{k.sub}</div>
                    </div>
                  ))}
                </div>

                {dataSourceMode === "pos" && (
                  <div className="grid lg:grid-cols-2 gap-4 mt-4">
                    <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-display text-base">Top 5 Produk</div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background: "#4C7A2E1A", color: "#4C7A2E" }}>Otomatis dari POS</span>
                      </div>
                      <div className="text-xs mb-4" style={{ color: MUTED }}>Produk terlaris hari ini berdasarkan jumlah terjual.</div>
                      <div className="space-y-3">
                        {POS_TOP_PRODUCTS.map((p, i) => {
                          const maxQty = POS_TOP_PRODUCTS[0].qty;
                          return (
                            <div key={p.name}>
                              <div className="flex items-center justify-between text-sm mb-1">
                                <span className="flex items-center gap-2">
                                  <span className="font-mono-num text-xs font-bold w-4 shrink-0" style={{ color: MUTED }}>{i + 1}</span>
                                  <span className="font-medium">{p.name}</span>
                                </span>
                                <span className="font-mono-num text-xs shrink-0" style={{ color: MUTED }}>{p.qty} terjual · Rp{(p.revenue / 1000).toFixed(0)}rb</span>
                              </div>
                              <div className="h-1.5 rounded-full overflow-hidden ml-6" style={{ background: LINE }}>
                                <div className="h-full rounded-full" style={{ width: `${(p.qty / maxQty) * 100}%`, background: "#1FA7A0" }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-display text-base">Sales per Hour</div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background: "#4C7A2E1A", color: "#4C7A2E" }}>Otomatis dari POS</span>
                      </div>
                      <div className="text-xs mb-3" style={{ color: MUTED }}>Pola jam ramai hari ini (dalam ratus ribu Rp) — bantu atur jadwal shift & stok.</div>
                      <div style={{ width: "100%", height: 200 }}>
                        <ResponsiveContainer>
                          <BarChart data={POS_SALES_PER_HOUR}>
                            <CartesianGrid vertical={false} stroke={LINE} />
                            <XAxis dataKey="jam" tick={{ fontSize: 10, fill: MUTED }} axisLine={{ stroke: LINE }} tickLine={false} interval={1} />
                            <YAxis tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 12 }} formatter={v => [`Rp${v * 100}rb`, "Omzet"]} labelFormatter={j => `Jam ${j}:00`} />
                            <Bar dataKey="omzet" fill="#1FA7A0" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {insightPeriod === "Mingguan" && (
              <>
                <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                  <div className="font-display text-base mb-1">Target → Actual → Variance (Minggu Berjalan)</div>
                  <div className="text-xs mb-4" style={{ color: MUTED }}>Dari sini muncul pertanyaan manajemen — misal transaksi naik tapi omzet tidak capai target, berarti AOV yang bermasalah.</div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr style={{ borderBottom: `1px solid ${LINE}` }}>
                          {["KPI", "Target", "Actual", "Selisih"].map(h => (
                            <th key={h} className="text-left py-2 px-2 text-xs font-semibold" style={{ color: MUTED }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { label: "Omzet", target: businessKPI.mingguan.target.omzet, actual: businessKPI.mingguan.actual.omzet, fmt: v => `Rp${(v / 1000000).toFixed(0)} jt`, higherIsBetter: true },
                          { label: "Transaksi", target: businessKPI.mingguan.target.transaksi, actual: businessKPI.mingguan.actual.transaksi, fmt: v => v.toLocaleString("id-ID"), higherIsBetter: true },
                          { label: "AOV", target: businessKPI.mingguan.target.aov, actual: businessKPI.mingguan.actual.aov, fmt: v => `Rp${v.toLocaleString("id-ID")}`, higherIsBetter: true },
                          { label: "Food Cost", target: businessKPI.mingguan.target.foodCost, actual: businessKPI.mingguan.actual.foodCost, fmt: v => `${v}%`, higherIsBetter: false },
                          { label: "Labor Cost", target: businessKPI.mingguan.target.laborCost, actual: businessKPI.mingguan.actual.laborCost, fmt: v => `${v}%`, higherIsBetter: false },
                          { label: "Repeat Customer", target: businessKPI.mingguan.target.repeatCustomer, actual: businessKPI.mingguan.actual.repeatCustomer, fmt: v => `${v}%`, higherIsBetter: true },
                        ].map((row, i) => {
                          const diff = row.actual - row.target;
                          const favorable = row.higherIsBetter ? diff >= 0 : diff <= 0;
                          return (
                            <tr key={i} style={{ borderBottom: `1px solid ${LINE}` }}>
                              <td className="py-2.5 px-2 font-medium">{row.label}</td>
                              <td className="py-2.5 px-2 font-mono-num" style={{ color: MUTED }}>{row.fmt(row.target)}</td>
                              <td className="py-2.5 px-2 font-mono-num font-semibold">{row.fmt(row.actual)}</td>
                              <td className="py-2.5 px-2 font-mono-num font-semibold flex items-center gap-1.5" style={{ color: favorable ? "#4C7A2E" : "#A6392E" }}>
                                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: favorable ? "#4C7A2E" : "#A6392E" }} />
                                {diff >= 0 ? "+" : ""}{row.fmt(diff).replace("Rp-", "-Rp")}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2 rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                    <div className="font-display text-base mb-3">Omzet per Hari dalam Seminggu</div>
                    <div style={{ width: "100%", height: 200 }}>
                      <ResponsiveContainer>
                        <BarChart data={businessKPI.mingguan.omzetPerHari.map(d => ({ name: d.hari, Omzet: d.omzet / 1000000 }))}>
                          <CartesianGrid vertical={false} stroke={LINE} />
                          <XAxis dataKey="name" tick={{ fontSize: 11, fill: MUTED }} axisLine={{ stroke: LINE }} tickLine={false} />
                          <YAxis tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} tickFormatter={v => `${v}jt`} />
                          <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 12 }} formatter={v => [`Rp${v} jt`, "Omzet"]} />
                          <Bar dataKey="Omzet" fill="#5B5A9C" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                      <div className="text-xs mb-1.5" style={{ color: MUTED }}>Customer Baru vs Repeat</div>
                      <div className="font-mono-num text-xl font-bold">{businessKPI.mingguan.customerBaru} <span className="text-sm font-normal font-sans" style={{ color: MUTED }}>baru</span></div>
                      <div className="font-mono-num text-xl font-bold" style={{ color: "#2E6F63" }}>{businessKPI.mingguan.customerRepeat} <span className="text-sm font-normal font-sans" style={{ color: MUTED }}>repeat</span></div>
                    </div>
                    <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                      <div className="text-xs mb-1.5" style={{ color: MUTED }}>Rating & Review</div>
                      <div className="font-mono-num text-xl font-bold">⭐ {businessKPI.mingguan.ratingReview}</div>
                      <div className="text-[11px] mt-1" style={{ color: MUTED }}>dari {businessKPI.mingguan.jumlahReview} review</div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {insightPeriod === "Bulanan" && isOwner && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                    <div className="text-xs mb-1.5" style={{ color: MUTED }}>Omzet Bulan Ini</div>
                    <div className="font-mono-num text-xl font-bold" style={{ color: "#1FA7A0" }}>Rp{(businessKPI.bulanan.omzetBulanIni / 1000000).toFixed(0)} jt</div>
                  </div>
                  <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                    <div className="text-xs mb-1.5" style={{ color: MUTED }}>Growth vs Bulan Lalu</div>
                    <div className="font-mono-num text-xl font-bold" style={{ color: "#4C7A2E" }}>+{(((businessKPI.bulanan.omzetBulanIni - businessKPI.bulanan.omzetBulanLalu) / businessKPI.bulanan.omzetBulanLalu) * 100).toFixed(1)}%</div>
                  </div>
                  <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                    <div className="text-xs mb-1.5" style={{ color: MUTED }}>Growth YoY (bulan sama)</div>
                    <div className="font-mono-num text-xl font-bold" style={{ color: "#4C7A2E" }}>+{(((businessKPI.bulanan.omzetBulanIni - businessKPI.bulanan.omzetTahunLaluBulanSama) / businessKPI.bulanan.omzetTahunLaluBulanSama) * 100).toFixed(1)}%</div>
                  </div>
                </div>

                <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-display text-base">Tren Omzet 6 Bulan Terakhir</div>
                    <div className="text-xs" style={{ color: MUTED }}>Bar labor cost % di sisi kanan</div>
                  </div>
                  <div className="text-xs mb-3" style={{ color: MUTED }}>Lihat arah pertumbuhan bisnis dari waktu ke waktu, bukan cuma snapshot bulan ini.</div>
                  <div style={{ width: "100%", height: 240 }}>
                    <ResponsiveContainer>
                      <LineChart data={businessKPI.bulanan.trendBulanan}>
                        <CartesianGrid vertical={false} stroke={LINE} />
                        <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000000).toFixed(0)}jt`} width={45} />
                        <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 12 }}
                          formatter={(v, name) => name === "omzet" ? [`Rp${(v / 1000000).toFixed(0)} jt`, "Omzet"] : [`${v}`, "Transaksi"]} />
                        <Line type="monotone" dataKey="omzet" stroke="#1FA7A0" strokeWidth={2.5} dot={{ r: 4, fill: "#1FA7A0" }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3">
                    {businessKPI.bulanan.trendBulanan.map((t, i) => (
                      <div key={i} className="text-center rounded-lg py-1.5" style={{ background: PAPER }}>
                        <div className="text-[10px]" style={{ color: MUTED }}>{t.bulan}</div>
                        <div className="text-[11px] font-mono-num font-semibold">{(t.omzet / 1000000).toFixed(0)}jt</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-4">
                  <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                    <div className="font-display text-base mb-3">Omzet per Channel</div>
                    <div style={{ width: "100%", height: 200 }}>
                      <ResponsiveContainer>
                        <BarChart data={businessKPI.bulanan.channelBreakdown.map(c => ({ name: c.channel, Omzet: c.omzet / 1000000 }))} layout="vertical">
                          <CartesianGrid horizontal={false} stroke={LINE} />
                          <XAxis type="number" tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} tickFormatter={v => `${v}jt`} />
                          <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} width={80} />
                          <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 12 }} formatter={v => [`Rp${v} jt`, "Omzet"]} />
                          <Bar dataKey="Omzet" fill="#B8942E" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                    <div className="font-display text-base mb-3">Dine-in vs Takeaway vs Delivery</div>
                    <div className="space-y-3 mt-4">
                      {[
                        { label: "Dine-in", value: businessKPI.bulanan.dineIn, color: "#1FA7A0" },
                        { label: "Takeaway", value: businessKPI.bulanan.takeaway, color: "#5B5A9C" },
                        { label: "Delivery", value: businessKPI.bulanan.delivery, color: "#B8942E" },
                      ].map(b => (
                        <div key={b.label}>
                          <div className="flex justify-between text-xs mb-1"><span>{b.label}</span><span className="font-mono-num font-semibold">{b.value}%</span></div>
                          <div className="h-2 rounded-full overflow-hidden" style={{ background: LINE }}>
                            <div className="h-full rounded-full" style={{ width: `${b.value}%`, background: b.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                  <div className="font-display text-base mb-1">SDM — Apakah Tim Menghasilkan Produktivitas?</div>
                  <div className="text-xs mb-4" style={{ color: MUTED }}>Sales ÷ Total Labor Cost = <strong className="font-mono-num">{(businessKPI.bulanan.omzetBulanIni / businessKPI.bulanan.sdm.payroll).toFixed(1)}x</strong> — tiap Rp1 labor cost menghasilkan Rp{(businessKPI.bulanan.omzetBulanIni / businessKPI.bulanan.sdm.payroll).toFixed(1)} omzet.</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: "Jumlah Karyawan", value: businessKPI.bulanan.sdm.jumlahKaryawan },
                      { label: "Payroll", value: `Rp${(businessKPI.bulanan.sdm.payroll / 1000000).toFixed(0)} jt` },
                      { label: "Labor Cost %", value: `${businessKPI.bulanan.sdm.laborCostPercent}%` },
                      { label: "Sales / Karyawan", value: `Rp${Math.round(businessKPI.bulanan.omzetBulanIni / businessKPI.bulanan.sdm.jumlahKaryawan / 1000)}rb` },
                      { label: "Kehadiran", value: `${businessKPI.bulanan.sdm.absensiPercent}%` },
                      { label: "Keterlambatan", value: `${businessKPI.bulanan.sdm.keterlambatanKali}x` },
                      { label: "Overtime", value: `${businessKPI.bulanan.sdm.overtimeJam} jam` },
                      { label: "Komplain Customer", value: businessKPI.bulanan.sdm.komplainCustomer },
                      { label: "Turnover", value: `${businessKPI.bulanan.sdm.turnoverPercent}%`, color: businessKPI.bulanan.sdm.turnoverPercent < 5 ? "#4C7A2E" : "#A6392E", target: "target <5%" },
                      { label: "Training Completion", value: `${businessKPI.bulanan.sdm.trainingCompletionPercent}%`, color: businessKPI.bulanan.sdm.trainingCompletionPercent >= 100 ? "#4C7A2E" : businessKPI.bulanan.sdm.trainingCompletionPercent >= 90 ? "#B8942E" : "#A6392E", target: "target 100%" },
                      { label: "Probation Pass Rate", value: `${businessKPI.bulanan.sdm.probationPassPercent}%`, color: businessKPI.bulanan.sdm.probationPassPercent >= 80 ? "#4C7A2E" : "#A6392E", target: "target >80%" },
                    ].map((k, i) => (
                      <div key={i} className="rounded-xl p-3" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                        <div className="text-[11px] mb-1" style={{ color: MUTED }}>{k.label}</div>
                        <div className="font-mono-num text-base font-bold" style={{ color: k.color || INK }}>{k.value}</div>
                        {k.target && <div className="text-[10px] mt-0.5" style={{ color: MUTED }}>{k.target}</div>}
                      </div>
                    ))}
                  </div>
                  <div className="text-xs mt-3" style={{ color: MUTED }}>Training bulan ini: {businessKPI.bulanan.sdm.trainingSesi} sesi · Evaluasi performa selesai: {businessKPI.bulanan.sdm.evaluasiSelesai}/{businessKPI.bulanan.sdm.evaluasiTotal} karyawan</div>
                </div>
              </>
            )}
          </div>
        )}


        {/* ================= TUGAS ================= */}
        {tab === "tugas" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#1FA7A01A" }}>
                  <ListChecks size={17} style={{ color: "#1FA7A0" }} />
                </div>
                <div className="font-display text-xl">
                  Tugas &amp; Progress
                  {isManagerTeam && ` — ${currentDivision.name}${isAssistant ? ` (${currentAssistant.roleTitle || "Asisten"}: ${currentAssistant.name})` : ""}`}
                  {isSupervisor && ` — ${supervisorOutlet}`}
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {isOwner && (
                  <button onClick={() => { setShowTaskForm(s => !s); setShowSupervisorTaskForm(false); }} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#1FA7A0" }}>
                    <Plus size={15} /> Tambah Tugas Divisi
                  </button>
                )}
                {isManagerTeam && (
                  <button onClick={() => { setShowSupervisorTaskForm(s => !s); setShowTaskForm(false); }} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: currentDivision.color }}>
                    <Plus size={15} /> Tugas untuk Supervisor
                  </button>
                )}
              </div>
            </div>

            {isSupervisor && (
              <div className="text-xs px-4 py-2.5 rounded-xl" style={{ background: "#EFE7DA", color: "#6B5A3F" }}>
                Tugas di bawah ini diberikan oleh manager/assistant manager divisi terkait khusus untuk outlet Anda.
              </div>
            )}

            {showTaskForm && isOwner && (
              <TaskForm divisions={hasFullAccess ? divisions : divisions.filter(d => d.id === myDirectorDivisionId)} onCancel={() => setShowTaskForm(false)} onSubmit={addTask} />
            )}

            {showSupervisorTaskForm && isManagerTeam && (
              <SupervisorTaskForm division={currentDivision} outlets={outlets} onCancel={() => setShowSupervisorTaskForm(false)} onSubmit={addTask} />
            )}

            <div className="rounded-2xl overflow-hidden" style={{ background: CARD, border: `1px solid ${LINE}` }}>
              <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: PAPER, color: MUTED }} className="text-left text-xs uppercase tracking-wide">
                    <th className="px-5 py-3 font-semibold">Tugas</th>
                    <th className="px-5 py-3 font-semibold">Divisi</th>
                    <th className="px-5 py-3 font-semibold">Outlet</th>
                    <th className="px-5 py-3 font-semibold">Deadline</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold text-center">Diskusi</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleTasks.map(t => {
                    const d = divisionMap[t.division];
                    const canEdit = isOwner || myDivisionId === t.division || (isSupervisor && t.outlet === supervisorOutlet);
                    const commentCount = (taskComments[t.id] || []).length;
                    return (
                      <tr key={t.id} style={{ borderTop: `1px solid ${LINE}` }} className="hover:bg-black/[0.015] transition-colors">
                        <td className="px-5 py-3.5 font-medium">{t.title}</td>
                        <td className="px-5 py-3.5">
                          <Badge bg={d.color + "1A"} fg={d.color}>{d.name}</Badge>
                        </td>
                        <td className="px-5 py-3.5" style={{ color: MUTED }}>{t.outlet}</td>
                        <td className="px-5 py-3.5 font-mono-num" style={{ color: MUTED }}>{t.deadline}</td>
                        <td className="px-5 py-3.5">
                          {canEdit ? (
                            <select
                              value={t.status}
                              onChange={e => updateTaskStatus(t.id, e.target.value)}
                              className="text-xs font-semibold rounded-full px-2.5 py-1 border-0 outline-none"
                              style={{ background: STATUS_COLOR[t.status].bg, color: STATUS_COLOR[t.status].fg }}
                            >
                              {Object.keys(STATUS_COLOR).map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                          ) : (
                            <Badge bg={STATUS_COLOR[t.status].bg} fg={STATUS_COLOR[t.status].fg}>{t.status}</Badge>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <button onClick={() => setSelectedTaskId(t.id)} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: commentCount > 0 ? "#1FA7A01A" : "transparent", color: commentCount > 0 ? "#1FA7A0" : MUTED }}>
                            <MessageSquareText size={13} /> {commentCount > 0 ? commentCount : ""}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {visibleTasks.length === 0 && (
                    <tr><td colSpan={6} className="px-5 py-8 text-center text-sm" style={{ color: MUTED }}>
                      {isSupervisor ? "Belum ada tugas dari manager untuk outlet Anda." : "Belum ada tugas."}
                    </td></tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>

            {(isSupervisor || isAssistant || isManagerTeam || isDirector || isOwner) && (() => {
              const canCreate = isSupervisor || isAssistant || isManagerTeam || isDirector;
              const myScopeDivisionId = isSupervisor ? "operasional" : isDirector ? myDirectorDivisionId : myDivisionId;
              const visibleInitiatives = isOwner || hasFullAccess
                ? initiatives
                : initiatives.filter(i => i.authorDivisionId === myScopeDivisionId);
              const INITIATIVE_STATUS_COLOR = {
                "Direncanakan": { bg: "#EFEAE0", fg: "#8A8175" },
                "Berjalan": { bg: "#E0EDF5", fg: "#2C5F82" },
                "Selesai": { bg: "#E5EEE0", fg: "#4C7A2E" },
              };
              return (
                <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                  <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                    <div>
                      <div className="font-display text-lg">Inisiatif Saya</div>
                      <div className="text-xs mt-0.5" style={{ color: MUTED }}>Pekerjaan yang Anda mulai sendiri — bukan ditugaskan atasan, bukan checklist rutin. Ruang untuk eksplorasi dan pengembangan.</div>
                    </div>
                    {canCreate && (
                      <button onClick={() => setShowInitiativeForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white shrink-0" style={{ background: "#B8942E" }}>
                        <Sparkles size={15} /> Buat Inisiatif
                      </button>
                    )}
                  </div>

                  {showInitiativeForm && canCreate && (
                    <div className="rounded-xl p-4 mt-3" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                      <input value={initiativeDraftTitle} onChange={e => setInitiativeDraftTitle(e.target.value)}
                        placeholder="Judul inisiatif (mis. Efisiensi jadwal shift outlet)" className="w-full px-3 py-2 rounded-lg text-sm mb-2" style={{ border: `1px solid ${LINE}` }} />
                      <textarea value={initiativeDraftDesc} onChange={e => setInitiativeDraftDesc(e.target.value)}
                        placeholder="Apa tujuannya, dan kenapa ini penting?" rows={3} className="w-full px-3 py-2 rounded-lg text-sm mb-2" style={{ border: `1px solid ${LINE}` }} />
                      <div className="grid sm:grid-cols-2 gap-2 mb-3">
                        <select value={initiativeDraftCategory} onChange={e => setInitiativeDraftCategory(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
                          <option>Efisiensi Operasional</option>
                          <option>Pengembangan Tim</option>
                          <option>Inovasi</option>
                          <option>Lainnya</option>
                        </select>
                        <input type="date" value={initiativeDraftTarget} onChange={e => setInitiativeDraftTarget(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}`, color: initiativeDraftTarget ? INK : MUTED }} />
                      </div>
                      <div className="flex gap-2">
                        <button onClick={addInitiative} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: "#B8942E" }}>Simpan</button>
                        <button onClick={() => setShowInitiativeForm(false)} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 mt-3">
                    {visibleInitiatives.length === 0 ? (
                      <div className="text-center text-sm py-6 rounded-xl" style={{ background: PAPER, color: MUTED }}>
                        Belum ada inisiatif. {canCreate ? "Mulai dari yang paling terasa perlu diperbaiki di area Anda." : ""}
                      </div>
                    ) : visibleInitiatives.map(i => {
                      const isMine = i.authorLabel === personLabel;
                      return (
                        <div key={i.id} className="rounded-xl p-3.5" style={{ background: PAPER }}>
                          <div className="flex items-start justify-between gap-3 flex-wrap">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                <span className="text-sm font-semibold">{i.title}</span>
                                <Badge bg="#B8942E1A" fg="#B8942E">{i.category}</Badge>
                              </div>
                              {i.description && <div className="text-xs" style={{ color: "#4A443C" }}>{i.description}</div>}
                              <div className="text-[11px] mt-1" style={{ color: MUTED }}>{i.authorLabel}{i.targetDate ? ` · Target ${i.targetDate}` : ""}</div>
                            </div>
                            {isMine ? (
                              <select value={i.status} onChange={e => updateInitiativeStatus(i.id, e.target.value)}
                                className="text-xs font-semibold rounded-full px-2.5 py-1 border-0 outline-none shrink-0"
                                style={{ background: INITIATIVE_STATUS_COLOR[i.status].bg, color: INITIATIVE_STATUS_COLOR[i.status].fg }}>
                                <option>Direncanakan</option><option>Berjalan</option><option>Selesai</option>
                              </select>
                            ) : (
                              <Badge bg={INITIATIVE_STATUS_COLOR[i.status].bg} fg={INITIATIVE_STATUS_COLOR[i.status].fg}>{i.status}</Badge>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        )}


        {/* ================= APPROVAL ================= */}
        {tab === "approval" && (
          <div className="space-y-6">
            {!isSupervisor && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#1FA7A01A" }}>
                      <CheckCircle2 size={17} style={{ color: "#1FA7A0" }} />
                    </div>
                    <div className="font-display text-xl">Approval Center {isManagerTeam && `— ${currentDivision.name}`}</div>
                  </div>
                  {isManager && (
                    <button onClick={() => setShowApprovalForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: currentDivision.color }}>
                      <Plus size={15} /> Ajukan Persetujuan
                    </button>
                  )}
                </div>

                {isAssistant && (
                  <div className="text-xs px-4 py-2.5 rounded-xl" style={{ background: "#EFE7DA", color: "#6B5A3F" }}>
                    Anda bisa melihat status pengajuan divisi ini. Pengajuan baru ke Owner hanya bisa dibuat oleh {currentDivision.managerName} ({currentDivision.lead}).
                  </div>
                )}

                {showApprovalForm && isManager && (
                  <ApprovalForm division={currentDivision} initial={reajukanDraft}
                    onCancel={() => { setShowApprovalForm(false); setReajukanDraft(null); }}
                    onSubmit={(...args) => { addApproval(...args); setReajukanDraft(null); }} />
                )}

                <div className="space-y-2.5">
                  {visibleApprovals.map(a => {
                    const d = divisionMap[a.division];
                    const bisaAjukanUlang = a.status === "Ditolak" && isManager && myDivisionId === a.division;
                    return (
                      <div key={a.id} className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5" style={{ background: d.color + "1A" }}>
                              <d.Icon size={16} style={{ color: d.color }} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="font-semibold text-sm">{a.type}</span>
                                <Badge bg={d.color + "1A"} fg={d.color}>{d.name}</Badge>
                              </div>
                              <div className="text-sm" style={{ color: "#4A443C" }}>{a.detail}</div>
                              <div className="text-xs mt-1" style={{ color: MUTED }}>{a.nominal !== "-" ? <span className="font-mono-num font-semibold" style={{ color: "#4A443C" }}>{a.nominal}</span> : null}{a.nominal !== "-" ? " · " : ""}{a.date}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {a.status === "Pending" && isOwner ? (
                              <>
                                <button onClick={() => setRejectTarget({ id: a.id, label: `${a.type} — ${a.detail}` })} className="w-9 h-9 rounded-xl flex items-center justify-center transition" style={{ background: "#F3E1DF", color: "#A6392E" }}><X size={15} /></button>
                                <button onClick={() => decideApproval(a.id, "Disetujui")} className="w-9 h-9 rounded-xl flex items-center justify-center transition" style={{ background: "#E5EEE0", color: "#4C7A2E" }}><Check size={15} /></button>
                              </>
                            ) : (
                              <Badge
                                bg={a.status === "Pending" ? "#EFEAE0" : a.status === "Disetujui" ? "#E5EEE0" : "#F3E1DF"}
                                fg={a.status === "Pending" ? "#8A8175" : a.status === "Disetujui" ? "#4C7A2E" : "#A6392E"}
                              >
                                {a.status}
                              </Badge>
                            )}
                          </div>
                        </div>
                        {a.status === "Ditolak" && a.rejectReason && (
                          <div className="mt-2.5 pt-2.5 flex items-start justify-between gap-3" style={{ borderTop: `1px solid ${LINE}` }}>
                            <div className="text-xs" style={{ color: "#A6392E" }}><strong>Alasan ditolak:</strong> {a.rejectReason}</div>
                            {bisaAjukanUlang && (
                              <button onClick={() => { setReajukanDraft({ type: a.type, detail: a.detail, amount: a.nominal }); setShowApprovalForm(true); }}
                                className="text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0" style={{ background: "#1FA7A01A", color: "#1FA7A0" }}>
                                Ajukan Ulang
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {visibleApprovals.length === 0 && (
                    <div className="text-center text-sm py-10 rounded-2xl" style={{ background: CARD, border: `1px solid ${LINE}`, color: MUTED }}>Belum ada pengajuan.</div>
                  )}
                </div>
              </div>
            )}

            {!isSupervisor && <div style={{ borderTop: `1px solid ${LINE}` }} />}

            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#1FA7A01A" }}>
                    <Receipt size={17} style={{ color: "#1FA7A0" }} />
                  </div>
                  <div>
                    <div className="font-display text-xl">Pengajuan Keuangan & Pembelanjaan</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {isFinanceManager || (isAssistant && myDivisionId === "keuangan")
                        ? "Tinjau dan setujui dulu — pengajuan yang Anda setujui akan diteruskan ke Owner untuk persetujuan akhir."
                        : isOwner
                          ? "Persetujuan akhir ada di tangan Anda, setelah pengajuan disetujui Manager Keuangan."
                          : "Pengajuan Anda akan disetujui Manager Keuangan terlebih dahulu, lalu Owner memberi persetujuan akhir."}
                    </div>
                  </div>
                </div>
                {canSubmitFinance && (
                  <button onClick={() => setShowFinanceForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#1FA7A0" }}>
                    <Plus size={15} /> Ajukan ke Manager Keuangan
                  </button>
                )}
              </div>

              {showFinanceForm && canSubmitFinance && (
                <FinanceRequestForm onCancel={() => setShowFinanceForm(false)} onSubmit={addFinanceRequest} />
              )}

              <div className="space-y-2.5">
                {visibleFinanceRequests.map(f => (
                  <div key={f.id} className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5" style={{ background: "#1FA7A01A" }}>
                          <Receipt size={16} style={{ color: "#1FA7A0" }} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <span className="font-semibold text-sm">{f.type}</span>
                            <Badge bg="#EFEAE0" fg={MUTED}>{f.submittedByLabel}</Badge>
                          </div>
                          <div className="text-sm" style={{ color: "#4A443C" }}>{f.detail}</div>
                          <div className="text-xs mt-1" style={{ color: MUTED }}>{f.nominal !== "-" ? <span className="font-mono-num font-semibold" style={{ color: "#4A443C" }}>{f.nominal}</span> : null}{f.nominal !== "-" ? " · " : ""}{f.date}</div>
                          {f.status === "Menunggu Owner" && (
                            <div className="text-xs mt-1 flex items-center gap-1" style={{ color: "#4C7A2E" }}>
                              <Check size={12} /> Sudah disetujui Manager Keuangan
                            </div>
                          )}
                          <AttachmentPreview attachment={f.attachment} />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {f.status === "Pending" && canDecideFinanceAsKeuangan ? (
                          <>
                            <button onClick={() => decideFinanceAsKeuangan(f.id, "Ditolak")} className="w-9 h-9 rounded-xl flex items-center justify-center transition" style={{ background: "#F3E1DF", color: "#A6392E" }}><X size={15} /></button>
                            <button onClick={() => decideFinanceAsKeuangan(f.id, "Disetujui")} className="w-9 h-9 rounded-xl flex items-center justify-center transition" style={{ background: "#E5EEE0", color: "#4C7A2E" }}><Check size={15} /></button>
                          </>
                        ) : f.status === "Menunggu Owner" && canDecideFinanceAsOwner ? (
                          <>
                            <button onClick={() => decideFinanceAsOwner(f.id, "Ditolak")} className="w-9 h-9 rounded-xl flex items-center justify-center transition" style={{ background: "#F3E1DF", color: "#A6392E" }}><X size={15} /></button>
                            <button onClick={() => decideFinanceAsOwner(f.id, "Disetujui")} className="w-9 h-9 rounded-xl flex items-center justify-center transition" style={{ background: "#E5EEE0", color: "#4C7A2E" }}><Check size={15} /></button>
                          </>
                        ) : (
                          <Badge bg={FINANCE_STATUS_META[f.status].bg} fg={FINANCE_STATUS_META[f.status].fg}>
                            {FINANCE_STATUS_META[f.status].label}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {visibleFinanceRequests.length === 0 && (
                  <div className="text-center text-sm py-10 rounded-2xl" style={{ background: CARD, border: `1px solid ${LINE}`, color: MUTED }}>
                    Belum ada pengajuan keuangan.
                  </div>
                )}
              </div>
            </div>

            <div style={{ borderTop: `1px solid ${LINE}` }} />

            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#5B5A9C1A" }}>
                    <ClipboardList size={17} style={{ color: "#5B5A9C" }} />
                  </div>
                  <div>
                    <div className="font-display text-xl">Pengajuan Supervisor ke Manager</div>
                    <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                      {isManagerTeam
                        ? `Pengajuan non-keuangan dari supervisor outlet yang ditujukan ke divisi ${currentDivision.name}.`
                        : isSupervisor
                          ? "Ajukan kebutuhan apa pun ke manager divisi terkait — lengkap dengan lampiran foto/Excel/PDF."
                          : isOwner
                            ? "Seluruh pengajuan supervisor ke tiap manager divisi, beserta status persetujuannya."
                            : "Fitur ini khusus untuk supervisor dan manager divisi."}
                    </div>
                  </div>
                </div>
                {isSupervisor && (
                  <button onClick={() => setShowSupervisorRequestForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#5B5A9C" }}>
                    <Plus size={15} /> Ajukan ke Manager
                  </button>
                )}
              </div>

              {showSupervisorRequestForm && isSupervisor && (
                <SupervisorRequestForm divisions={divisions} onCancel={() => setShowSupervisorRequestForm(false)} onSubmit={addSupervisorRequest} />
              )}

              <div className="space-y-2.5">
                {visibleSupervisorRequests.map(r => {
                  const d = divisionMap[r.tujuanDivisi];
                  return (
                    <div key={r.id} className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5" style={{ background: d.color + "1A" }}>
                            <d.Icon size={16} style={{ color: d.color }} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <span className="font-semibold text-sm">{r.type}</span>
                              <Badge bg={d.color + "1A"} fg={d.color}>Untuk {d.managerName} ({d.name})</Badge>
                            </div>
                            <div className="text-sm" style={{ color: "#4A443C" }}>{r.detail}</div>
                            <div className="text-xs mt-1" style={{ color: MUTED }}>{r.submittedByLabel} · {r.date}</div>
                            <AttachmentPreview attachment={r.attachment} />
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {r.status === "Pending" && canDecideSupervisorReq && myDivisionId === r.tujuanDivisi ? (
                            <>
                              <button onClick={() => decideSupervisorRequest(r.id, "Ditolak")} className="w-9 h-9 rounded-xl flex items-center justify-center transition" style={{ background: "#F3E1DF", color: "#A6392E" }}><X size={15} /></button>
                              <button onClick={() => decideSupervisorRequest(r.id, "Disetujui")} className="w-9 h-9 rounded-xl flex items-center justify-center transition" style={{ background: "#E5EEE0", color: "#4C7A2E" }}><Check size={15} /></button>
                            </>
                          ) : (
                            <Badge
                              bg={r.status === "Pending" ? "#EFEAE0" : r.status === "Disetujui" ? "#E5EEE0" : "#F3E1DF"}
                              fg={r.status === "Pending" ? "#8A8175" : r.status === "Disetujui" ? "#4C7A2E" : "#A6392E"}
                            >
                              {r.status === "Pending" ? "Menunggu Manager" : r.status}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {visibleSupervisorRequests.length === 0 && (
                  <div className="text-center text-sm py-10 rounded-2xl" style={{ background: CARD, border: `1px solid ${LINE}`, color: MUTED }}>
                    Belum ada pengajuan.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}


        {/* ================= LAPORAN OUTLET ================= */}
        {tab === "laporan" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#1FA7A01A" }}>
                  <ClipboardList size={17} style={{ color: "#1FA7A0" }} />
                </div>
                <div className="font-display text-xl">
                  Laporan Outlet {isSupervisor ? `— ${supervisorOutlet}` : isManagerTeam ? `— dilihat oleh ${currentDivision.name}${isAssistant ? ` (${currentAssistant.roleTitle || "Asisten"}: ${currentAssistant.name})` : ""}` : ""}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {isOwner && (
                  <label className="flex items-center gap-2 text-xs px-3 py-2 rounded-xl" style={{ border: `1px solid ${LINE}`, color: MUTED }}>
                    <Bell size={13} />
                    Pengingat jika belum ditinjau &gt;
                    <select value={slaHours} onChange={e => setSlaHours(Number(e.target.value))}
                      className="font-semibold outline-none font-mono-num" style={{ color: INK, background: "transparent" }}>
                      {SLA_OPTIONS.map(h => <option key={h} value={h}>{h} jam</option>)}
                    </select>
                  </label>
                )}
                {isSupervisor ? (
                  <button onClick={() => setShowReportForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#1FA7A0" }}>
                    <Plus size={15} /> Kirim Laporan Baru
                  </button>
                ) : (
                  <select
                    value={reportOutletFilter}
                    onChange={e => setReportOutletFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl text-sm"
                    style={{ border: `1px solid ${LINE}` }}
                  >
                    <option>Semua Outlet</option>
                    {outlets.map(o => <option key={o.id} value={o.name}>{o.name}</option>)}
                  </select>
                )}
              </div>
            </div>

            {!isSupervisor && (
              <div className="text-xs px-4 py-2.5 rounded-xl" style={{ background: "#EFE7DA", color: "#6B5A3F" }}>
                {isManagerTeam
                  ? <>Anda hanya melihat laporan yang <strong>ditujukan ke divisi {currentDivision.name}</strong>. Laporan untuk divisi lain tidak ditampilkan di sini.</>
                  : isOwner
                    ? <>Owner melihat seluruh laporan dari semua outlet beserta status tinjauan tiap divisi tujuan.</>
                    : <>Laporan outlet hanya terlihat oleh divisi yang dituju, Owner, dan Direktur.</>}
              </div>
            )}

            {!isSupervisor && (isOwner ? overdueCountOwner : overdueCountMine) > 0 && (
              <div className="flex items-center gap-2 text-sm px-4 py-3 rounded-xl" style={{ background: "#F3E1DF", color: "#7A2820" }}>
                <AlertTriangle size={16} />
                <span>
                  <strong className="font-mono-num">{isOwner ? overdueCountOwner : overdueCountMine} laporan</strong> belum ditinjau lebih dari <strong className="font-mono-num">{slaHours} jam</strong>
                  {isManagerTeam ? " oleh tim Anda" : " oleh divisi tujuannya"} — mohon segera ditindaklanjuti.
                </span>
              </div>
            )}

            {showReportForm && isSupervisor && (
              <ReportForm divisions={divisions} onCancel={() => setShowReportForm(false)} onSubmit={addReport} />
            )}

            <div className="space-y-3">
              {visibleReports.map(r => {
                const reviewedCount = r.tujuan.filter(id => r.reviewedBy[id]).length;
                return (
                  <ReportCard
                    key={r.id}
                    report={r}
                    reviewedCount={reviewedCount}
                    isManagerTeam={isManagerTeam}
                    isOwner={isOwner}
                    myDivisionId={myDivisionId}
                    slaHours={slaHours}
                    outlets={outlets}
                    divisionMap={divisionMap}
                    onMarkReviewed={markReviewed}
                  />
                );
              })}
              {visibleReports.length === 0 && (
                <div className="text-center text-sm py-10 rounded-2xl" style={{ background: CARD, border: `1px solid ${LINE}`, color: MUTED }}>
                  {isSupervisor ? "Belum ada laporan dari outlet Anda." : "Belum ada laporan untuk filter ini."}
                </div>
              )}
            </div>
          </div>
        )}


        {/* ================= KONTROL KEBERSIHAN ================= */}
        {tab === "kebersihan" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#B8942E1A" }}>
                  <Sparkles size={17} style={{ color: "#B8942E" }} />
                </div>
                <div>
                  <div className="font-display text-xl">
                    Laporan Operasional Outlet Harian {isSupervisor ? `— ${supervisorOutlet}` : ""}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: MUTED }}>
                    {isSupervisor
                      ? "Isi laporan operasional outlet setiap shift Opening, Middle, dan Closing — dilaporkan ke Manager Operasional."
                      : "Laporan operasional harian dari seluruh outlet, dikirim oleh supervisor tiap shift Opening / Middle / Closing."}
                  </div>
                </div>
              </div>
              {isSupervisor && (
                <button onClick={() => setShowCleanlinessForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "#B8942E" }}>
                  <Plus size={15} /> Isi Laporan Shift
                </button>
              )}
            </div>

            <div className="flex gap-3 flex-wrap">
              {SHIFTS.map(s => (
                <div key={s.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold" style={{ background: s.color + "1A", color: s.color }}>
                  <s.Icon size={13} /> {s.label}
                </div>
              ))}
            </div>

            {showCleanlinessForm && isSupervisor && (
              <CleanlinessForm onCancel={() => setShowCleanlinessForm(false)} onSubmit={addCleanlinessReport} />
            )}

            <div className="space-y-3">
              {visibleCleanlinessReports.map(c => {
                const sm = shiftMeta(c.shift);
                return (
                  <div key={c.id} className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5" style={{ background: sm.color + "1A" }}>
                          <sm.Icon size={16} style={{ color: sm.color }} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <span className="font-semibold text-sm">{c.outlet}</span>
                            <Badge bg={sm.color + "1A"} fg={sm.color}>{c.shift}</Badge>
                          </div>
                          <div className="text-sm" style={{ color: "#4A443C" }}>{c.catatan}</div>
                          <div className="text-xs mt-1" style={{ color: MUTED }}>{c.submittedByLabel} · <span className="font-mono-num">{c.date}</span></div>
                          <AttachmentPreview attachment={c.attachment} />
                          {c.reviewed && (
                            <div className="text-xs mt-1.5 flex items-start gap-1" style={{ color: "#4C7A2E" }}>
                              <Check size={12} className="mt-0.5" />
                              <span>Ditinjau {c.reviewedByLabel}{c.reviewNote ? `: "${c.reviewNote}"` : ""}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="shrink-0">
                        {c.reviewed ? (
                          <Badge bg="#E5EEE0" fg="#4C7A2E">Sudah Ditinjau</Badge>
                        ) : canReviewCleanliness ? (
                          <CleanlinessReviewButton onSubmit={(note) => reviewCleanliness(c.id, note)} />
                        ) : (
                          <Badge bg="#EFEAE0" fg={MUTED}>Menunggu Ditinjau</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {visibleCleanlinessReports.length === 0 && (
                <div className="text-center text-sm py-10 rounded-2xl" style={{ background: CARD, border: `1px solid ${LINE}`, color: MUTED }}>
                  Belum ada laporan operasional.
                </div>
              )}
            </div>
          </div>
        )}


        {/* ================= CHAT TIM ================= */}
        {tab === "chat" && (
          <div className="rounded-2xl overflow-hidden" style={{ background: CARD, border: `1px solid ${LINE}`, height: "70vh", minHeight: 480 }}>
            <div className="flex h-full">
              {/* ---- Conversation list ---- */}
              <div
                className="flex-col"
                style={{
                  width: 300, minWidth: 300, borderRight: `1px solid ${LINE}`,
                  display: activeConversationId ? "none" : "flex",
                }}
              >
                <div className="p-3 flex items-center justify-between gap-2" style={{ borderBottom: `1px solid ${LINE}` }}>
                  <div className="font-display text-lg">Chat Tim</div>
                  <button onClick={() => setShowNewChatPicker(s => !s)} className="w-8 h-8 rounded-xl flex items-center justify-center text-white" style={{ background: "#1FA7A0" }}>
                    <Plus size={16} />
                  </button>
                </div>

                {showNewChatPicker && (
                  <div className="p-3" style={{ borderBottom: `1px solid ${LINE}` }}>
                    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl mb-2" style={{ border: `1px solid ${LINE}` }}>
                      <Search size={13} style={{ color: MUTED }} />
                      <input
                        value={chatSearch}
                        onChange={e => setChatSearch(e.target.value)}
                        placeholder="Cari nama..."
                        className="text-xs w-full outline-none"
                        style={{ border: "none" }}
                      />
                    </div>
                    <div className="max-h-56 overflow-y-auto space-y-1">
                      {peopleDirectory
                        .filter(p => p.label.toLowerCase().includes(chatSearch.toLowerCase()))
                        .slice(0, 30)
                        .map(p => (
                          <button key={p.key} onClick={() => startDM(p.key, p.label)}
                            className="w-full text-left px-2.5 py-1.5 rounded-xl text-xs hover:bg-black/5 flex items-center justify-between">
                            <span>{p.label}</span>
                            <span style={{ color: MUTED }}>{p.sub}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto">
                  {allMyConversations.map(c => (
                    <button
                      key={c.id}
                      onClick={() => openConversation(c.id)}
                      className="w-full text-left px-3 py-3 flex items-center gap-2.5 transition-colors hover:bg-black/[0.015]"
                      style={{ borderBottom: `1px solid ${LINE}`, background: activeConversationId === c.id ? PAPER : "transparent" }}
                    >
                      <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: c.type === "group" ? "#5B5A9C1A" : "#1FA7A01A" }}>
                        {c.type === "group" ? <Users size={16} style={{ color: "#5B5A9C" }} /> : <UserCog size={16} style={{ color: "#1FA7A0" }} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-sm font-semibold truncate">{c.displayName}</span>
                          {c.lastMsg && <span className="text-[10px] shrink-0 font-mono-num" style={{ color: MUTED }}>{c.lastMsg.time.split(", ")[1] || ""}</span>}
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs truncate" style={{ color: MUTED }}>
                            {c.lastMsg ? `${c.lastMsg.senderKey === myChatKey ? "Anda: " : ""}${c.lastMsg.text}` : "Belum ada pesan"}
                          </span>
                          {c.unread && <span className="w-2 h-2 rounded-full shrink-0" style={{ background: "#A6392E" }} />}
                        </div>
                      </div>
                    </button>
                  ))}
                  {allMyConversations.length === 0 && (
                    <div className="text-center text-xs py-8" style={{ color: MUTED }}>Belum ada percakapan. Klik + untuk mulai chat.</div>
                  )}
                </div>
              </div>

              {/* ---- Message thread ---- */}
              <div className="flex-1 flex flex-col" style={{ display: activeConversationId ? "flex" : "none" }}>
                {activeConversation && (
                  <>
                    <div className="p-3 flex items-center gap-2.5" style={{ borderBottom: `1px solid ${LINE}`, background: PAPER }}>
                      <button onClick={() => setActiveConversationId(null)} className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ color: MUTED }}>
                        <ArrowLeft size={16} />
                      </button>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: activeConversation.type === "group" ? "#5B5A9C1A" : "#1FA7A01A" }}>
                        {activeConversation.type === "group" ? <Users size={14} style={{ color: "#5B5A9C" }} /> : <UserCog size={14} style={{ color: "#1FA7A0" }} />}
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{activeConversation.displayName}</div>
                        {activeConversation.type === "group" && (
                          <div className="text-[11px]" style={{ color: MUTED }}>{activeConversation.memberKeys.length} anggota</div>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                      {activeMessages.map(m => {
                        const mine = m.senderKey === myChatKey;
                        return (
                          <div key={m.id} className="flex" style={{ justifyContent: mine ? "flex-end" : "flex-start" }}>
                            <div className="max-w-[75%] rounded-2xl px-3.5 py-2" style={{ background: mine ? "#1FA7A0" : PAPER, color: mine ? "#FFFFFF" : INK }}>
                              {!mine && activeConversation.type === "group" && (
                                <div className="text-[11px] font-semibold mb-0.5" style={{ color: "#5B5A9C" }}>{m.senderLabel}</div>
                              )}
                              <div className="text-sm" style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
                              <div className="text-[10px] mt-1 text-right font-mono-num" style={{ color: mine ? "#F0DFCB" : MUTED }}>{m.time}</div>
                            </div>
                          </div>
                        );
                      })}
                      {activeMessages.length === 0 && (
                        <div className="text-center text-xs py-8" style={{ color: MUTED }}>Belum ada pesan. Mulai percakapan di bawah.</div>
                      )}
                    </div>

                    <div className="p-3 flex items-center gap-2" style={{ borderTop: `1px solid ${LINE}` }}>
                      <input
                        value={chatDraft}
                        onChange={e => setChatDraft(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter") sendChatMessage(); }}
                        placeholder="Tulis pesan..."
                        className="flex-1 px-3.5 py-2 rounded-full text-sm outline-none"
                        style={{ border: `1px solid ${LINE}` }}
                      />
                      <button onClick={sendChatMessage} className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0" style={{ background: "#1FA7A0" }}>
                        <Send size={15} />
                      </button>
                    </div>
                  </>
                )}
              </div>

              {!activeConversationId && (
                <div className="flex-1 hidden md:flex items-center justify-center" style={{ color: MUTED }}>
                  <div className="text-center text-sm">Pilih percakapan untuk mulai chat</div>
                </div>
              )}
            </div>
          </div>
        )}


        {/* ================= LOG ================= */}
        {tab === "log" && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#8A81751A" }}>
                <Activity size={17} style={{ color: MUTED }} />
              </div>
              <div className="font-display text-xl">Log Aktivitas</div>
            </div>
            <div className="rounded-2xl overflow-hidden" style={{ background: CARD, border: `1px solid ${LINE}` }}>
              {log.map((l, i) => (
                <div key={l.id} className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-black/[0.015]" style={{ borderTop: i ? `1px solid ${LINE}` : "none" }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: PAPER }}>
                    <Clock size={13} style={{ color: MUTED }} />
                  </div>
                  <div>
                    <div className="text-sm">{l.text}</div>
                    <div className="text-xs mt-0.5 font-mono-num" style={{ color: MUTED }}>{l.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "slipgaji" && (isOwner || isManagerTeam) && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#8A81751A" }}>
                <Wallet size={17} style={{ color: MUTED }} />
              </div>
              <div className="font-display text-xl">Slip Gaji</div>
            </div>
            <div className="text-xs mb-4" style={{ color: MUTED }}>Dihitung otomatis dari data absensi, keterlambatan, & lembur yang sudah tercatat.</div>

            <div className="flex flex-wrap gap-2 mb-4 no-print">
              <select value={slipGajiCrewName} onChange={e => setSlipGajiCrewName(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
                <option value="">Pilih Pekerja...</option>
                {getAllCrewNames().map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <input type="month" value={slipGajiPeriode} onChange={e => setSlipGajiPeriode(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
              {slipGajiCrewName && (
                <button onClick={exportSlipGajiPDF} className="px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5" style={{ border: `1.5px solid ${"#1FA7A0"}`, color: "#1FA7A0" }}>
                  <Printer size={13} /> Cetak / Export PDF
                </button>
              )}
            </div>

            {slipGajiCrewName && (() => {
              const slip = hitungSlipGajiTekun(slipGajiCrewName, slipGajiPeriode);
              if (!slip) return null;
              const gajiPokokBelumDiisi = !gajiPokokMap[slipGajiCrewName];
              return (
                <div className="rounded-2xl p-5 max-w-md" style={{ background: CARD, border: `1px solid ${LINE}` }}>
                  {gajiPokokBelumDiisi && (
                    <div className="rounded-xl p-3 mb-4 text-xs no-print" style={{ background: "#FBEFD9", color: "#8A6D1F" }}>
                      Gaji pokok {slipGajiCrewName} belum diisi. Masukkan nominal di bawah:
                      <div className="flex gap-2 mt-2">
                        <input type="number" placeholder="Contoh: 3500000" className="flex-1 px-2.5 py-1.5 rounded-lg text-xs" style={{ border: `1px solid ${LINE}` }}
                          onKeyDown={e => { if (e.key === "Enter") { setGajiPokokMap(gm => ({ ...gm, [slipGajiCrewName]: Number(e.target.value) })); } }}
                          id="gajiPokokQuickInput" />
                        <button onClick={() => { const v = document.getElementById("gajiPokokQuickInput").value; setGajiPokokMap(gm => ({ ...gm, [slipGajiCrewName]: Number(v) })); }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: "#8A6D1F" }}>Simpan</button>
                      </div>
                    </div>
                  )}
                  <div className="text-center mb-4">
                    {companyLogoDataUrl && <img src={companyLogoDataUrl} alt="logo" className="h-10 mx-auto mb-2 object-contain" />}
                    <div className="font-display text-base">{companyName}</div>
                    <div className="text-[11px]" style={{ color: MUTED }}>Slip Gaji — Periode {slip.periode}</div>
                  </div>
                  <div className="pt-3 space-y-2" style={{ borderTop: `1px solid ${LINE}` }}>
                    <div className="flex justify-between text-sm"><span>Nama</span><b>{slip.crewName}</b></div>
                    <div className="flex justify-between text-sm"><span>Posisi</span><span>{slip.jabatan} · {slip.outletName}</span></div>
                    <div className="flex justify-between text-sm pt-2" style={{ borderTop: `1px solid ${LINE}` }}><span>Gaji Pokok</span><span className="font-mono-num">Rp{slip.gajiPokok.toLocaleString("id-ID")}</span></div>
                    <div className="flex justify-between text-sm" style={{ color: "#B91C1C" }}><span>Potongan Telat ({slip.totalTelat}x)</span><span className="font-mono-num">- Rp{slip.potonganTelat.toLocaleString("id-ID")}</span></div>
                    <div className="flex justify-between text-sm" style={{ color: "#166534" }}><span>Tunjangan Lembur</span><span className="font-mono-num">+ Rp{slip.tunjanganLembur.toLocaleString("id-ID")}</span></div>
                    <div className="flex justify-between text-base font-bold pt-2" style={{ borderTop: `1px solid ${LINE}` }}><span>Total Diterima</span><span className="font-mono-num" style={{ color: "#1FA7A0" }}>Rp{slip.totalDiterima.toLocaleString("id-ID")}</span></div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {tab === "pengaturan" && isRealOwner && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#8A81751A" }}>
                <Settings2 size={17} style={{ color: MUTED }} />
              </div>
              <div className="font-display text-xl">Pengaturan Perusahaan</div>
            </div>
            <div className="text-xs mb-4" style={{ color: MUTED }}>Ubah kapan saja — tidak perlu bantuan developer.</div>

            <div className="rounded-2xl p-5 max-w-xl" style={{ background: CARD, border: `1px solid ${LINE}` }}>
              <div className="mb-4">
                <div className="text-xs font-semibold mb-1.5">Logo Perusahaan</div>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl flex items-center justify-center shrink-0" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                    {companyLogoDataUrl ? <img src={companyLogoDataUrl} alt="logo" className="w-full h-full object-contain rounded-xl" /> : <Coffee size={22} style={{ color: MUTED }} />}
                  </div>
                  <label className="px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer" style={{ border: `1.5px solid ${"#1FA7A0"}`, color: "#1FA7A0" }}>
                    <Upload size={13} className="inline mr-1.5" />Unggah Logo
                    <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files[0] && handleLogoUpload(e.target.files[0])} />
                  </label>
                </div>
              </div>

              <div className="mb-4">
                <div className="text-xs font-semibold mb-1.5">Nama Perusahaan</div>
                <input value={companyName} onChange={e => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
              </div>

              <div className="text-[11px]" style={{ color: MUTED }}>Perubahan berlaku langsung — terlihat di sidebar & slip gaji.</div>
            </div>

            <div className="rounded-2xl p-5 max-w-xl mt-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold mb-1">Leaderboard Kepatuhan Tim</div>
                  <div className="text-xs" style={{ color: MUTED }}>Tampilkan peringkat skor kepatuhan crew di Dashboard Owner. Matikan kalau tidak ingin unsur kompetisi terbuka antar karyawan.</div>
                </div>
                <button onClick={() => setShowLeaderboard(s => !s)} className="w-11 h-6 rounded-full flex items-center px-0.5 shrink-0 transition-colors" style={{ background: showLeaderboard ? "#4C7A2E" : "#D8CFC2" }}>
                  <div className="w-5 h-5 rounded-full bg-white transition-transform" style={{ transform: showLeaderboard ? "translateX(20px)" : "translateX(0)" }} />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      </div>
      {showTemplateEditorFor && (
        <ChecklistTemplateEditor
          templates={showTemplateEditorFor.templates}
          title={showTemplateEditorFor.title}
          accentColor={showTemplateEditorFor.accentColor}
          onCancel={() => setShowTemplateEditorFor(null)}
          onSave={saveChecklistTemplate}
        />
      )}
      {showEmployeeManager && (
        <EmployeeManagementPanel
          isRealOwner={isRealOwner}
          hasFullAccess={hasFullAccess}
          ceo={ceo}
          onUpdateCeo={updateCeo}
          isDirector={isDirector}
          myDirectorDivisionId={myDirectorDivisionId}
          currentDirectorLabel={currentDirector ? `${currentDirector.name} (${currentDirector.titleShort})` : null}
          directors={directors}
          divisions={divisions}
          assistants={assistants}
          outlets={outlets}
          crewRoster={crewRoster}
          onClose={() => setShowEmployeeManager(false)}
          onUpdateManagerName={updateManagerName}
          onUpdateAssistant={updateAssistantData}
          onRemoveAssistant={removeAssistant}
          onAddAssistant={addAssistant}
          onUpdateSupervisor={updateOutletSupervisor}
          onUpdatePhone={updateOutletPhone}
          onAddCrew={addCrewMember}
          onUpdateCrew={updateCrewMember}
          onRemoveCrew={removeCrewMember}
          onUpdateDirector={updateDirectorData}
          onRemoveDirector={removeDirector}
          onAddDirector={addDirector}
        />
      )}

      {panduanEditTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "#0000004D" }}>
          <div className="w-full max-w-lg rounded-2xl p-5 max-h-[85vh] overflow-y-auto" style={{ background: "#fff" }}>
            <div className="flex items-center justify-between mb-1">
              <div className="font-display text-lg">{panduanEditTarget.label}</div>
              <button onClick={() => setPanduanEditTarget(null)} className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#F7F9FB" }}>
                <X size={14} />
              </button>
            </div>
            <div className="text-xs mb-4" style={{ color: MUTED }}>Panduan ini akan terlihat oleh siapapun yang memegang peran {panduanEditTarget.roleTag || panduanEditTarget.label}.</div>

            <div className="text-xs font-semibold mb-1.5">Ringkasan Tugas</div>
            <textarea value={panduanDraftRingkasan} onChange={e => setPanduanDraftRingkasan(e.target.value)}
              placeholder="Contoh: Memimpin operasional harian outlet, memastikan checklist & pelayanan sesuai standar."
              rows={3} className="w-full px-3 py-2 rounded-lg text-sm mb-4" style={{ border: `1px solid ${LINE}` }} />

            <div className="text-xs font-semibold mb-1.5">Langkah / Tanggung Jawab Utama</div>
            <div className="space-y-2 mb-3">
              {panduanDraftLangkah.map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input value={step} onChange={e => setPanduanDraftLangkah(arr => arr.map((s, idx) => idx === i ? e.target.value : s))}
                    placeholder={`Langkah ${i + 1}`} className="flex-1 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
                  <button onClick={() => setPanduanDraftLangkah(arr => arr.filter((_, idx) => idx !== i))}
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#FEE2E2", color: "#B91C1C" }}>
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
            <button onClick={() => setPanduanDraftLangkah(arr => [...arr, ""])}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg mb-4" style={{ border: `1px solid ${LINE}`, color: "#174E4A" }}>
              + Tambah Langkah
            </button>

            <div className="text-xs font-semibold mb-1">Pengetahuan Dasar yang Perlu Dikuasai</div>
            <div className="text-[11px] mb-1.5" style={{ color: MUTED }}>Materi, istilah, atau konteks kerja yang perlu dipahami penerima peran ini — boleh cukup panjang, ini semacam bahan onboarding.</div>
            <textarea value={panduanDraftPengetahuan} onChange={e => setPanduanDraftPengetahuan(e.target.value)}
              placeholder="Contoh: Kenali standar rasa Kopi Tekun — takaran espresso 18g/30ml, susu dipanaskan maks 65°C. Pahami SOP komplain: dengarkan dulu, jangan langsung tawarkan refund sebelum eskalasi ke Supervisor. dst..."
              rows={8} className="w-full px-3 py-2 rounded-lg text-sm mb-4" style={{ border: `1px solid ${LINE}` }} />

            <div className="flex items-center gap-2 pt-3" style={{ borderTop: `1px solid ${LINE}` }}>
              <button onClick={savePanduanEditor} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: "#174E4A" }}>
                Simpan Panduan
              </button>
              <button onClick={() => setPanduanEditTarget(null)} className="px-4 py-2.5 rounded-xl text-sm font-semibold" style={{ color: MUTED }}>
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedTaskId && (() => {
        const t = tasks.find(x => x.id === selectedTaskId);
        if (!t) return null;
        const d = divisionMap[t.division];
        const comments = taskComments[t.id] || [];
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "#0000004D" }}>
            <div className="w-full max-w-lg rounded-2xl p-5 max-h-[85vh] flex flex-col" style={{ background: "#fff" }}>
              <div className="flex items-start justify-between mb-1">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge bg={d.color + "1A"} fg={d.color}>{d.name}</Badge>
                    <Badge bg={STATUS_COLOR[t.status].bg} fg={STATUS_COLOR[t.status].fg}>{t.status}</Badge>
                  </div>
                  <div className="font-display text-lg">{t.title}</div>
                  <div className="text-xs mt-1" style={{ color: MUTED }}>{t.outlet} · Deadline {t.deadline}</div>
                </div>
                <button onClick={() => { setSelectedTaskId(null); setCommentDraft(""); }} className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ color: MUTED }}><X size={16} /></button>
              </div>

              <div className="flex-1 overflow-y-auto my-3 space-y-3" style={{ borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}`, paddingTop: 14, paddingBottom: 14 }}>
                {comments.length === 0 ? (
                  <div className="text-center text-sm py-6" style={{ color: MUTED }}>Belum ada diskusi. Mulai percakapan kalau ada pertanyaan atau klarifikasi soal tugas ini.</div>
                ) : comments.map(c => (
                  <div key={c.id} className="rounded-xl px-3.5 py-2.5" style={{ background: PAPER }}>
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-xs font-semibold">{c.author}</span>
                      <span className="text-[10px]" style={{ color: MUTED }}>{c.time}</span>
                    </div>
                    <div className="text-sm">{c.text}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input value={commentDraft} onChange={e => setCommentDraft(e.target.value)} onKeyDown={e => e.key === "Enter" && addTaskComment(t.id)}
                  placeholder="Tulis komentar atau pertanyaan..." className="flex-1 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
                <button onClick={() => addTaskComment(t.id)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white shrink-0" style={{ background: "#1FA7A0" }}>Kirim</button>
              </div>
            </div>
          </div>
        );
      })()}

      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "#0000004D" }}>
          <div className="w-full max-w-md rounded-2xl p-5" style={{ background: "#fff" }}>
            <div className="font-display text-lg mb-1">Tolak Pengajuan</div>
            <div className="text-xs mb-4" style={{ color: MUTED }}>{rejectTarget.label}</div>
            <div className="text-xs font-semibold mb-1.5">Alasan Penolakan <span style={{ color: "#A6392E" }}>*wajib diisi</span></div>
            <textarea value={rejectReasonDraft} onChange={e => setRejectReasonDraft(e.target.value)}
              placeholder="Jelaskan kenapa pengajuan ini ditolak, supaya pengaju tahu apa yang perlu diperbaiki."
              rows={4} className="w-full px-3 py-2 rounded-lg text-sm mb-4" style={{ border: `1px solid ${LINE}` }} />
            <div className="flex items-center gap-2">
              <button
                onClick={() => { if (!rejectReasonDraft.trim()) return; decideApproval(rejectTarget.id, "Ditolak", rejectReasonDraft.trim()); setRejectTarget(null); setRejectReasonDraft(""); }}
                disabled={!rejectReasonDraft.trim()}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-40" style={{ background: "#A6392E" }}>
                Tolak Pengajuan
              </button>
              <button onClick={() => { setRejectTarget(null); setRejectReasonDraft(""); }} className="px-4 py-2.5 rounded-xl text-sm font-semibold" style={{ color: MUTED }}>
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {showOnboardingFor && (() => {
        const jabatanLower = (showOnboardingFor.jabatan || "").toLowerCase();
        const level = jabatanLower.includes("supervisor") ? "supervisor" : "crew";
        const data = getPanduanData(level);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "#0000004D" }}>
            <div className="w-full max-w-lg rounded-2xl p-5 max-h-[85vh] overflow-y-auto" style={{ background: "#fff" }}>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#1FA7A01A" }}>
                  <CheckCircle2 size={17} style={{ color: "#1FA7A0" }} />
                </div>
                <div>
                  <div className="font-display text-lg">{showOnboardingFor.name} Berhasil Ditambahkan</div>
                  <div className="text-xs" style={{ color: MUTED }}>{showOnboardingFor.jabatan} · {showOnboardingFor.outletName}</div>
                </div>
              </div>
              <div className="text-xs mt-3 mb-3" style={{ color: MUTED }}>Langkah pertama yang baik: bagikan panduan kerja ini ke {showOnboardingFor.name} sebelum shift pertamanya.</div>

              <PanduanKerjaCard
                label={`Panduan Kerja ${level === "supervisor" ? "Supervisor" : "Crew"}`}
                roleTag={null}
                data={data}
                canEdit={false}
                onEdit={() => {}}
              />

              <div className="flex items-center gap-2 pt-4 mt-2" style={{ borderTop: `1px solid ${LINE}` }}>
                <button onClick={() => setShowOnboardingFor(null)} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: "#174E4A" }}>
                  Selesai
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

function AddOutletForm({ onCancel, onSubmit, nextNumber }) {
  const [name, setName] = useState(`Outlet ${String(nextNumber).padStart(2, "0")}`);
  const [businessUnit, setBusinessUnit] = useState(BUSINESS_UNITS[0]);
  const [region, setRegion] = useState("");
  const [supervisor, setSupervisor] = useState("");

  return (
    <div className="rounded-2xl p-4 mt-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#2E6F63" }}>Buka Outlet / Cabang Baru</div>
      <div className="grid md:grid-cols-4 gap-3">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Nama outlet"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <select value={businessUnit} onChange={e => setBusinessUnit(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          {BUSINESS_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
        </select>
        <input value={region} onChange={e => setRegion(e.target.value)} placeholder="Wilayah / kota (mis. Bekasi)"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={supervisor} onChange={e => setSupervisor(e.target.value)} placeholder="Nama supervisor outlet ini"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button
          onClick={() => name && region && supervisor && onSubmit({ name, businessUnit, region, supervisor })}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5" style={{ background: "#2E6F63" }}>
          Buka Outlet <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

function AddDivisionForm({ onCancel, onSubmit }) {
  const [name, setName] = useState("");
  const [managerName, setManagerName] = useState("");

  return (
    <div className="rounded-2xl p-4 mt-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#1FA7A0" }}>Buka Divisi & Manager Baru</div>
      <div className="grid md:grid-cols-2 gap-3">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Nama divisi (mis. Legal, IT, R&D)"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={managerName} onChange={e => setManagerName(e.target.value)} placeholder="Nama manager divisi ini"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button
          onClick={() => name && managerName && onSubmit({ name, managerName })}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5" style={{ background: "#1FA7A0" }}>
          Buka Divisi <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

function AddDirectorForm({ onCancel, onSubmit }) {
  const [name, setName] = useState("");
  const [titleShort, setTitleShort] = useState("");
  const [titleFull, setTitleFull] = useState("");
  const [fungsiUtama, setFungsiUtama] = useState("");

  return (
    <div className="rounded-2xl p-4 mt-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#23201C" }}>Angkat Direktur Baru</div>
      <div className="text-xs mb-2" style={{ color: MUTED }}>Direktur berada di atas Manager dalam hierarki dan memiliki akses setara Owner untuk memantau seluruh divisi.</div>
      <div className="grid md:grid-cols-2 gap-3">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Nama direktur"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={titleShort} onChange={e => setTitleShort(e.target.value)} placeholder="Gelar singkat (mis. COO, CFO)"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={titleFull} onChange={e => setTitleFull(e.target.value)} placeholder="Jabatan lengkap (mis. Chief Operating Officer / Direktur Operasional)"
          className="md:col-span-2 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={fungsiUtama} onChange={e => setFungsiUtama(e.target.value)} placeholder="Fungsi utama (opsional)"
          className="md:col-span-2 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button
          onClick={() => name && onSubmit({ name, titleShort, titleFull, fungsiUtama })}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5" style={{ background: "#23201C" }}>
          Angkat Direktur <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

function EmployeeManagementPanel({ isRealOwner, hasFullAccess, ceo, onUpdateCeo, isDirector, myDirectorDivisionId, currentDirectorLabel, directors, divisions, assistants, outlets, crewRoster, onClose, onUpdateManagerName, onUpdateAssistant, onRemoveAssistant, onAddAssistant, onUpdateSupervisor, onUpdatePhone, onAddCrew, onUpdateCrew, onRemoveCrew, onUpdateDirector, onRemoveDirector, onAddDirector }) {
  const [tab, setTab] = useState(hasFullAccess ? "direksi" : "manager"); // direksi | manager | outlet
  const [ceoDraft, setCeoDraft] = useState(null);
  const [selectedOutlet, setSelectedOutlet] = useState(outlets[0]?.name || "");
  const [managerDrafts, setManagerDrafts] = useState({});
  const [assistantDrafts, setAssistantDrafts] = useState({});
  const [supervisorDraft, setSupervisorDraft] = useState("");
  const [phoneDraft, setPhoneDraft] = useState(null);
  const [crewDrafts, setCrewDrafts] = useState({});
  const [newAssistantName, setNewAssistantName] = useState({});
  const [newCrewName, setNewCrewName] = useState("");
  const [newCrewJabatan, setNewCrewJabatan] = useState("Crew");
  const [directorDrafts, setDirectorDrafts] = useState({});
  const [newDirector, setNewDirector] = useState({ name: "", titleShort: "", titleFull: "", fungsiUtama: "" });

  const outletData = outlets.find(o => o.name === selectedOutlet);
  const roster = crewRoster[selectedOutlet] || [];

  // Direktur (bukan Owner asli) hanya boleh kelola divisi domainnya sendiri (dan outlet hanya jika domainnya Operasional)
  const isScopedDirector = isDirector && !hasFullAccess;
  const visibleDivisions = isScopedDirector ? divisions.filter(d => d.id === myDirectorDivisionId) : divisions;
  const canSeeOutletTab = !isScopedDirector || myDirectorDivisionId === "operasional";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(23,78,74,0.45)" }}>
      <div className="rounded-2xl w-full max-w-3xl flex flex-col" style={{ background: CARD, maxHeight: "88vh" }}>
        <div className="p-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${LINE}` }}>
          <div>
            <div className="font-display text-lg">Kelola Data Pekerja</div>
            <div className="text-xs" style={{ color: MUTED }}>
              {isScopedDirector
                ? `Anda login sebagai ${currentDirectorLabel} — hanya bisa kelola pekerja di bawah divisi ${divisions.find(d => d.id === myDirectorDivisionId)?.name || "-"}.`
                : "Ubah, tambah, atau kurangi data Direksi, Manager, Assistant Manager, Supervisor, dan Crew."}
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ color: MUTED }}>
            <X size={16} />
          </button>
        </div>

        <div className="px-4 pt-3">
          <div className="flex gap-1 rounded-lg overflow-hidden w-fit flex-wrap" style={{ border: `1px solid ${LINE}` }}>
            {hasFullAccess && (
              <button onClick={() => setTab("direksi")} className="px-3 py-1.5 text-xs font-semibold"
                style={{ background: tab === "direksi" ? "#23201C" : "transparent", color: tab === "direksi" ? "#FFFFFF" : MUTED }}>
                Direksi
              </button>
            )}
            <button onClick={() => setTab("manager")} className="px-3 py-1.5 text-xs font-semibold"
              style={{ background: tab === "manager" ? "#A65361" : "transparent", color: tab === "manager" ? "#FFFFFF" : MUTED }}>
              Manager & Assistant Manager
            </button>
            {canSeeOutletTab && (
              <button onClick={() => setTab("outlet")} className="px-3 py-1.5 text-xs font-semibold"
                style={{ background: tab === "outlet" ? "#A65361" : "transparent", color: tab === "outlet" ? "#FFFFFF" : MUTED }}>
                Supervisor & Crew Outlet
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {tab === "direksi" && hasFullAccess && (
            <>
              {ceo && (
                <div className="rounded-xl p-3.5" style={{ background: "#174E4A0D", border: `1.5px solid #174E4A` }}>
                  <div className="text-xs font-semibold mb-2 flex items-center gap-1.5" style={{ color: "#174E4A" }}>
                    <Shield size={13} /> CEO — membawahi seluruh Direksi
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      value={ceoDraft !== null ? ceoDraft : ceo.name}
                      onChange={e => setCeoDraft(e.target.value)}
                      placeholder="Nama CEO" className="flex-1 px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}
                    />
                    <button onClick={() => { onUpdateCeo(ceoDraft !== null ? ceoDraft : ceo.name); setCeoDraft(null); }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white shrink-0" style={{ background: "#174E4A" }}>
                      Simpan
                    </button>
                  </div>
                </div>
              )}

              {directors.map(d => (
                <div key={d.id} className="rounded-xl p-3.5" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                  <div className="grid sm:grid-cols-2 gap-2 mb-2">
                    <input
                      value={directorDrafts[d.id]?.name ?? d.name}
                      onChange={e => setDirectorDrafts(s => ({ ...s, [d.id]: { ...d, ...s[d.id], name: e.target.value } }))}
                      placeholder="Nama" className="px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}
                    />
                    <input
                      value={directorDrafts[d.id]?.titleShort ?? d.titleShort}
                      onChange={e => setDirectorDrafts(s => ({ ...s, [d.id]: { ...d, ...s[d.id], titleShort: e.target.value } }))}
                      placeholder="Gelar singkat (mis. COO)" className="px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}
                    />
                    <input
                      value={directorDrafts[d.id]?.titleFull ?? d.titleFull}
                      onChange={e => setDirectorDrafts(s => ({ ...s, [d.id]: { ...d, ...s[d.id], titleFull: e.target.value } }))}
                      placeholder="Jabatan lengkap" className="sm:col-span-2 px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}
                    />
                    <textarea
                      value={directorDrafts[d.id]?.fungsiUtama ?? d.fungsiUtama}
                      onChange={e => setDirectorDrafts(s => ({ ...s, [d.id]: { ...d, ...s[d.id], fungsiUtama: e.target.value } }))}
                      placeholder="Fungsi utama" rows={2}
                      className="sm:col-span-2 px-2.5 py-1.5 rounded-lg text-xs resize-none" style={{ border: `1px solid ${LINE}` }}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button onClick={() => onRemoveDirector(d.id)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold" style={{ background: "#F3E1DF", color: "#A6392E" }}>
                      Cabut Jabatan
                    </button>
                    <button onClick={() => onUpdateDirector(d.id, directorDrafts[d.id] || d)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: "#23201C" }}>
                      Simpan
                    </button>
                  </div>
                </div>
              ))}
              {directors.length === 0 && <div className="text-xs" style={{ color: MUTED }}>Belum ada Direktur.</div>}

              <div className="rounded-xl p-3.5" style={{ background: PAPER, border: `1.5px dashed ${LINE}` }}>
                <div className="text-xs font-semibold mb-2" style={{ color: "#23201C" }}>Angkat Direktur Baru</div>
                <div className="grid sm:grid-cols-2 gap-2 mb-2">
                  <input value={newDirector.name} onChange={e => setNewDirector(s => ({ ...s, name: e.target.value }))}
                    placeholder="Nama" className="px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
                  <input value={newDirector.titleShort} onChange={e => setNewDirector(s => ({ ...s, titleShort: e.target.value }))}
                    placeholder="Gelar singkat (mis. CTO)" className="px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
                  <input value={newDirector.titleFull} onChange={e => setNewDirector(s => ({ ...s, titleFull: e.target.value }))}
                    placeholder="Jabatan lengkap" className="sm:col-span-2 px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
                  <input value={newDirector.fungsiUtama} onChange={e => setNewDirector(s => ({ ...s, fungsiUtama: e.target.value }))}
                    placeholder="Fungsi utama (opsional)" className="sm:col-span-2 px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={() => { if (newDirector.name.trim()) { onAddDirector(newDirector); setNewDirector({ name: "", titleShort: "", titleFull: "", fungsiUtama: "" }); } }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white flex items-center gap-1" style={{ background: "#23201C" }}>
                    <Plus size={12} /> Angkat Direktur
                  </button>
                </div>
              </div>
            </>
          )}

          {tab === "manager" && visibleDivisions.map(d => {
            const divAssistants = assistants.filter(a => a.divisionId === d.id);
            return (
              <div key={d.id} className="rounded-xl p-3.5" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                <div className="flex items-center gap-2 mb-2">
                  <d.Icon size={15} style={{ color: d.color }} />
                  <span className="text-sm font-semibold">{d.name}</span>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs shrink-0" style={{ color: MUTED }}>Manager:</span>
                  <input
                    value={managerDrafts[d.id] ?? d.managerName}
                    onChange={e => setManagerDrafts(m => ({ ...m, [d.id]: e.target.value }))}
                    className="flex-1 px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}
                  />
                  <button onClick={() => onUpdateManagerName(d.id, managerDrafts[d.id] ?? d.managerName)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white shrink-0" style={{ background: d.color }}>
                    Simpan
                  </button>
                </div>
                <div className="text-xs font-semibold mb-1.5" style={{ color: MUTED }}>Assistant Manager</div>
                <div className="space-y-1.5">
                  {divAssistants.map(a => (
                    <div key={a.id} className="flex items-center gap-2">
                      <input
                        value={assistantDrafts[a.id]?.name ?? a.name}
                        onChange={e => setAssistantDrafts(s => ({ ...s, [a.id]: { ...s[a.id], name: e.target.value, roleTitle: s[a.id]?.roleTitle ?? a.roleTitle ?? "" } }))}
                        className="flex-1 px-2.5 py-1.5 rounded-lg text-xs" style={{ border: `1px solid ${LINE}` }} placeholder="Nama"
                      />
                      <input
                        value={assistantDrafts[a.id]?.roleTitle ?? a.roleTitle ?? ""}
                        onChange={e => setAssistantDrafts(s => ({ ...s, [a.id]: { ...s[a.id], roleTitle: e.target.value, name: s[a.id]?.name ?? a.name } }))}
                        className="flex-1 px-2.5 py-1.5 rounded-lg text-xs" style={{ border: `1px solid ${LINE}` }} placeholder="Jabatan (opsional)"
                      />
                      <button onClick={() => onUpdateAssistant(a.id, { name: assistantDrafts[a.id]?.name ?? a.name, roleTitle: assistantDrafts[a.id]?.roleTitle ?? a.roleTitle })}
                        className="px-2 py-1.5 rounded-lg text-xs font-semibold shrink-0" style={{ background: "#E5EEE0", color: "#4C7A2E" }}>
                        <Check size={13} />
                      </button>
                      <button onClick={() => onRemoveAssistant(a.id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#F3E1DF", color: "#A6392E" }}>
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                  {divAssistants.length === 0 && <div className="text-xs" style={{ color: MUTED }}>Belum ada assistant manager.</div>}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    value={newAssistantName[d.id] || ""}
                    onChange={e => setNewAssistantName(s => ({ ...s, [d.id]: e.target.value }))}
                    placeholder="Nama assistant manager baru"
                    className="flex-1 px-2.5 py-1.5 rounded-lg text-xs" style={{ border: `1px solid ${LINE}` }}
                  />
                  <button
                    onClick={() => { if (newAssistantName[d.id]?.trim()) { onAddAssistant({ divisionId: d.id, name: newAssistantName[d.id].trim() }); setNewAssistantName(s => ({ ...s, [d.id]: "" })); } }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white shrink-0" style={{ background: d.color }}>
                    <Plus size={12} />
                  </button>
                </div>
              </div>
            );
          })}

          {tab === "outlet" && (
            <>
              <select
                value={selectedOutlet}
                onChange={e => { setSelectedOutlet(e.target.value); setSupervisorDraft(""); setPhoneDraft(null); }}
                className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}
              >
                {outlets.map(o => <option key={o.id} value={o.name}>{o.name} ({o.businessUnit})</option>)}
              </select>

              {outletData && (
                <div className="rounded-xl p-3.5" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs shrink-0" style={{ color: MUTED }}>Supervisor:</span>
                    <input
                      value={supervisorDraft || outletData.supervisor}
                      onChange={e => setSupervisorDraft(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}
                    />
                    <button onClick={() => onUpdateSupervisor(selectedOutlet, supervisorDraft || outletData.supervisor)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white shrink-0" style={{ background: "#2E6F63" }}>
                      Simpan
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs shrink-0" style={{ color: MUTED }}>No. WA:</span>
                    <input
                      value={phoneDraft !== null ? phoneDraft : (outletData.noHp || "")}
                      onChange={e => setPhoneDraft(e.target.value)}
                      placeholder="cth. 6281234567890 (tanpa spasi/+)"
                      className="flex-1 px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}
                    />
                    <button onClick={() => { onUpdatePhone(selectedOutlet, phoneDraft !== null ? phoneDraft : (outletData.noHp || "")); setPhoneDraft(null); }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white shrink-0" style={{ background: "#2E6F63" }}>
                      Simpan
                    </button>
                  </div>

                  <div className="text-xs font-semibold mb-1.5" style={{ color: MUTED }}>Crew / Staf Outlet ({roster.length} orang)</div>
                  <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                    {roster.map((p, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <input
                          value={crewDrafts[i]?.name ?? p.name}
                          onChange={e => setCrewDrafts(s => ({ ...s, [i]: { ...s[i], name: e.target.value, jabatan: s[i]?.jabatan ?? p.jabatan } }))}
                          className="flex-1 px-2.5 py-1.5 rounded-lg text-xs" style={{ border: `1px solid ${LINE}` }}
                        />
                        <select
                          value={crewDrafts[i]?.jabatan ?? p.jabatan}
                          onChange={e => setCrewDrafts(s => ({ ...s, [i]: { ...s[i], jabatan: e.target.value, name: s[i]?.name ?? p.name } }))}
                          className="px-2 py-1.5 rounded-lg text-xs" style={{ border: `1px solid ${LINE}` }}
                        >
                          <option value="Crew">Crew</option>
                          <option value="Assistant">Assistant</option>
                          <option value="Casual">Casual</option>
                          <option value="Helper">Helper</option>
                        </select>
                        <button onClick={() => onUpdateCrew(selectedOutlet, i, { name: crewDrafts[i]?.name ?? p.name, jabatan: crewDrafts[i]?.jabatan ?? p.jabatan })}
                          className="px-2 py-1.5 rounded-lg text-xs font-semibold shrink-0" style={{ background: "#E5EEE0", color: "#4C7A2E" }}>
                          <Check size={13} />
                        </button>
                        <button onClick={() => onRemoveCrew(selectedOutlet, i)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#F3E1DF", color: "#A6392E" }}>
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                    {roster.length === 0 && <div className="text-xs" style={{ color: MUTED }}>Belum ada crew tercatat.</div>}
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <input
                      value={newCrewName}
                      onChange={e => setNewCrewName(e.target.value)}
                      placeholder="Nama pekerja baru"
                      className="flex-1 px-2.5 py-1.5 rounded-lg text-xs" style={{ border: `1px solid ${LINE}` }}
                    />
                    <select value={newCrewJabatan} onChange={e => setNewCrewJabatan(e.target.value)} className="px-2 py-1.5 rounded-lg text-xs" style={{ border: `1px solid ${LINE}` }}>
                      <option value="Crew">Crew</option>
                      <option value="Assistant">Assistant</option>
                      <option value="Casual">Casual</option>
                      <option value="Helper">Helper</option>
                    </select>
                    <button
                      onClick={() => { if (newCrewName.trim()) { onAddCrew(selectedOutlet, newCrewName, newCrewJabatan); setNewCrewName(""); } }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white shrink-0" style={{ background: "#2E6F63" }}>
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="p-4 flex justify-end" style={{ borderTop: `1px solid ${LINE}` }}>
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: "#A65361" }}>
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}

function AddAssistantForm({ divisions, onCancel, onSubmit }) {
  const [divisionId, setDivisionId] = useState(divisions[0].id);
  const [name, setName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");

  return (
    <div className="rounded-2xl p-4 mt-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#5B5A9C" }}>Tambah Assistant Manager</div>
      <div className="grid md:grid-cols-3 gap-3">
        <select value={divisionId} onChange={e => setDivisionId(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          {divisions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Nama assistant manager"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={roleTitle} onChange={e => setRoleTitle(e.target.value)} placeholder="Jabatan/spesialisasi (opsional)"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button
          onClick={() => name && onSubmit({ divisionId, name, roleTitle: roleTitle || null })}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5" style={{ background: "#5B5A9C" }}>
          Tambahkan <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

function SupervisorTaskForm({ division, outlets, onCancel, onSubmit }) {
  const [title, setTitle] = useState("");
  const [outlet, setOutlet] = useState(outlets[0]?.name || "");
  const [deadline, setDeadline] = useState("");

  return (
    <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: division.color }}>Tugas untuk Supervisor — {division.name}</div>
      <div className="grid md:grid-cols-4 gap-3">
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Judul tugas"
          className="md:col-span-2 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <select value={outlet} onChange={e => setOutlet(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          {outlets.map(o => <option key={o.id} value={o.name}>{o.name} · {o.supervisor}</option>)}
        </select>
        <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button
          onClick={() => title && deadline && outlet && onSubmit({ title, division: division.id, outlet, deadline })}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5" style={{ background: division.color }}>
          Berikan Tugas <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

function TaskForm({ divisions, onCancel, onSubmit }) {
  const [title, setTitle] = useState("");
  const [division, setDivision] = useState(divisions[0].id);
  const [outlet, setOutlet] = useState("Semua Outlet");
  const [deadline, setDeadline] = useState("");

  return (
    <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
      <div className="grid md:grid-cols-4 gap-3">
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Judul tugas"
          className="md:col-span-2 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <select value={division} onChange={e => setDivision(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          {divisions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={outlet} onChange={e => setOutlet(e.target.value)} placeholder="Outlet (mis. Gerai Tekun Tasikmalaya / Semua Outlet)"
          className="md:col-span-2 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button
          onClick={() => title && deadline && onSubmit({ title, division, outlet: outlet || "Semua Outlet", deadline })}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5" style={{ background: "#1FA7A0" }}>
          Simpan Tugas <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

function ReportForm({ divisions, onCancel, onSubmit }) {
  const [ringkasan, setRingkasan] = useState("");
  const [kendala, setKendala] = useState("");
  const [omzetHarian, setOmzetHarian] = useState("");
  const [kehadiran, setKehadiran] = useState("");
  const [jumlahStruk, setJumlahStruk] = useState("");
  const [jumlahPengunjung, setJumlahPengunjung] = useState("");
  const [tujuan, setTujuan] = useState([]);
  const [attachment, setAttachment] = useState(null);

  const toggleTujuan = (id) => setTujuan(t => t.includes(id) ? t.filter(x => x !== id) : [...t, id]);
  const canSubmit = ringkasan && tujuan.length > 0 && jumlahStruk !== "" && jumlahPengunjung !== "";

  return (
    <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#1FA7A0" }}>Laporan Kerja Harian</div>

      <div className="mb-3">
        <div className="text-xs mb-1.5" style={{ color: MUTED }}>Tujukan laporan ini ke divisi mana? (bisa pilih lebih dari satu)</div>
        <div className="flex flex-wrap gap-2">
          {divisions.map(d => {
            const active = tujuan.includes(d.id);
            return (
              <button key={d.id} type="button" onClick={() => toggleTujuan(d.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors"
                style={{
                  background: active ? d.color : "#FFFFFF",
                  color: active ? "#FFFFFF" : d.color,
                  borderColor: d.color,
                }}>
                <d.Icon size={12} /> {d.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <textarea value={ringkasan} onChange={e => setRingkasan(e.target.value)} placeholder="Ringkasan pekerjaan / operasional hari ini"
          rows={2} className="md:col-span-2 px-3 py-2 rounded-lg text-sm resize-none" style={{ border: `1px solid ${LINE}` }} />
        <textarea value={kendala} onChange={e => setKendala(e.target.value)} placeholder="Kendala (jika ada)"
          rows={2} className="md:col-span-2 px-3 py-2 rounded-lg text-sm resize-none" style={{ border: `1px solid ${LINE}` }} />
        <input value={omzetHarian} onChange={e => setOmzetHarian(e.target.value)} placeholder="Omzet harian (mis. Rp 7.500.000)"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={kehadiran} onChange={e => setKehadiran(e.target.value)} placeholder="Kehadiran staf (mis. 8/9 staf hadir)"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input type="number" min="0" value={jumlahStruk} onChange={e => setJumlahStruk(e.target.value)} placeholder="Jumlah struk / nota belanja hari ini"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input type="number" min="0" value={jumlahPengunjung} onChange={e => setJumlahPengunjung(e.target.value)} placeholder="Jumlah pengunjung hari ini"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <div className="md:col-span-2">
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Lampiran pendukung (opsional)</div>
          <FileAttachInput value={attachment} onChange={setAttachment} accentColor="#1FA7A0" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 mt-4">
        {!canSubmit && (
          <span className="text-xs" style={{ color: "#A6392E" }}>
            {tujuan.length === 0 ? "Pilih minimal satu divisi tujuan." : "Lengkapi ringkasan, jumlah struk, dan jumlah pengunjung."}
          </span>
        )}
        <div className="flex gap-2 ml-auto">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
          <button
            onClick={() => canSubmit && onSubmit({
              ringkasan, kendala: kendala || "Tidak ada.", omzetHarian: omzetHarian || "-", kehadiran: kehadiran || "-",
              jumlahStruk: Number(jumlahStruk), jumlahPengunjung: Number(jumlahPengunjung),
              tujuan, attachment,
            })}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5"
            style={{ background: canSubmit ? "#1FA7A0" : "#E3C7A8", cursor: canSubmit ? "pointer" : "not-allowed" }}>
            Kirim Laporan <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Layar "Hari Ini" — disederhanakan khusus Crew ---------------- */
/* ---------------- Modal: Hubungkan ke POS ---------------- */
function ConnectPosModal({ syncing, onCancel, onConnect }) {
  const [selected, setSelected] = useState(null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(23,20,17,0.5)" }} onClick={!syncing ? onCancel : undefined}>
      <div onClick={e => e.stopPropagation()} className="w-full max-w-md rounded-2xl p-6" style={{ background: CARD }}>
        {syncing ? (
          <div className="text-center py-6">
            <div className="w-12 h-12 rounded-full mx-auto mb-4 animate-spin" style={{ border: "3px solid #E2DACB", borderTopColor: "#1FA7A0" }} />
            <div className="font-display text-base">Menghubungkan ke {selected}…</div>
            <div className="text-xs mt-1" style={{ color: MUTED }}>Menarik data transaksi terbaru</div>
          </div>
        ) : (
          <>
            <div className="font-display text-lg mb-1">Hubungkan ke Sistem Kasir</div>
            <div className="text-xs mb-4" style={{ color: MUTED }}>Pilih aplikasi kasir/POS yang dipakai outlet Anda. Data omzet, transaksi, dan produk akan tersinkron otomatis ke Insight Bisnis.</div>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {POS_PROVIDERS.map(p => (
                <button key={p.id} onClick={() => setSelected(p.name)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition"
                  style={{ background: selected === p.name ? p.color + "1A" : PAPER, border: `1px solid ${selected === p.name ? p.color : LINE}` }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white text-xs font-bold" style={{ background: p.color }}>
                    {p.name[0]}
                  </div>
                  <span className="text-sm font-medium flex-1">{p.name}</span>
                  {selected === p.name && <Check size={16} style={{ color: p.color }} />}
                </button>
              ))}
            </div>
            <div className="text-[11px] mt-3 rounded-lg p-2.5" style={{ background: "#EFF6FF", color: "#1E3A8A" }}>
              Simulasi koneksi untuk pratinjau produk. Di versi produksi, langkah ini akan meminta API key / login resmi dari penyedia POS yang dipilih.
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={onCancel} className="px-4 py-2 rounded-xl text-sm font-medium" style={{ color: MUTED }}>Batal</button>
              <button onClick={() => selected && onConnect(selected)} disabled={!selected}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
                style={{ background: selected ? "#1FA7A0" : "#D8CFC2", cursor: selected ? "pointer" : "not-allowed" }}>
                Hubungkan
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- Form pengajuan Cuti / Izin / Sakit ---------------- */
function LeaveRequestForm({ onCancel, onSubmit }) {
  const [jenis, setJenis] = useState("Izin");
  const [tanggalMulai, setTanggalMulai] = useState("");
  const [tanggalSelesai, setTanggalSelesai] = useState("");
  const [alasan, setAlasan] = useState("");
  const [attachment, setAttachment] = useState(null);

  const canSubmit = tanggalMulai && alasan.trim();

  return (
    <div className="rounded-xl p-4 mt-3" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="flex gap-1 rounded-lg overflow-hidden w-fit mb-3" style={{ border: `1px solid ${LINE}` }}>
        {["Izin", "Sakit", "Cuti"].map(j => (
          <button key={j} type="button" onClick={() => setJenis(j)}
            className="px-3 py-1.5 text-xs font-semibold"
            style={{ background: jenis === j ? "#5B5A9C" : "#FFFFFF", color: jenis === j ? "#FFFFFF" : MUTED }}>
            {j}
          </button>
        ))}
      </div>
      <div className="grid sm:grid-cols-2 gap-3 mb-3">
        <div>
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Tanggal mulai</div>
          <input type="date" value={tanggalMulai} onChange={e => { setTanggalMulai(e.target.value); if (!tanggalSelesai) setTanggalSelesai(e.target.value); }}
            className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        </div>
        <div>
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Tanggal selesai</div>
          <input type="date" value={tanggalSelesai} onChange={e => setTanggalSelesai(e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        </div>
      </div>
      <textarea value={alasan} onChange={e => setAlasan(e.target.value)} placeholder={jenis === "Sakit" ? "Keterangan sakit (mis. demam, sudah periksa ke klinik)" : "Alasan pengajuan"}
        rows={2} className="w-full px-3 py-2 rounded-lg text-sm resize-none mb-3" style={{ border: `1px solid ${LINE}` }} />
      <div className="text-xs mb-1.5" style={{ color: MUTED }}>Lampiran (opsional — mis. surat sakit)</div>
      <FileAttachInput value={attachment} onChange={setAttachment} accentColor="#5B5A9C" cameraMode />
      <div className="flex items-center justify-between gap-2 mt-4">
        {!canSubmit && <span className="text-xs" style={{ color: "#A6392E" }}>Isi tanggal mulai & alasan sebelum mengirim.</span>}
        <div className="flex gap-2 ml-auto">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
          <button
            onClick={() => canSubmit && onSubmit({ jenis, tanggalMulai, tanggalSelesai: tanggalSelesai || tanggalMulai, alasan, attachment })}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white"
            style={{ background: canSubmit ? "#5B5A9C" : "#D8CFC2", cursor: canSubmit ? "pointer" : "not-allowed" }}>
            Kirim Pengajuan
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Form pengajuan Lembur (Assistant Manager & Marketing) ---------------- */
function OvertimeRequestForm({ onCancel, onSubmit }) {
  const [tanggal, setTanggal] = useState("");
  const [jamMulai, setJamMulai] = useState("");
  const [jamSelesai, setJamSelesai] = useState("");
  const [alasan, setAlasan] = useState("");

  const canSubmit = tanggal && jamMulai && jamSelesai && alasan.trim();

  return (
    <div className="rounded-xl p-4 mt-3" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs mb-1.5" style={{ color: MUTED }}>Tanggal</div>
      <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)}
        className="w-full px-3 py-2 rounded-lg text-sm mb-3" style={{ border: `1px solid ${LINE}` }} />
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Jam mulai lembur</div>
          <input type="time" value={jamMulai} onChange={e => setJamMulai(e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        </div>
        <div>
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Jam selesai lembur</div>
          <input type="time" value={jamSelesai} onChange={e => setJamSelesai(e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        </div>
      </div>
      <textarea value={alasan} onChange={e => setAlasan(e.target.value)} placeholder="Alasan lembur (mis. tutup buku, event mendadak, dll)"
        rows={2} className="w-full px-3 py-2 rounded-lg text-sm resize-none mb-3" style={{ border: `1px solid ${LINE}` }} />
      <div className="flex items-center justify-between gap-2">
        {!canSubmit && <span className="text-xs" style={{ color: "#A6392E" }}>Isi tanggal, jam mulai-selesai, & alasan.</span>}
        <div className="flex gap-2 ml-auto">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
          <button
            onClick={() => canSubmit && onSubmit({ tanggal, jamMulai, jamSelesai, alasan })}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white"
            style={{ background: canSubmit ? "#B8942E" : "#D8CFC2", cursor: canSubmit ? "pointer" : "not-allowed" }}>
            Kirim Pengajuan
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Kartu Absensi + Cuti untuk Supervisor Outlet ---------------- */
function SupervisorAttendanceCard({ outletName, myAttendance, showClockInCapture, showClockOutCapture, onOpenClockIn, onOpenClockOut, onCancelClock, onClockIn, onClockOut, myLeaveRequests, showLeaveForm, onOpenLeaveForm, onCloseLeaveForm, onSubmitLeave }) {
  const [photo, setPhoto] = useState(null);

  return (
    <div className="space-y-4 mb-6">
      {showClockInCapture || showClockOutCapture ? (
        <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
          <div className="text-sm font-semibold mb-3">{showClockInCapture ? "Absen Masuk" : "Absen Pulang"} — Foto Bukti</div>
          <FileAttachInput value={photo} onChange={setPhoto} accentColor="#174E4A" cameraMode />
          <div className="flex justify-end gap-2 mt-4">
            <button onClick={() => { onCancelClock(); setPhoto(null); }} className="px-4 py-2 rounded-xl text-sm font-medium" style={{ color: MUTED }}>Batal</button>
            <button
              onClick={() => { if (photo) { showClockInCapture ? onClockIn(photo) : onClockOut(photo); setPhoto(null); } }}
              disabled={!photo}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
              style={{ background: photo ? "#174E4A" : "#D8CFC2", cursor: photo ? "pointer" : "not-allowed" }}>
              {showClockInCapture ? "Absen Masuk Sekarang" : "Absen Pulang Sekarang"}
            </button>
          </div>
        </div>
      ) : !myAttendance ? (
        <button onClick={onOpenClockIn} className="w-full rounded-2xl p-4 text-center text-white transition flex items-center justify-center gap-3" style={{ background: "#174E4A" }}>
          <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: "#FFFFFF26" }}>
            <Clock size={18} color="#fff" />
          </div>
          <div className="text-left">
            <div className="font-display text-base">Absen Masuk (Clock In)</div>
            <div className="text-xs" style={{ color: "#CFE3E0" }}>{outletName} · foto + waktu tercatat otomatis</div>
          </div>
        </button>
      ) : !myAttendance.clockOut ? (
        <div className="rounded-2xl p-4" style={{ background: myAttendance.status === "Terlambat" ? "#F3E1DF" : "#E5EEE0", border: `1px solid ${myAttendance.status === "Terlambat" ? "#E7B3AC" : "#B7D4A6"}` }}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <div className="text-sm font-semibold" style={{ color: myAttendance.status === "Terlambat" ? "#A6392E" : "#2E5C1F" }}>
                Absen masuk: <span className="font-mono-num">{myAttendance.clockIn.time}</span> {myAttendance.status === "Terlambat" && `(terlambat ${myAttendance.lateMinutes} menit)`}
              </div>
              <div className="text-xs mt-0.5" style={{ color: MUTED }}>Jangan lupa Absen Pulang sebelum meninggalkan outlet.</div>
            </div>
            <button onClick={onOpenClockOut} className="px-4 py-2 rounded-xl text-sm font-semibold text-white shrink-0" style={{ background: "#174E4A" }}>
              Absen Pulang
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl p-4" style={{ background: "#E5EEE0", border: "1px solid #B7D4A6" }}>
          <div className="text-sm font-semibold" style={{ color: "#2E5C1F" }}>
            Absensi hari ini selesai — masuk <span className="font-mono-num">{myAttendance.clockIn.time}</span>, pulang <span className="font-mono-num">{myAttendance.clockOut.time}</span>
          </div>
        </div>
      )}

      <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
        <div className="flex items-center justify-between gap-3 mb-1">
          <div className="font-display text-sm">Cuti / Izin / Sakit</div>
          <button onClick={onOpenLeaveForm} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white shrink-0" style={{ background: "#5B5A9C" }}>
            <Plus size={13} /> Ajukan
          </button>
        </div>
        {showLeaveForm && <LeaveRequestForm onCancel={onCloseLeaveForm} onSubmit={onSubmitLeave} />}
        {myLeaveRequests.length > 0 && (
          <div className="space-y-2 mt-3">
            {myLeaveRequests.map(r => {
              const meta = LEAVE_STATUS_META[r.status];
              return (
                <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl p-3" style={{ background: PAPER }}>
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{r.jenis} · <span className="font-mono-num">{r.tanggalMulai}{r.tanggalMulai !== r.tanggalSelesai ? ` – ${r.tanggalSelesai}` : ""}</span></div>
                    <div className="text-xs truncate" style={{ color: MUTED }}>{r.alasan}</div>
                  </div>
                  <Badge bg={meta.bg} fg={meta.fg}>{r.status}</Badge>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function CrewTodayView({ crewName, crewOutlet, myChecklists, template, showForm, onOpenForm, onCloseForm, onSubmit, myAttendance, showClockInCapture, showClockOutCapture, onOpenClockIn, onOpenClockOut, onCancelClock, onClockIn, onClockOut, myLeaveRequests, showLeaveForm, onOpenLeaveForm, onCloseLeaveForm, onSubmitLeave }) {
  const todaysHarian = myChecklists.filter(c => c.periode === "Harian");
  const alreadySubmittedToday = todaysHarian.length > 0;
  const latest = todaysHarian[0];
  const totalPoin = (template.Harian || []).reduce((s, g) => s + g.items.length, 0);
  const hour = new Date().getHours();
  const greeting = hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam";
  const [photo, setPhoto] = useState(null);

  return (
    <div className="space-y-4">
      <div>
        <div className="font-display text-2xl">{greeting}, {crewName.split(" ")[0]} 👋</div>
        <div className="text-sm mt-1" style={{ color: MUTED }}>{crewOutlet}</div>
      </div>

      {/* ---------- Kartu Absensi (Clock In / Clock Out) ---------- */}
      {showClockInCapture || showClockOutCapture ? (
        <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
          <div className="text-sm font-semibold mb-3">{showClockInCapture ? "Absen Masuk" : "Absen Pulang"} — Foto Bukti</div>
          <FileAttachInput value={photo} onChange={setPhoto} accentColor="#2E6F63" cameraMode />
          <div className="flex justify-end gap-2 mt-4">
            <button onClick={() => { onCancelClock(); setPhoto(null); }} className="px-4 py-2 rounded-xl text-sm font-medium" style={{ color: MUTED }}>Batal</button>
            <button
              onClick={() => { if (photo) { showClockInCapture ? onClockIn(photo) : onClockOut(photo); setPhoto(null); } }}
              disabled={!photo}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
              style={{ background: photo ? "#2E6F63" : "#D8CFC2", cursor: photo ? "pointer" : "not-allowed" }}>
              {showClockInCapture ? "Absen Masuk Sekarang" : "Absen Pulang Sekarang"}
            </button>
          </div>
        </div>
      ) : !myAttendance ? (
        <button onClick={onOpenClockIn} className="w-full rounded-2xl p-5 text-center text-white transition flex items-center justify-center gap-3" style={{ background: "#174E4A" }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style={{ background: "#FFFFFF26" }}>
            <Clock size={22} color="#fff" />
          </div>
          <div className="text-left">
            <div className="font-display text-lg">Absen Masuk (Clock In)</div>
            <div className="text-xs" style={{ color: "#CFE3E0" }}>Foto + waktu + lokasi otomatis tercatat</div>
          </div>
        </button>
      ) : !myAttendance.clockOut ? (
        <div className="rounded-2xl p-4" style={{ background: myAttendance.status === "Terlambat" ? "#F3E1DF" : "#E5EEE0", border: `1px solid ${myAttendance.status === "Terlambat" ? "#E7B3AC" : "#B7D4A6"}` }}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <div className="text-sm font-semibold" style={{ color: myAttendance.status === "Terlambat" ? "#A6392E" : "#2E5C1F" }}>
                Absen masuk: <span className="font-mono-num">{myAttendance.clockIn.time}</span> {myAttendance.status === "Terlambat" && `(terlambat ${myAttendance.lateMinutes} menit)`}
              </div>
              <div className="text-xs mt-0.5" style={{ color: MUTED }}>Jangan lupa Absen Pulang sebelum meninggalkan outlet.</div>
            </div>
            <button onClick={onOpenClockOut} className="px-4 py-2 rounded-xl text-sm font-semibold text-white shrink-0" style={{ background: "#174E4A" }}>
              Absen Pulang
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl p-4" style={{ background: "#E5EEE0", border: "1px solid #B7D4A6" }}>
          <div className="text-sm font-semibold" style={{ color: "#2E5C1F" }}>
            Absensi hari ini selesai — masuk <span className="font-mono-num">{myAttendance.clockIn.time}</span>, pulang <span className="font-mono-num">{myAttendance.clockOut.time}</span>
          </div>
        </div>
      )}

      {showForm ? (
        <AssistantChecklistForm
          templates={template}
          title={`${crewName} — ${crewOutlet}`}
          accentColor="#2E6F63"
          defaultPeriode="Harian"
          onCancel={onCloseForm}
          onSubmit={onSubmit}
          cameraMode
        />
      ) : alreadySubmittedToday ? (
        <div className="rounded-2xl p-6 text-center" style={{ background: "#E5EEE0", border: "1px solid #B7D4A6" }}>
          <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: "#4C7A2E" }}>
            <Check size={26} color="#fff" strokeWidth={3} />
          </div>
          <div className="font-display text-lg" style={{ color: "#2E5C1F" }}>Checklist hari ini sudah terkirim</div>
          <div className="text-sm mt-1" style={{ color: "#4C7A2E" }}>
            {latest.checkedItems.length}/{checklistTotalItems(template, "Harian")} poin
          </div>
          <div className="text-xs mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: latest.status === "Menunggu Peninjauan" ? "#EFEAE0" : latest.status === "Revisi" ? "#F3E1DF" : "#FFFFFF" }}>
            {latest.status === "Menunggu Peninjauan" ? (
              <><Clock size={12} style={{ color: "#8A8175" }} /><span style={{ color: "#8A8175" }}>Belum ditinjau siapapun — mohon tunggu</span></>
            ) : latest.status === "Revisi" ? (
              <span style={{ color: "#A6392E" }}>Perlu revisi{latest.reviewedByLabel ? ` — ditinjau ${latest.reviewedByLabel}` : ""}{latest.reviewNote ? `: "${latest.reviewNote}"` : ""}</span>
            ) : (
              <span style={{ color: "#2E5C1F" }}>✓ {latest.status}{latest.reviewedByLabel ? ` oleh ${latest.reviewedByLabel}` : ""}</span>
            )}
          </div>
          <div><button onClick={onOpenForm} className="mt-3 text-xs font-semibold underline" style={{ color: "#2E5C1F" }}>Isi lagi / tambah laporan</button></div>
        </div>
      ) : (
        <button onClick={onOpenForm} className="w-full rounded-2xl p-6 text-center text-white transition" style={{ background: "#2E6F63" }}>
          <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: "#FFFFFF26" }}>
            <ListChecks size={26} color="#fff" />
          </div>
          <div className="font-display text-lg">Isi Checklist Hari Ini</div>
          <div className="text-sm mt-1" style={{ color: "#D7E8DD" }}>{totalPoin} poin · sekitar 2-3 menit</div>
        </button>
      )}

      {myChecklists.length > 0 && (
        <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
          <div className="font-display text-base mb-3">Riwayat Terbaru</div>
          <div className="space-y-2">
            {myChecklists.slice(0, 5).map(c => {
              const meta = MANAGER_REPORT_STATUS_META[c.status];
              return (
                <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl p-3" style={{ background: PAPER }}>
                  <div>
                    <div className="text-sm font-medium">{c.periode} · <span className="font-mono-num">{c.tanggal}</span></div>
                    <div className="text-xs font-mono-num" style={{ color: MUTED }}>{c.checkedItems.length}/{checklistTotalItems(template, c.periode)} poin</div>
                  </div>
                  <Badge bg={meta.bg} fg={meta.fg}>{c.status}</Badge>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------- Cuti / Izin / Sakit ---------- */}
      <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
        <div className="flex items-center justify-between gap-3 mb-1">
          <div className="font-display text-base">Cuti / Izin / Sakit</div>
          <button onClick={onOpenLeaveForm} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white shrink-0" style={{ background: "#5B5A9C" }}>
            <Plus size={13} /> Ajukan
          </button>
        </div>
        {showLeaveForm && (
          <LeaveRequestForm onCancel={onCloseLeaveForm} onSubmit={onSubmitLeave} />
        )}
        {myLeaveRequests.length > 0 && (
          <div className="space-y-2 mt-3">
            {myLeaveRequests.map(r => {
              const meta = LEAVE_STATUS_META[r.status];
              return (
                <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl p-3" style={{ background: PAPER }}>
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{r.jenis} · <span className="font-mono-num">{r.tanggalMulai}{r.tanggalMulai !== r.tanggalSelesai ? ` – ${r.tanggalSelesai}` : ""}</span></div>
                    <div className="text-xs truncate" style={{ color: MUTED }}>{r.alasan}</div>
                  </div>
                  <Badge bg={meta.bg} fg={meta.fg}>{r.status}</Badge>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function ReportCard({ report: r, reviewedCount, isManagerTeam, isOwner, myDivisionId, slaHours, outlets, divisionMap, onMarkReviewed }) {
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  const outlet = outletBySupervisorName(outlets, r.outlet);
  const alreadyReviewed = isManagerTeam && r.reviewedBy[myDivisionId];
  const elapsedHrs = hoursSince(r.submittedAt);
  const myOverdue = isManagerTeam && isOverdue(r, myDivisionId, slaHours);
  const anyOverdue = r.tujuan.some(id => isOverdue(r, id, slaHours));

  return (
    <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${anyOverdue ? "#E7B3AC" : LINE}` }}>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-semibold text-sm">{r.outlet}</span>
            <span className="text-xs" style={{ color: MUTED }}>· {outlet?.supervisor} · <span className="font-mono-num">{r.tanggal}</span> · dikirim {fmtElapsed(elapsedHrs)} lalu</span>
            {myOverdue && <Badge bg="#F3E1DF" fg="#A6392E">Terlambat tim Anda tinjau</Badge>}
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {r.tujuan.map(id => (
              <Badge key={id} bg={divisionMap[id].color + "1A"} fg={divisionMap[id].color}>{divisionMap[id].name}</Badge>
            ))}
          </div>
          <div className="text-sm mb-1" style={{ color: "#4A443C" }}>{r.ringkasan}</div>
          {r.kendala && r.kendala !== "Tidak ada." && (
            <div className="text-sm flex items-center gap-1.5 mt-1" style={{ color: "#A6392E" }}>
              <AlertTriangle size={13} /> {r.kendala}
            </div>
          )}
          <AttachmentPreview attachment={r.attachment} />
          <div className="flex gap-4 mt-2 text-xs" style={{ color: MUTED }}>
            <span>Omzet: <strong className="font-mono-num" style={{ color: INK }}>{r.omzetHarian}</strong></span>
            <span>Kehadiran: <strong className="font-mono-num" style={{ color: INK }}>{r.kehadiran}</strong></span>
            {r.jumlahStruk != null && <span>Struk: <strong className="font-mono-num" style={{ color: INK }}>{r.jumlahStruk}</strong></span>}
            {r.jumlahPengunjung != null && <span>Pengunjung: <strong className="font-mono-num" style={{ color: INK }}>{r.jumlahPengunjung}</strong></span>}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Ditinjau <span className="font-mono-num">{reviewedCount}/{r.tujuan.length}</span> divisi tujuan</div>
          <div className="flex gap-1 justify-end">
            {r.tujuan.map(id => {
              const d = divisionMap[id];
              const overdue = isOverdue(r, id, slaHours);
              const reviewed = r.reviewedBy[id];
              return (
                <span key={id}
                  title={`${d.name}: ${reviewed ? "sudah ditinjau" : overdue ? `belum ditinjau, terlambat (>${slaHours} jam)` : "belum ditinjau"}`}
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    background: reviewed ? d.color : overdue ? "#A6392E" : "#E7E0D3",
                    boxShadow: overdue && !reviewed ? "0 0 0 2px #F3E1DF" : "none",
                  }} />
              );
            })}
          </div>
          {anyOverdue && (isOwner || myOverdue) && (
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Halo, mohon segera ditinjau laporan ${r.outlet} (dikirim ${fmtElapsed(elapsedHrs)} lalu, sudah lewat ${slaHours} jam). Divisi yang belum meninjau: ${r.tujuan.filter(id => isOverdue(r, id, slaHours)).map(id => divisionMap[id].name).join(", ")}. Terima kasih 🙏`
              )}`}
              target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1 mt-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
              style={{ background: "#25D3661A", color: "#1DA851" }}>
              <MessageCircle size={12} /> Ingatkan via WA
            </a>
          )}
        </div>
      </div>

      {r.feedback.length > 0 && (
        <div className="mt-3 pt-3 space-y-1.5" style={{ borderTop: `1px solid ${LINE}` }}>
          {r.feedback.map((f, i) => (
            <div key={i} className="text-xs flex items-start gap-1.5" style={{ color: "#4A443C" }}>
              <MessageSquareText size={12} className="mt-0.5" style={{ color: divisionMap[f.division].color }} />
              <span><strong>{f.by || divisionMap[f.division].name}:</strong> {f.text}</span>
            </div>
          ))}
        </div>
      )}

      {isManagerTeam && (
        <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${LINE}` }}>
          {alreadyReviewed ? (
            <Badge bg="#E5EEE0" fg="#4C7A2E">Sudah ditinjau tim Anda</Badge>
          ) : showNote ? (
            <div className="flex gap-2">
              <input value={note} onChange={e => setNote(e.target.value)} placeholder="Catatan singkat (opsional)"
                className="flex-1 px-3 py-1.5 rounded-xl text-sm" style={{ border: `1px solid ${LINE}` }} />
              <button onClick={() => { onMarkReviewed(r.id, note); setNote(""); setShowNote(false); }}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white" style={{ background: "#4C7A2E" }}>
                Tandai Ditinjau
              </button>
            </div>
          ) : (
            <button onClick={() => setShowNote(true)} className="text-xs font-semibold px-3 py-1.5 rounded-xl"
              style={{ background: myOverdue ? "#F3E1DF" : "#EFEAE0", color: myOverdue ? "#A6392E" : "#4C7A2E" }}>
              {myOverdue ? "Segera Tandai Ditinjau (terlambat)" : "Tandai Sudah Ditinjau"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function AssignVisitForm({ assistantOptions, outletOptions, onCancel, onSubmit }) {
  const [assignedToId, setAssignedToId] = useState(assistantOptions[0]?.id || "");
  const [outlet, setOutlet] = useState(outletOptions[0] || "");
  const [bulan, setBulan] = useState("");
  const [catatanTugas, setCatatanTugas] = useState("");

  const canSubmit = assignedToId && outlet && bulan;

  return (
    <div className="rounded-2xl p-4 mt-3" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#2E6F63" }}>Tugaskan Kunjungan Outlet</div>
      <div className="grid md:grid-cols-3 gap-3">
        <select value={assignedToId} onChange={e => setAssignedToId(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          {assistantOptions.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <select value={outlet} onChange={e => setOutlet(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          {outletOptions.map(name => <option key={name} value={name}>{name}</option>)}
        </select>
        <input value={bulan} onChange={e => setBulan(e.target.value)} placeholder="Bulan (mis. Agustus 2026)"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={catatanTugas} onChange={e => setCatatanTugas(e.target.value)} placeholder="Catatan tugas / apa yang perlu dicek (opsional)"
          className="md:col-span-3 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button
          onClick={() => {
            if (!canSubmit) return;
            const a = assistantOptions.find(a => a.id === assignedToId);
            onSubmit({ assignedToId, assignedToLabel: a.name, outlet, bulan, catatanTugas: catatanTugas || "" });
          }}
          disabled={!canSubmit}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5"
          style={{ background: canSubmit ? "#2E6F63" : "#B9CFC7", cursor: canSubmit ? "pointer" : "not-allowed" }}>
          Tugaskan <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

function VisitReportForm({ onCancel, onSubmit }) {
  const [catatan, setCatatan] = useState("");
  const [attachment, setAttachment] = useState(null);
  const canSubmit = catatan && attachment;

  return (
    <div className="rounded-xl p-3 flex flex-col gap-2" style={{ background: CARD, border: `1px solid ${LINE}`, minWidth: 220 }}>
      <textarea value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Catatan hasil kunjungan"
        rows={2} className="px-2.5 py-1.5 rounded-lg text-xs resize-none" style={{ border: `1px solid ${LINE}` }} />
      <FileAttachInput value={attachment} onChange={setAttachment} accentColor="#2E6F63" />
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="text-xs" style={{ color: MUTED }}>Batal</button>
        <button
          disabled={!canSubmit}
          onClick={() => canSubmit && onSubmit({ catatan, attachment, tanggal: "Hari ini" })}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
          style={{ background: canSubmit ? "#2E6F63" : "#B9CFC7", cursor: canSubmit ? "pointer" : "not-allowed" }}>
          Kirim Laporan
        </button>
      </div>
    </div>
  );
}

function ChecklistTemplateEditor({ templates, title, accentColor, onSave, onCancel }) {
  const [periode, setPeriode] = useState(CHECKLIST_PERIODS[0]);
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(templates)));

  const groups = draft[periode] || [];

  function setGroups(updater) {
    setDraft(d => ({ ...d, [periode]: updater(d[periode] || []) }));
  }
  function updateKategori(gi, value) {
    setGroups(gs => gs.map((g, i) => i === gi ? { ...g, kategori: value } : g));
  }
  function updateItem(gi, ii, value) {
    setGroups(gs => gs.map((g, i) => i === gi ? { ...g, items: g.items.map((it, j) => j === ii ? value : it) } : g));
  }
  function removeItem(gi, ii) {
    setGroups(gs => gs.map((g, i) => i === gi ? { ...g, items: g.items.filter((_, j) => j !== ii) } : g));
  }
  function addItem(gi) {
    setGroups(gs => gs.map((g, i) => i === gi ? { ...g, items: [...g.items, ""] } : g));
  }
  function removeKategori(gi) {
    setGroups(gs => gs.filter((_, i) => i !== gi));
  }
  function addKategori() {
    setGroups(gs => [...gs, { kategori: "Kategori Baru", items: [""] }]);
  }

  function handleSave() {
    const cleanedPeriodeGroups = groups
      .map(g => ({ kategori: g.kategori.trim(), items: g.items.map(it => it.trim()).filter(Boolean) }))
      .filter(g => g.kategori && g.items.length > 0);
    onSave({ ...draft, [periode]: cleanedPeriodeGroups });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(23,78,74,0.45)" }}>
      <div className="rounded-2xl w-full max-w-2xl flex flex-col" style={{ background: CARD, maxHeight: "85vh" }}>
        <div className="p-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${LINE}` }}>
          <div>
            <div className="font-display text-lg">Kelola Checklist</div>
            <div className="text-xs" style={{ color: MUTED }}>{title}</div>
          </div>
          <button onClick={onCancel} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ color: MUTED }}>
            <X size={16} />
          </button>
        </div>

        <div className="px-4 pt-3">
          <div className="flex gap-1 rounded-lg overflow-hidden w-fit" style={{ border: `1px solid ${LINE}` }}>
            {CHECKLIST_PERIODS.map(p => (
              <button key={p} onClick={() => setPeriode(p)}
                className="px-3 py-1.5 text-xs font-semibold"
                style={{ background: periode === p ? accentColor : "transparent", color: periode === p ? "#FFFFFF" : MUTED }}>
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {groups.map((g, gi) => (
            <div key={gi} className="rounded-xl p-3" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
              <div className="flex items-center gap-2 mb-2">
                <input value={g.kategori} onChange={e => updateKategori(gi, e.target.value)}
                  className="flex-1 px-2.5 py-1.5 rounded-lg text-sm font-semibold" style={{ border: `1px solid ${LINE}` }} />
                <button onClick={() => removeKategori(gi)} className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#F3E1DF", color: "#A6392E" }}>
                  <X size={13} />
                </button>
              </div>
              <div className="space-y-1.5">
                {g.items.map((it, ii) => (
                  <div key={ii} className="flex items-center gap-2">
                    <input value={it} onChange={e => updateItem(gi, ii, e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg text-xs" style={{ border: `1px solid ${LINE}` }} />
                    <button onClick={() => removeItem(gi, ii)} className="w-6 h-6 rounded-md flex items-center justify-center shrink-0" style={{ color: MUTED }}>
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={() => addItem(gi)} className="text-xs font-semibold mt-2 flex items-center gap-1" style={{ color: accentColor }}>
                <Plus size={12} /> Tambah poin
              </button>
            </div>
          ))}
          <button onClick={addKategori} className="w-full py-2.5 rounded-xl text-sm font-semibold" style={{ border: `1.5px dashed ${LINE}`, color: accentColor }}>
            + Tambah Kategori Baru
          </button>
        </div>

        <div className="p-4 flex justify-end gap-2" style={{ borderTop: `1px solid ${LINE}` }}>
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
          <button onClick={handleSave} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: accentColor }}>
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
}

function AssistantChecklistForm({ templates, title, accentColor, defaultPeriode, outletOptions, onCancel, onSubmit, cameraMode = false }) {
  const hasOutlet = Array.isArray(outletOptions) && outletOptions.length > 0;
  const [periode, setPeriode] = useState(defaultPeriode || CHECKLIST_PERIODS[0]);
  const [outlet, setOutlet] = useState(hasOutlet ? outletOptions[0] : "");
  const [checked, setChecked] = useState([]);
  const [catatan, setCatatan] = useState("");
  const [attachment, setAttachment] = useState(null);

  const groups = templates[periode];
  const totalItems = checklistTotalItems(templates, periode);
  const canSubmit = (!hasOutlet || outlet) && checked.length > 0 && attachment;

  function toggleItem(item) {
    setChecked(c => c.includes(item) ? c.filter(x => x !== item) : [...c, item]);
  }

  function changePeriode(p) {
    setPeriode(p);
    setChecked([]);
  }

  return (
    <div className="rounded-2xl p-4 mb-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <div className="text-xs font-semibold" style={{ color: accentColor }}>Checklist Tugas {periode} — {title}</div>
        <div className="flex gap-1 rounded-lg overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
          {CHECKLIST_PERIODS.map(p => (
            <button key={p} type="button" onClick={() => changePeriode(p)}
              className="px-2.5 py-1 text-xs font-semibold"
              style={{ background: periode === p ? accentColor : "#FFFFFF", color: periode === p ? "#FFFFFF" : MUTED }}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {hasOutlet && (
        <div className="mb-3">
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Outlet cabang yang dilaporkan</div>
          <select value={outlet} onChange={e => setOutlet(e.target.value)} className="px-3 py-2 rounded-lg text-sm w-full sm:w-64" style={{ border: `1px solid ${LINE}` }}>
            {outletOptions.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
      )}

      <div className="text-xs mb-2" style={{ color: MUTED }}>{checked.length}/{totalItems} poin dicentang</div>

      <div className="space-y-3 max-h-72 overflow-y-auto pr-1 mb-3">
        {groups.map(g => (
          <div key={g.kategori}>
            <div className="text-xs font-semibold mb-1" style={{ color: INK }}>{g.kategori}</div>
            <div className="grid sm:grid-cols-2 gap-x-3 gap-y-1">
              {g.items.map(item => (
                <label key={item} className="flex items-start gap-1.5 text-xs" style={{ color: "#4A443C" }}>
                  <input type="checkbox" checked={checked.includes(item)} onChange={() => toggleItem(item)}
                    style={{ accentColor: accentColor, marginTop: 2 }} />
                  {item}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3">
        <textarea value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Catatan tambahan (opsional)"
          rows={2} className="px-3 py-2 rounded-lg text-sm resize-none" style={{ border: `1px solid ${LINE}` }} />
        <div>
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>
            {cameraMode ? "Foto bukti " : "Lampiran laporan — foto (PNG), PDF, atau Excel "}
            <span style={{ color: "#A6392E" }}>(wajib)</span>
          </div>
          <FileAttachInput value={attachment} onChange={setAttachment} accentColor={accentColor} cameraMode={cameraMode} />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 mt-4">
        {!canSubmit && <span className="text-xs" style={{ color: "#A6392E" }}>{hasOutlet ? "Pilih outlet, centang" : "Centang"} minimal 1 poin, dan lampirkan file sebelum mengirim.</span>}
        <div className="flex gap-2 ml-auto">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
          <button
            onClick={() => canSubmit && onSubmit({ periode, outlet, checkedItems: checked, catatan, attachment })}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5"
            style={{ background: canSubmit ? accentColor : "#D8CFC2", cursor: canSubmit ? "pointer" : "not-allowed" }}>
            Kirim Checklist <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function NumField({ label, value, onChange, suffix }) {
  return (
    <div>
      <div className="text-[11px] mb-1" style={{ color: MUTED }}>{label}</div>
      <div className="flex items-center gap-1">
        <input type="number" value={value} onChange={e => onChange(Number(e.target.value))}
          className="w-full px-2.5 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        {suffix && <span className="text-xs shrink-0" style={{ color: MUTED }}>{suffix}</span>}
      </div>
    </div>
  );
}

function HarianKPIForm({ data, onCancel, onSubmit }) {
  const [d, setD] = useState({ ...data });
  return (
    <div className="rounded-2xl p-4 mb-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#1FA7A0" }}>Input Data Penjualan Hari Ini (manual)</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <NumField label="Omzet Hari Ini (Rp)" value={d.omzetHariIni} onChange={v => setD(s => ({ ...s, omzetHariIni: v }))} />
        <NumField label="Omzet Kemarin (Rp)" value={d.omzetKemarin} onChange={v => setD(s => ({ ...s, omzetKemarin: v }))} />
        <NumField label="Jumlah Transaksi" value={d.jumlahTransaksi} onChange={v => setD(s => ({ ...s, jumlahTransaksi: v }))} />
        <NumField label="Qty Produk Terjual" value={d.qtyTerjual} onChange={v => setD(s => ({ ...s, qtyTerjual: v }))} />
        <NumField label="Cash / Settlement (Rp)" value={d.cashSettlement} onChange={v => setD(s => ({ ...s, cashSettlement: v }))} />
        <NumField label="Waste (jumlah item)" value={d.wasteJumlah} onChange={v => setD(s => ({ ...s, wasteJumlah: v }))} />
        <NumField label="Waste (nilai Rp)" value={d.wasteNilai} onChange={v => setD(s => ({ ...s, wasteNilai: v }))} />
        <NumField label="Komplain hari ini" value={d.komplain} onChange={v => setD(s => ({ ...s, komplain: v }))} />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button onClick={() => onSubmit(d)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: "#1FA7A0" }}>Simpan</button>
      </div>
    </div>
  );
}

function MingguanKPIForm({ data, onCancel, onSubmit }) {
  const [d, setD] = useState({ ...data, target: { ...data.target }, actual: { ...data.actual } });
  return (
    <div className="rounded-2xl p-4 mb-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#1FA7A0" }}>Input Data Minggu Berjalan (manual)</div>
      <div className="text-xs font-semibold mb-2" style={{ color: MUTED }}>Target Minggu Ini</div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
        <NumField label="Target Omzet (Rp)" value={d.target.omzet} onChange={v => setD(s => ({ ...s, target: { ...s.target, omzet: v } }))} />
        <NumField label="Target Transaksi" value={d.target.transaksi} onChange={v => setD(s => ({ ...s, target: { ...s.target, transaksi: v } }))} />
        <NumField label="Target AOV (Rp)" value={d.target.aov} onChange={v => setD(s => ({ ...s, target: { ...s.target, aov: v } }))} />
        <NumField label="Target Food Cost (%)" value={d.target.foodCost} onChange={v => setD(s => ({ ...s, target: { ...s.target, foodCost: v } }))} />
        <NumField label="Target Labor Cost (%)" value={d.target.laborCost} onChange={v => setD(s => ({ ...s, target: { ...s.target, laborCost: v } }))} />
        <NumField label="Target Repeat Customer (%)" value={d.target.repeatCustomer} onChange={v => setD(s => ({ ...s, target: { ...s.target, repeatCustomer: v } }))} />
      </div>
      <div className="text-xs font-semibold mb-2" style={{ color: MUTED }}>Actual Minggu Ini</div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
        <NumField label="Actual Omzet (Rp)" value={d.actual.omzet} onChange={v => setD(s => ({ ...s, actual: { ...s.actual, omzet: v } }))} />
        <NumField label="Actual Transaksi" value={d.actual.transaksi} onChange={v => setD(s => ({ ...s, actual: { ...s.actual, transaksi: v } }))} />
        <NumField label="Actual AOV (Rp)" value={d.actual.aov} onChange={v => setD(s => ({ ...s, actual: { ...s.actual, aov: v } }))} />
        <NumField label="Actual Food Cost (%)" value={d.actual.foodCost} onChange={v => setD(s => ({ ...s, actual: { ...s.actual, foodCost: v } }))} />
        <NumField label="Actual Labor Cost (%)" value={d.actual.laborCost} onChange={v => setD(s => ({ ...s, actual: { ...s.actual, laborCost: v } }))} />
        <NumField label="Actual Repeat Customer (%)" value={d.actual.repeatCustomer} onChange={v => setD(s => ({ ...s, actual: { ...s.actual, repeatCustomer: v } }))} />
      </div>
      <div className="text-xs font-semibold mb-2" style={{ color: MUTED }}>Lainnya</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <NumField label="Customer Baru" value={d.customerBaru} onChange={v => setD(s => ({ ...s, customerBaru: v }))} />
        <NumField label="Customer Repeat" value={d.customerRepeat} onChange={v => setD(s => ({ ...s, customerRepeat: v }))} />
        <NumField label="Rating (1-5)" value={d.ratingReview} onChange={v => setD(s => ({ ...s, ratingReview: v }))} />
        <NumField label="Jumlah Review" value={d.jumlahReview} onChange={v => setD(s => ({ ...s, jumlahReview: v }))} />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button onClick={() => onSubmit(d)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: "#1FA7A0" }}>Simpan</button>
      </div>
    </div>
  );
}

function BulananKPIForm({ data, onCancel, onSubmit }) {
  const [d, setD] = useState({ ...data, channelBreakdown: data.channelBreakdown.map(c => ({ ...c })), sdm: { ...data.sdm } });
  function updateChannel(i, value) {
    setD(s => ({ ...s, channelBreakdown: s.channelBreakdown.map((c, idx) => idx === i ? { ...c, omzet: value } : c) }));
  }
  return (
    <div className="rounded-2xl p-4 mb-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#1FA7A0" }}>Input Data Bulan Berjalan (manual)</div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
        <NumField label="Omzet Bulan Ini (Rp)" value={d.omzetBulanIni} onChange={v => setD(s => ({ ...s, omzetBulanIni: v }))} />
        <NumField label="Omzet Bulan Lalu (Rp)" value={d.omzetBulanLalu} onChange={v => setD(s => ({ ...s, omzetBulanLalu: v }))} />
        <NumField label="Omzet Bulan Sama Tahun Lalu (Rp)" value={d.omzetTahunLaluBulanSama} onChange={v => setD(s => ({ ...s, omzetTahunLaluBulanSama: v }))} />
      </div>
      <div className="text-xs font-semibold mb-2" style={{ color: MUTED }}>Omzet per Channel (Rp)</div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
        {d.channelBreakdown.map((c, i) => (
          <NumField key={c.channel} label={c.channel} value={c.omzet} onChange={v => updateChannel(i, v)} />
        ))}
      </div>
      <div className="text-xs font-semibold mb-2" style={{ color: MUTED }}>Dine-in / Takeaway / Delivery (%, total 100)</div>
      <div className="grid grid-cols-3 gap-3 mb-3">
        <NumField label="Dine-in (%)" value={d.dineIn} onChange={v => setD(s => ({ ...s, dineIn: v }))} />
        <NumField label="Takeaway (%)" value={d.takeaway} onChange={v => setD(s => ({ ...s, takeaway: v }))} />
        <NumField label="Delivery (%)" value={d.delivery} onChange={v => setD(s => ({ ...s, delivery: v }))} />
      </div>
      <div className="text-xs font-semibold mb-2" style={{ color: MUTED }}>SDM</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <NumField label="Jumlah Karyawan" value={d.sdm.jumlahKaryawan} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, jumlahKaryawan: v } }))} />
        <NumField label="Payroll (Rp)" value={d.sdm.payroll} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, payroll: v } }))} />
        <NumField label="Labor Cost (%)" value={d.sdm.laborCostPercent} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, laborCostPercent: v } }))} />
        <NumField label="Kehadiran (%)" value={d.sdm.absensiPercent} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, absensiPercent: v } }))} />
        <NumField label="Keterlambatan (kali)" value={d.sdm.keterlambatanKali} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, keterlambatanKali: v } }))} />
        <NumField label="Overtime (jam)" value={d.sdm.overtimeJam} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, overtimeJam: v } }))} />
        <NumField label="Komplain Customer" value={d.sdm.komplainCustomer} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, komplainCustomer: v } }))} />
        <NumField label="Sesi Training" value={d.sdm.trainingSesi} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, trainingSesi: v } }))} />
        <NumField label="Evaluasi Selesai" value={d.sdm.evaluasiSelesai} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, evaluasiSelesai: v } }))} />
        <NumField label="Evaluasi Total" value={d.sdm.evaluasiTotal} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, evaluasiTotal: v } }))} />
        <NumField label="Turnover (%)" value={d.sdm.turnoverPercent} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, turnoverPercent: v } }))} />
        <NumField label="Training Completion (%)" value={d.sdm.trainingCompletionPercent} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, trainingCompletionPercent: v } }))} />
        <NumField label="Probation Pass Rate (%)" value={d.sdm.probationPassPercent} onChange={v => setD(s => ({ ...s, sdm: { ...s.sdm, probationPassPercent: v } }))} />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button onClick={() => onSubmit(d)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: "#1FA7A0" }}>Simpan</button>
      </div>
    </div>
  );
}

function WorkLocationForm({ outlets, onCancel, onSubmit, accentColor }) {
  const [lokasiKerja, setLokasiKerja] = useState(WORK_LOCATIONS[0]);
  const [outletDikunjungi, setOutletDikunjungi] = useState(outlets[0]?.name || "");
  const [waktuMulai, setWaktuMulai] = useState("");
  const [ringkasanKerja, setRingkasanKerja] = useState("");
  const [attachment, setAttachment] = useState(null);

  const needsOutlet = lokasiKerja === "Visit Cabang Gerai";
  const canSubmit = waktuMulai && ringkasanKerja && attachment && (!needsOutlet || outletDikunjungi);

  return (
    <div className="rounded-2xl p-4 mb-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: accentColor }}>Check-in Lokasi Kerja Hari Ini</div>
      <div className="grid md:grid-cols-3 gap-3">
        <select value={lokasiKerja} onChange={e => setLokasiKerja(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          {WORK_LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        {needsOutlet ? (
          <select value={outletDikunjungi} onChange={e => setOutletDikunjungi(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
            {outlets.map(o => <option key={o.id} value={o.name}>{o.name}</option>)}
          </select>
        ) : <div />}
        <input value={waktuMulai} onChange={e => setWaktuMulai(e.target.value)} placeholder="Jam mulai kerja (mis. 08.30)"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <textarea value={ringkasanKerja} onChange={e => setRingkasanKerja(e.target.value)} placeholder="Ringkasan agenda/pekerjaan hari ini"
          rows={2} className="md:col-span-3 px-3 py-2 rounded-lg text-sm resize-none" style={{ border: `1px solid ${LINE}` }} />
        <div className="md:col-span-3">
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Bukti lokasi — foto selfie/lokasi (PNG), PDF, atau Excel <span style={{ color: "#A6392E" }}>(wajib)</span></div>
          <FileAttachInput value={attachment} onChange={setAttachment} accentColor={accentColor} />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 mt-4">
        {!canSubmit && <span className="text-xs" style={{ color: "#A6392E" }}>Lengkapi lokasi, jam mulai, ringkasan, dan lampiran sebelum check-in.</span>}
        <div className="flex gap-2 ml-auto">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
          <button
            onClick={() => canSubmit && onSubmit({ lokasiKerja, outletDikunjungi: needsOutlet ? outletDikunjungi : null, waktuMulai, ringkasanKerja, attachment })}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5"
            style={{ background: canSubmit ? accentColor : "#D9D0C4", cursor: canSubmit ? "pointer" : "not-allowed" }}>
            Check-in <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function ManagerDailyReportForm({ onCancel, onSubmit, accentColor }) {
  const [ringkasan, setRingkasan] = useState("");
  const [attachment, setAttachment] = useState(null);

  const canSubmit = ringkasan && attachment;

  return (
    <div className="rounded-2xl p-4 mt-3" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: accentColor }}>Laporan Kerja Harian ke Direktur & Owner</div>
      <div className="grid gap-3">
        <textarea value={ringkasan} onChange={e => setRingkasan(e.target.value)} placeholder="Ringkasan pekerjaan yang dikerjakan hari ini"
          rows={2} className="px-3 py-2 rounded-lg text-sm resize-none" style={{ border: `1px solid ${LINE}` }} />
        <div>
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Lampiran bukti kerja — foto (PNG), PDF, atau Excel <span style={{ color: "#A6392E" }}>(wajib)</span></div>
          <FileAttachInput value={attachment} onChange={setAttachment} accentColor={accentColor} />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 mt-4">
        {!canSubmit && <span className="text-xs" style={{ color: "#A6392E" }}>Lengkapi ringkasan dan lampiran sebelum mengirim.</span>}
        <div className="flex gap-2 ml-auto">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
          <button
            onClick={() => canSubmit && onSubmit({ ringkasan, attachment })}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5"
            style={{ background: canSubmit ? accentColor : "#D9D0C4", cursor: canSubmit ? "pointer" : "not-allowed" }}>
            Kirim Laporan <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function ManagerReportReviewButtons({ onDecide }) {
  const [mode, setMode] = useState(null); // null | 'revisi'
  const [note, setNote] = useState("");

  if (mode === "revisi") {
    return (
      <div className="flex gap-2">
        <input value={note} onChange={e => setNote(e.target.value)} placeholder="Catatan revisi"
          className="px-3 py-1.5 rounded-lg text-sm" style={{ border: `1px solid ${LINE}`, width: 170 }} />
        <button onClick={() => note && onDecide("Revisi", note)} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: "#A6392E" }}>
          Kirim
        </button>
      </div>
    );
  }
  return (
    <div className="flex gap-2">
      <button onClick={() => setMode("revisi")} className="px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: "#F3E1DF", color: "#A6392E" }}>
        Minta Revisi
      </button>
      <button onClick={() => onDecide("Diterima", "")} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: "#4C7A2E" }}>
        Terima
      </button>
    </div>
  );
}

function ContentCalendarForm({ assistantOptions, onCancel, onSubmit, defaultJenis }) {
  const [jenis, setJenis] = useState(defaultJenis || CONTENT_TYPES[0].id);
  const [judul, setJudul] = useState("");
  const [periode, setPeriode] = useState("");
  const [platform, setPlatform] = useState("");
  const [assignedTo, setAssignedTo] = useState("all");
  const [attachment, setAttachment] = useState(null);

  const periodeHint = { Harian: "mis. 30 Jul 2026", Bulanan: "mis. Agustus 2026", Tahunan: "mis. Tahun 2026" }[jenis];

  return (
    <div className="rounded-2xl p-4 mb-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#B8942E" }}>Tugaskan Konten Kalender ke Assistant Manager</div>
      <div className="grid md:grid-cols-4 gap-3">
        <select value={jenis} onChange={e => setJenis(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          {CONTENT_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
        <input value={judul} onChange={e => setJudul(e.target.value)} placeholder="Judul / nama konten"
          className="md:col-span-2 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <select value={assignedTo} onChange={e => setAssignedTo(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          <option value="all">Semua Asisten</option>
          {assistantOptions.map(a => <option key={a.id} value={a.id}>{a.name}{a.roleTitle ? ` — ${a.roleTitle}` : ""}</option>)}
        </select>
        <input value={periode} onChange={e => setPeriode(e.target.value)} placeholder={`Periode (${periodeHint})`}
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={platform} onChange={e => setPlatform(e.target.value)} placeholder="Platform (mis. Instagram, TikTok — opsional)"
          className="md:col-span-3 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <div className="md:col-span-4">
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Lampiran brief/referensi — foto (PNG), PDF, atau Excel (opsional)</div>
          <FileAttachInput value={attachment} onChange={setAttachment} accentColor="#B8942E" />
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button
          onClick={() => judul && periode && onSubmit({ jenis, judul, periode, platform: platform || "-", assignedTo, attachment })}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5" style={{ background: "#B8942E" }}>
          Tugaskan Konten <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

function CleanlinessForm({ onCancel, onSubmit }) {
  const [shift, setShift] = useState(SHIFTS[0].id);
  const [catatan, setCatatan] = useState("");
  const [attachment, setAttachment] = useState(null);

  const canSubmit = catatan && attachment;

  return (
    <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#B8942E" }}>Laporan Operasional Outlet Harian</div>
      <div className="mb-3">
        <div className="text-xs mb-1.5" style={{ color: MUTED }}>Shift</div>
        <div className="flex flex-wrap gap-2">
          {SHIFTS.map(s => {
            const active = shift === s.id;
            return (
              <button key={s.id} type="button" onClick={() => setShift(s.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors"
                style={{ background: active ? s.color : "#FFFFFF", color: active ? "#FFFFFF" : s.color, borderColor: s.color }}>
                <s.Icon size={12} /> {s.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid gap-3">
        <textarea value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Catatan kondisi operasional outlet (kebersihan, kesiapan alat, area dapur/kasir/toilet, dsb.)"
          rows={2} className="px-3 py-2 rounded-lg text-sm resize-none" style={{ border: `1px solid ${LINE}` }} />
        <div>
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Lampiran foto realtime / PDF / Excel <span style={{ color: "#A6392E" }}>(wajib)</span></div>
          <FileAttachInput value={attachment} onChange={setAttachment} accentColor="#B8942E" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 mt-4">
        {!canSubmit && <span className="text-xs" style={{ color: "#A6392E" }}>Lengkapi catatan dan lampiran sebelum mengirim.</span>}
        <div className="flex gap-2 ml-auto">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
          <button
            onClick={() => canSubmit && onSubmit({ shift, catatan, attachment })}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5"
            style={{ background: canSubmit ? "#B8942E" : "#EBDBB2", cursor: canSubmit ? "pointer" : "not-allowed" }}>
            Kirim Laporan <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function CleanlinessReviewButton({ onSubmit }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="text-xs font-semibold px-3 py-1.5 rounded-xl" style={{ background: "#EFEAE0", color: "#4C7A2E" }}>
        Tandai Ditinjau
      </button>
    );
  }
  return (
    <div className="flex gap-2">
      <input value={note} onChange={e => setNote(e.target.value)} placeholder="Catatan (opsional)"
        className="px-3 py-1.5 rounded-xl text-sm" style={{ border: `1px solid ${LINE}`, width: 160 }} />
      <button onClick={() => onSubmit(note)} className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white" style={{ background: "#4C7A2E" }}>
        Kirim
      </button>
    </div>
  );
}

function SupervisorRequestForm({ divisions, onCancel, onSubmit }) {
  const [tujuanDivisi, setTujuanDivisi] = useState(divisions[0].id);
  const [type, setType] = useState(SUPERVISOR_REQUEST_TYPES[0]);
  const [detail, setDetail] = useState("");
  const [attachment, setAttachment] = useState(null);

  const canSubmit = detail && attachment;

  return (
    <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#5B5A9C" }}>Pengajuan ke Manager Divisi</div>
      <div className="grid md:grid-cols-2 gap-3">
        <select value={tujuanDivisi} onChange={e => setTujuanDivisi(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          {divisions.map(d => <option key={d.id} value={d.id}>Untuk {d.managerName} — {d.lead}</option>)}
        </select>
        <select value={type} onChange={e => setType(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          {SUPERVISOR_REQUEST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <input value={detail} onChange={e => setDetail(e.target.value)} placeholder="Deskripsi kebutuhan"
          className="md:col-span-2 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <div className="md:col-span-2">
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Lampiran foto / Excel / PDF <span style={{ color: "#A6392E" }}>(wajib)</span></div>
          <FileAttachInput value={attachment} onChange={setAttachment} accentColor="#5B5A9C" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 mt-4">
        {!attachment && <span className="text-xs" style={{ color: "#A6392E" }}>Lampirkan foto, Excel, atau PDF sebelum mengajukan.</span>}
        <div className="flex gap-2 ml-auto">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
          <button
            onClick={() => canSubmit && onSubmit({ tujuanDivisi, type, detail, attachment })}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5"
            style={{ background: canSubmit ? "#5B5A9C" : "#C9C6DC", cursor: canSubmit ? "pointer" : "not-allowed" }}>
            Ajukan ke Manager <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function FinanceRequestForm({ onCancel, onSubmit }) {
  const [type, setType] = useState(FINANCE_REQUEST_TYPES[0]);
  const [detail, setDetail] = useState("");
  const [nominal, setNominal] = useState("");
  const [attachment, setAttachment] = useState(null);

  const canSubmit = detail && nominal && attachment;

  return (
    <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: "#1FA7A0" }}>Permintaan ke Manager Keuangan</div>
      <div className="grid md:grid-cols-2 gap-3">
        <select value={type} onChange={e => setType(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
          {FINANCE_REQUEST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <input value={nominal} onChange={e => setNominal(e.target.value)} placeholder="Nominal (mis. Rp 5.000.000)"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={detail} onChange={e => setDetail(e.target.value)} placeholder="Deskripsi kebutuhan"
          className="md:col-span-2 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <div className="md:col-span-2">
          <div className="text-xs mb-1.5" style={{ color: MUTED }}>Lampiran RAB atau Invoice <span style={{ color: "#A6392E" }}>(wajib)</span></div>
          <FileAttachInput value={attachment} onChange={setAttachment} accentColor="#1FA7A0" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 mt-4">
        {!attachment && <span className="text-xs" style={{ color: "#A6392E" }}>Lampirkan RAB atau invoice sebelum mengajukan.</span>}
        <div className="flex gap-2 ml-auto">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
          <button
            onClick={() => canSubmit && onSubmit({ type, detail, nominal, attachment })}
            disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5"
            style={{ background: canSubmit ? "#1FA7A0" : "#D9C6AE", cursor: canSubmit ? "pointer" : "not-allowed" }}>
            Ajukan ke Manager Keuangan <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function ApprovalForm({ division, onCancel, onSubmit, initial }) {
  const [detail, setDetail] = useState(initial?.detail || "");
  const [nominal, setNominal] = useState(initial?.amount && initial.amount !== "-" ? initial.amount : "");
  const type = APPROVAL_TYPES[division.id] || `Permintaan ${division.name}`;

  return (
    <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
      <div className="text-xs font-semibold mb-3" style={{ color: division.color }}>{type}</div>
      {initial && (
        <div className="text-xs px-3 py-2 rounded-lg mb-3" style={{ background: "#EFE7DA", color: "#6B5A3F" }}>
          Mengajukan ulang dari pengajuan yang ditolak sebelumnya — silakan sesuaikan sebelum kirim.
        </div>
      )}
      <div className="grid md:grid-cols-3 gap-3">
        <input value={detail} onChange={e => setDetail(e.target.value)} placeholder="Deskripsi pengajuan"
          className="md:col-span-2 px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
        <input value={nominal} onChange={e => setNominal(e.target.value)} placeholder="Nominal (opsional)"
          className="px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>Batal</button>
        <button
          onClick={() => detail && onSubmit({ type, detail, nominal: nominal || "-" })}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5" style={{ background: division.color }}>
          Ajukan <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

/* =====================================================================
   LAPISAN PLATFORM (MULTI-TENANT) — visualisasi konsep dari Adendum
   Arsitektur Multi-Tenant. TekunApp di atas TIDAK diubah sama sekali;
   lapisan ini hanya "membungkusnya" dan menambahkan organisasi kedua
   sebagai bukti bahwa platform yang sama bisa melayani bisnis berbeda.
   ===================================================================== */

const PLATFORM_NAME = "Kendali Kerja";
const TOSCA_C = "#1FA7A0";

const seedOrganizations = [
  {
    id: "tekun", name: "Kopi Tekun & Ramen Kane", industry: "F&B — Kedai Kopi & Restoran",
    plan: "Pro", status: "Active", users: 150, locations: 17, locationTerm: "Gerai",
    color: "#174E4A", accent: "#1FA7A0", Icon: Coffee, createdAt: "12 Jan 2026",
  },
  {
    id: "laundry", name: "Laundry Kilat Bersih", industry: "Jasa — Laundry & Dry Cleaning",
    plan: "Starter", status: "Trial", users: 18, locations: 3, locationTerm: "Cabang",
    color: "#1E3A8A", accent: "#3B82F6", Icon: Droplets, createdAt: "3 Agu 2026",
  },
];

/* ---------------- Contoh Organisasi Kedua: Laundry Kilat Bersih ----------------
   Sengaja dibuat ringkas (bukan replikasi 12 modul Tekun) — cukup untuk
   membuktikan: struktur organisasi beda, istilah lokasi beda ("Cabang"),
   branding beda, dan datanya 100% terpisah dari Kopi Tekun. */
const LAUNDRY_BLUE = "#1E3A8A";
const LAUNDRY_ACCENT = "#3B82F6";
const LAUNDRY_PAPER = "#F1F5F9";

const seedCabangLaundry = [
  { id: "c1", name: "Cabang Margonda", kepala: "Wulan Sari", omzetHarian: 2100000, statusMesin: "Semua Normal" },
  { id: "c2", name: "Cabang Dago", kepala: "Fikri Ramadhan", omzetHarian: 1850000, statusMesin: "1 Mesin Perlu Servis" },
  { id: "c3", name: "Cabang Kopo", kepala: "Nadia Putri", omzetHarian: 1600000, statusMesin: "Semua Normal" },
];
const LAUNDRY_CHECKLIST_TEMPLATE = [
  { kategori: "Buka Cabang", items: [
    "Buka toko & nyalakan seluruh mesin cuci/pengering",
    "Cek stok deterjen & pewangi mencukupi",
    "Cek kebersihan area tunggu pelanggan",
  ]},
  { kategori: "Tutup Cabang", items: [
    "Pastikan semua mesin dimatikan & area kerja rapi",
    "Rekap jumlah kg cucian & setoran kas hari ini",
    "Lapor mesin rusak/perlu servis (jika ada)",
  ]},
];
const seedLaundryChecklists = [
  {
    id: "lc1", cabang: "Cabang Margonda", tanggal: "Hari ini",
    checkedItems: ["Buka toko & nyalakan seluruh mesin cuci/pengering", "Cek stok deterjen & pewangi mencukupi"],
    catatan: "Stok pewangi lavender tinggal sedikit, sudah order ulang.",
    status: "Menunggu Peninjauan",
  },
];

function LaundryApp({ onExit }) {
  const [role, setRole] = useState("owner"); // owner | manager | kepala_cabang
  const [cabangAktif, setCabangAktif] = useState(seedCabangLaundry[0].name);
  const [checklists, setChecklists] = useState(seedLaundryChecklists);
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState([]);
  const [catatan, setCatatan] = useState("");

  const isOwner = role === "owner";
  const isKepala = role === "kepala_cabang";
  const roleLabel = isOwner ? "Owner" : role === "manager" ? "Manager Operasional" : `Kepala ${cabangAktif}`;

  function toggleItem(item) {
    setDraft(d => d.includes(item) ? d.filter(x => x !== item) : [...d, item]);
  }
  function submitChecklist() {
    if (draft.length === 0) return;
    setChecklists(cs => [{ id: "lc" + Date.now(), cabang: cabangAktif, tanggal: "Hari ini", checkedItems: draft, catatan, status: "Menunggu Peninjauan" }, ...cs]);
    setDraft([]); setCatatan(""); setShowForm(false);
  }
  function decide(id, status) {
    setChecklists(cs => cs.map(c => c.id === id ? { ...c, status } : c));
  }

  const totalOmzet = seedCabangLaundry.reduce((s, c) => s + c.omzetHarian, 0);
  const visibleChecklists = isOwner || role === "manager" ? checklists : checklists.filter(c => c.cabang === cabangAktif);

  return (
    <div style={{ background: LAUNDRY_PAPER, color: "#1E293B", minHeight: "100vh", fontFamily: "'Poppins', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');`}</style>
      <header style={{ background: LAUNDRY_BLUE }} className="text-white sticky top-0 z-20">
        <div className="max-w-[1100px] mx-auto px-6 py-3.5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <button onClick={onExit} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#FFFFFF22" }}>
              <ArrowLeft size={16} />
            </button>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: LAUNDRY_ACCENT }}>
              <Droplets size={17} />
            </div>
            <div>
              <div className="font-semibold text-[17px] leading-none">Laundry Kilat Bersih</div>
              <div className="text-[11px] tracking-wide" style={{ color: "#BFDBFE" }}>3 Cabang · Jasa Laundry & Dry Cleaning</div>
            </div>
          </div>
          <select value={role} onChange={e => setRole(e.target.value)} className="px-3 py-1.5 rounded-lg text-sm font-medium outline-none" style={{ background: "#FFFFFF22", color: "#fff", border: "none" }}>
            <option value="owner" style={{ color: "#000" }}>Owner</option>
            <option value="manager" style={{ color: "#000" }}>Manager Operasional</option>
            <option value="kepala_cabang" style={{ color: "#000" }}>Kepala Cabang (per cabang)</option>
          </select>
          {isKepala && (
            <select value={cabangAktif} onChange={e => setCabangAktif(e.target.value)} className="px-3 py-1.5 rounded-lg text-sm font-medium outline-none" style={{ background: "#FFFFFF22", color: "#fff", border: "none" }}>
              {seedCabangLaundry.map(c => <option key={c.id} value={c.name} style={{ color: "#000" }}>{c.name}</option>)}
            </select>
          )}
        </div>
      </header>

      <main className="max-w-[1100px] mx-auto px-6 py-6 space-y-5">
        <div className="px-4 py-3 rounded-xl text-sm" style={{ background: "#DBEAFE", color: "#1E3A8A" }}>
          Login sebagai <strong>{roleLabel}</strong> — ini organisasi terpisah dari Kopi Tekun; strukturnya sengaja berbeda (3 tingkat: Owner → Manager → Kepala Cabang) untuk menunjukkan platform ini bisa menyesuaikan bentuk organisasi bisnis apa pun.
        </div>

        {(isOwner || role === "manager") && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
              <div className="text-xs mb-1" style={{ color: "#64748B" }}>Total Omzet Hari Ini</div>
              <div className="font-semibold text-xl" style={{ color: LAUNDRY_BLUE }}>Rp{(totalOmzet / 1000000).toFixed(1)} jt</div>
            </div>
            <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
              <div className="text-xs mb-1" style={{ color: "#64748B" }}>Jumlah Cabang</div>
              <div className="font-semibold text-xl" style={{ color: LAUNDRY_BLUE }}>3</div>
            </div>
            <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
              <div className="text-xs mb-1" style={{ color: "#64748B" }}>Checklist Menunggu</div>
              <div className="font-semibold text-xl" style={{ color: LAUNDRY_BLUE }}>{checklists.filter(c => c.status === "Menunggu Peninjauan").length}</div>
            </div>
          </div>
        )}

        {(isOwner || role === "manager") && (
          <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="font-semibold text-base mb-3">Ringkasan per Cabang</div>
            <div className="space-y-2">
              {seedCabangLaundry.map(c => (
                <div key={c.id} className="flex items-center justify-between text-sm py-2" style={{ borderBottom: "1px solid #F1F5F9" }}>
                  <div>
                    <div className="font-medium">{c.name}</div>
                    <div className="text-[11px]" style={{ color: "#64748B" }}>Kepala Cabang: {c.kepala} · {c.statusMesin}</div>
                  </div>
                  <div className="font-semibold" style={{ color: LAUNDRY_BLUE }}>Rp{(c.omzetHarian / 1000).toFixed(0)}rb</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
          <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
            <div>
              <div className="font-semibold text-base">Checklist Harian Cabang</div>
              <div className="text-xs" style={{ color: "#64748B" }}>Template sama seperti Kendali Tekun — bisa diedit atasan, wajib untuk staf cabang setiap buka & tutup.</div>
            </div>
            {isKepala && (
              <button onClick={() => setShowForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: LAUNDRY_ACCENT }}>
                <Plus size={15} /> Isi Checklist
              </button>
            )}
          </div>

          {showForm && isKepala && (
            <div className="rounded-xl p-4 mb-4" style={{ background: LAUNDRY_PAPER, border: "1px solid #E2E8F0" }}>
              {LAUNDRY_CHECKLIST_TEMPLATE.map(g => (
                <div key={g.kategori} className="mb-3">
                  <div className="text-xs font-semibold mb-1.5" style={{ color: LAUNDRY_BLUE }}>{g.kategori}</div>
                  {g.items.map(item => (
                    <label key={item} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                      <input type="checkbox" checked={draft.includes(item)} onChange={() => toggleItem(item)} />
                      {item}
                    </label>
                  ))}
                </div>
              ))}
              <textarea value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Catatan (opsional)" rows={2}
                className="w-full px-3 py-2 rounded-lg text-sm resize-none mt-1" style={{ border: "1px solid #E2E8F0" }} />
              <div className="flex justify-end gap-2 mt-3">
                <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: "#64748B" }}>Batal</button>
                <button onClick={submitChecklist} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: LAUNDRY_BLUE }}>Kirim</button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {visibleChecklists.map(c => (
              <div key={c.id} className="rounded-xl p-3.5 flex items-start justify-between gap-3" style={{ background: LAUNDRY_PAPER, border: "1px solid #E2E8F0" }}>
                <div>
                  <div className="flex items-center gap-2 text-sm font-medium mb-0.5">
                    <span>{c.cabang}</span>
                    <span className="text-[11px] font-normal" style={{ color: "#64748B" }}>{c.tanggal} · {c.checkedItems.length} poin dicentang</span>
                  </div>
                  {c.catatan && <div className="text-xs" style={{ color: "#475569" }}>{c.catatan}</div>}
                </div>
                {c.status === "Menunggu Peninjauan" && (isOwner || role === "manager") ? (
                  <div className="flex gap-1.5 shrink-0">
                    <button onClick={() => decide(c.id, "Revisi")} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: "#FEE2E2", color: "#B91C1C" }}>Revisi</button>
                    <button onClick={() => decide(c.id, "Diterima")} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: "#DCFCE7", color: "#15803D" }}>Terima</button>
                  </div>
                ) : (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0" style={{
                    background: c.status === "Diterima" ? "#DCFCE7" : c.status === "Revisi" ? "#FEE2E2" : "#F1F5F9",
                    color: c.status === "Diterima" ? "#15803D" : c.status === "Revisi" ? "#B91C1C" : "#64748B",
                  }}>{c.status}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ---------------- Wizard Organisasi Baru (mockup onboarding) ---------------- */
const ORG_COLOR_PRESETS = [
  { color: "#174E4A", accent: "#1FA7A0", label: "Forest & Tosca" },
  { color: "#1E3A8A", accent: "#3B82F6", label: "Navy & Biru" },
  { color: "#5B21B6", accent: "#A78BFA", label: "Ungu" },
  { color: "#9A3412", accent: "#FB923C", label: "Terracotta" },
  { color: "#166534", accent: "#4ADE80", label: "Hijau" },
  { color: "#831843", accent: "#F472B6", label: "Magenta" },
];

const GENERIC_STARTER_CHECKLIST = {
  Harian: [
    { kategori: "Buka Lokasi", items: ["Absen masuk (foto)", "Cek kebersihan area kerja", "Cek kesiapan alat/bahan sebelum mulai"] },
    { kategori: "Tutup Lokasi", items: ["Rekap transaksi/setoran hari ini", "Rapikan & kunci area kerja", "Absen pulang"] },
  ],
  Mingguan: [
    { kategori: "Evaluasi Mingguan", items: ["Cek stok/perlengkapan yang perlu diisi ulang", "Lapor kendala/kerusakan alat (jika ada)"] },
  ],
  Bulanan: [
    { kategori: "Evaluasi Bulanan", items: ["Self-assessment kinerja (1-5): kehadiran, kualitas kerja, kerja sama"] },
  ],
};

function NewOrgWizard({ onCancel, onCreate }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("F&B");
  const [locationTerm, setLocationTerm] = useState("Cabang");
  const [colorPreset, setColorPreset] = useState(0);
  const [divisionsText, setDivisionsText] = useState("Operasional"); // field ini sudah tidak ditampilkan di wizard (lihat catatan di step 2) — dipertahankan sebagai default netral untuk org.divisions
  const [locationsText, setLocationsText] = useState("");
  const [checklistChoice, setChecklistChoice] = useState("standar");

  const divisions = divisionsText.split(",").map(s => s.trim()).filter(Boolean).map(n => ({ id: n.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name: n }));
  const locations = locationsText.split(",").map(s => s.trim()).filter(Boolean).map((n, i) => ({ id: "loc" + i, name: n }));

  function handleSubmit() {
    onCreate({
      name, industry, locationTerm,
      color: ORG_COLOR_PRESETS[colorPreset].color, accent: ORG_COLOR_PRESETS[colorPreset].accent,
      divisions: divisions.length ? divisions : [{ id: "operasional", name: "Operasional" }],
      locations,
      checklistTemplate: checklistChoice === "standar" ? GENERIC_STARTER_CHECKLIST : { Harian: [], Mingguan: [], Bulanan: [] },
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(23,78,74,0.45)" }}>
      <div className="rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto" style={{ background: "#fff" }}>
        <div className="font-semibold text-lg mb-1">Buat Organisasi Baru</div>
        <div className="text-xs mb-5" style={{ color: MUTED }}>Langkah {step} dari 4</div>

        {step === 1 && (
          <div className="space-y-3">
            <div>
              <div className="text-xs mb-1.5" style={{ color: MUTED }}>Nama Perusahaan/Bisnis</div>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="mis. Barbershop Rapi Jaya"
                className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
            </div>
            <div>
              <div className="text-xs mb-1.5" style={{ color: MUTED }}>Jenis Industri</div>
              <select value={industry} onChange={e => setIndustry(e.target.value)} className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }}>
                <option>F&B</option><option>Retail</option><option>Jasa</option><option>Kesehatan</option><option>Lainnya</option>
              </select>
            </div>
            <div>
              <div className="text-xs mb-1.5" style={{ color: MUTED }}>Istilah lokasi/cabang yang dipakai</div>
              <input value={locationTerm} onChange={e => setLocationTerm(e.target.value)} placeholder="mis. Gerai / Cabang / Toko / Outlet"
                className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
            </div>
            <div>
              <div className="text-xs mb-1.5" style={{ color: MUTED }}>Warna brand</div>
              <div className="flex gap-2 flex-wrap">
                {ORG_COLOR_PRESETS.map((p, i) => (
                  <button key={i} onClick={() => setColorPreset(i)} title={p.label}
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: p.color, border: colorPreset === i ? `2.5px solid ${p.accent}` : "2.5px solid transparent", outline: colorPreset === i ? `1.5px solid ${p.color}` : "none", outlineOffset: 1 }}>
                    {colorPreset === i && <Check size={14} color="#fff" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <div>
              <div className="text-xs mb-1.5" style={{ color: MUTED }}>{locationTerm || "Lokasi"} awal (pisahkan dengan koma, opsional)</div>
              <input value={locationsText} onChange={e => setLocationsText(e.target.value)} placeholder={`mis. ${locationTerm || "Cabang"} A, ${locationTerm || "Cabang"} B`}
                className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: `1px solid ${LINE}` }} />
              <div className="text-[11px] mt-1" style={{ color: MUTED }}>Baru mulai dengan 1 lokasi? Lewati saja bagian ini — bisa ditambah kapan saja lewat menu Kelola Lokasi.</div>
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-2">
            <div className="text-xs mb-2" style={{ color: MUTED }}>Pilih titik awal checklist kerja harian:</div>
            {[
              { id: "standar", label: "Mulai dari template standar", desc: "Buka/Tutup lokasi, evaluasi mingguan & bulanan — poin umum lintas industri, tinggal disesuaikan" },
              { id: "blank", label: "Mulai kosong, saya atur sendiri", desc: "Anda tulis sendiri seluruh poin checklist dari nol" },
            ].map(t => (
              <button key={t.id} onClick={() => setChecklistChoice(t.id)} className="w-full text-left p-3 rounded-xl" style={{ border: `1.5px solid ${checklistChoice === t.id ? TOSCA_C : LINE}`, background: checklistChoice === t.id ? "#1FA7A00D" : "#fff" }}>
                <div className="text-sm font-semibold">{t.label}</div>
                <div className="text-xs" style={{ color: MUTED }}>{t.desc}</div>
              </button>
            ))}
          </div>
        )}
        {step === 4 && (
          <div className="rounded-xl p-4" style={{ background: PAPER, border: `1px solid ${LINE}` }}>
            <div className="text-sm font-semibold mb-2">Ringkasan</div>
            <div className="text-xs space-y-1" style={{ color: "#4A443C" }}>
              <div>Nama: <strong>{name || "-"}</strong></div>
              <div>Industri: <strong>{industry}</strong></div>
              <div>Istilah lokasi: <strong>{locationTerm || "-"}</strong></div>
              <div>{locationTerm} awal: <strong>{locations.map(l => l.name).join(", ") || "Belum ada, ditambah nanti"}</strong></div>
              <div>Checklist awal: <strong>{checklistChoice === "standar" ? "Template standar" : "Kosong"}</strong></div>
            </div>
            <div className="text-[11px] mt-3" style={{ color: MUTED }}>Setelah dibuat, organisasi ini langsung muncul & bisa dibuka dari layar Pilih Organisasi — lengkap dengan struktur di atas, siap dipakai.</div>
          </div>
        )}

        <div className="flex justify-between gap-2 mt-5">
          <button onClick={step === 1 ? onCancel : () => setStep(s => s - 1)} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: MUTED }}>
            {step === 1 ? "Batal" : "Kembali"}
          </button>
          {step < 4 ? (
            <button onClick={() => setStep(s => s + 1)} disabled={step === 1 && !name.trim()}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5"
              style={{ background: step === 1 && !name.trim() ? "#D9D0C4" : TOSCA_C }}>
              Lanjut <ArrowRight size={14} />
            </button>
          ) : (
            <button onClick={handleSubmit} className="px-4 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5" style={{ background: TOSCA_C }}>
              <Check size={14} /> Buat Organisasi
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Dashboard Platform Owner ---------------- */
function PlatformOwnerView({ organizations, onAddOrg, onExit, justCreatedId }) {
  const [showWizard, setShowWizard] = useState(false);
  const [confirmedId, setConfirmedId] = useState(null);

  function handleCreate(newOrg) {
    const id = onAddOrg(newOrg);
    setConfirmedId(id);
    setShowWizard(false);
  }

  return (
    <div style={{ background: "#F7F4EE", minHeight: "100vh", fontFamily: "'Poppins', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');`}</style>
      <header style={{ background: "#23201C" }} className="text-white sticky top-0 z-20">
        <div className="max-w-[1100px] mx-auto px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button onClick={onExit} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#FFFFFF1A" }}>
              <ArrowLeft size={16} />
            </button>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: TOSCA_C }}>
              <Shield size={17} />
            </div>
            <div>
              <div className="font-semibold text-[17px] leading-none">{PLATFORM_NAME} — Platform Owner</div>
              <div className="text-[11px]" style={{ color: "#CFE3E0" }}>Kelola seluruh organisasi terdaftar</div>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-[1100px] mx-auto px-6 py-6 space-y-5">
        <div className="px-4 py-3 rounded-xl text-sm flex items-start gap-2" style={{ background: "#EFE7DA", color: "#6B5A3F" }}>
          <Shield size={16} className="mt-0.5 shrink-0" />
          <span>Sebagai Platform Owner, Anda melihat daftar organisasi & status langganannya — <strong>bukan data operasional</strong> (checklist, laporan, chat) tiap organisasi, sesuai prinsip kepercayaan yang dijelaskan di Adendum Arsitektur Multi-Tenant.</span>
        </div>

        {confirmedId && (
          <div className="px-4 py-3 rounded-xl text-sm flex items-center justify-between gap-3 flex-wrap" style={{ background: "#E5EEE0", color: "#2E5C1F" }}>
            <span className="flex items-center gap-2"><CheckCircle2 size={16} /> Organisasi baru berhasil dibuat dan tersimpan — sudah muncul di layar Pilih Organisasi.</span>
            <button onClick={() => setConfirmedId(null)} className="text-xs font-semibold underline shrink-0">Tutup</button>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
            <div className="text-xs mb-1" style={{ color: MUTED }}>Total Organisasi</div>
            <div className="font-display text-xl" style={{ color: "#174E4A" }}>{organizations.length}</div>
          </div>
          <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
            <div className="text-xs mb-1" style={{ color: MUTED }}>Total Pengguna</div>
            <div className="font-display text-xl" style={{ color: "#174E4A" }}>{organizations.reduce((s, o) => s + o.users, 0)}</div>
          </div>
          <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
            <div className="text-xs mb-1" style={{ color: MUTED }}>Status Trial</div>
            <div className="font-display text-xl" style={{ color: "#B8942E" }}>{organizations.filter(o => o.status === "Trial").length}</div>
          </div>
          <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${LINE}` }}>
            <div className="text-xs mb-1" style={{ color: MUTED }}>Status Aktif</div>
            <div className="font-display text-xl" style={{ color: "#4C7A2E" }}>{organizations.filter(o => o.status === "Active").length}</div>
          </div>
        </div>

        <div className="rounded-2xl p-5" style={{ background: CARD, border: `1px solid ${LINE}` }}>
          <div className="flex items-center justify-between mb-4">
            <div className="font-display text-lg">Daftar Organisasi</div>
            <button onClick={() => setShowWizard(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: TOSCA_C }}>
              <Plus size={15} /> Organisasi Baru
            </button>
          </div>
          <div className="space-y-2.5">
            {organizations.map(o => (
              <div key={o.id} className="flex items-center justify-between gap-3 rounded-xl p-3.5 flex-wrap" style={{ background: o.id === confirmedId ? "#E5EEE0" : PAPER, border: `1px solid ${o.id === confirmedId ? "#B7D4A6" : LINE}` }}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: o.color }}>
                    <o.Icon size={16} color="#fff" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{o.name}</div>
                    <div className="text-[11px]" style={{ color: MUTED }}>{o.industry} · {o.locations} {o.locationTerm} · {o.users} pengguna · dibuat {o.createdAt}</div>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0" style={{
                  background: o.status === "Active" ? "#E5EEE0" : "#EFEAE0",
                  color: o.status === "Active" ? "#4C7A2E" : "#8A8175",
                }}>{o.plan} · {o.status}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
      {showWizard && <NewOrgWizard onCancel={() => setShowWizard(false)} onCreate={handleCreate} />}
    </div>
  );
}

/* ---------------- Layar Pilih Organisasi (landing) ---------------- */
function OrgPicker({ organizations, onEnterOrg, onPlatformOwner }) {
  return (
    <div style={{ background: "#F7F4EE", minHeight: "100vh", fontFamily: "'Poppins', sans-serif" }} className="flex items-center justify-center p-6">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');`}</style>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: "#174E4A" }}>
            <Globe size={22} color="#fff" />
          </div>
          <div className="font-semibold text-2xl" style={{ color: "#174E4A" }}>{PLATFORM_NAME}</div>
          <div className="text-sm mt-1" style={{ color: MUTED }}>Satu platform, banyak bisnis — data tiap organisasi terpisah aman.</div>
        </div>

        <div className="space-y-3">
          {organizations.map(o => (
            <button key={o.id} onClick={() => onEnterOrg(o.id)} className="w-full flex items-center gap-3 p-4 rounded-2xl text-left transition" style={{ background: "#fff", border: `1px solid ${LINE}` }}>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: o.color }}>
                <o.Icon size={20} color="#fff" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-sm">{o.name}</div>
                <div className="text-xs" style={{ color: MUTED }}>{o.industry} · {o.locations} {o.locationTerm}</div>
              </div>
              <ArrowRight size={16} style={{ color: MUTED }} />
            </button>
          ))}
        </div>

        <button onClick={onPlatformOwner} className="w-full flex items-center justify-center gap-2 p-3 rounded-2xl text-sm font-semibold mt-5" style={{ background: "#23201C", color: "#fff" }}>
          <Shield size={15} /> Masuk sebagai Platform Owner
        </button>
        <div className="text-center text-[11px] mt-4" style={{ color: MUTED }}>Powered by {PLATFORM_NAME} — demo visualisasi arsitektur multi-tenant</div>
      </div>
    </div>
  );
}

/* ---------------- Shell utama: default export baru ---------------- */
export default function PlatformShell() {
  const [view, setView] = useState("picker"); // picker | platformOwner | org:<id>
  const [organizations, setOrganizations] = useState(seedOrganizations);
  const [justCreatedId, setJustCreatedId] = useState(null);

  function addOrganization(newOrg) {
    const id = "org" + Date.now();
    setOrganizations(orgs => [...orgs, {
      id,
      name: newOrg.name || "Organisasi Baru",
      industry: newOrg.industry || "Lainnya",
      plan: "Trial", status: "Trial", users: 1,
      locations: (newOrg.locations || []).length, locationTerm: newOrg.locationTerm || "Cabang",
      color: newOrg.color || "#5B5A9C", accent: newOrg.accent || "#8180C4", Icon: Building2, createdAt: "Hari ini",
      divisions: newOrg.divisions || [{ id: "operasional", name: "Operasional" }],
      locationList: newOrg.locations || [],
      checklistTemplate: newOrg.checklistTemplate || { Harian: [], Mingguan: [], Bulanan: [] },
    }]);
    setJustCreatedId(id);
    return id;
  }

  if (view === "platformOwner") {
    return (
      <PlatformOwnerView
        organizations={organizations}
        onAddOrg={addOrganization}
        onExit={() => setView("picker")}
        justCreatedId={justCreatedId}
      />
    );
  }
  if (view === "org:tekun") {
    return (
      <div>
        <div className="sticky top-0 z-30 px-4 py-1.5 text-center text-[11px] font-medium" style={{ background: "#23201C", color: "#CFE3E0" }}>
          Organisasi: Kopi Tekun & Ramen Kane —{" "}
          <button onClick={() => setView("picker")} className="underline font-semibold">Ganti Organisasi</button>
        </div>
        <TekunApp />
      </div>
    );
  }
  if (view === "org:laundry") {
    return <LaundryApp onExit={() => setView("picker")} />;
  }
  if (view.startsWith("org:")) {
    const orgId = view.slice(4);
    const org = organizations.find(o => o.id === orgId);
    if (org) {
      return <GenericBusinessApp org={org} onExit={() => setView("picker")} onUpdateOrg={updates => setOrganizations(os => os.map(o => o.id === orgId ? { ...o, ...updates } : o))} />;
    }
  }
  return (
    <OrgPicker
      organizations={organizations}
      onEnterOrg={id => setView("org:" + id)}
      onPlatformOwner={() => setView("platformOwner")}
    />
  );
}

/* =====================================================================
   GENERIC BUSINESS APP — mesin generik untuk organisasi baru mana pun.
   Dikonfigurasi murni dari data (org.divisions, org.locationList,
   org.checklistTemplate, org.color) — TIDAK ada kode khusus per bisnis.
   Ini yang membuat platform bisa melayani klien baru tanpa coding ulang.
   ===================================================================== */

/* ---------------- Layar "Hari Ini" — disederhanakan khusus Staf (mesin generik) ---------------- */
function GenericStaffTodayView({ locationName, accent, accentLight, managerLabel, template, period, myTodaysHarian, myEntries, showForm, draft, catatan, attachment, onToggleItem, onCatatanChange, onAttachmentChange, onOpenForm, onCloseForm, onSubmit, hasLocation, myAttendance, showClockInCapture, showClockOutCapture, onOpenClockIn, onOpenClockOut, onCancelClock, onClockIn, onClockOut, myLeaveRequests, showLeaveForm, onOpenLeaveForm, onCloseLeaveForm, onSubmitLeave }) {
  const alreadySubmittedToday = myTodaysHarian.length > 0;
  const latest = myTodaysHarian[0];
  const totalPoin = (template.Harian || []).reduce((s, g) => s + g.items.length, 0);
  const hour = new Date().getHours();
  const greeting = hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam";
  const groups = template[period] || [];
  const canSubmit = draft.length > 0 && attachment;
  const [clockPhoto, setClockPhoto] = useState(null);

  return (
    <div className="space-y-4">
      <div>
        <div className="font-display-g text-2xl">{greeting} 👋</div>
        <div className="text-sm mt-1" style={{ color: "#64748B" }}>{locationName}</div>
      </div>

      {hasLocation && (showClockInCapture || showClockOutCapture ? (
        <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
          <div className="text-sm font-semibold mb-3">{showClockInCapture ? "Absen Masuk" : "Absen Pulang"} — Foto Bukti</div>
          <FileAttachInput value={clockPhoto} onChange={setClockPhoto} accentColor={accent} cameraMode />
          <div className="flex justify-end gap-2 mt-4">
            <button onClick={() => { onCancelClock(); setClockPhoto(null); }} className="px-4 py-2 rounded-xl text-sm font-medium" style={{ color: "#64748B" }}>Batal</button>
            <button onClick={() => { if (clockPhoto) { showClockInCapture ? onClockIn(clockPhoto) : onClockOut(clockPhoto); setClockPhoto(null); } }} disabled={!clockPhoto}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: clockPhoto ? accent : "#D8CFC2", cursor: clockPhoto ? "pointer" : "not-allowed" }}>
              {showClockInCapture ? "Absen Masuk Sekarang" : "Absen Pulang Sekarang"}
            </button>
          </div>
        </div>
      ) : !myAttendance ? (
        <button onClick={onOpenClockIn} className="w-full rounded-2xl p-4 text-center text-white transition flex items-center justify-center gap-3" style={{ background: accent }}>
          <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: "#FFFFFF26" }}>
            <Clock size={18} color="#fff" />
          </div>
          <div className="text-left">
            <div className="font-display-g text-base">Absen Masuk (Clock In)</div>
            <div className="text-xs" style={{ color: "#FFFFFFCC" }}>Foto + waktu tercatat otomatis</div>
          </div>
        </button>
      ) : !myAttendance.clockOut ? (
        <div className="rounded-2xl p-4" style={{ background: myAttendance.status === "Terlambat" ? "#FEF2F2" : "#F0FDF4", border: `1px solid ${myAttendance.status === "Terlambat" ? "#FCA5A5" : "#BBF7D0"}` }}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <div className="text-sm font-semibold" style={{ color: myAttendance.status === "Terlambat" ? "#B91C1C" : "#166534" }}>
                Absen masuk: {myAttendance.clockIn.time} {myAttendance.status === "Terlambat" && `(terlambat ${myAttendance.lateMinutes} menit)`}
              </div>
            </div>
            <button onClick={onOpenClockOut} className="px-4 py-2 rounded-xl text-sm font-semibold text-white shrink-0" style={{ background: accent }}>Absen Pulang</button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl p-4" style={{ background: "#F0FDF4", border: "1px solid #BBF7D0" }}>
          <div className="text-sm font-semibold" style={{ color: "#166534" }}>
            Absensi hari ini selesai — masuk {myAttendance.clockIn.time}, pulang {myAttendance.clockOut.time}
          </div>
        </div>
      ))}

      {!hasLocation ? (
        <div className="rounded-2xl p-5 text-sm" style={{ background: "#FEF2F2", color: "#B91C1C" }}>
          Belum ada lokasi terdaftar untuk peran Anda. Hubungi Owner/{managerLabel || "Manager"} untuk menambahkannya.
        </div>
      ) : showForm ? (
        <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
          <div className="text-xs font-semibold mb-3" style={{ color: accent }}>Checklist {period} — {locationName}</div>
          {groups.length === 0 && (
            <div className="text-sm mb-2" style={{ color: "#64748B" }}>Belum ada poin checklist untuk periode ini. Minta Owner mengisi lewat "Kelola Checklist".</div>
          )}
          {groups.map(g => (
            <div key={g.kategori} className="mb-3">
              <div className="text-xs font-semibold mb-1.5" style={{ color: accent }}>{g.kategori}</div>
              {g.items.map(item => (
                <label key={item} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                  <input type="checkbox" checked={draft.includes(item)} onChange={() => onToggleItem(item)} style={{ accentColor: accentLight }} />
                  {item}
                </label>
              ))}
            </div>
          ))}
          <textarea value={catatan} onChange={e => onCatatanChange(e.target.value)} placeholder="Catatan (opsional)" rows={2}
            className="w-full px-3 py-2 rounded-lg text-sm resize-none mt-1 mb-3" style={{ border: "1px solid #E2E8F0" }} />
          <div className="text-xs mb-1.5" style={{ color: "#64748B" }}>Foto bukti <span style={{ color: "#B91C1C" }}>(wajib)</span></div>
          <FileAttachInput value={attachment} onChange={onAttachmentChange} accentColor={accentLight} cameraMode />
          <div className="flex items-center justify-between gap-2 mt-4">
            {!canSubmit && <span className="text-xs" style={{ color: "#B91C1C" }}>Centang minimal 1 poin & ambil foto sebelum kirim.</span>}
            <div className="flex gap-2 ml-auto">
              <button onClick={onCloseForm} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: "#64748B" }}>Batal</button>
              <button onClick={() => canSubmit && onSubmit()} disabled={!canSubmit}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: canSubmit ? accent : "#D8CFC2", cursor: canSubmit ? "pointer" : "not-allowed" }}>
                Kirim Checklist
              </button>
            </div>
          </div>
        </div>
      ) : alreadySubmittedToday ? (
        <div className="rounded-2xl p-6 text-center" style={{ background: "#F0FDF4", border: "1px solid #BBF7D0" }}>
          <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: "#15803D" }}>
            <Check size={26} color="#fff" strokeWidth={3} />
          </div>
          <div className="font-display-g text-lg" style={{ color: "#166534" }}>Checklist hari ini sudah terkirim</div>
          <div className="text-sm mt-1" style={{ color: "#15803D" }}>
            {latest.checkedItems.length}/{totalPoin} poin
          </div>
          <div className="text-xs mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: latest.status === "Menunggu Peninjauan" ? "#F1F5F9" : latest.status === "Revisi" ? "#FEE2E2" : "#fff" }}>
            {latest.status === "Menunggu Peninjauan" ? (
              <span style={{ color: "#64748B" }}>Belum ditinjau siapapun — mohon tunggu</span>
            ) : latest.status === "Revisi" ? (
              <span style={{ color: "#B91C1C" }}>Perlu revisi{latest.reviewedByLabel ? ` — ditinjau ${latest.reviewedByLabel}` : ""}</span>
            ) : (
              <span style={{ color: "#166534" }}>✓ {latest.status}{latest.reviewedByLabel ? ` oleh ${latest.reviewedByLabel}` : ""}</span>
            )}
          </div>
          <div><button onClick={onOpenForm} className="mt-3 text-xs font-semibold underline" style={{ color: "#166534" }}>Isi lagi / tambah laporan</button></div>
        </div>
      ) : (
        <button onClick={onOpenForm} className="w-full rounded-2xl p-6 text-center text-white transition" style={{ background: accent }}>
          <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: "#FFFFFF26" }}>
            <ListChecks size={26} color="#fff" />
          </div>
          <div className="font-display-g text-lg">Isi Checklist Hari Ini</div>
          <div className="text-sm mt-1" style={{ color: "#FFFFFFCC" }}>{totalPoin} poin · sekitar 2-3 menit</div>
        </button>
      )}

      {myEntries.length > 0 && (
        <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
          <div className="font-display-g text-base mb-3">Riwayat Terbaru</div>
          <div className="space-y-2">
            {myEntries.slice(0, 5).map(e => (
              <div key={e.id} className="flex items-center justify-between gap-3 rounded-xl p-3" style={{ background: "#F7F9FB" }}>
                <div>
                  <div className="text-sm font-medium">{e.periode} · <span className="font-mono-g">{e.tanggal}</span></div>
                  <div className="text-xs font-mono-g" style={{ color: "#64748B" }}>{e.checkedItems.length} poin dicentang</div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0" style={{
                  background: e.status === "Diterima" ? "#DCFCE7" : e.status === "Revisi" ? "#FEE2E2" : "#F1F5F9",
                  color: e.status === "Diterima" ? "#15803D" : e.status === "Revisi" ? "#B91C1C" : "#64748B",
                }}>{e.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasLocation && (
        <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
          <div className="flex items-center justify-between gap-3 mb-1">
            <div className="font-display-g text-base">Cuti / Izin / Sakit</div>
            <button onClick={onOpenLeaveForm} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white shrink-0" style={{ background: "#5B5A9C" }}>
              <Plus size={13} /> Ajukan
            </button>
          </div>
          {showLeaveForm && <GenericLeaveRequestForm onCancel={onCloseLeaveForm} onSubmit={onSubmitLeave} />}
          {myLeaveRequests.length > 0 && (
            <div className="space-y-2 mt-3">
              {myLeaveRequests.map(r => (
                <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl p-3" style={{ background: "#F7F9FB" }}>
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{r.jenis} · <span className="font-mono-g">{r.tanggalMulai}{r.tanggalMulai !== r.tanggalSelesai ? ` – ${r.tanggalSelesai}` : ""}</span></div>
                    <div className="text-xs truncate" style={{ color: "#64748B" }}>{r.alasan}</div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0" style={{
                    background: r.status === "Disetujui" ? "#DCFCE7" : r.status === "Ditolak" ? "#FEE2E2" : "#F1F5F9",
                    color: r.status === "Disetujui" ? "#15803D" : r.status === "Ditolak" ? "#B91C1C" : "#64748B",
                  }}>{r.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- Form pengajuan Cuti / Izin / Sakit — versi mesin generik ---------------- */
/* ---------------- Form edit KPI Insight Bisnis — versi mesin generik ---------------- */
function GenericKpiEditForm({ periode, data, onCancel, onSubmit }) {
  const [d, setD] = useState(data);
  const fields = periode === "Harian"
    ? [["omzetHariIni", "Omzet Hari Ini (Rp)"], ["omzetKemarin", "Omzet Kemarin (Rp)"], ["jumlahTransaksi", "Jumlah Transaksi"]]
    : periode === "Mingguan"
    ? [["omzetMingguIni", "Omzet Minggu Ini (Rp)"], ["growthPercent", "Growth (%)"]]
    : [["omzetBulanIni", "Omzet Bulan Ini (Rp)"], ["growthPercent", "Growth (%)"], ["jumlahKaryawan", "Jumlah Karyawan"], ["payroll", "Payroll (Rp)"]];

  return (
    <div className="rounded-xl p-4 mt-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
      <div className="grid sm:grid-cols-2 gap-3 mb-3">
        {fields.map(([key, label]) => (
          <div key={key}>
            <div className="text-xs mb-1.5" style={{ color: "#64748B" }}>{label}</div>
            <input type="number" value={d[key]} onChange={e => setD(s => ({ ...s, [key]: Number(e.target.value) }))}
              className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: "#64748B" }}>Batal</button>
        <button onClick={() => onSubmit(d)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: "#1FA7A0" }}>Simpan</button>
      </div>
    </div>
  );
}

/* ---------------- Form Tambah Tugas — versi mesin generik ---------------- */
function GenericTaskForm({ locations, onCancel, onSubmit }) {
  const [title, setTitle] = useState("");
  const [locationId, setLocationId] = useState("");
  const [deadline, setDeadline] = useState("");
  const canSubmit = title.trim() && deadline;

  return (
    <div className="rounded-xl p-4 mt-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
      <div className="text-xs mb-1.5" style={{ color: "#64748B" }}>Judul tugas</div>
      <input value={title} onChange={e => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg text-sm mb-3" style={{ border: "1px solid #E2E8F0" }} />
      <div className="grid sm:grid-cols-2 gap-3 mb-3">
        <div>
          <div className="text-xs mb-1.5" style={{ color: "#64748B" }}>Lokasi (opsional)</div>
          <select value={locationId} onChange={e => setLocationId(e.target.value)} className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }}>
            <option value="">Semua Lokasi</option>
            {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </div>
        <div>
          <div className="text-xs mb-1.5" style={{ color: "#64748B" }}>Deadline</div>
          <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: "#64748B" }}>Batal</button>
        <button onClick={() => canSubmit && onSubmit({ title, locationName: locations.find(l => l.id === locationId)?.name || null, deadline })} disabled={!canSubmit}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: canSubmit ? "#1FA7A0" : "#D8CFC2" }}>Simpan</button>
      </div>
    </div>
  );
}

/* ---------------- Form Ajukan Approval — versi mesin generik ---------------- */
function GenericApprovalForm({ onCancel, onSubmit, initial, accent }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [amount, setAmount] = useState(initial?.amount || "");
  const [catatan, setCatatan] = useState("");
  const canSubmit = title.trim() && amount;
  const warna = accent || "#1FA7A0";

  return (
    <div className="rounded-xl p-4 mt-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
      {initial && (
        <div className="text-xs px-3 py-2 rounded-lg mb-3" style={{ background: "#FEF3C7", color: "#92400E" }}>
          Mengajukan ulang dari pengajuan yang ditolak sebelumnya — silakan sesuaikan sebelum kirim.
        </div>
      )}
      <div className="text-xs mb-1.5" style={{ color: "#64748B" }}>Judul pengajuan</div>
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Contoh: Perbaikan mesin espresso" className="w-full px-3 py-2 rounded-lg text-sm mb-3" style={{ border: "1px solid #E2E8F0" }} />
      <div className="text-xs mb-1.5" style={{ color: "#64748B" }}>Jumlah (Rp)</div>
      <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Contoh: 850000" className="w-full px-3 py-2 rounded-lg text-sm mb-3" style={{ border: "1px solid #E2E8F0" }} />
      <textarea value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Catatan (opsional)" rows={2} className="w-full px-3 py-2 rounded-lg text-sm resize-none mb-3" style={{ border: "1px solid #E2E8F0" }} />
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: "#64748B" }}>Batal</button>
        <button onClick={() => canSubmit && onSubmit({ title, amount, catatan })} disabled={!canSubmit}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: canSubmit ? warna : "#D8CFC2" }}>Kirim Pengajuan</button>
      </div>
    </div>
  );
}

function GenericLeaveRequestForm({ onCancel, onSubmit }) {
  const [jenis, setJenis] = useState("Izin");
  const [tanggalMulai, setTanggalMulai] = useState("");
  const [tanggalSelesai, setTanggalSelesai] = useState("");
  const [alasan, setAlasan] = useState("");
  const canSubmit = tanggalMulai && alasan.trim();

  return (
    <div className="rounded-xl p-4 mt-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
      <div className="flex gap-1 rounded-lg overflow-hidden w-fit mb-3" style={{ border: "1px solid #E2E8F0" }}>
        {["Izin", "Sakit", "Cuti"].map(j => (
          <button key={j} type="button" onClick={() => setJenis(j)} className="px-3 py-1.5 text-xs font-semibold"
            style={{ background: jenis === j ? "#5B5A9C" : "#fff", color: jenis === j ? "#fff" : "#64748B" }}>{j}</button>
        ))}
      </div>
      <div className="grid sm:grid-cols-2 gap-3 mb-3">
        <div>
          <div className="text-xs mb-1.5" style={{ color: "#64748B" }}>Tanggal mulai</div>
          <input type="date" value={tanggalMulai} onChange={e => { setTanggalMulai(e.target.value); if (!tanggalSelesai) setTanggalSelesai(e.target.value); }}
            className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
        </div>
        <div>
          <div className="text-xs mb-1.5" style={{ color: "#64748B" }}>Tanggal selesai</div>
          <input type="date" value={tanggalSelesai} onChange={e => setTanggalSelesai(e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
        </div>
      </div>
      <textarea value={alasan} onChange={e => setAlasan(e.target.value)} placeholder="Alasan pengajuan" rows={2}
        className="w-full px-3 py-2 rounded-lg text-sm resize-none mb-3" style={{ border: "1px solid #E2E8F0" }} />
      <div className="flex items-center justify-between gap-2">
        {!canSubmit && <span className="text-xs" style={{ color: "#B91C1C" }}>Isi tanggal mulai & alasan.</span>}
        <div className="flex gap-2 ml-auto">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: "#64748B" }}>Batal</button>
          <button onClick={() => canSubmit && onSubmit({ jenis, tanggalMulai, tanggalSelesai: tanggalSelesai || tanggalMulai, alasan })} disabled={!canSubmit}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: canSubmit ? "#5B5A9C" : "#D8CFC2", cursor: canSubmit ? "pointer" : "not-allowed" }}>
            Kirim Pengajuan
          </button>
        </div>
      </div>
    </div>
  );
}

function GenericBusinessApp({ org, onExit, onUpdateOrg }) {
  const [role, setRole] = useState("owner"); // owner | manager | staff
  const [locations, setLocations] = useState(org.locationList && org.locationList.length ? org.locationList : []);
  const [staffLocationId, setStaffLocationId] = useState(locations[0]?.id || "");

  useEffect(() => {
    if (!locations.some(l => l.id === staffLocationId)) {
      setStaffLocationId(locations[0]?.id || "");
    }
  }, [locations]);

  const [template, setTemplate] = useState(org.checklistTemplate || { Harian: [], Mingguan: [], Bulanan: [] });
  const [period, setPeriod] = useState("Harian");
  const [entries, setEntries] = useState([]); // { id, locationId, periode, tanggal, checkedItems, catatan, attachment, status }
  const [tab, setTab] = useState("dashboard"); // dashboard | checklist | locations
  const [showChecklistForm, setShowChecklistForm] = useState(false);
  const [draft, setDraft] = useState([]);
  const [catatan, setCatatan] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  const [newLocationName, setNewLocationName] = useState("");
  const [reminded, setReminded] = useState([]); // locationId yang sudah dikirim pengingat hari ini
  const [toast, setToast] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [phoneDraftId, setPhoneDraftId] = useState(null);
  const [phoneDraftValue, setPhoneDraftValue] = useState("");
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [showClockInCapture, setShowClockInCapture] = useState(false);
  const [showClockOutCapture, setShowClockOutCapture] = useState(false);
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [businessKPI, setBusinessKPI] = useState({
    harian: { omzetHariIni: 4200000, omzetKemarin: 3900000, jumlahTransaksi: 68 },
    mingguan: { omzetMingguIni: 27500000, growthPercent: 8.5 },
    bulanan: {
      omzetBulanIni: 112000000, growthPercent: 6.2, jumlahKaryawan: locations.length || 1, payroll: 18000000,
      trendBulanan: [
        { bulan: "Mar", omzet: 84000000 },
        { bulan: "Apr", omzet: 91000000 },
        { bulan: "Mei", omzet: 87000000 },
        { bulan: "Jun", omzet: 96000000 },
        { bulan: "Jul", omzet: 105000000 },
        { bulan: "Agu", omzet: 112000000 },
      ],
    },
  });
  const [insightPeriod, setInsightPeriod] = useState("Harian");
  const [showKpiEditForm, setShowKpiEditForm] = useState(false);
  const [genericTasks, setGenericTasks] = useState([]);
  const [taskComments, setTaskComments] = useState({}); // { [taskId]: [{ id, author, text, time }] }
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [initiatives, setInitiatives] = useState([]); // { id, title, description, category, targetDate, status, authorLabel, createdAt }
  const [showInitiativeForm, setShowInitiativeForm] = useState(false);
  const [initiativeDraftTitle, setInitiativeDraftTitle] = useState("");
  const [initiativeDraftDesc, setInitiativeDraftDesc] = useState("");
  const [initiativeDraftCategory, setInitiativeDraftCategory] = useState("Efisiensi Operasional");
  const [initiativeDraftTarget, setInitiativeDraftTarget] = useState("");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [genericApprovals, setGenericApprovals] = useState([]);
  const [showApprovalForm, setShowApprovalForm] = useState(false);
  const [rejectTarget, setRejectTarget] = useState(null); // { id, label } | null
  const [rejectReasonDraft, setRejectReasonDraft] = useState("");
  const [reajukanDraft, setReajukanDraft] = useState(null); // { title, amount } | null
  const [genericReports, setGenericReports] = useState([]); // { id, title, content, locationName, submitterName, status, createdAt, reviewNote }
  const [showLeaderboard, setShowLeaderboard] = useState(true); // Owner bisa matikan — hindari tekanan kompetisi kalau tidak diinginkan
  const [expandKepatuhanGeneric, setExpandKepatuhanGeneric] = useState(false);
  const [expandKehadiranGeneric, setExpandKehadiranGeneric] = useState(false);
  const [expandCutiGeneric, setExpandCutiGeneric] = useState(false);
  const [expandKebijakanLiburGeneric, setExpandKebijakanLiburGeneric] = useState(false);

  // Skor Kepatuhan — rasio checklist diterima langsung (tanpa revisi) per lokasi (data submission tidak membedakan per-individu staff)
  function calcSkorLokasi(locationId) {
    const mine = entries.filter(e => e.locationId === locationId);
    if (mine.length === 0) return null;
    const diterima = mine.filter(e => e.status === "Diterima").length;
    return Math.round((diterima / mine.length) * 100);
  }
  const locationLeaderboard = locations
    .map(l => ({ id: l.id, name: l.name, skor: calcSkorLokasi(l.id) }))
    .filter(l => l.skor !== null)
    .sort((a, b) => b.skor - a.skor);

  const [showReportForm, setShowReportForm] = useState(false);
  const [slaHoursGeneric, setSlaHoursGeneric] = useState(24);
  const [reportDraftTitle, setReportDraftTitle] = useState("");
  const [reportDraftContent, setReportDraftContent] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatDraft, setChatDraft] = useState("");
  const [activityLog, setActivityLog] = useState([]);
  const [liburPolicyGeneric, setLiburPolicyGeneric] = useState(1);
  const [employees, setEmployees] = useState(org.employeeList || []);
  const [hierarchyMode, setHierarchyMode] = useState(org.hierarchyMode || "simple"); // "minimal" | "simple" | "advanced"
  const [hasSupervisorLayer, setHasSupervisorLayer] = useState(org.hasSupervisorLayer || false); // tier tambahan, cuma relevan kalau hierarchyMode "advanced"
  const [supervisorLabel, setSupervisorLabel] = useState(org.supervisorLabel || "Supervisor");
  const [directorLabel, setDirectorLabel] = useState(org.directorLabel || "Direktur");
  const [zones, setZones] = useState(org.zoneList || []); // { id, name, locationIds: [] }
  const [showZoneForm, setShowZoneForm] = useState(false);
  const [newZoneName, setNewZoneName] = useState("");
  const [managerZoneId, setManagerZoneId] = useState(""); // zona aktif saat login sebagai Manager (mode advanced)
  const [supervisorLocationId, setSupervisorLocationId] = useState(""); // lokasi aktif saat login sebagai Supervisor (mode lengkap)
  const [panduanDirektur, setPanduanDirektur] = useState(null);
  const [panduanManager, setPanduanManager] = useState(null);
  const [panduanSupervisor, setPanduanSupervisor] = useState(null);
  const [panduanStaff, setPanduanStaff] = useState(null);
  const [panduanEditTarget, setPanduanEditTarget] = useState(null); // { level, label, roleTag }
  const [panduanDraftRingkasan, setPanduanDraftRingkasan] = useState("");
  const [panduanDraftLangkah, setPanduanDraftLangkah] = useState([""]);
  const [panduanDraftPengetahuan, setPanduanDraftPengetahuan] = useState("");
  const [showOnboardingFor, setShowOnboardingFor] = useState(null); // { name, position, locationName } | null
  function getPanduanDataGeneric(level) {
    if (level === "direktur") return panduanDirektur;
    if (level === "manager") return panduanManager;
    if (level === "supervisor") return panduanSupervisor;
    if (level === "staff") return panduanStaff;
    return null;
  }
  function openPanduanEditorGeneric(level, label, roleTag) {
    const current = getPanduanDataGeneric(level);
    setPanduanDraftRingkasan(current?.ringkasan || "");
    setPanduanDraftLangkah(current?.tanggungJawab?.length ? [...current.tanggungJawab] : [""]);
    setPanduanDraftPengetahuan(current?.pengetahuanDasar || "");
    setPanduanEditTarget({ level, label, roleTag });
  }
  function savePanduanEditorGeneric() {
    const { level } = panduanEditTarget;
    const cleanLangkah = panduanDraftLangkah.map(s => s.trim()).filter(Boolean);
    const payload = { ringkasan: panduanDraftRingkasan.trim(), tanggungJawab: cleanLangkah, pengetahuanDasar: panduanDraftPengetahuan.trim() };
    if (level === "direktur") setPanduanDirektur(payload);
    else if (level === "manager") setPanduanManager(payload);
    else if (level === "supervisor") setPanduanSupervisor(payload);
    else if (level === "staff") setPanduanStaff(payload);
    addActivityLog(`Panduan kerja "${panduanEditTarget.label}" diperbarui.`);
    setPanduanEditTarget(null);
  }
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [showImportExcel, setShowImportExcel] = useState(false);
  const [importPreview, setImportPreview] = useState(null);
  const [companySettings, setCompanySettings] = useState({
    name: org.name, industry: org.industry, logoDataUrl: org.logoDataUrl || null, primaryColor: org.color || "#174E4A",
    managerLabel: org.managerLabel || "Manager", staffLabel: org.staffLabel || "Staf",
    hierarchyMode: org.hierarchyMode || "simple", directorLabel: org.directorLabel || "Direktur",
    hasSupervisorLayer: org.hasSupervisorLayer || false, supervisorLabel: org.supervisorLabel || "Supervisor",
  });
  const [slipGajiEmployeeId, setSlipGajiEmployeeId] = useState("");
  const [slipGajiPeriode, setSlipGajiPeriode] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
  });
  const [jadwalLiburGeneric, setJadwalLiburGeneric] = useState({}); // { [locationId]: string[] }
  const [editingJadwalLocId, setEditingJadwalLocId] = useState(null);
  const [jadwalDraftGeneric, setJadwalDraftGeneric] = useState([]);

  const isOwner = role === "owner";
  const isManager = role === "manager";
  const isStaff = role === "staff";
  const isDirector = role === "director";
  const isSupervisor = role === "supervisor";
  const myLocationSkor = isStaff ? calcSkorLokasi(staffLocationId) : null;
  const myLocationSkorSupervisor = isSupervisor ? calcSkorLokasi(supervisorLocationId) : null;
  const accent = org.color || "#174E4A";
  const accentLight = org.accent || "#1FA7A0";
  const locTerm = org.locationTerm || "Lokasi";
  const managerLabel = org.managerLabel || "Manager";
  const staffLabel = org.staffLabel || "Staf";
  const isAdvancedHierarchy = hierarchyMode === "advanced";
  const isMinimalHierarchy = hierarchyMode === "minimal";
  const isLengkapHierarchy = isAdvancedHierarchy && hasSupervisorLayer; // tier ke-3: Supervisor per lokasi, di bawah Manager per zona
  // Di mode advanced, Manager cuma lihat lokasi di zonanya. Director & Owner selalu lihat semua.
  const myZone = zones.find(z => z.id === managerZoneId);
  const visibleLocationsForRole = (isAdvancedHierarchy && isManager && myZone)
    ? locations.filter(l => myZone.locationIds.includes(l.id))
    : locations;
  const myLocation = locations.find(l => l.id === staffLocationId);
  const mySupervisorLocation = locations.find(l => l.id === supervisorLocationId);
  function canEditPanduanGeneric(level) {
    if (level === "direktur") return isOwner;
    if (level === "manager") return isOwner || isDirector;
    if (level === "supervisor") return isOwner || isDirector || isManager;
    if (level === "staff") return isOwner || isDirector || isManager || isSupervisor;
    return false;
  }

  useEffect(() => {
    // Kalau mode/tier dimatikan sementara role masih nyangkut di peran yang sudah tidak ada, kembalikan ke Owner.
    if (hierarchyMode === "simple" && role === "director") setRole("owner");
    if (hierarchyMode === "minimal" && (role === "director" || role === "manager")) setRole("owner");
    if (!isLengkapHierarchy && role === "supervisor") setRole("owner");
  }, [hierarchyMode, hasSupervisorLayer]);

  useEffect(() => {
    // Kalau zona yang dipilih Manager ternyata sudah dihapus, reset supaya tidak nyangkut di zona kosong.
    if (managerZoneId && !zones.some(z => z.id === managerZoneId)) {
      setManagerZoneId("");
    }
  }, [zones]);

  const todaysEntries = entries.filter(e => e.periode === "Harian" && e.tanggal === "Hari ini");
  const locationsReported = new Set(todaysEntries.map(e => e.locationId));
  const complianceRate = locations.length ? Math.round((locationsReported.size / locations.length) * 100) : 0;
  const pendingReview = entries.filter(e => e.status === "Menunggu Peninjauan").length;
  const myEntries = entries.filter(e => e.locationId === staffLocationId);
  const myTodaysHarian = myEntries.filter(e => e.periode === "Harian");

  function toggleItem(item) {
    setDraft(d => d.includes(item) ? d.filter(x => x !== item) : [...d, item]);
  }
  function submitChecklist() {
    if (draft.length === 0) return;
    setEntries(es => [{
      id: "e" + Date.now(), locationId: staffLocationId,
      locationName: locations.find(l => l.id === staffLocationId)?.name || "-",
      periode: period, tanggal: "Hari ini", checkedItems: draft, catatan, attachment, status: "Menunggu Peninjauan",
    }, ...es]);
    setDraft([]); setCatatan(""); setAttachment(null); setShowChecklistForm(false);
  }

  function getLocationSafe() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) { resolve(null); return; }
      const timer = setTimeout(() => resolve(null), 3000);
      navigator.geolocation.getCurrentPosition(
        (pos) => { clearTimeout(timer); resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }); },
        () => { clearTimeout(timer); resolve(null); },
        { timeout: 3000 }
      );
    });
  }
  async function clockIn(photo) {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const coords = await getLocationSafe();
    const [startH, startM] = SHIFT_START_TIME.split(":").map(Number);
    const lateMinutes = Math.max(0, (now.getHours() * 60 + now.getMinutes()) - (startH * 60 + startM));
    setAttendanceRecords(rs => [{
      id: "gatt" + Date.now(), locationId: staffLocationId,
      locationName: locations.find(l => l.id === staffLocationId)?.name || "-",
      clockIn: { time: timeStr, photo, ...(coords || {}) }, clockOut: null,
      status: lateMinutes > 0 ? "Terlambat" : "Tepat Waktu", lateMinutes,
    }, ...rs]);
    setShowClockInCapture(false);
  }
  function clockOut(photo) {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const [endH, endM] = SHIFT_END_TIME.split(":").map(Number);
    const overtimeMinutes = Math.max(0, (now.getHours() * 60 + now.getMinutes()) - (endH * 60 + endM));
    setAttendanceRecords(rs => rs.map(r =>
      (r.locationId === staffLocationId && !r.clockOut) ? {
        ...r, clockOut: { time: timeStr, photo },
        overtimeMinutes, overtimeStatus: overtimeMinutes > 0 ? "Menunggu Konfirmasi" : null,
      } : r
    ));
    setShowClockOutCapture(false);
  }
  function decideOvertimeGeneric(attendanceId, decision) {
    setAttendanceRecords(rs => rs.map(x => x.id === attendanceId ? { ...x, overtimeStatus: decision } : x));
    addActivityLog(`Lembur ${decision === "Dikonfirmasi" ? "dikonfirmasi" : "ditolak"}.`);
  }
  function addLeaveRequest(newRequest) {
    setLeaveRequests(rs => [{
      id: "glv" + Date.now(), locationId: staffLocationId,
      locationName: locations.find(l => l.id === staffLocationId)?.name || "-",
      status: "Menunggu Peninjauan", ...newRequest,
    }, ...rs]);
    setShowLeaveForm(false);
  }
  function decideLeaveRequest(id, decision) {
    setLeaveRequests(rs => rs.map(r => r.id === id ? { ...r, status: decision } : r));
  }
  const myAttendanceToday = attendanceRecords.find(a => a.locationId === staffLocationId && !a.clockOut) || attendanceRecords.find(a => a.locationId === staffLocationId);
  const myLeaveRequests = leaveRequests.filter(r => r.locationId === staffLocationId);

  function addActivityLog(text) {
    setActivityLog(ls => [{ id: "glog" + Date.now(), text, time: new Date().toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) }, ...ls]);
  }
  function updateLiburPolicyGeneric(count) {
    setLiburPolicyGeneric(count);
    addActivityLog(`Kebijakan hari libur diperbarui menjadi ${count} hari/minggu.`);
  }
  function saveJadwalLiburGeneric(locationId, hari) {
    setJadwalLiburGeneric(j => ({ ...j, [locationId]: hari }));
    addActivityLog(`Jadwal libur ${locations.find(l => l.id === locationId)?.name || ""} diatur: ${hari.join(", ")}.`);
    setEditingJadwalLocId(null);
  }
  function updateBusinessKPI(periode, updates) {
    setBusinessKPI(k => ({ ...k, [periode]: { ...k[periode], ...updates } }));
    addActivityLog(`Data Insight Bisnis (${periode}) diperbarui manual.`);
    setShowKpiEditForm(false);
  }
  function addGenericTask(newTask) {
    setGenericTasks(ts => [{ id: "gtask" + Date.now(), status: "Belum Mulai", ...newTask }, ...ts]);
    addActivityLog(`Tugas baru ditambahkan: ${newTask.title}`);
    setShowTaskForm(false);
  }
  function updateTaskStatus(id, status) {
    setGenericTasks(ts => ts.map(t => t.id === id ? { ...t, status } : t));
  }
  function addTaskComment(taskId) {
    if (!commentDraft.trim()) return;
    const authorLabel = isOwner ? "Owner" : isDirector ? directorLabel : isManager ? managerLabel : isSupervisor ? supervisorLabel : staffLabel;
    setTaskComments(tc => ({
      ...tc,
      [taskId]: [...(tc[taskId] || []), { id: "cmt" + Date.now(), author: authorLabel, text: commentDraft.trim(), time: new Date().toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) }],
    }));
    setCommentDraft("");
  }
  function addInitiative() {
    if (!initiativeDraftTitle.trim()) return;
    const authorLabel = isDirector ? directorLabel : isManager ? managerLabel : supervisorLabel;
    setInitiatives(is => [{
      id: "init" + Date.now(),
      title: initiativeDraftTitle.trim(),
      description: initiativeDraftDesc.trim(),
      category: initiativeDraftCategory,
      targetDate: initiativeDraftTarget,
      status: "Direncanakan",
      authorLabel,
      createdAt: Date.now(),
    }, ...is]);
    addActivityLog(`${authorLabel} membuat inisiatif baru: "${initiativeDraftTitle.trim()}"`);
    setInitiativeDraftTitle(""); setInitiativeDraftDesc(""); setInitiativeDraftTarget(""); setInitiativeDraftCategory("Efisiensi Operasional");
    setShowInitiativeForm(false);
  }
  function updateInitiativeStatus(id, status) {
    setInitiatives(is => is.map(i => i.id === id ? { ...i, status } : i));
  }
  function addGenericApproval(newApproval) {
    setGenericApprovals(as => [{ id: "gappr" + Date.now(), status: "Menunggu Peninjauan", ...newApproval }, ...as]);
    addActivityLog(`Pengajuan baru: ${newApproval.title} (Rp${Number(newApproval.amount).toLocaleString("id-ID")})`);
    setShowApprovalForm(false);
    setReajukanDraft(null);
  }
  function decideGenericApproval(id, decision, reason) {
    const a = genericApprovals.find(x => x.id === id);
    setGenericApprovals(as => as.map(x => x.id === id ? { ...x, status: decision, rejectReason: decision === "Ditolak" ? (reason || "") : undefined } : x));
    addActivityLog(`Pengajuan "${a?.title}" ${decision === "Disetujui" ? "disetujui" : "ditolak"}${decision === "Ditolak" && reason ? ` — alasan: ${reason}` : ""}.`);
  }
  function submitGenericReport() {
    if (!reportDraftTitle.trim()) return;
    const loc = locations.find(l => l.id === staffLocationId);
    setGenericReports(rs => [{
      id: "grep" + Date.now(),
      title: reportDraftTitle.trim(),
      content: reportDraftContent.trim(),
      locationId: staffLocationId,
      locationName: loc?.name || "-",
      submitterName: staffLabel,
      status: "Menunggu Peninjauan",
      createdAt: Date.now(),
      reviewNote: "",
    }, ...rs]);
    addActivityLog(`Laporan baru dikirim: "${reportDraftTitle.trim()}" dari ${loc?.name || locTerm}.`);
    setReportDraftTitle("");
    setReportDraftContent("");
    setShowReportForm(false);
  }
  function reviewGenericReport(id) {
    const r = genericReports.find(x => x.id === id);
    setGenericReports(rs => rs.map(x => x.id === id ? { ...x, status: "Ditinjau" } : x));
    addActivityLog(`Laporan "${r?.title}" sudah ditinjau.`);
  }
  function sendChatMessage() {
    if (!chatDraft.trim()) return;
    setChatMessages(ms => [...ms, { id: "gmsg" + Date.now(), sender: isOwner ? "Owner" : isManager ? managerLabel : staffLabel, text: chatDraft.trim(), time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) }]);
    setChatDraft("");
  }

  function decide(id, status) {
    const reviewerLabel = isOwner ? "Owner" : isDirector ? directorLabel : isManager ? managerLabel : supervisorLabel;
    setEntries(es => es.map(e => e.id === id ? { ...e, status, reviewedByLabel: reviewerLabel } : e));
  }
  function addLocation() {
    if (!newLocationName.trim()) return;
    const newLoc = { id: "loc" + Date.now(), name: newLocationName.trim(), phone: "" };
    setLocations(ls => [...ls, newLoc]);
    onUpdateOrg({ locations: (org.locations || 0) + 1 });
    setNewLocationName("");
  }
  function removeLocation(id) {
    setLocations(ls => ls.filter(l => l.id !== id));
    onUpdateOrg({ locations: Math.max(0, (org.locations || 1) - 1) });
  }
  function sendReminder(locId) {
    setReminded(r => [...r, locId]);
  }
  function saveLocationPhone(locId, phone) {
    setLocations(ls => ls.map(l => l.id === locId ? { ...l, phone: phone.trim() } : l));
    setPhoneDraftId(null);
  }

  // ===== Kelola Zona (mode advanced) =====
  function addZone() {
    if (!newZoneName.trim()) return;
    setZones(zs => [...zs, { id: "zone" + Date.now(), name: newZoneName.trim(), locationIds: [] }]);
    setNewZoneName("");
    addActivityLog(`Zona "${newZoneName.trim()}" dibuat.`);
  }
  function removeZone(id) {
    setZones(zs => zs.filter(z => z.id !== id));
  }
  function toggleLocationInZone(zoneId, locId) {
    setZones(zs => zs.map(z => {
      if (z.id !== zoneId) return z;
      const has = z.locationIds.includes(locId);
      return { ...z, locationIds: has ? z.locationIds.filter(id => id !== locId) : [...z.locationIds, locId] };
    }));
  }

  // ===== Kelola Data Pekerja =====
  function saveEmployee(data) {
    if (editingEmployee) {
      setEmployees(es => es.map(e => e.id === editingEmployee.id ? { ...e, ...data } : e));
    } else {
      setEmployees(es => [...es, { id: "emp" + Date.now(), ...data }]);
      const loc = locations.find(l => l.id === data.locationId);
      setShowOnboardingFor({ name: data.name, position: data.position, locationName: loc?.name || "-" });
    }
    setShowEmployeeForm(false);
    setEditingEmployee(null);
    addActivityLog(`Data pekerja "${data.name}" disimpan.`);
  }
  function removeEmployee(id) {
    setEmployees(es => es.filter(e => e.id !== id));
  }

  // ===== Import Excel (bulk data pekerja) =====
  function handleImportExcelFile(file) {
    // Membaca file .xlsx sungguhan lewat SheetJS (library `xlsx`).
    // Kolom yang diharapkan: Nama | Posisi | Lokasi | Gaji Pokok
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: "array" });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);
        const parsed = rows.map((r, i) => ({
          id: "imp" + Date.now() + i,
          name: r["Nama"] || r["nama"] || "",
          position: r["Posisi"] || r["posisi"] || "",
          locationId: locations.find(l => l.name === (r["Lokasi"] || r["lokasi"]))?.id || locations[0]?.id || "",
          gajiPokok: Number(r["Gaji Pokok"] || r["gaji_pokok"] || 0),
        })).filter(r => r.name);
        setImportPreview(parsed);
      } catch (err) {
        setImportPreview({ error: "Gagal membaca file. Pastikan format .xlsx dengan kolom: Nama, Posisi, Lokasi, Gaji Pokok." });
      }
    };
    reader.readAsArrayBuffer(file);
  }
  function confirmImportExcel() {
    if (Array.isArray(importPreview)) {
      setEmployees(es => [...es, ...importPreview]);
      addActivityLog(`${importPreview.length} data pekerja diimpor lewat Excel.`);
    }
    setImportPreview(null);
    setShowImportExcel(false);
  }

  // ===== Export Laporan (Excel & PDF) =====
  function exportInsightExcel() {
    const kpi = businessKPI[insightPeriod.toLowerCase()] || {};
    const rows = Object.entries(kpi).map(([key, val]) => ({ Metrik: key, Nilai: val }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Insight Bisnis");
    XLSX.writeFile(wb, `Insight_Bisnis_${org.name}_${insightPeriod}.xlsx`);
    addActivityLog(`Laporan Insight Bisnis (${insightPeriod}) diekspor ke Excel.`);
  }
  function exportInsightPDF() {
    window.print();
  }

  // ===== Slip Gaji =====
  function hitungSlipGaji(employeeId, periode) {
    const emp = employees.find(e => e.id === employeeId);
    if (!emp) return null;
    const [year, month] = periode.split("-").map(Number);
    const recordsBulanIni = attendanceRecords.filter(r => {
      if (r.submitterKey !== employeeId) return false;
      const d = new Date(r.tanggal || r.clockIn?.time || Date.now());
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    });
    const totalTelat = recordsBulanIni.filter(r => r.status === "Terlambat").length;
    const totalLemburMenit = recordsBulanIni.reduce((s, r) => s + (r.overtimeStatus === "Dikonfirmasi" ? (r.overtimeMinutes || 0) : 0), 0);
    const potonganTelat = totalTelat * 25000; // Rp 25.000 per keterlambatan — parameter sederhana, bisa disesuaikan
    const tunjanganLembur = Math.round(totalLemburMenit / 60) * 20000; // Rp 20.000/jam lembur
    const gajiPokok = emp.gajiPokok || 0;
    const totalDiterima = gajiPokok - potonganTelat + tunjanganLembur;
    return { emp, periode, gajiPokok, totalTelat, potonganTelat, totalLemburMenit, tunjanganLembur, totalDiterima };
  }
  function exportSlipGajiPDF() {
    window.print();
  }

  // ===== Pengaturan Perusahaan =====
  function handleLogoUpload(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      setCompanySettings(cs => ({ ...cs, logoDataUrl: e.target.result }));
    };
    reader.readAsDataURL(file);
  }
  function lightenColor(hex, percent) {
    // Menghitung versi lebih terang dari warna hex — dipakai otomatis untuk accentLight
    // supaya Owner cukup pilih 1 warna, tidak perlu paham "warna gelap vs terang".
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.min(255, Math.floor((num >> 16) + (255 - (num >> 16)) * percent));
    const g = Math.min(255, Math.floor(((num >> 8) & 0x00FF) + (255 - ((num >> 8) & 0x00FF)) * percent));
    const b = Math.min(255, Math.floor((num & 0x0000FF) + (255 - (num & 0x0000FF)) * percent));
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }
  function saveCompanySettings() {
    const derivedAccent = lightenColor(companySettings.primaryColor, 0.35);
    onUpdateOrg({
      name: companySettings.name, logoDataUrl: companySettings.logoDataUrl, color: companySettings.primaryColor, accent: derivedAccent,
      managerLabel: companySettings.managerLabel, staffLabel: companySettings.staffLabel,
      hierarchyMode: companySettings.hierarchyMode, directorLabel: companySettings.directorLabel, zoneList: zones,
      hasSupervisorLayer: companySettings.hasSupervisorLayer, supervisorLabel: companySettings.supervisorLabel,
    });
    setHierarchyMode(companySettings.hierarchyMode);
    setDirectorLabel(companySettings.directorLabel);
    setHasSupervisorLayer(companySettings.hasSupervisorLayer);
    setSupervisorLabel(companySettings.supervisorLabel);
    addActivityLog("Pengaturan perusahaan diperbarui.");
  }

  const totalTemplateItems = (template[period] || []).reduce((s, g) => s + g.items.length, 0);
  const NAV_GENERIC = [
    { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
    ...(isOwner || isDirector || isManager ? [{ id: "insight", label: "Insight Bisnis", Icon: TrendingUp }] : []),
    { id: "checklist", label: "Checklist", Icon: ListChecks },
    { id: "laporan", label: "Laporan", Icon: ClipboardList, count: (isOwner || isDirector || isManager) ? (genericReports.filter(r => r.status === "Menunggu Peninjauan").length || null) : null },
    { id: "tugas", label: "Tugas & Progress", Icon: ClipboardList },
    { id: "approval", label: "Approval Center", Icon: CheckCircle2, count: (isOwner || isDirector || isManager) ? (genericApprovals.filter(a => a.status === "Menunggu Peninjauan").length || null) : null },
    { id: "chat", label: "Chat Tim", Icon: MessageCircle },
    ...(isOwner || isDirector || (isManager && !isAdvancedHierarchy) ? [{ id: "locations", label: `Kelola ${locTerm}`, Icon: Building2 }] : []),
    ...(isAdvancedHierarchy && (isOwner || isDirector) ? [{ id: "zones", label: "Kelola Zona", Icon: Globe }] : []),
    ...(isOwner || isDirector || isManager ? [{ id: "employees", label: "Data Pekerja", Icon: Users2 }] : []),
    ...(isOwner || isDirector || isManager ? [{ id: "slipgaji", label: "Slip Gaji", Icon: Wallet }] : []),
    { id: "log", label: "Log Aktivitas", Icon: Activity },
    ...(isOwner ? [{ id: "pengaturan", label: "Pengaturan", Icon: Settings2 }] : []),
  ];

  return (
    <div className="flex min-h-screen" style={{ background: "#F7F9FB", color: "#1E293B", fontFamily: "'Poppins', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&family=JetBrains+Mono:wght@500;600;700&display=swap'); .font-display-g{font-family:'Space Grotesk',sans-serif;} .font-mono-g{font-family:'JetBrains Mono',monospace;}`}</style>

      {/* ---------- Sidebar desktop ---------- */}
      <aside style={{ background: accent, width: 244 }} className="no-print hidden md:flex text-white sticky top-0 h-screen flex-col shrink-0 z-20">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 overflow-hidden" style={{ background: accentLight }}>
            {companySettings.logoDataUrl ? <img src={companySettings.logoDataUrl} alt="logo" className="w-full h-full object-contain" /> : <Building2 size={17} />}
          </div>
          <div className="min-w-0">
            <div className="font-display-g text-[15px] leading-none truncate">{companySettings.name}</div>
            <div className="text-[10.5px] tracking-wide mt-1 truncate" style={{ color: "#FFFFFFB0" }}>{locations.length} {locTerm} · {org.industry}</div>
          </div>
        </div>
        <nav className="flex-1 px-3 mt-2 space-y-1">
          {NAV_GENERIC.map(n => (
            <button key={n.id} onClick={() => setTab(n.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium"
              style={{ background: tab === n.id ? accentLight : "transparent", color: tab === n.id ? "#FFFFFF" : "#FFFFFFB0" }}>
              <n.Icon size={16} />
              <span className="flex-1 text-left truncate">{n.label}</span>
              {n.count != null && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0" style={{ background: "#FFFFFF30" }}>{n.count}</span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      {/* ---------- Drawer mobile ---------- */}
      {mobileNavOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0" style={{ background: "rgba(23,20,17,0.5)" }} onClick={() => setMobileNavOpen(false)} />
          <div style={{ background: accent, width: 250 }} className="relative text-white h-full flex flex-col z-10 overflow-y-auto">
            <div className="flex items-center justify-between gap-2.5 px-5 py-5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: accentLight }}>
                  <Building2 size={17} />
                </div>
                <div className="min-w-0">
                  <div className="font-display-g text-[15px] leading-none truncate">{org.name}</div>
                  <div className="text-[10.5px] tracking-wide mt-1 truncate" style={{ color: "#FFFFFFB0" }}>{locations.length} {locTerm}</div>
                </div>
              </div>
              <button onClick={() => setMobileNavOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#FFFFFF1A" }}>
                <X size={16} />
              </button>
            </div>
            <nav className="flex-1 px-3 mt-2 space-y-1 pb-5">
              {NAV_GENERIC.map(n => (
                <button key={n.id} onClick={() => { setTab(n.id); setMobileNavOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm font-medium"
                  style={{ background: tab === n.id ? accentLight : "transparent", color: tab === n.id ? "#FFFFFF" : "#FFFFFFB0" }}>
                  <n.Icon size={16} />
                  <span className="flex-1 text-left truncate">{n.label}</span>
                  {n.count != null && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0" style={{ background: "#FFFFFF30" }}>{n.count}</span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* ---------- Strip mobile: hamburger + brand ---------- */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 sticky top-0 z-20" style={{ background: accent }}>
          <button onClick={() => setMobileNavOpen(true)} className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-white" style={{ background: "#FFFFFF1A" }}>
            <Menu size={18} />
          </button>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: accentLight }}>
            <Building2 size={15} />
          </div>
          <div className="font-display-g text-[15px] text-white truncate flex-1">{org.name}</div>
        </div>

        {/* ---------- Top bar: role + lokasi ---------- */}
        <header style={{ background: "#fff", borderBottom: "1px solid #E2E8F0" }} className="sticky top-0 z-10">
          <div className="px-4 md:px-6 py-3 flex items-center justify-between gap-3 flex-wrap">
            <div className="font-display-g text-[15px]" style={{ color: accent }}>
              {NAV_GENERIC.find(n => n.id === tab)?.label}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <select value={role} onChange={e => { setRole(e.target.value); setTab("dashboard"); }} className="px-3 py-1.5 rounded-lg text-sm font-medium outline-none" style={{ background: "#F7F9FB", color: accent, border: "1px solid #E2E8F0" }}>
                <option value="owner">Owner</option>
                {isAdvancedHierarchy && <option value="director">{directorLabel}</option>}
                {!isMinimalHierarchy && <option value="manager">{managerLabel}{isAdvancedHierarchy ? " (per zona)" : ""}</option>}
                {isLengkapHierarchy && <option value="supervisor">{supervisorLabel} (per {locTerm.toLowerCase()})</option>}
                <option value="staff">{staffLabel} {locTerm} (per lokasi)</option>
              </select>
              {isManager && isAdvancedHierarchy && (
                <select value={managerZoneId} onChange={e => setManagerZoneId(e.target.value)} className="px-3 py-1.5 rounded-lg text-sm font-medium outline-none max-w-[150px] sm:max-w-none" style={{ background: "#F7F9FB", color: accent, border: "1px solid #E2E8F0" }}>
                  <option value="">Pilih zona...</option>
                  {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                </select>
              )}
              {isSupervisor && (
                <select value={supervisorLocationId} onChange={e => setSupervisorLocationId(e.target.value)} className="px-3 py-1.5 rounded-lg text-sm font-medium outline-none max-w-[150px] sm:max-w-none" style={{ background: "#F7F9FB", color: accent, border: "1px solid #E2E8F0" }}>
                  {locations.length === 0 && <option value="">Belum ada {locTerm}</option>}
                  {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              )}
              {isStaff && (
                <select value={staffLocationId} onChange={e => setStaffLocationId(e.target.value)} className="px-3 py-1.5 rounded-lg text-sm font-medium outline-none max-w-[150px] sm:max-w-none" style={{ background: "#F7F9FB", color: accent, border: "1px solid #E2E8F0" }}>
                  {locations.length === 0 && <option value="">Belum ada {locTerm}</option>}
                  {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              )}
            </div>
          </div>
        </header>

        {toast && (
          <div className="fixed top-20 right-6 z-50 px-4 py-2.5 rounded-xl text-sm font-medium text-white shadow-lg" style={{ background: "#1E293B" }}>
            {toast}
          </div>
        )}

        <main className="flex-1 px-4 md:px-6 py-6 space-y-5">
          {tab === "dashboard" && isStaff && (
            <div className="space-y-4">
              <PanduanKerjaCard
                label="Panduan Kerja Saya" roleTag={staffLabel}
                data={getPanduanDataGeneric("staff")}
                canEdit={false}
                onEdit={() => {}}
                accentColor={accent}
              />
              {myLocationSkor !== null && (
                <div className="rounded-xl p-4" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-sm font-semibold">Skor Kepatuhan {locTerm}</div>
                    <div className="font-mono-g font-bold text-lg" style={{ color: myLocationSkor >= 90 ? "#15803D" : myLocationSkor >= 70 ? "#92400E" : "#B91C1C" }}>{myLocationSkor}%</div>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "#E2E8F0" }}>
                    <div className="h-full rounded-full" style={{ width: `${myLocationSkor}%`, background: myLocationSkor >= 90 ? "#15803D" : myLocationSkor >= 70 ? "#92400E" : "#B91C1C" }} />
                  </div>
                  <div className="text-xs mt-1.5" style={{ color: "#64748B" }}>Persentase checklist {locTerm.toLowerCase()} ini yang diterima langsung tanpa revisi.</div>
                </div>
              )}
              <GenericStaffTodayView
              locationName={myLocation?.name || "-"}
              accent={accent}
              accentLight={accentLight}
              managerLabel={managerLabel}
              template={template}
              period={period}
              myTodaysHarian={myTodaysHarian}
              myEntries={myEntries}
              showForm={showChecklistForm}
              draft={draft}
              catatan={catatan}
              attachment={attachment}
              onToggleItem={toggleItem}
              onCatatanChange={setCatatan}
              onAttachmentChange={setAttachment}
              onOpenForm={() => { setPeriod("Harian"); setShowChecklistForm(true); }}
              onCloseForm={() => setShowChecklistForm(false)}
              onSubmit={submitChecklist}
              hasLocation={!!staffLocationId}
              myAttendance={myAttendanceToday}
              showClockInCapture={showClockInCapture}
              showClockOutCapture={showClockOutCapture}
              onOpenClockIn={() => setShowClockInCapture(true)}
              onOpenClockOut={() => setShowClockOutCapture(true)}
              onCancelClock={() => { setShowClockInCapture(false); setShowClockOutCapture(false); }}
              onClockIn={clockIn}
              onClockOut={clockOut}
              myLeaveRequests={myLeaveRequests}
              showLeaveForm={showLeaveForm}
              onOpenLeaveForm={() => setShowLeaveForm(true)}
              onCloseLeaveForm={() => setShowLeaveForm(false)}
              onSubmitLeave={addLeaveRequest}
              />
            </div>
          )}

          {tab === "dashboard" && !isStaff && (
            <>
              {(isDirector || isManager || isSupervisor) && (
                <PanduanKerjaCard
                  label="Panduan Kerja Saya" roleTag={isDirector ? directorLabel : isManager ? managerLabel : supervisorLabel}
                  data={getPanduanDataGeneric(isDirector ? "direktur" : isManager ? "manager" : "supervisor")}
                  canEdit={false}
                  onEdit={() => {}}
                  accentColor={accent}
                />
              )}
              {isSupervisor && myLocationSkorSupervisor !== null && (
                <div className="rounded-xl p-4" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-sm font-semibold">Skor Kepatuhan {mySupervisorLocation?.name || locTerm}</div>
                    <div className="font-mono-g font-bold text-lg" style={{ color: myLocationSkorSupervisor >= 90 ? "#15803D" : myLocationSkorSupervisor >= 70 ? "#92400E" : "#B91C1C" }}>{myLocationSkorSupervisor}%</div>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "#E2E8F0" }}>
                    <div className="h-full rounded-full" style={{ width: `${myLocationSkorSupervisor}%`, background: myLocationSkorSupervisor >= 90 ? "#15803D" : myLocationSkorSupervisor >= 70 ? "#92400E" : "#B91C1C" }} />
                  </div>
                </div>
              )}
              <div className="px-4 py-3 rounded-xl text-sm" style={{ background: "#EFF6FF", color: "#1E3A8A" }}>
                Login sebagai <strong>{isOwner ? "Owner" : isDirector ? directorLabel : isManager ? managerLabel : supervisorLabel}</strong>
                {isManager && isAdvancedHierarchy && (myZone ? <> — mengelola <strong>{myZone.name}</strong>, cuma {locTerm.toLowerCase()} di zona ini yang terlihat</> : <> — pilih zona dulu di atas untuk mulai</>)}
                {isDirector && <> — akses penuh seluruh zona & {locTerm.toLowerCase()}</>}
                {isSupervisor && (mySupervisorLocation ? <> — bertanggung jawab atas <strong>{mySupervisorLocation.name}</strong>, tinjau checklist {staffLabel.toLowerCase()} di sini</> : <> — pilih {locTerm.toLowerCase()} dulu di atas untuk mulai</>)}
                {(isOwner || (isManager && !isAdvancedHierarchy)) && <> — organisasi ini dikonfigurasi 100% dari data saat setup, tidak ada kode khusus ditulis untuk bisnis ini.</>}
              </div>

              {isSupervisor && mySupervisorLocation && (() => {
                const pendingDiLokasi = entries.filter(e => e.locationId === supervisorLocationId && e.status === "Menunggu Peninjauan").length;
                return pendingDiLokasi > 0 ? (
                  <button onClick={() => setTab("checklist")} className="w-full flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold text-white" style={{ background: accent }}>
                    <span>{pendingDiLokasi} checklist menunggu ditinjau di {mySupervisorLocation.name}</span>
                    <ArrowRight size={16} />
                  </button>
                ) : null;
              })()}

              {(isOwner || isDirector || isManager) && (() => {
                const pendingApprovalGeneric = genericApprovals.filter(a => a.status === "Menunggu Peninjauan").length;
                const overdueReportsGeneric = genericReports.filter(r => {
                  const jamBerlalu = (Date.now() - r.createdAt) / 3600000;
                  return r.status === "Menunggu Peninjauan" && jamBerlalu > slaHoursGeneric;
                }).length;
                const pendingReportGeneric = genericReports.filter(r => r.status === "Menunggu Peninjauan").length;

                const items = [
                  { label: "Menunggu di Approval Center", count: pendingApprovalGeneric, tabTarget: "approval" },
                  { label: "Laporan lewat SLA, belum ditinjau", count: overdueReportsGeneric, tabTarget: "laporan" },
                  { label: "Laporan baru menunggu ditinjau", count: pendingReportGeneric, tabTarget: "laporan" },
                ].filter(i => i.count > 0);

                if (items.length === 0) return null;
                const totalCount = items.reduce((s, i) => s + i.count, 0);

                return (
                  <div className="rounded-2xl p-5" style={{ background: accent, color: "#fff" }}>
                    <div className="flex items-center gap-2 mb-3">
                      <Bell size={18} />
                      <div className="font-semibold text-base">Perlu Perhatian Anda Hari Ini ({totalCount})</div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {items.map((it, i) => (
                        <button key={i} onClick={() => setTab(it.tabTarget)} className="flex items-center justify-between rounded-xl px-3 py-2 text-left" style={{ background: "#FFFFFF26" }}>
                          <span className="text-sm">{it.label}</span>
                          <span className="font-mono-g font-bold text-sm px-2 py-0.5 rounded-lg shrink-0 ml-2" style={{ background: "#FFFFFF33" }}>{it.count}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Jumlah {locTerm}</div>
                  <div className="font-mono-g font-bold text-xl" style={{ color: accent }}>{visibleLocationsForRole.length}</div>
                </div>
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Kepatuhan Hari Ini</div>
                  <div className="font-mono-g font-bold text-xl" style={{ color: complianceRate >= 80 ? "#15803D" : complianceRate >= 50 ? "#B8942E" : "#B91C1C" }}>{complianceRate}%</div>
                </div>
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Checklist Menunggu</div>
                  <div className="font-mono-g font-bold text-xl" style={{ color: accent }}>{pendingReview}</div>
                </div>
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Total Poin Checklist</div>
                  <div className="font-mono-g font-bold text-xl" style={{ color: accent }}>{Object.values(template).reduce((s, arr) => s + arr.reduce((s2, g) => s2 + g.items.length, 0), 0)}</div>
                </div>
              </div>

              {isOwner && showLeaderboard && locationLeaderboard.length > 0 && (
                <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="font-display-g text-base mb-1">Leaderboard Kepatuhan {locTerm}</div>
                  <div className="text-xs mb-4" style={{ color: "#64748B" }}>Persentase checklist diterima langsung tanpa revisi — bisa dimatikan di Pengaturan.</div>
                  <div className="space-y-2">
                    {locationLeaderboard.slice(0, 5).map((l, i) => (
                      <div key={l.id} className="flex items-center gap-3 rounded-xl px-3.5 py-2.5" style={{ background: "#F7F9FB" }}>
                        <div className="w-6 text-center font-mono-g text-xs font-bold shrink-0" style={{ color: "#64748B" }}>{i + 1}</div>
                        <div className="flex-1 min-w-0 text-sm font-medium truncate">{l.name}</div>
                        <div className="w-20 h-1.5 rounded-full overflow-hidden shrink-0" style={{ background: "#E2E8F0" }}>
                          <div className="h-full rounded-full" style={{ width: `${l.skor}%`, background: l.skor >= 90 ? "#15803D" : l.skor >= 70 ? "#92400E" : "#B91C1C" }} />
                        </div>
                        <div className="font-mono-g text-sm font-bold w-12 text-right shrink-0" style={{ color: l.skor >= 90 ? "#15803D" : l.skor >= 70 ? "#92400E" : "#B91C1C" }}>{l.skor}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(isOwner || isDirector || isManager || isSupervisor) && (
                <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="font-display-g text-base mb-1">Panduan Kerja Tim</div>
                  <div className="text-xs mb-4" style={{ color: "#64748B" }}>Susun panduan kerja untuk tiap peran — bisa diedit oleh atasan langsungnya masing-masing.</div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {isAdvancedHierarchy && (
                      <PanduanKerjaCard
                        label={directorLabel} roleTag="Lintas Zona"
                        data={getPanduanDataGeneric("direktur")}
                        canEdit={canEditPanduanGeneric("direktur")}
                        onEdit={() => openPanduanEditorGeneric("direktur", `Panduan Kerja ${directorLabel}`, directorLabel)}
                        accentColor={accent}
                      />
                    )}
                    {!isMinimalHierarchy && (
                      <PanduanKerjaCard
                        label={managerLabel} roleTag={isAdvancedHierarchy ? "Per Zona" : null}
                        data={getPanduanDataGeneric("manager")}
                        canEdit={canEditPanduanGeneric("manager")}
                        onEdit={() => openPanduanEditorGeneric("manager", `Panduan Kerja ${managerLabel}`, managerLabel)}
                        accentColor={accent}
                      />
                    )}
                    {isLengkapHierarchy && (
                      <PanduanKerjaCard
                        label={supervisorLabel} roleTag={`Per ${locTerm}`}
                        data={getPanduanDataGeneric("supervisor")}
                        canEdit={canEditPanduanGeneric("supervisor")}
                        onEdit={() => openPanduanEditorGeneric("supervisor", `Panduan Kerja ${supervisorLabel}`, supervisorLabel)}
                        accentColor={accent}
                      />
                    )}
                    <PanduanKerjaCard
                      label={staffLabel} roleTag={`Per ${locTerm}`}
                      data={getPanduanDataGeneric("staff")}
                      canEdit={canEditPanduanGeneric("staff")}
                      onEdit={() => openPanduanEditorGeneric("staff", `Panduan Kerja ${staffLabel}`, staffLabel)}
                      accentColor={accent}
                    />
                  </div>
                </div>
              )}

              {(isOwner || isDirector || isManager) && (
                <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="font-display-g text-base mb-1">Ringkasan Kepatuhan Hari Ini</div>
                  <div className="text-xs mb-4" style={{ color: "#64748B" }}>{locTerm} yang BELUM lapor checklist harian — kirim pengingat langsung ke WA penanggung jawab.</div>
                  {visibleLocationsForRole.length === 0 ? (
                    <div className="text-center text-sm py-6 rounded-xl" style={{ background: "#F7F9FB", color: "#64748B" }}>
                      Belum ada {locTerm.toLowerCase()} terdaftar. Tambah lewat tab "Kelola {locTerm}".
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(expandKepatuhanGeneric ? visibleLocationsForRole : visibleLocationsForRole.slice(0, 3)).map(l => {
                        const done = locationsReported.has(l.id);
                        return (
                          <div key={l.id} className="flex items-center justify-between gap-3 rounded-xl p-3" style={{ background: done ? "#F0FDF4" : "#FEF2F2" }}>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                {done ? <CheckCircle2 size={16} color="#15803D" /> : <AlertTriangle size={16} color="#B91C1C" />}
                                <span className="text-sm font-medium truncate">{l.name}</span>
                              </div>
                              {!done && !l.phone && <div className="text-[11px] mt-0.5 ml-6" style={{ color: "#B91C1C" }}>Nomor WA belum diisi</div>}
                            </div>
                            {done ? (
                              <span className="text-xs font-semibold shrink-0" style={{ color: "#15803D" }}>Sudah lapor</span>
                            ) : l.phone ? (
                              <a
                                href={waReminderLink(l.phone, `Halo, checklist harian ${l.name} hari ini belum masuk. Mohon segera diisi ya. Terima kasih — ${org.name}.`)}
                                target="_blank" rel="noreferrer"
                                onClick={() => sendReminder(l.id)}
                                className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg text-white shrink-0" style={{ background: "#25D366" }}>
                                <MessageCircle size={12} /> {reminded.includes(l.id) ? "Ingatkan Lagi" : "Ingatkan via WA"}
                              </a>
                            ) : (
                              <button onClick={() => setTab("locations")} className="text-xs font-semibold px-2.5 py-1.5 rounded-lg shrink-0" style={{ border: "1px solid #E2E8F0", color: "#64748B" }}>
                                + Isi No. WA
                              </button>
                            )}
                          </div>
                        );
                      })}
                      {visibleLocationsForRole.length > 3 && (
                        <button onClick={() => setExpandKepatuhanGeneric(e => !e)} className="text-xs font-semibold underline w-full text-center pt-1" style={{ color: accent }}>
                          {expandKepatuhanGeneric ? "Tampilkan lebih sedikit" : `Lihat ${visibleLocationsForRole.length - 3} ${locTerm.toLowerCase()} lainnya`}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {(isOwner || isDirector || isManager) && (attendanceRecords.length > 0 || leaveRequests.length > 0) && (
                <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="font-display-g text-base mb-1">Rekap Kehadiran & Cuti</div>
                  <div className="text-xs mb-4" style={{ color: "#64748B" }}>Clock-in/out staf seluruh {locTerm.toLowerCase()} — terlambat & lembur otomatis terdeteksi.</div>
                  {attendanceRecords.length > 0 && (
                    <div className="space-y-2 mb-3">
                      {(expandKehadiranGeneric ? attendanceRecords : attendanceRecords.slice(0, 3)).map(a => (
                        <div key={a.id} className="rounded-xl p-3" style={{ background: a.status === "Terlambat" ? "#FEF2F2" : "#F0FDF4" }}>
                          <div className="flex items-center justify-between gap-3 flex-wrap">
                            <span className="text-sm font-medium">{a.locationName}</span>
                            <div className="flex items-center gap-3 text-xs font-mono-g shrink-0">
                              <span>Masuk: <strong>{a.clockIn.time}</strong></span>
                              <span>Pulang: <strong>{a.clockOut ? a.clockOut.time : "—"}</strong></span>
                              <span className="font-semibold px-2 py-0.5 rounded-lg" style={{ background: a.status === "Terlambat" ? "#FEE2E2" : "#DCFCE7", color: a.status === "Terlambat" ? "#B91C1C" : "#15803D" }}>
                                {a.status === "Terlambat" ? `Terlambat ${a.lateMinutes}m` : "Tepat Waktu"}
                              </span>
                            </div>
                          </div>
                          {a.overtimeStatus && (
                            <div className="flex items-center justify-between gap-3 flex-wrap mt-2 pt-2" style={{ borderTop: "1px solid #E2E8F0" }}>
                              <span className="text-xs font-mono-g" style={{ color: "#B8860B" }}>⏱ Lembur {a.overtimeMinutes} menit setelah jam pulang standar</span>
                              {a.overtimeStatus === "Menunggu Konfirmasi" ? (
                                <div className="flex gap-1.5 shrink-0">
                                  <button onClick={() => decideOvertimeGeneric(a.id, "Ditolak")} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: "#FEE2E2", color: "#B91C1C" }}>Tolak</button>
                                  <button onClick={() => decideOvertimeGeneric(a.id, "Dikonfirmasi")} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: "#DCFCE7", color: "#15803D" }}>Konfirmasi</button>
                                </div>
                              ) : (
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-lg" style={{ background: a.overtimeStatus === "Dikonfirmasi" ? "#DCFCE7" : "#FEE2E2", color: a.overtimeStatus === "Dikonfirmasi" ? "#15803D" : "#B91C1C" }}>{a.overtimeStatus}</span>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                      {attendanceRecords.length > 3 && (
                        <button onClick={() => setExpandKehadiranGeneric(e => !e)} className="text-xs font-semibold underline w-full text-center" style={{ color: accent }}>
                          {expandKehadiranGeneric ? "Tampilkan lebih sedikit" : `Lihat ${attendanceRecords.length - 3} lainnya`}
                        </button>
                      )}
                    </div>
                  )}
                  {leaveRequests.length > 0 && (
                    <div className="space-y-2 pt-3" style={{ borderTop: attendanceRecords.length > 0 ? "1px solid #E2E8F0" : "none" }}>
                      <div className="text-sm font-semibold mb-1">Pengajuan Cuti / Izin / Sakit</div>
                      {(expandCutiGeneric ? leaveRequests : leaveRequests.slice(0, 3)).map(r => (
                        <div key={r.id} className="flex items-start justify-between gap-3 rounded-xl p-3 flex-wrap" style={{ background: "#F7F9FB" }}>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-0.5">
                              <span className="text-sm font-medium">{r.locationName}</span>
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-lg" style={{ background: "#EDE9FE", color: "#5B5A9C" }}>{r.jenis}</span>
                              <span className="text-xs font-mono-g" style={{ color: "#64748B" }}>{r.tanggalMulai}{r.tanggalMulai !== r.tanggalSelesai ? ` – ${r.tanggalSelesai}` : ""}</span>
                            </div>
                            <div className="text-xs" style={{ color: "#64748B" }}>{r.alasan}</div>
                          </div>
                          {r.status === "Menunggu Peninjauan" ? (
                            <div className="flex gap-1.5 shrink-0">
                              <button onClick={() => decideLeaveRequest(r.id, "Ditolak")} className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#FEE2E2", color: "#B91C1C" }}><X size={13} /></button>
                              <button onClick={() => decideLeaveRequest(r.id, "Disetujui")} className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#DCFCE7", color: "#15803D" }}><Check size={13} /></button>
                            </div>
                          ) : (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-lg shrink-0" style={{ background: r.status === "Disetujui" ? "#DCFCE7" : "#FEE2E2", color: r.status === "Disetujui" ? "#15803D" : "#B91C1C" }}>{r.status}</span>
                          )}
                        </div>
                      ))}
                      {leaveRequests.length > 3 && (
                        <button onClick={() => setExpandCutiGeneric(e => !e)} className="text-xs font-semibold underline w-full text-center pt-1" style={{ color: accent }}>
                          {expandCutiGeneric ? "Tampilkan lebih sedikit" : `Lihat ${leaveRequests.length - 3} pengajuan lainnya`}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {(isOwner || isDirector || isManager) && locations.length > 0 && (
                <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="font-display-g text-base mb-1">Kebijakan & Jadwal Libur</div>
                  <div className="text-xs mb-4" style={{ color: "#64748B" }}>Hak libur mingguan — atur berapa hari & hari apa saja tiap {locTerm.toLowerCase()} libur/tutup, bebas dipilih sesuai kebutuhan.</div>
                  <div className="rounded-xl p-3 mb-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                    <div className="text-xs mb-1" style={{ color: "#64748B" }}>Kebijakan (semua {locTerm.toLowerCase()})</div>
                    <div className="flex items-center gap-2">
                      <select value={liburPolicyGeneric} onChange={e => updateLiburPolicyGeneric(Number(e.target.value))} className="px-2 py-1 rounded-lg text-sm font-mono-g font-bold" style={{ border: "1px solid #E2E8F0" }}>
                        <option value={1}>1</option><option value={2}>2</option>
                      </select>
                      <span className="text-xs" style={{ color: "#64748B" }}>hari/minggu</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {(expandKebijakanLiburGeneric ? visibleLocationsForRole : visibleLocationsForRole.slice(0, 3)).map(l => {
                      const hari = jadwalLiburGeneric[l.id] || [];
                      const isEditing = editingJadwalLocId === l.id;
                      return (
                        <div key={l.id} className="rounded-xl p-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                          <div className="flex items-center justify-between gap-3 flex-wrap">
                            <span className="text-sm font-medium">{l.name}</span>
                            {!isEditing && (
                              <div className="flex items-center gap-2 flex-wrap shrink-0">
                                {hari.length === 0 ? <span className="text-xs" style={{ color: "#94A3B8" }}>Belum diatur</span> : hari.map(h => (
                                  <span key={h} className="text-xs font-semibold px-2 py-0.5 rounded-lg" style={{ background: "#EDE9FE", color: "#5B5A9C" }}>{h}</span>
                                ))}
                                <button onClick={() => { setEditingJadwalLocId(l.id); setJadwalDraftGeneric(hari); }} className="text-xs font-semibold underline" style={{ color: "#64748B" }}>Ubah</button>
                              </div>
                            )}
                          </div>
                          {isEditing && (
                            <div className="mt-2">
                              <div className="text-xs mb-1.5" style={{ color: "#64748B" }}>Pilih {liburPolicyGeneric} hari:</div>
                              <div className="flex flex-wrap gap-1.5 mb-2">
                                {DAYS_OF_WEEK.map(d => {
                                  const selected = jadwalDraftGeneric.includes(d);
                                  return (
                                    <button key={d} type="button" onClick={() => {
                                      if (selected) setJadwalDraftGeneric(jadwalDraftGeneric.filter(x => x !== d));
                                      else if (jadwalDraftGeneric.length < liburPolicyGeneric) setJadwalDraftGeneric([...jadwalDraftGeneric, d]);
                                    }} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: selected ? "#5B5A9C" : "#fff", color: selected ? "#fff" : "#64748B", border: `1px solid ${selected ? "#5B5A9C" : "#E2E8F0"}` }}>{d}</button>
                                  );
                                })}
                              </div>
                              <div className="flex gap-2">
                                <button onClick={() => setEditingJadwalLocId(null)} className="px-3 py-1.5 rounded-lg text-xs font-medium" style={{ color: "#64748B" }}>Batal</button>
                                <button onClick={() => saveJadwalLiburGeneric(l.id, jadwalDraftGeneric)} disabled={jadwalDraftGeneric.length !== liburPolicyGeneric}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: jadwalDraftGeneric.length === liburPolicyGeneric ? "#5B5A9C" : "#D8CFC2" }}>Simpan</button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {visibleLocationsForRole.length > 3 && (
                      <button onClick={() => setExpandKebijakanLiburGeneric(e => !e)} className="text-xs font-semibold underline w-full text-center pt-1" style={{ color: accent }}>
                        {expandKebijakanLiburGeneric ? "Tampilkan lebih sedikit" : `Lihat ${visibleLocationsForRole.length - 3} ${locTerm.toLowerCase()} lainnya`}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

        {tab === "insight" && (isOwner || isDirector || isManager) && (
          <div className="space-y-5">
            <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
              <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                <div>
                  <div className="font-display-g text-lg">Insight Bisnis</div>
                  <div className="text-xs mt-0.5" style={{ color: "#64748B" }}>Data diisi manual oleh Owner/{managerLabel} setiap hari/minggu/bulan.</div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex gap-1 rounded-lg overflow-hidden" style={{ border: "1px solid #E2E8F0" }}>
                    {["Harian", "Mingguan", "Bulanan"].map(p => (
                      <button key={p} onClick={() => setInsightPeriod(p)} className="px-3 py-1.5 text-xs font-semibold"
                        style={{ background: insightPeriod === p ? accent : "#fff", color: insightPeriod === p ? "#fff" : "#64748B" }}>{p}</button>
                    ))}
                  </div>
                  {(isOwner || isDirector || isManager) && (
                    <button onClick={() => setShowKpiEditForm(s => !s)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white" style={{ background: accent }}>
                      <Settings2 size={13} /> Input Data
                    </button>
                  )}
                  <button onClick={exportInsightExcel} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold no-print" style={{ border: `1.5px solid ${accent}`, color: accent }}>
                    <FileSpreadsheet size={13} /> Export Excel
                  </button>
                  <button onClick={exportInsightPDF} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold no-print" style={{ border: `1.5px solid ${accent}`, color: accent }}>
                    <Printer size={13} /> Export PDF
                  </button>
                </div>
              </div>

              {showKpiEditForm && (isOwner || isDirector || isManager) && (
                <GenericKpiEditForm periode={insightPeriod} data={businessKPI[insightPeriod.toLowerCase()]} onCancel={() => setShowKpiEditForm(false)} onSubmit={d => updateBusinessKPI(insightPeriod.toLowerCase(), d)} />
              )}
            </div>

            {insightPeriod === "Harian" && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Omzet Hari Ini</div>
                  <div className="font-mono-g text-xl font-bold" style={{ color: accent }}>Rp{(businessKPI.harian.omzetHariIni / 1000000).toFixed(1)} jt</div>
                  <div className="text-[11px] mt-1" style={{ color: "#64748B" }}>{businessKPI.harian.omzetHariIni >= businessKPI.harian.omzetKemarin ? "+" : ""}{(((businessKPI.harian.omzetHariIni - businessKPI.harian.omzetKemarin) / businessKPI.harian.omzetKemarin) * 100).toFixed(1)}% vs kemarin</div>
                </div>
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Jumlah Transaksi</div>
                  <div className="font-mono-g text-xl font-bold">{businessKPI.harian.jumlahTransaksi}</div>
                </div>
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Rata-rata / Transaksi</div>
                  <div className="font-mono-g text-xl font-bold">Rp{Math.round(businessKPI.harian.omzetHariIni / (businessKPI.harian.jumlahTransaksi || 1)).toLocaleString("id-ID")}</div>
                </div>
              </div>
            )}
            {insightPeriod === "Mingguan" && (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Omzet Minggu Ini</div>
                  <div className="font-mono-g text-xl font-bold" style={{ color: accent }}>Rp{(businessKPI.mingguan.omzetMingguIni / 1000000).toFixed(1)} jt</div>
                </div>
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Growth</div>
                  <div className="font-mono-g text-xl font-bold" style={{ color: businessKPI.mingguan.growthPercent >= 0 ? "#15803D" : "#B91C1C" }}>{businessKPI.mingguan.growthPercent >= 0 ? "+" : ""}{businessKPI.mingguan.growthPercent}%</div>
                </div>
              </div>
            )}
            {insightPeriod === "Bulanan" && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Omzet Bulan Ini</div>
                  <div className="font-mono-g text-xl font-bold" style={{ color: accent }}>Rp{(businessKPI.bulanan.omzetBulanIni / 1000000).toFixed(0)} jt</div>
                </div>
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Growth</div>
                  <div className="font-mono-g text-xl font-bold" style={{ color: businessKPI.bulanan.growthPercent >= 0 ? "#15803D" : "#B91C1C" }}>{businessKPI.bulanan.growthPercent >= 0 ? "+" : ""}{businessKPI.bulanan.growthPercent}%</div>
                </div>
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Jumlah Karyawan</div>
                  <div className="font-mono-g text-xl font-bold">{businessKPI.bulanan.jumlahKaryawan}</div>
                </div>
                <div className="rounded-2xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                  <div className="text-xs mb-1" style={{ color: "#64748B" }}>Payroll</div>
                  <div className="font-mono-g text-xl font-bold">Rp{(businessKPI.bulanan.payroll / 1000000).toFixed(0)} jt</div>
                </div>
              </div>
            )}

            {insightPeriod === "Bulanan" && businessKPI.bulanan.trendBulanan && (
              <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                <div className="font-semibold text-base mb-1">Tren Omzet 6 Bulan Terakhir</div>
                <div className="text-xs mb-3" style={{ color: "#64748B" }}>Lihat arah pertumbuhan bisnis dari waktu ke waktu, bukan cuma snapshot bulan ini.</div>
                <div style={{ width: "100%", height: 220 }}>
                  <ResponsiveContainer>
                    <LineChart data={businessKPI.bulanan.trendBulanan}>
                      <CartesianGrid vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: "#64748B" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000000).toFixed(0)}jt`} width={45} />
                      <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 12 }} formatter={v => [`Rp${(v / 1000000).toFixed(0)} jt`, "Omzet"]} />
                      <Line type="monotone" dataKey="omzet" stroke={accent} strokeWidth={2.5} dot={{ r: 4, fill: accent }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "checklist" && (
          <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
              <div>
                <div className="font-semibold text-base">Checklist Kerja</div>
                <div className="text-xs" style={{ color: "#64748B" }}>Template & poin diatur di sini — tidak perlu developer untuk mengubahnya.</div>
              </div>
              <div className="flex gap-2">
                {isStaff && locations.length > 0 && (
                  <button onClick={() => setShowChecklistForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: accentLight }}>
                    <Plus size={15} /> Isi Checklist
                  </button>
                )}
                {(isOwner || isDirector || isManager) && (
                  <button onClick={() => setShowTemplateEditor(s => !s)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold" style={{ border: "1px solid #E2E8F0", color: "#64748B" }}>
                    <Settings2 size={14} /> Kelola Checklist
                  </button>
                )}
              </div>
            </div>

            <div className="flex gap-1 rounded-lg overflow-hidden w-fit mb-4" style={{ border: "1px solid #E2E8F0" }}>
              {["Harian", "Mingguan", "Bulanan"].map(p => (
                <button key={p} onClick={() => setPeriod(p)} className="px-3 py-1.5 text-xs font-semibold" style={{ background: period === p ? accent : "transparent", color: period === p ? "#fff" : "#64748B" }}>
                  {p}
                </button>
              ))}
            </div>

            {showTemplateEditor && (isOwner || isDirector || isManager) && (
              <GenericTemplateEditor
                groups={template[period] || []}
                accent={accent}
                onSave={groups => { setTemplate(t => ({ ...t, [period]: groups })); onUpdateOrg({ checklistTemplate: { ...template, [period]: groups } }); setShowTemplateEditor(false); }}
                onCancel={() => setShowTemplateEditor(false)}
              />
            )}

            {showChecklistForm && isStaff && (
              <div className="rounded-xl p-4 mb-4" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                {(template[period] || []).length === 0 && (
                  <div className="text-sm mb-2" style={{ color: "#64748B" }}>Belum ada poin checklist untuk periode ini. Minta Owner isi lewat "Kelola Checklist".</div>
                )}
                {(template[period] || []).map(g => (
                  <div key={g.kategori} className="mb-3">
                    <div className="text-xs font-semibold mb-1.5" style={{ color: accent }}>{g.kategori}</div>
                    {g.items.map(item => (
                      <label key={item} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                        <input type="checkbox" checked={draft.includes(item)} onChange={() => toggleItem(item)} />
                        {item}
                      </label>
                    ))}
                  </div>
                ))}
                <textarea value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Catatan (opsional)" rows={2}
                  className="w-full px-3 py-2 rounded-lg text-sm resize-none mt-1" style={{ border: "1px solid #E2E8F0" }} />
                <div className="flex justify-end gap-2 mt-3">
                  <button onClick={() => setShowChecklistForm(false)} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: "#64748B" }}>Batal</button>
                  <button onClick={submitChecklist} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: accent }}>Kirim</button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {entries.filter(e => e.periode === period && (isOwner || isDirector || isManager || e.locationId === staffLocationId || (isSupervisor && e.locationId === supervisorLocationId))).map(e => (
                <div key={e.id} className="rounded-xl p-3.5 flex items-start justify-between gap-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium mb-0.5">
                      <span>{e.locationName}</span>
                      <span className="text-[11px] font-normal" style={{ color: "#64748B" }}>{e.tanggal} · {e.checkedItems.length}/{totalTemplateItems} poin</span>
                    </div>
                    {e.catatan && <div className="text-xs" style={{ color: "#475569" }}>{e.catatan}</div>}
                  </div>
                  {e.status === "Menunggu Peninjauan" && (isOwner || isDirector || isManager || (isSupervisor && e.locationId === supervisorLocationId)) ? (
                    <div className="flex gap-1.5 shrink-0">
                      <button onClick={() => decide(e.id, "Revisi")} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: "#FEE2E2", color: "#B91C1C" }}>Revisi</button>
                      <button onClick={() => decide(e.id, "Diterima")} className="px-2.5 py-1 rounded-lg text-xs font-semibold" style={{ background: "#DCFCE7", color: "#15803D" }}>Terima</button>
                    </div>
                  ) : (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0" style={{
                      background: e.status === "Diterima" ? "#DCFCE7" : e.status === "Revisi" ? "#FEE2E2" : "#F1F5F9",
                      color: e.status === "Diterima" ? "#15803D" : e.status === "Revisi" ? "#B91C1C" : "#64748B",
                    }}>{e.status}</span>
                  )}
                </div>
              ))}
              {entries.filter(e => e.periode === period).length === 0 && (
                <div className="text-center text-sm py-8 rounded-xl" style={{ background: "#F7F9FB", color: "#64748B" }}>
                  Belum ada checklist {period.toLowerCase()} yang masuk.
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "laporan" && (
          <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
              <div>
                <div className="font-semibold text-base">Laporan {locTerm}</div>
                <div className="text-xs" style={{ color: "#64748B" }}>Laporan bebas format (bukan checklist) — untuk hal yang perlu dijelaskan naratif, mis. kondisi {locTerm.toLowerCase()}, komplain, atau isu tak terduga.</div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {(isOwner || isDirector || isManager) && (
                  <label className="flex items-center gap-2 text-xs px-3 py-2 rounded-xl" style={{ border: "1px solid #E2E8F0", color: "#64748B" }}>
                    <Bell size={13} />
                    Pengingat jika belum ditinjau &gt;
                    <select value={slaHoursGeneric} onChange={e => setSlaHoursGeneric(Number(e.target.value))}
                      className="font-semibold outline-none font-mono-g" style={{ color: accent, background: "transparent" }}>
                      {SLA_OPTIONS.map(h => <option key={h} value={h}>{h} jam</option>)}
                    </select>
                  </label>
                )}
                {isStaff && (
                  <button onClick={() => setShowReportForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: accentLight }}>
                    <Plus size={15} /> Kirim Laporan Baru
                  </button>
                )}
              </div>
            </div>

            {showReportForm && isStaff && (
              <div className="rounded-xl p-4 mb-4" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                <input value={reportDraftTitle} onChange={e => setReportDraftTitle(e.target.value)}
                  placeholder="Judul laporan (mis. AC mati di area kasir)" className="w-full px-3 py-2 rounded-lg text-sm mb-2" style={{ border: "1px solid #E2E8F0" }} />
                <textarea value={reportDraftContent} onChange={e => setReportDraftContent(e.target.value)}
                  placeholder="Jelaskan detailnya di sini..." rows={4} className="w-full px-3 py-2 rounded-lg text-sm mb-3" style={{ border: "1px solid #E2E8F0" }} />
                <div className="flex gap-2">
                  <button onClick={submitGenericReport} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: accent }}>Kirim Laporan</button>
                  <button onClick={() => setShowReportForm(false)} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: "#64748B" }}>Batal</button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {genericReports.length === 0 ? (
                <div className="text-center text-sm py-6 rounded-xl" style={{ background: "#F7F9FB", color: "#64748B" }}>
                  Belum ada laporan masuk.
                </div>
              ) : genericReports.map(r => {
                const jamBerlalu = (Date.now() - r.createdAt) / 3600000;
                const lewatSla = r.status === "Menunggu Peninjauan" && jamBerlalu > slaHoursGeneric;
                return (
                  <div key={r.id} className="rounded-xl p-4" style={{ background: lewatSla ? "#FEF2F2" : "#F7F9FB", border: `1px solid ${lewatSla ? "#FECACA" : "#E2E8F0"}` }}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold">{r.title}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#E2E8F0", color: "#475569" }}>{r.locationName}</span>
                          {lewatSla && <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: "#FEE2E2", color: "#B91C1C" }}>Lewat SLA</span>}
                        </div>
                        <div className="text-xs mt-1" style={{ color: "#64748B" }}>{r.content}</div>
                        <div className="text-[11px] mt-1.5" style={{ color: "#94A3B8" }}>Dari {r.submitterName} · {new Date(r.createdAt).toLocaleString("id-ID")}</div>
                      </div>
                      {r.status === "Menunggu Peninjauan" ? (
                        (isOwner || isDirector || isManager || (isSupervisor && r.locationId === supervisorLocationId)) && (
                          <button onClick={() => reviewGenericReport(r.id)} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white shrink-0" style={{ background: accent }}>
                            Tandai Ditinjau
                          </button>
                        )
                      ) : (
                        <span className="text-xs px-2.5 py-1 rounded-full font-semibold shrink-0" style={{ background: "#E5EEE0", color: "#4C7A2E" }}>Ditinjau</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "tugas" && (
          <>
          <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
              <div>
                <div className="font-display-g text-lg">Tugas & Progress</div>
                <div className="text-xs mt-0.5" style={{ color: "#64748B" }}>Penugasan kerja lintas {locTerm.toLowerCase()} — pantau statusnya di sini.</div>
              </div>
              {(isOwner || isDirector || isManager || isSupervisor) && (
                <button onClick={() => setShowTaskForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: accent }}>
                  <Plus size={15} /> Tambah Tugas
                </button>
              )}
            </div>
            {showTaskForm && (isOwner || isDirector || isManager || isSupervisor) && (
              <GenericTaskForm locations={locations} onCancel={() => setShowTaskForm(false)} onSubmit={addGenericTask} />
            )}
            <div className="space-y-2 mt-3">
              {genericTasks.map(t => {
                const commentCount = (taskComments[t.id] || []).length;
                return (
                <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl p-3 flex-wrap" style={{ background: "#F7F9FB" }}>
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{t.title}</div>
                    <div className="text-xs font-mono-g" style={{ color: "#64748B" }}>{t.locationName || "Semua " + locTerm} · {t.deadline}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => setSelectedTaskId(t.id)} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold" style={{ background: commentCount > 0 ? accent + "1A" : "transparent", color: commentCount > 0 ? accent : "#64748B" }}>
                      <MessageSquareText size={13} /> {commentCount > 0 ? commentCount : ""}
                    </button>
                    {(isOwner || isDirector || isManager || isSupervisor) ? (
                      <select value={t.status} onChange={e => updateTaskStatus(t.id, e.target.value)} className="text-xs font-semibold px-2 py-1.5 rounded-lg shrink-0" style={{ border: "1px solid #E2E8F0" }}>
                        <option>Belum Mulai</option><option>Berjalan</option><option>Selesai</option><option>Terlambat</option>
                      </select>
                    ) : (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0" style={{
                        background: t.status === "Selesai" ? "#DCFCE7" : t.status === "Terlambat" ? "#FEE2E2" : "#F1F5F9",
                        color: t.status === "Selesai" ? "#15803D" : t.status === "Terlambat" ? "#B91C1C" : "#64748B",
                      }}>{t.status}</span>
                    )}
                  </div>
                </div>
                );
              })}
              {genericTasks.length === 0 && (
                <div className="text-center text-sm py-8 rounded-xl" style={{ background: "#F7F9FB", color: "#64748B" }}>Belum ada tugas.</div>
              )}
            </div>
          </div>

          {!isMinimalHierarchy && (isOwner || isDirector || isManager || isSupervisor) && (() => {
            const canCreate = isDirector || isManager || isSupervisor;
            const authorLabel = isDirector ? directorLabel : isManager ? managerLabel : supervisorLabel;
            const INITIATIVE_STATUS_COLOR_G = {
              "Direncanakan": { bg: "#F1F5F9", fg: "#64748B" },
              "Berjalan": { bg: "#DBEAFE", fg: "#1D4ED8" },
              "Selesai": { bg: "#DCFCE7", fg: "#15803D" },
            };
            return (
              <div className="rounded-2xl p-5 mt-4" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
                  <div>
                    <div className="font-display-g text-lg">Inisiatif Saya</div>
                    <div className="text-xs mt-0.5" style={{ color: "#64748B" }}>Pekerjaan yang dimulai sendiri — bukan ditugaskan atasan, bukan checklist rutin. Ruang untuk eksplorasi dan pengembangan.</div>
                  </div>
                  {canCreate && (
                    <button onClick={() => setShowInitiativeForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white shrink-0" style={{ background: "#B8860B" }}>
                      <Sparkles size={15} /> Buat Inisiatif
                    </button>
                  )}
                </div>

                {showInitiativeForm && canCreate && (
                  <div className="rounded-xl p-4 mt-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                    <input value={initiativeDraftTitle} onChange={e => setInitiativeDraftTitle(e.target.value)}
                      placeholder="Judul inisiatif" className="w-full px-3 py-2 rounded-lg text-sm mb-2" style={{ border: "1px solid #E2E8F0" }} />
                    <textarea value={initiativeDraftDesc} onChange={e => setInitiativeDraftDesc(e.target.value)}
                      placeholder="Apa tujuannya, dan kenapa ini penting?" rows={3} className="w-full px-3 py-2 rounded-lg text-sm mb-2" style={{ border: "1px solid #E2E8F0" }} />
                    <div className="grid sm:grid-cols-2 gap-2 mb-3">
                      <select value={initiativeDraftCategory} onChange={e => setInitiativeDraftCategory(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }}>
                        <option>Efisiensi Operasional</option>
                        <option>Pengembangan Tim</option>
                        <option>Inovasi</option>
                        <option>Lainnya</option>
                      </select>
                      <input type="date" value={initiativeDraftTarget} onChange={e => setInitiativeDraftTarget(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={addInitiative} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: "#B8860B" }}>Simpan</button>
                      <button onClick={() => setShowInitiativeForm(false)} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: "#64748B" }}>Batal</button>
                    </div>
                  </div>
                )}

                <div className="space-y-2 mt-3">
                  {initiatives.length === 0 ? (
                    <div className="text-center text-sm py-6 rounded-xl" style={{ background: "#F7F9FB", color: "#64748B" }}>
                      Belum ada inisiatif. {canCreate ? "Mulai dari yang paling terasa perlu diperbaiki." : ""}
                    </div>
                  ) : initiatives.map(i => {
                    const isMine = i.authorLabel === authorLabel;
                    return (
                      <div key={i.id} className="rounded-xl p-3.5" style={{ background: "#F7F9FB" }}>
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-0.5">
                              <span className="text-sm font-semibold">{i.title}</span>
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-lg" style={{ background: "#FEF3C7", color: "#B8860B" }}>{i.category}</span>
                            </div>
                            {i.description && <div className="text-xs" style={{ color: "#475569" }}>{i.description}</div>}
                            <div className="text-[11px] mt-1" style={{ color: "#94A3B8" }}>{i.authorLabel}{i.targetDate ? ` · Target ${i.targetDate}` : ""}</div>
                          </div>
                          {isMine ? (
                            <select value={i.status} onChange={e => updateInitiativeStatus(i.id, e.target.value)}
                              className="text-xs font-semibold rounded-full px-2.5 py-1 border-0 outline-none shrink-0"
                              style={{ background: INITIATIVE_STATUS_COLOR_G[i.status].bg, color: INITIATIVE_STATUS_COLOR_G[i.status].fg }}>
                              <option>Direncanakan</option><option>Berjalan</option><option>Selesai</option>
                            </select>
                          ) : (
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0" style={{ background: INITIATIVE_STATUS_COLOR_G[i.status].bg, color: INITIATIVE_STATUS_COLOR_G[i.status].fg }}>{i.status}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </>
        )}

        {tab === "approval" && (
          <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
              <div>
                <div className="font-display-g text-lg">Approval Center</div>
                <div className="text-xs mt-0.5" style={{ color: "#64748B" }}>Pengajuan budget/pengeluaran — ditinjau Owner/{managerLabel}.</div>
              </div>
              <button onClick={() => setShowApprovalForm(s => !s)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: accent }}>
                <Plus size={15} /> Ajukan
              </button>
            </div>
            {showApprovalForm && (
              <GenericApprovalForm initial={reajukanDraft}
                onCancel={() => { setShowApprovalForm(false); setReajukanDraft(null); }}
                onSubmit={addGenericApproval} accent={accent} />
            )}
            <div className="space-y-2 mt-3">
              {genericApprovals.map(a => (
                <div key={a.id} className="rounded-xl p-3" style={{ background: "#F7F9FB" }}>
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="min-w-0">
                      <div className="text-sm font-medium">{a.title}</div>
                      <div className="text-xs font-mono-g mt-0.5" style={{ color: accent }}>Rp{Number(a.amount).toLocaleString("id-ID")}</div>
                      {a.catatan && <div className="text-xs mt-1" style={{ color: "#64748B" }}>{a.catatan}</div>}
                    </div>
                    {a.status === "Menunggu Peninjauan" && (isOwner || isDirector || isManager) ? (
                      <div className="flex gap-1.5 shrink-0">
                        <button onClick={() => setRejectTarget({ id: a.id, label: a.title })} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#FEE2E2", color: "#B91C1C" }}><X size={14} /></button>
                        <button onClick={() => decideGenericApproval(a.id, "Disetujui")} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#DCFCE7", color: "#15803D" }}><Check size={14} /></button>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0" style={{ background: a.status === "Disetujui" ? "#DCFCE7" : a.status === "Ditolak" ? "#FEE2E2" : "#F1F5F9", color: a.status === "Disetujui" ? "#15803D" : a.status === "Ditolak" ? "#B91C1C" : "#64748B" }}>{a.status}</span>
                    )}
                  </div>
                  {a.status === "Ditolak" && a.rejectReason && (
                    <div className="mt-2 pt-2 flex items-start justify-between gap-3" style={{ borderTop: "1px solid #E2E8F0" }}>
                      <div className="text-xs" style={{ color: "#B91C1C" }}><strong>Alasan ditolak:</strong> {a.rejectReason}</div>
                      <button onClick={() => { setReajukanDraft({ title: a.title, amount: a.amount }); setShowApprovalForm(true); }}
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0" style={{ background: accent + "1A", color: accent }}>
                        Ajukan Ulang
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {genericApprovals.length === 0 && (
                <div className="text-center text-sm py-8 rounded-xl" style={{ background: "#F7F9FB", color: "#64748B" }}>Belum ada pengajuan.</div>
              )}
            </div>
          </div>
        )}

        {tab === "chat" && (
          <div className="rounded-2xl p-5 flex flex-col" style={{ background: "#fff", border: "1px solid #E2E8F0", height: "70vh" }}>
            <div className="font-display-g text-lg mb-1">Chat Tim</div>
            <div className="text-xs mb-3" style={{ color: "#64748B" }}>Satu ruang obrolan untuk seluruh tim {org.name}.</div>
            <div className="flex-1 overflow-y-auto space-y-2 mb-3">
              {chatMessages.length === 0 && (
                <div className="text-center text-sm py-8 rounded-xl" style={{ background: "#F7F9FB", color: "#64748B" }}>Belum ada pesan. Mulai percakapan tim di sini.</div>
              )}
              {chatMessages.map(m => (
                <div key={m.id} className="rounded-xl p-3" style={{ background: "#F7F9FB" }}>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-semibold" style={{ color: accent }}>{m.sender}</span>
                    <span className="text-[11px] font-mono-g" style={{ color: "#94A3B8" }}>{m.time}</span>
                  </div>
                  <div className="text-sm">{m.text}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={chatDraft} onChange={e => setChatDraft(e.target.value)} onKeyDown={e => e.key === "Enter" && sendChatMessage()}
                placeholder="Tulis pesan..." className="flex-1 px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
              <button onClick={sendChatMessage} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: accent }}>Kirim</button>
            </div>
          </div>
        )}

        {tab === "log" && (
          <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="font-display-g text-lg mb-3">Log Aktivitas</div>
            <div className="space-y-2">
              {activityLog.map(l => (
                <div key={l.id} className="rounded-xl p-3" style={{ background: "#F7F9FB" }}>
                  <div className="text-sm">{l.text}</div>
                  <div className="text-xs font-mono-g mt-0.5" style={{ color: "#94A3B8" }}>{l.time}</div>
                </div>
              ))}
              {activityLog.length === 0 && (
                <div className="text-center text-sm py-8 rounded-xl" style={{ background: "#F7F9FB", color: "#64748B" }}>Belum ada aktivitas tercatat.</div>
              )}
            </div>
          </div>
        )}

        {tab === "locations" && (isOwner || isDirector || (isManager && !isAdvancedHierarchy)) && (
          <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="font-semibold text-base mb-1">Kelola {locTerm}</div>
            <div className="text-xs mb-4" style={{ color: "#64748B" }}>Tambah atau kurangi {locTerm.toLowerCase()} kapan saja — tidak perlu bantuan developer.</div>
            <div className="space-y-2 mb-4">
              {(isAdvancedHierarchy ? locations : visibleLocationsForRole).map(l => (
                <div key={l.id} className="rounded-xl p-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{l.name}</span>
                    <button onClick={() => removeLocation(l.id)} className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#FEE2E2", color: "#B91C1C" }}>
                      <X size={13} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <MessageCircle size={13} style={{ color: "#64748B" }} className="shrink-0" />
                    <input
                      value={phoneDraftId === l.id ? phoneDraftValue : (l.phone || "")}
                      onFocus={() => { setPhoneDraftId(l.id); setPhoneDraftValue(l.phone || ""); }}
                      onChange={e => setPhoneDraftValue(e.target.value)}
                      placeholder="No. WA penanggung jawab (utk pengingat)"
                      className="flex-1 px-2.5 py-1.5 rounded-lg text-xs" style={{ border: "1px solid #E2E8F0" }}
                    />
                    {phoneDraftId === l.id && (
                      <button onClick={() => saveLocationPhone(l.id, phoneDraftValue)} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white shrink-0" style={{ background: accentLight }}>
                        Simpan
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {locations.length === 0 && <div className="text-xs" style={{ color: "#64748B" }}>Belum ada {locTerm.toLowerCase()}.</div>}
            </div>
            <div className="flex items-center gap-2">
              <input value={newLocationName} onChange={e => setNewLocationName(e.target.value)} placeholder={`Nama ${locTerm.toLowerCase()} baru`}
                className="flex-1 px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
              <button onClick={addLocation} className="px-3 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1" style={{ background: accent }}>
                <Plus size={14} /> Tambah
              </button>
            </div>
          </div>
        )}

        {tab === "zones" && isAdvancedHierarchy && (isOwner || isDirector) && (
          <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="font-semibold text-base mb-1">Kelola Zona</div>
            <div className="text-xs mb-4" style={{ color: "#64748B" }}>Kelompokkan {locTerm.toLowerCase()} jadi zona — {managerLabel} yang login ke zona tertentu cuma lihat {locTerm.toLowerCase()} di zonanya sendiri.</div>

            <div className="space-y-3 mb-4">
              {zones.map(z => (
                <div key={z.id} className="rounded-xl p-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-sm font-semibold">{z.name}</span>
                    <button onClick={() => removeZone(z.id)} className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#FEE2E2", color: "#B91C1C" }}>
                      <X size={13} />
                    </button>
                  </div>
                  <div className="text-[11px] mb-1.5" style={{ color: "#64748B" }}>{locTerm} dalam zona ini:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {locations.map(l => {
                      const active = z.locationIds.includes(l.id);
                      return (
                        <button key={l.id} onClick={() => toggleLocationInZone(z.id, l.id)}
                          className="text-xs px-2.5 py-1 rounded-lg font-medium"
                          style={active ? { background: accent, color: "#fff" } : { background: "#fff", color: "#64748B", border: "1px solid #E2E8F0" }}>
                          {l.name}
                        </button>
                      );
                    })}
                    {locations.length === 0 && <span className="text-xs" style={{ color: "#94A3B8" }}>Belum ada {locTerm.toLowerCase()} — tambah dulu di menu Kelola {locTerm}.</span>}
                  </div>
                </div>
              ))}
              {zones.length === 0 && <div className="text-xs text-center py-6 rounded-xl" style={{ background: "#F7F9FB", color: "#64748B" }}>Belum ada zona. Buat minimal 1 zona supaya {managerLabel} bisa ditugaskan.</div>}
            </div>

            <div className="flex items-center gap-2">
              <input value={newZoneName} onChange={e => setNewZoneName(e.target.value)} placeholder="Nama zona baru (mis. Zona Jakarta Barat)"
                className="flex-1 px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
              <button onClick={addZone} className="px-3 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1" style={{ background: accent }}>
                <Plus size={14} /> Tambah Zona
              </button>
            </div>
          </div>
        )}

        {tab === "employees" && (isOwner || isDirector || isManager) && (
          <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
              <div>
                <div className="font-semibold text-base">Data Pekerja</div>
                <div className="text-xs" style={{ color: "#64748B" }}>Kelola data karyawan — dasar untuk perhitungan Slip Gaji.</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowImportExcel(true)} className="px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5" style={{ border: `1.5px solid ${accent}`, color: accent }}>
                  <Upload size={13} /> Import Excel
                </button>
                <button onClick={() => { setEditingEmployee(null); setShowEmployeeForm(true); }} className="px-3 py-2 rounded-lg text-xs font-semibold text-white flex items-center gap-1.5" style={{ background: accent }}>
                  <Plus size={13} /> Tambah Pekerja
                </button>
              </div>
            </div>

            {showImportExcel && (
              <div className="rounded-xl p-4 my-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                <div className="text-xs font-semibold mb-2" style={{ color: accent }}>Import Data Pekerja dari Excel</div>
                <div className="text-[11px] mb-2" style={{ color: "#64748B" }}>Format kolom: <b>Nama</b>, <b>Posisi</b>, <b>Lokasi</b>, <b>Gaji Pokok</b> — baris pertama header.</div>
                <input type="file" accept=".xlsx,.xls" onChange={e => e.target.files[0] && handleImportExcelFile(e.target.files[0])}
                  className="text-xs mb-2" />
                {importPreview && importPreview.error && (
                  <div className="text-xs rounded-lg p-2 mt-2" style={{ background: "#FEE2E2", color: "#B91C1C" }}>{importPreview.error}</div>
                )}
                {Array.isArray(importPreview) && (
                  <div className="mt-2">
                    <div className="text-xs font-semibold mb-1">Pratinjau ({importPreview.length} baris ditemukan):</div>
                    <div className="max-h-40 overflow-y-auto space-y-1">
                      {importPreview.map((r, i) => (
                        <div key={i} className="text-[11px] rounded-lg px-2 py-1" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                          {r.name} — {r.position} — Rp{(r.gajiPokok || 0).toLocaleString("id-ID")}
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 mt-2">
                      <button onClick={confirmImportExcel} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: accent }}>Konfirmasi Import</button>
                      <button onClick={() => { setImportPreview(null); setShowImportExcel(false); }} className="px-3 py-1.5 rounded-lg text-xs font-medium" style={{ color: "#64748B" }}>Batal</button>
                    </div>
                  </div>
                )}
                {!importPreview && (
                  <button onClick={() => setShowImportExcel(false)} className="text-xs font-medium" style={{ color: "#64748B" }}>Tutup</button>
                )}
              </div>
            )}

            {showEmployeeForm && (
              <EmployeeForm
                accent={accent}
                locations={locations}
                initial={editingEmployee}
                onSave={saveEmployee}
                onCancel={() => { setShowEmployeeForm(false); setEditingEmployee(null); }}
              />
            )}

            <div className="space-y-2 mt-3">
              {employees.map(emp => (
                <div key={emp.id} className="rounded-xl p-3 flex items-center justify-between gap-2" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="text-sm font-medium truncate">{emp.name}</div>
                      {emp.statusKerja && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0" style={{ background: emp.statusKerja === "Tetap" ? "#DCFCE7" : emp.statusKerja === "Kontrak" ? "#FEF3C7" : "#F1F5F9", color: emp.statusKerja === "Tetap" ? "#15803D" : emp.statusKerja === "Kontrak" ? "#92400E" : "#64748B" }}>{emp.statusKerja}</span>
                      )}
                    </div>
                    <div className="text-[11px]" style={{ color: "#64748B" }}>{emp.position} · {locations.find(l => l.id === emp.locationId)?.name || "-"} · Rp{(emp.gajiPokok || 0).toLocaleString("id-ID")}/bulan</div>
                    {(emp.phone || emp.alamat || emp.tanggalMasuk) && (
                      <div className="text-[10px] mt-0.5" style={{ color: "#94A3B8" }}>
                        {emp.phone && <>{emp.phone}</>}{emp.phone && (emp.alamat || emp.tanggalMasuk) ? " · " : ""}
                        {emp.tanggalMasuk && <>Masuk {new Date(emp.tanggalMasuk).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</>}{emp.tanggalMasuk && emp.alamat ? " · " : ""}
                        {emp.alamat && <>{emp.alamat}</>}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button onClick={() => { setEditingEmployee(emp); setShowEmployeeForm(true); }} className="px-2.5 py-1.5 rounded-lg text-xs font-semibold" style={{ border: `1px solid ${accent}`, color: accent }}>Edit</button>
                    <button onClick={() => removeEmployee(emp.id)} className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#FEE2E2", color: "#B91C1C" }}><X size={13} /></button>
                  </div>
                </div>
              ))}
              {employees.length === 0 && <div className="text-xs text-center py-8 rounded-xl" style={{ background: "#F7F9FB", color: "#64748B" }}>Belum ada data pekerja. Tambah manual atau import lewat Excel.</div>}
            </div>
          </div>
        )}

        {tab === "slipgaji" && (isOwner || isDirector || isManager) && (
          <div className="rounded-2xl p-5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="font-semibold text-base mb-1">Slip Gaji</div>
            <div className="text-xs mb-4" style={{ color: "#64748B" }}>Dihitung otomatis dari data absensi, keterlambatan, & lembur yang sudah tercatat.</div>
            <div className="flex flex-wrap gap-2 mb-4 no-print">
              <select value={slipGajiEmployeeId} onChange={e => setSlipGajiEmployeeId(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }}>
                <option value="">Pilih Pekerja...</option>
                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
              </select>
              <input type="month" value={slipGajiPeriode} onChange={e => setSlipGajiPeriode(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
              {slipGajiEmployeeId && (
                <button onClick={exportSlipGajiPDF} className="px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5" style={{ border: `1.5px solid ${accent}`, color: accent }}>
                  <Printer size={13} /> Cetak / Export PDF
                </button>
              )}
            </div>

            {employees.length === 0 && (
              <div className="text-xs text-center py-8 rounded-xl" style={{ background: "#F7F9FB", color: "#64748B" }}>Belum ada data pekerja — tambah dulu di menu "Data Pekerja".</div>
            )}

            {slipGajiEmployeeId && (() => {
              const slip = hitungSlipGaji(slipGajiEmployeeId, slipGajiPeriode);
              if (!slip) return null;
              return (
                <div className="rounded-xl p-5 max-w-md mx-auto" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                  <div className="text-center mb-4">
                    {companySettings.logoDataUrl && <img src={companySettings.logoDataUrl} alt="logo" className="h-10 mx-auto mb-2 object-contain" />}
                    <div className="font-display-g text-base">{companySettings.name}</div>
                    <div className="text-[11px]" style={{ color: "#64748B" }}>Slip Gaji — Periode {slip.periode}</div>
                  </div>
                  <div className="border-t pt-3 space-y-2" style={{ borderColor: "#E2E8F0" }}>
                    <div className="flex justify-between text-sm"><span>Nama</span><b>{slip.emp.name}</b></div>
                    <div className="flex justify-between text-sm"><span>Posisi</span><span>{slip.emp.position}</span></div>
                    <div className="flex justify-between text-sm pt-2 border-t" style={{ borderColor: "#E2E8F0" }}><span>Gaji Pokok</span><span className="font-mono-g">Rp{slip.gajiPokok.toLocaleString("id-ID")}</span></div>
                    <div className="flex justify-between text-sm" style={{ color: "#B91C1C" }}><span>Potongan Telat ({slip.totalTelat}x)</span><span className="font-mono-g">- Rp{slip.potonganTelat.toLocaleString("id-ID")}</span></div>
                    <div className="flex justify-between text-sm" style={{ color: "#166534" }}><span>Tunjangan Lembur</span><span className="font-mono-g">+ Rp{slip.tunjanganLembur.toLocaleString("id-ID")}</span></div>
                    <div className="flex justify-between text-base font-bold pt-2 border-t" style={{ borderColor: "#E2E8F0" }}><span>Total Diterima</span><span className="font-mono-g" style={{ color: accent }}>Rp{slip.totalDiterima.toLocaleString("id-ID")}</span></div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {tab === "pengaturan" && isOwner && (
          <div className="rounded-2xl p-5 max-w-xl" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="font-semibold text-base mb-1">Pengaturan Perusahaan</div>
            <div className="text-xs mb-4" style={{ color: "#64748B" }}>Ubah kapan saja — tidak perlu bantuan developer.</div>

            <div className="mb-4">
              <div className="text-xs font-semibold mb-1.5">Logo Perusahaan</div>
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
                  {companySettings.logoDataUrl ? <img src={companySettings.logoDataUrl} alt="logo" className="w-full h-full object-contain rounded-xl" /> : <Building2 size={22} style={{ color: "#94A3B8" }} />}
                </div>
                <label className="px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer" style={{ border: `1.5px solid ${accent}`, color: accent }}>
                  <Upload size={13} className="inline mr-1.5" />Unggah Logo
                  <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files[0] && handleLogoUpload(e.target.files[0])} />
                </label>
              </div>
            </div>

            <div className="mb-4">
              <div className="text-xs font-semibold mb-1.5">Nama Perusahaan</div>
              <input value={companySettings.name} onChange={e => setCompanySettings(cs => ({ ...cs, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
            </div>

            <div className="mb-4">
              <div className="text-xs font-semibold mb-1.5">Sebutan Peran</div>
              <div className="text-[11px] mb-2" style={{ color: "#64748B" }}>Sesuaikan istilah dengan struktur bisnis Anda — misalnya "Supervisor" & "Crew" untuk resto, atau "Kepala Toko" & "Kasir" untuk retail.</div>
              <div className={companySettings.hierarchyMode === "minimal" ? "" : "grid grid-cols-2 gap-2"}>
                {companySettings.hierarchyMode !== "minimal" && (
                  <div>
                    <div className="text-[10.5px] mb-1" style={{ color: "#64748B" }}>Peran tingkat menengah</div>
                    <input value={companySettings.managerLabel} onChange={e => setCompanySettings(cs => ({ ...cs, managerLabel: e.target.value }))}
                      placeholder="Manager" className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
                  </div>
                )}
                <div>
                  <div className="text-[10.5px] mb-1" style={{ color: "#64748B" }}>Peran lapangan/lokasi</div>
                  <input value={companySettings.staffLabel} onChange={e => setCompanySettings(cs => ({ ...cs, staffLabel: e.target.value }))}
                    placeholder="Staf" className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
                </div>
              </div>
              {companySettings.hierarchyMode === "minimal" ? (
                <div className="text-[10.5px] mt-1.5" style={{ color: "#94A3B8" }}>Mode Langsung — Owner mengelola {companySettings.staffLabel || "Staf"} tanpa peran menengah. Ubah skala di bawah kalau nanti butuh manajer.</div>
              ) : (
                <div className="text-[10.5px] mt-1.5" style={{ color: "#94A3B8" }}>Kosongkan untuk tetap pakai "Manager" & "Staf" bawaan.</div>
              )}
            </div>

            <div className="mb-5 rounded-xl p-3.5" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
              <div className="text-xs font-semibold mb-1">Skala Bisnis & Struktur</div>
              <div className="text-[11px] mb-3" style={{ color: "#64748B" }}>Pilih yang paling sesuai kondisi sekarang — bisa diubah kapan saja seiring bisnis berkembang.</div>

              <div className="space-y-2">
                <button onClick={() => setCompanySettings(cs => ({ ...cs, hierarchyMode: "minimal", hasSupervisorLayer: false }))}
                  className="w-full text-left rounded-xl p-3 transition-colors" style={{ border: `1.5px solid ${companySettings.hierarchyMode === "minimal" ? accent : "#E2E8F0"}`, background: companySettings.hierarchyMode === "minimal" ? accent + "0D" : "#fff" }}>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full shrink-0" style={{ border: `1.5px solid ${companySettings.hierarchyMode === "minimal" ? accent : "#CBD5E1"}` }}>
                      {companySettings.hierarchyMode === "minimal" && <div className="w-full h-full rounded-full scale-50" style={{ background: accent }} />}
                    </div>
                    <div className="text-sm font-semibold">Langsung — Kecil</div>
                  </div>
                  <div className="text-[11px] mt-1 ml-6" style={{ color: "#64748B" }}>Owner ↔ {companySettings.staffLabel || "Staf"} langsung. 1 {locTerm.toLowerCase()}, belum ada tim backoffice.</div>
                </button>

                <button onClick={() => setCompanySettings(cs => ({ ...cs, hierarchyMode: "simple", hasSupervisorLayer: false }))}
                  className="w-full text-left rounded-xl p-3 transition-colors" style={{ border: `1.5px solid ${companySettings.hierarchyMode === "simple" ? accent : "#E2E8F0"}`, background: companySettings.hierarchyMode === "simple" ? accent + "0D" : "#fff" }}>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full shrink-0" style={{ border: `1.5px solid ${companySettings.hierarchyMode === "simple" ? accent : "#CBD5E1"}` }}>
                      {companySettings.hierarchyMode === "simple" && <div className="w-full h-full rounded-full scale-50" style={{ background: accent }} />}
                    </div>
                    <div className="text-sm font-semibold">Standar — Menengah</div>
                  </div>
                  <div className="text-[11px] mt-1 ml-6" style={{ color: "#64748B" }}>Owner → {companySettings.managerLabel || "Manager"} → {companySettings.staffLabel || "Staf"}. Sudah ada hierarki & tim backoffice kecil.</div>
                </button>

                <button onClick={() => setCompanySettings(cs => ({ ...cs, hierarchyMode: "advanced" }))}
                  className="w-full text-left rounded-xl p-3 transition-colors" style={{ border: `1.5px solid ${companySettings.hierarchyMode === "advanced" ? accent : "#E2E8F0"}`, background: companySettings.hierarchyMode === "advanced" ? accent + "0D" : "#fff" }}>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full shrink-0" style={{ border: `1.5px solid ${companySettings.hierarchyMode === "advanced" ? accent : "#CBD5E1"}` }}>
                      {companySettings.hierarchyMode === "advanced" && <div className="w-full h-full rounded-full scale-50" style={{ background: accent }} />}
                    </div>
                    <div className="text-sm font-semibold">Lengkap — Berkembang</div>
                  </div>
                  <div className="text-[11px] mt-1 ml-6" style={{ color: "#64748B" }}>Owner → {companySettings.directorLabel || "Direktur"} → {companySettings.managerLabel || "Manager"} (per zona) → {companySettings.staffLabel || "Staf"}. Banyak {locTerm.toLowerCase()}, tim backoffice signifikan.</div>
                </button>
              </div>

              {companySettings.hierarchyMode === "advanced" && (
                <div className="mt-3 pt-3 space-y-3" style={{ borderTop: "1px solid #E2E8F0" }}>
                  <div>
                    <div className="text-[10.5px] mb-1" style={{ color: "#64748B" }}>Sebutan peran direksi</div>
                    <input value={companySettings.directorLabel} onChange={e => setCompanySettings(cs => ({ ...cs, directorLabel: e.target.value }))}
                      placeholder="Direktur" className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-lg p-2.5" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
                    <div>
                      <div className="text-xs font-semibold">Tambah tingkat {supervisorLabel}</div>
                      <div className="text-[10.5px] mt-0.5" style={{ color: "#64748B" }}>Untuk {locTerm.toLowerCase()} yang sangat banyak — 1 {(companySettings.managerLabel || "Manager").toLowerCase()} membawahi beberapa {(companySettings.supervisorLabel || "Supervisor").toLowerCase()}, masing-masing bertanggung jawab atas 1 {locTerm.toLowerCase()}.</div>
                    </div>
                    <button onClick={() => setCompanySettings(cs => ({ ...cs, hasSupervisorLayer: !cs.hasSupervisorLayer }))}
                      className="shrink-0 w-11 h-6 rounded-full relative transition-colors" style={{ background: companySettings.hasSupervisorLayer ? accent : "#CBD5E1" }}>
                      <div className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all" style={{ left: companySettings.hasSupervisorLayer ? "22px" : "2px" }} />
                    </button>
                  </div>
                  {companySettings.hasSupervisorLayer && (
                    <div>
                      <div className="text-[10.5px] mb-1" style={{ color: "#64748B" }}>Sebutan peran {(companySettings.supervisorLabel || "Supervisor").toLowerCase()}</div>
                      <input value={companySettings.supervisorLabel} onChange={e => setCompanySettings(cs => ({ ...cs, supervisorLabel: e.target.value }))}
                        placeholder="Supervisor" className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
                      <div className="text-[10.5px] mt-1" style={{ color: "#94A3B8" }}>Contoh lain: "Kepala Toko", "Store Lead", "PIC Cabang" — sesuaikan istilah yang biasa dipakai di bisnis Anda.</div>
                    </div>
                  )}
                  <div className="text-[10.5px]" style={{ color: "#94A3B8" }}>Setelah disimpan, atur zona lewat menu "Kelola Zona" di sidebar. {companySettings.managerLabel || "Manager"} akan pilih zonanya sendiri saat login, dan cuma lihat {locTerm.toLowerCase()} di zona itu.</div>
                </div>
              )}
            </div>

            <div className="mb-5">
              <div className="text-xs font-semibold mb-1.5">Warna Aksen Dashboard</div>
              <div className="flex items-center gap-2">
                <input type="color" value={companySettings.primaryColor} onChange={e => setCompanySettings(cs => ({ ...cs, primaryColor: e.target.value }))}
                  className="w-10 h-10 rounded-lg cursor-pointer" style={{ border: "1px solid #E2E8F0" }} />
                <span className="text-xs font-mono-g" style={{ color: "#64748B" }}>{companySettings.primaryColor}</span>
              </div>
            </div>

            <button onClick={saveCompanySettings} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: accent }}>
              Simpan Pengaturan
            </button>

            <div className="rounded-2xl p-5 mt-4" style={{ background: "#fff", border: "1px solid #E2E8F0", maxWidth: 560 }}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold mb-1">Leaderboard Kepatuhan</div>
                  <div className="text-xs" style={{ color: "#64748B" }}>Tampilkan peringkat skor kepatuhan {locTerm.toLowerCase()} di Dashboard Owner. Matikan kalau tidak ingin unsur kompetisi terbuka.</div>
                </div>
                <button onClick={() => setShowLeaderboard(s => !s)} className="w-11 h-6 rounded-full flex items-center px-0.5 shrink-0 transition-colors" style={{ background: showLeaderboard ? "#15803D" : "#D8DEE3" }}>
                  <div className="w-5 h-5 rounded-full bg-white transition-transform" style={{ transform: showLeaderboard ? "translateX(20px)" : "translateX(0)" }} />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      </div>

      {panduanEditTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "#0000004D" }}>
          <div className="w-full max-w-lg rounded-2xl p-5 max-h-[85vh] overflow-y-auto" style={{ background: "#fff" }}>
            <div className="flex items-center justify-between mb-1">
              <div className="font-display-g text-lg">{panduanEditTarget.label}</div>
              <button onClick={() => setPanduanEditTarget(null)} className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#F7F9FB" }}>
                <X size={14} />
              </button>
            </div>
            <div className="text-xs mb-4" style={{ color: "#64748B" }}>Panduan ini akan terlihat oleh siapapun yang memegang peran {panduanEditTarget.roleTag || panduanEditTarget.label}.</div>

            <div className="text-xs font-semibold mb-1.5">Ringkasan Tugas</div>
            <textarea value={panduanDraftRingkasan} onChange={e => setPanduanDraftRingkasan(e.target.value)}
              placeholder="Contoh: Memimpin operasional harian, memastikan checklist & pelayanan sesuai standar."
              rows={3} className="w-full px-3 py-2 rounded-lg text-sm mb-4" style={{ border: "1px solid #E2E8F0" }} />

            <div className="text-xs font-semibold mb-1.5">Langkah / Tanggung Jawab Utama</div>
            <div className="space-y-2 mb-3">
              {panduanDraftLangkah.map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input value={step} onChange={e => setPanduanDraftLangkah(arr => arr.map((s, idx) => idx === i ? e.target.value : s))}
                    placeholder={`Langkah ${i + 1}`} className="flex-1 px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
                  <button onClick={() => setPanduanDraftLangkah(arr => arr.filter((_, idx) => idx !== i))}
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#FEE2E2", color: "#B91C1C" }}>
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
            <button onClick={() => setPanduanDraftLangkah(arr => [...arr, ""])}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg mb-4" style={{ border: "1px solid #E2E8F0", color: accent }}>
              + Tambah Langkah
            </button>

            <div className="text-xs font-semibold mb-1">Pengetahuan Dasar yang Perlu Dikuasai</div>
            <div className="text-[11px] mb-1.5" style={{ color: "#64748B" }}>Materi, istilah, atau konteks kerja yang perlu dipahami penerima peran ini — boleh cukup panjang, ini semacam bahan onboarding.</div>
            <textarea value={panduanDraftPengetahuan} onChange={e => setPanduanDraftPengetahuan(e.target.value)}
              placeholder="Contoh: Kenali produk & layanan utama kami, cara menyapa pelanggan sesuai standar, dan langkah pertama saat ada komplain sebelum eskalasi ke atasan. dst..."
              rows={8} className="w-full px-3 py-2 rounded-lg text-sm mb-4" style={{ border: "1px solid #E2E8F0" }} />

            <div className="flex items-center gap-2 pt-3" style={{ borderTop: "1px solid #E2E8F0" }}>
              <button onClick={savePanduanEditorGeneric} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: accent }}>
                Simpan Panduan
              </button>
              <button onClick={() => setPanduanEditTarget(null)} className="px-4 py-2.5 rounded-xl text-sm font-semibold" style={{ color: "#64748B" }}>
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedTaskId && (() => {
        const t = genericTasks.find(x => x.id === selectedTaskId);
        if (!t) return null;
        const comments = taskComments[t.id] || [];
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "#0000004D" }}>
            <div className="w-full max-w-lg rounded-2xl p-5 max-h-[85vh] flex flex-col" style={{ background: "#fff" }}>
              <div className="flex items-start justify-between mb-1">
                <div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{
                    background: t.status === "Selesai" ? "#DCFCE7" : t.status === "Terlambat" ? "#FEE2E2" : "#F1F5F9",
                    color: t.status === "Selesai" ? "#15803D" : t.status === "Terlambat" ? "#B91C1C" : "#64748B",
                  }}>{t.status}</span>
                  <div className="font-display-g text-lg mt-1.5">{t.title}</div>
                  <div className="text-xs mt-1" style={{ color: "#64748B" }}>{t.locationName || "Semua " + locTerm} · Deadline {t.deadline}</div>
                </div>
                <button onClick={() => { setSelectedTaskId(null); setCommentDraft(""); }} className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ color: "#64748B" }}><X size={16} /></button>
              </div>

              <div className="flex-1 overflow-y-auto my-3 space-y-3" style={{ borderTop: "1px solid #E2E8F0", borderBottom: "1px solid #E2E8F0", paddingTop: 14, paddingBottom: 14 }}>
                {comments.length === 0 ? (
                  <div className="text-center text-sm py-6" style={{ color: "#64748B" }}>Belum ada diskusi. Mulai percakapan kalau ada pertanyaan atau klarifikasi soal tugas ini.</div>
                ) : comments.map(c => (
                  <div key={c.id} className="rounded-xl px-3.5 py-2.5" style={{ background: "#F7F9FB" }}>
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-xs font-semibold">{c.author}</span>
                      <span className="text-[10px]" style={{ color: "#64748B" }}>{c.time}</span>
                    </div>
                    <div className="text-sm">{c.text}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input value={commentDraft} onChange={e => setCommentDraft(e.target.value)} onKeyDown={e => e.key === "Enter" && addTaskComment(t.id)}
                  placeholder="Tulis komentar atau pertanyaan..." className="flex-1 px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
                <button onClick={() => addTaskComment(t.id)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white shrink-0" style={{ background: accent }}>Kirim</button>
              </div>
            </div>
          </div>
        );
      })()}

      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "#0000004D" }}>
          <div className="w-full max-w-md rounded-2xl p-5" style={{ background: "#fff" }}>
            <div className="font-display-g text-lg mb-1">Tolak Pengajuan</div>
            <div className="text-xs mb-4" style={{ color: "#64748B" }}>{rejectTarget.label}</div>
            <div className="text-xs font-semibold mb-1.5">Alasan Penolakan <span style={{ color: "#B91C1C" }}>*wajib diisi</span></div>
            <textarea value={rejectReasonDraft} onChange={e => setRejectReasonDraft(e.target.value)}
              placeholder="Jelaskan kenapa pengajuan ini ditolak, supaya pengaju tahu apa yang perlu diperbaiki."
              rows={4} className="w-full px-3 py-2 rounded-lg text-sm mb-4" style={{ border: "1px solid #E2E8F0" }} />
            <div className="flex items-center gap-2">
              <button
                onClick={() => { if (!rejectReasonDraft.trim()) return; decideGenericApproval(rejectTarget.id, "Ditolak", rejectReasonDraft.trim()); setRejectTarget(null); setRejectReasonDraft(""); }}
                disabled={!rejectReasonDraft.trim()}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-40" style={{ background: "#B91C1C" }}>
                Tolak Pengajuan
              </button>
              <button onClick={() => { setRejectTarget(null); setRejectReasonDraft(""); }} className="px-4 py-2.5 rounded-xl text-sm font-semibold" style={{ color: "#64748B" }}>
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {showOnboardingFor && (() => {
        const posLower = (showOnboardingFor.position || "").toLowerCase();
        const level = posLower.includes(directorLabel.toLowerCase()) ? "direktur" : posLower.includes(managerLabel.toLowerCase()) ? "manager" : "staff";
        const data = getPanduanDataGeneric(level);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "#0000004D" }}>
            <div className="w-full max-w-lg rounded-2xl p-5 max-h-[85vh] overflow-y-auto" style={{ background: "#fff" }}>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: accent + "1A" }}>
                  <CheckCircle2 size={17} style={{ color: accent }} />
                </div>
                <div>
                  <div className="font-display-g text-lg">{showOnboardingFor.name} Berhasil Ditambahkan</div>
                  <div className="text-xs" style={{ color: "#64748B" }}>{showOnboardingFor.position || "-"} · {showOnboardingFor.locationName}</div>
                </div>
              </div>
              <div className="text-xs mt-3 mb-3" style={{ color: "#64748B" }}>Langkah pertama yang baik: bagikan panduan kerja ini ke {showOnboardingFor.name} sebelum hari pertamanya bekerja.</div>

              <PanduanKerjaCard
                label={`Panduan Kerja ${level === "direktur" ? directorLabel : level === "manager" ? managerLabel : staffLabel}`}
                roleTag={null}
                data={data}
                canEdit={false}
                onEdit={() => {}}
                accentColor={accent}
              />

              <div className="flex items-center gap-2 pt-4 mt-2" style={{ borderTop: "1px solid #E2E8F0" }}>
                <button onClick={() => setShowOnboardingFor(null)} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: accent }}>
                  Selesai
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

/* Form tambah/edit data pekerja untuk GenericBusinessApp */
function EmployeeForm({ accent, locations, initial, onSave, onCancel }) {
  const [name, setName] = useState(initial?.name || "");
  const [position, setPosition] = useState(initial?.position || "");
  const [locationId, setLocationId] = useState(initial?.locationId || locations[0]?.id || "");
  const [gajiPokok, setGajiPokok] = useState(initial?.gajiPokok || "");
  const [phone, setPhone] = useState(initial?.phone || "");
  const [alamat, setAlamat] = useState(initial?.alamat || "");
  const [tanggalMasuk, setTanggalMasuk] = useState(initial?.tanggalMasuk || "");
  const [statusKerja, setStatusKerja] = useState(initial?.statusKerja || "Percobaan");

  function submit() {
    if (!name.trim()) return;
    onSave({
      name: name.trim(), position: position.trim(), locationId, gajiPokok: Number(gajiPokok) || 0,
      phone: phone.trim(), alamat: alamat.trim(), tanggalMasuk, statusKerja,
    });
  }

  return (
    <div className="rounded-xl p-4 mb-3" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
      <div className="text-[11px] font-semibold mb-2" style={{ color: "#64748B" }}>DATA POKOK</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Nama lengkap" className="px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
        <input value={position} onChange={e => setPosition(e.target.value)} placeholder="Posisi/jabatan" className="px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
        <select value={locationId} onChange={e => setLocationId(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }}>
          {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <input type="number" value={gajiPokok} onChange={e => setGajiPokok(e.target.value)} placeholder="Gaji pokok (Rp)" className="px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
      </div>
      <div className="text-[11px] font-semibold mb-2" style={{ color: "#64748B" }}>DATA HR TAMBAHAN</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
        <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="No. HP (cth. 6281234567890)" className="px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
        <div>
          <input type="date" value={tanggalMasuk} onChange={e => setTanggalMasuk(e.target.value)} className="w-full px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0", color: tanggalMasuk ? "#0F172A" : "#94A3B8" }} />
        </div>
        <input value={alamat} onChange={e => setAlamat(e.target.value)} placeholder="Alamat domisili" className="sm:col-span-2 px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }} />
        <select value={statusKerja} onChange={e => setStatusKerja(e.target.value)} className="px-3 py-2 rounded-lg text-sm" style={{ border: "1px solid #E2E8F0" }}>
          <option>Percobaan</option>
          <option>Kontrak</option>
          <option>Tetap</option>
        </select>
      </div>
      <div className="flex gap-2">
        <button onClick={submit} className="px-3 py-2 rounded-lg text-xs font-semibold text-white" style={{ background: accent }}>Simpan</button>
        <button onClick={onCancel} className="px-3 py-2 rounded-lg text-xs font-medium" style={{ color: "#64748B" }}>Batal</button>
      </div>
    </div>
  );
}

/* Editor template checklist ringan & mandiri untuk GenericBusinessApp */
function GenericTemplateEditor({ groups, accent, onSave, onCancel }) {
  const [draft, setDraft] = useState(groups.length ? groups.map(g => ({ ...g })) : []);

  function addCategory() {
    setDraft(d => [...d, { kategori: "Kategori Baru", items: [""] }]);
  }
  function updateCategory(i, val) {
    setDraft(d => d.map((g, idx) => idx === i ? { ...g, kategori: val } : g));
  }
  function removeCategory(i) {
    setDraft(d => d.filter((_, idx) => idx !== i));
  }
  function addItem(i) {
    setDraft(d => d.map((g, idx) => idx === i ? { ...g, items: [...g.items, ""] } : g));
  }
  function updateItem(i, j, val) {
    setDraft(d => d.map((g, idx) => idx === i ? { ...g, items: g.items.map((it, jdx) => jdx === j ? val : it) } : g));
  }
  function removeItem(i, j) {
    setDraft(d => d.map((g, idx) => idx === i ? { ...g, items: g.items.filter((_, jdx) => jdx !== j) } : g));
  }
  function save() {
    const cleaned = draft.map(g => ({ kategori: g.kategori.trim(), items: g.items.map(it => it.trim()).filter(Boolean) })).filter(g => g.kategori && g.items.length > 0);
    onSave(cleaned);
  }

  return (
    <div className="rounded-xl p-4 mb-4" style={{ background: "#F7F9FB", border: "1px solid #E2E8F0" }}>
      <div className="text-xs font-semibold mb-3" style={{ color: accent }}>Kelola Poin Checklist</div>
      <div className="space-y-3">
        {draft.map((g, i) => (
          <div key={i} className="rounded-lg p-3" style={{ background: "#fff", border: "1px solid #E2E8F0" }}>
            <div className="flex items-center gap-2 mb-2">
              <input value={g.kategori} onChange={e => updateCategory(i, e.target.value)} className="flex-1 px-2.5 py-1.5 rounded-lg text-sm font-semibold" style={{ border: "1px solid #E2E8F0" }} />
              <button onClick={() => removeCategory(i)} className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#FEE2E2", color: "#B91C1C" }}><X size={13} /></button>
            </div>
            <div className="space-y-1.5">
              {g.items.map((it, j) => (
                <div key={j} className="flex items-center gap-2">
                  <input value={it} onChange={e => updateItem(i, j, e.target.value)} className="flex-1 px-2.5 py-1.5 rounded-lg text-xs" style={{ border: "1px solid #E2E8F0" }} />
                  <button onClick={() => removeItem(i, j)} className="w-6 h-6 rounded-md flex items-center justify-center shrink-0" style={{ color: "#64748B" }}><X size={12} /></button>
                </div>
              ))}
            </div>
            <button onClick={() => addItem(i)} className="text-xs font-semibold mt-2 flex items-center gap-1" style={{ color: accent }}><Plus size={12} /> Tambah poin</button>
          </div>
        ))}
        <button onClick={addCategory} className="w-full py-2 rounded-lg text-sm font-semibold" style={{ border: `1.5px dashed #CBD5E1`, color: accent }}>+ Tambah Kategori</button>
      </div>
      <div className="flex justify-end gap-2 mt-3">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium" style={{ color: "#64748B" }}>Batal</button>
        <button onClick={save} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: accent }}>Simpan</button>
      </div>
    </div>
  );
}
