import React, { useState, useEffect } from 'react';
import {
  Clock,
  Users,
  Calendar,
  CheckSquare,
  List,
  PlusCircle,
  LogIn,
  LogOut,
  FileText,
  CheckCircle2,
  Phone,
  Hash,
  Trash2,
  UserPlus,
  X,
  Filter,
  AlertTriangle,
  PhoneOff,
  Truck,
  Package,
  MessageSquareX,
  PhoneCall,
  Download,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('form');

  // State untuk menyimpan daftar laporan
  const [records, setRecords] = useState(() => {
    const savedRecords = localStorage.getItem('data_absensi');
    return savedRecords ? JSON.parse(savedRecords) : [];
  });

  // State untuk filter di tab Data
  const [filterPegawai, setFilterPegawai] = useState('Semua');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // State untuk menyimpan daftar Pegawai Dinamis
  const [daftarPegawai, setDaftarPegawai] = useState(() => {
    const savedPegawai = localStorage.getItem('daftar_pegawai');
    return savedPegawai
      ? JSON.parse(savedPegawai)
      : ['Ahmad Rizal', 'Budi Santoso', 'Citra Kirana'];
  });

  // State untuk UI tambah pegawai
  const [isAddingPegawai, setIsAddingPegawai] = useState(false);
  const [newPegawaiName, setNewPegawaiName] = useState('');
  const [pegawaiToDelete, setPegawaiToDelete] = useState(null);

  useEffect(() => {
    localStorage.setItem('data_absensi', JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem('daftar_pegawai', JSON.stringify(daftarPegawai));
  }, [daftarPegawai]);

  // State untuk form input (DIPERBARUI DENGAN RESCUE & ODZ)
  const [formData, setFormData] = useState({
    nama: '',
    tanggal: new Date().toISOString().split('T')[0],
    checkIn: '',
    checkOut: '',
    catatan: '',
    customers: [],
    // Data Rescue
    rescueData: '',
    rescueNoRespon: '',
    rescueCancel: '',
    rescueDiterima: '',
    rescueMenungguKurir: '',
    rescueNoWa: '',
    rescueAlasanCancel: '',
    // Data ODZ
    odzData: '',
    odzBersedia: '',
    odzTidakBersedia: '',
    odzNoRespon: '',
    odzAlasanTidakMau: '',
  });

  const [notification, setNotification] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const GOOGLE_SCRIPT_URL =
    'https://script.google.com/macros/s/AKfycby2KYt-qROaIrL_HvQ8wOCisgXM3PPFzgbFq4AXPLlZh6SAhDQ-u3WsZsg97CQO6Ysj/exec';

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const setWaktuSekarang = (field) => {
    const now = new Date();
    const timeString = now.toTimeString().slice(0, 5);
    setFormData((prev) => ({ ...prev, [field]: timeString }));
  };

  const handleAddPegawai = () => {
    const trimmedName = newPegawaiName.trim();
    if (trimmedName) {
      const isExist = daftarPegawai.some(
        (p) => p.toLowerCase() === trimmedName.toLowerCase()
      );
      if (!isExist) {
        const updatedList = [...daftarPegawai, trimmedName].sort();
        setDaftarPegawai(updatedList);
        setFormData((prev) => ({ ...prev, nama: trimmedName }));
      } else {
        alert('Nama pegawai sudah ada di daftar!');
        setFormData((prev) => ({
          ...prev,
          nama: daftarPegawai.find(
            (p) => p.toLowerCase() === trimmedName.toLowerCase()
          ),
        }));
      }
      setNewPegawaiName('');
      setIsAddingPegawai(false);
    }
  };

  const handleAddCustomer = () => {
    setFormData((prev) => ({
      ...prev,
      customers: [...prev.customers, { idCustomer: '', noHpCustomer: '' }],
    }));
  };

  const handleRemoveCustomer = (index) => {
    setFormData((prev) => ({
      ...prev,
      customers: prev.customers.filter((_, i) => i !== index),
    }));
  };

  const handleCustomerChange = (index, field, value) => {
    setFormData((prev) => {
      const newCustomers = [...prev.customers];
      newCustomers[index] = { ...newCustomers[index], [field]: value };
      return { ...prev, customers: newCustomers };
    });
  };

  const getNamaHari = (dateString) => {
    const days = [
      'Minggu',
      'Senin',
      'Selasa',
      'Rabu',
      'Kamis',
      'Jumat',
      'Sabtu',
    ];
    const d = new Date(dateString);
    return days[d.getDay()];
  };

  const hitungDurasi = (masuk, keluar) => {
    if (!masuk || !keluar) return '-';
    const [hMasuk, mMasuk] = masuk.split(':').map(Number);
    const [hKeluar, mKeluar] = keluar.split(':').map(Number);
    let totalMenit = hKeluar * 60 + mKeluar - (hMasuk * 60 + mMasuk);
    if (totalMenit < 0) totalMenit += 24 * 60;
    const jam = Math.floor(totalMenit / 60);
    const menit = totalMenit % 60;
    return `${jam}j ${menit}m`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nama || !formData.tanggal || !formData.checkIn) {
      alert('Mohon isi Nama, Tanggal, dan Jam Check In!');
      return;
    }

    setIsSubmitting(true);

    const hariIni = getNamaHari(formData.tanggal);
    const durasiKerja = hitungDurasi(formData.checkIn, formData.checkOut);
    const jumlahTransfer = formData.customers.length;

    try {
      const submitData = new FormData();
      // Basic
      submitData.append('tanggal', formData.tanggal);
      submitData.append('hari', hariIni);
      submitData.append('nama', formData.nama);
      submitData.append('checkIn', formData.checkIn);
      submitData.append('checkOut', formData.checkOut);
      submitData.append('durasi', durasiKerja);
      submitData.append('jumlahTransfer', jumlahTransfer);
      submitData.append(
        'idCustomer',
        formData.customers.map((c) => c.idCustomer || '-').join('\n')
      );
      submitData.append(
        'noHpCustomer',
        formData.customers.map((c) => c.noHpCustomer || '-').join('\n')
      );
      submitData.append('catatan', formData.catatan);

      // Rescue
      submitData.append('rescueData', formData.rescueData || 0);
      submitData.append('rescueNoRespon', formData.rescueNoRespon || 0);
      submitData.append('rescueCancel', formData.rescueCancel || 0);
      submitData.append('rescueDiterima', formData.rescueDiterima || 0);
      submitData.append(
        'rescueMenungguKurir',
        formData.rescueMenungguKurir || 0
      );
      submitData.append('rescueNoWa', formData.rescueNoWa || 0);
      submitData.append(
        'rescueAlasanCancel',
        formData.rescueAlasanCancel || '-'
      );

      // ODZ
      submitData.append('odzData', formData.odzData || 0);
      submitData.append('odzBersedia', formData.odzBersedia || 0);
      submitData.append('odzTidakBersedia', formData.odzTidakBersedia || 0);
      submitData.append('odzNoRespon', formData.odzNoRespon || 0);
      submitData.append('odzAlasanTidakMau', formData.odzAlasanTidakMau || '-');

      if (GOOGLE_SCRIPT_URL !== 'ISI_DENGAN_URL_WEB_APP_ANDA_DISINI') {
        await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          body: submitData,
          mode: 'no-cors',
        });
      }

      const newRecord = {
        ...formData,
        id: Date.now(),
        hari: hariIni,
        durasi: durasiKerja,
        jumlahTransfer: jumlahTransfer,
        // Konversi string ke int agar hitungan filter jalan
        rescueData: parseInt(formData.rescueData) || 0,
        odzData: parseInt(formData.odzData) || 0,
      };

      setRecords([newRecord, ...records]);

      // Reset form
      setFormData((prev) => ({
        ...prev,
        checkIn: '',
        checkOut: '',
        catatan: '',
        customers: [],
        rescueData: '',
        rescueNoRespon: '',
        rescueCancel: '',
        rescueDiterima: '',
        rescueMenungguKurir: '',
        rescueNoWa: '',
        rescueAlasanCancel: '',
        odzData: '',
        odzBersedia: '',
        odzTidakBersedia: '',
        odzNoRespon: '',
        odzAlasanTidakMau: '',
      }));

      setNotification('Laporan Harian lengkap berhasil disimpan!');
      setTimeout(() => setNotification(''), 3000);
      setActiveTab('data');
      setFilterPegawai(formData.nama);
    } catch (error) {
      console.error('Error saving data:', error);
      alert(
        'Terjadi kesalahan saat mengirim ke server. Periksa koneksi internet Anda.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredRecords = records.filter((r) => {
    const matchPegawai = filterPegawai === 'Semua' || r.nama === filterPegawai;
    let matchDate = true;
    if (startDate && endDate) {
      matchDate = r.tanggal >= startDate && r.tanggal <= endDate;
    } else if (startDate) {
      matchDate = r.tanggal >= startDate;
    } else if (endDate) {
      matchDate = r.tanggal <= endDate;
    }
    return matchPegawai && matchDate;
  });

  const totalHariKerja = new Set(filteredRecords.map((r) => r.tanggal)).size;
  const totalCustomerTransfer = filteredRecords.reduce(
    (sum, record) => sum + record.jumlahTransfer,
    0
  );
  const totalRescue = filteredRecords.reduce(
    (sum, record) => sum + (record.rescueData || 0),
    0
  );
  const totalOdz = filteredRecords.reduce(
    (sum, record) => sum + (record.odzData || 0),
    0
  );

  // --- FUNGSI UNDUH LAPORAN (CSV / EXCEL) ---
  const handleDownloadCSV = () => {
    if (filteredRecords.length === 0) {
      alert('Tidak ada data untuk diunduh pada filter ini.');
      return;
    }

    // 1. Membuat Header Kolom
    const headers = [
      'Tanggal',
      'Hari',
      'Nama Pegawai',
      'Check In',
      'Check Out',
      'Durasi',
      'Jumlah Transfer',
      'Detail ID Customer',
      'Detail No HP Customer',
      'Rescue - Data',
      'Rescue - No Respon',
      'Rescue - Cancel',
      'Rescue - Diterima',
      'Rescue - Menunggu Kurir',
      'Rescue - No WA (-)',
      'Rescue - Alasan Cancel',
      'ODZ - Data',
      'ODZ - Bersedia TF',
      'ODZ - Tidak Bersedia',
      'ODZ - No Respon',
      'ODZ - Alasan Tidak Mau',
      'Catatan Akhir',
    ];

    // 2. Memetakan baris data
    const csvRows = filteredRecords.map((record) => {
      // Menggabungkan array customer menjadi teks dengan pemisah koma
      let idCustomers = '';
      let hpCustomers = '';
      if (record.customers && record.customers.length > 0) {
        idCustomers = record.customers.map((c) => c.idCustomer).join(', ');
        hpCustomers = record.customers.map((c) => c.noHpCustomer).join(', ');
      } else {
        idCustomers = record.idCustomer || '';
        hpCustomers = record.noHpCustomer || '';
      }

      const rowData = [
        record.tanggal,
        record.hari,
        record.nama,
        record.checkIn,
        record.checkOut || '-',
        record.durasi,
        record.jumlahTransfer,
        idCustomers,
        hpCustomers,
        record.rescueData || 0,
        record.rescueNoRespon || 0,
        record.rescueCancel || 0,
        record.rescueDiterima || 0,
        record.rescueMenungguKurir || 0,
        record.rescueNoWa || 0,
        record.rescueAlasanCancel || '-',
        record.odzData || 0,
        record.odzBersedia || 0,
        record.odzTidakBersedia || 0,
        record.odzNoRespon || 0,
        record.odzAlasanTidakMau || '-',
        record.catatan || '-',
      ];

      // Membungkus setiap nilai dengan tanda kutip ganda agar aman jika teks mengandung koma/enter
      return rowData
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(',');
    });

    // 3. Menggabungkan Header dan Baris
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    // 4. Menentukan Nama File Berdasarkan Filter
    let filename = 'Laporan_Harian';
    if (filterPegawai !== 'Semua')
      filename += `_${filterPegawai.replace(/\s+/g, '')}`;
    if (startDate) filename += `_Dari_${startDate}`;
    if (endDate) filename += `_Sampai_${endDate}`;
    filename += '.csv';

    // 5. Memicu Proses Download
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 font-sans pb-10">
      <header className="bg-blue-700 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-5 flex items-center gap-3">
          <CheckSquare className="w-8 h-8" />
          <div>
            <h1 className="text-xl font-bold">Laporan Harian Terpadu</h1>
            <p className="text-blue-100 text-sm">
              Absensi, Transfer, Rescue & ODZ
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {notification && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center gap-2 animate-pulse shadow-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-medium">{notification}</span>
          </div>
        )}

        <div className="flex border-b border-gray-300 mb-6 bg-white rounded-t-xl overflow-hidden shadow-sm">
          <button
            onClick={() => setActiveTab('form')}
            className={`flex-1 sm:flex-none flex justify-center items-center gap-2 px-6 py-4 font-semibold text-sm transition-colors border-b-2 ${
              activeTab === 'form'
                ? 'border-blue-600 text-blue-700 bg-blue-50/50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <FileText className="w-4 h-4" />
            Isi Form Laporan
          </button>
          <button
            onClick={() => setActiveTab('data')}
            className={`flex-1 sm:flex-none flex justify-center items-center gap-2 px-6 py-4 font-semibold text-sm transition-colors border-b-2 ${
              activeTab === 'data'
                ? 'border-blue-600 text-blue-700 bg-blue-50/50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <List className="w-4 h-4" />
            Database Tersimpan ({records.length})
          </button>
        </div>

        {activeTab === 'form' && (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* BAGIAN 1: ABSENSI & TRANSFER */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-blue-50 border-b border-blue-100 px-6 py-4">
                <h2 className="text-lg font-bold text-blue-800 flex items-center gap-2">
                  <span className="bg-blue-200 text-blue-700 w-6 h-6 rounded-full flex items-center justify-center text-sm">
                    1
                  </span>
                  Data Kehadiran & Transfer
                </h2>
              </div>
              <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Nama & Tanggal */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Nama Pegawai *
                  </label>
                  {!isAddingPegawai ? (
                    <div className="flex gap-2">
                      <select
                        name="nama"
                        value={formData.nama}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                        required
                      >
                        <option value="" disabled>
                          -- Pilih Nama Anda --
                        </option>
                        {daftarPegawai.map((pegawai, index) => (
                          <option key={index} value={pegawai}>
                            {pegawai}
                          </option>
                        ))}
                      </select>
                      {pegawaiToDelete === formData.nama && formData.nama ? (
                        <div className="flex gap-1 items-center bg-red-50 px-2 rounded-lg border border-red-200">
                          <button
                            type="button"
                            onClick={() => {
                              setDaftarPegawai((prev) =>
                                prev.filter((p) => p !== formData.nama)
                              );
                              setFormData((prev) => ({ ...prev, nama: '' }));
                              setPegawaiToDelete(null);
                            }}
                            className="p-1 hover:bg-red-200 text-red-700 rounded"
                          >
                            <CheckSquare className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPegawaiToDelete(null)}
                            className="p-1 hover:bg-red-200 text-gray-500 rounded"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        formData.nama && (
                          <button
                            type="button"
                            onClick={() => setPegawaiToDelete(formData.nama)}
                            className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )
                      )}
                      <button
                        type="button"
                        onClick={() => setIsAddingPegawai(true)}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex gap-1 text-sm font-medium"
                      >
                        <UserPlus className="w-4 h-4" /> Baru
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newPegawaiName}
                        onChange={(e) => setNewPegawaiName(e.target.value)}
                        placeholder="Nama baru..."
                        className="w-full px-4 py-2 border border-blue-400 rounded-lg"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddPegawai();
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleAddPegawai}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium"
                      >
                        Simpan
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddingPegawai(false)}
                        className="px-3 py-2 bg-red-50 text-red-600 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 flex justify-between">
                    <span>Tanggal Laporan *</span>
                    <span className="text-blue-600 font-semibold">
                      {getNamaHari(formData.tanggal)}
                    </span>
                  </label>
                  <input
                    type="date"
                    name="tanggal"
                    value={formData.tanggal}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 flex justify-between">
                    <span>Jam Check In *</span>
                    <button
                      type="button"
                      onClick={() => setWaktuSekarang('checkIn')}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Sekarang
                    </button>
                  </label>
                  <div className="relative">
                    <LogIn className="absolute inset-y-0 left-3 my-auto h-5 w-5 text-gray-400" />
                    <input
                      type="time"
                      name="checkIn"
                      value={formData.checkIn}
                      onChange={handleInputChange}
                      className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 flex justify-between">
                    <span>Jam Check Out</span>
                    <button
                      type="button"
                      onClick={() => setWaktuSekarang('checkOut')}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Sekarang
                    </button>
                  </label>
                  <div className="relative">
                    <LogOut className="absolute inset-y-0 left-3 my-auto h-5 w-5 text-gray-400" />
                    <input
                      type="time"
                      name="checkOut"
                      value={formData.checkOut}
                      onChange={handleInputChange}
                      className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-3 md:col-span-2 pt-4 border-t border-gray-100">
                  <div className="flex justify-between items-center border-b pb-2">
                    <label className="block text-sm font-semibold text-gray-800 flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-500" />
                      Customer Transfer
                      <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs font-bold">
                        {formData.customers.length} Orang
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={handleAddCustomer}
                      className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-1.5 rounded-lg flex items-center gap-1 font-medium transition-colors border border-blue-200"
                    >
                      <PlusCircle className="w-4 h-4" /> Tambah Cust
                    </button>
                  </div>

                  {formData.customers.length === 0 ? (
                    <div className="text-center py-6 bg-gray-50 border border-dashed border-gray-300 rounded-lg text-gray-500 text-sm">
                      Belum ada customer transfer.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {formData.customers.map((cust, index) => (
                        <div
                          key={index}
                          className="flex gap-3 items-start bg-gray-50 p-4 rounded-xl border border-gray-200 relative"
                        >
                          <div className="absolute -left-2 -top-2 bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 border-white shadow-sm">
                            {index + 1}
                          </div>
                          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-gray-600">
                                ID Customer
                              </label>
                              <div className="relative">
                                <Hash className="absolute inset-y-0 left-3 my-auto h-4 w-4 text-gray-400" />
                                <input
                                  type="text"
                                  value={cust.idCustomer}
                                  onChange={(e) =>
                                    handleCustomerChange(
                                      index,
                                      'idCustomer',
                                      e.target.value
                                    )
                                  }
                                  className="w-full pl-9 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                  placeholder="Contoh: CUST-001"
                                  required
                                />
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-gray-600">
                                No. HP Customer
                              </label>
                              <div className="relative">
                                <Phone className="absolute inset-y-0 left-3 my-auto h-4 w-4 text-gray-400" />
                                <input
                                  type="text"
                                  value={cust.noHpCustomer}
                                  onChange={(e) =>
                                    handleCustomerChange(
                                      index,
                                      'noHpCustomer',
                                      e.target.value
                                    )
                                  }
                                  className="w-full pl-9 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                  placeholder="Contoh: 08123456789"
                                  required
                                />
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomer(index)}
                            className="text-red-400 hover:text-red-600 p-2 mt-5"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* BAGIAN 2: MENU RESCUE */}
            <div className="bg-white rounded-xl shadow-sm border border-orange-200 overflow-hidden">
              <div className="bg-orange-50 border-b border-orange-100 px-6 py-4">
                <h2 className="text-lg font-bold text-orange-800 flex items-center gap-2">
                  <span className="bg-orange-200 text-orange-700 w-6 h-6 rounded-full flex items-center justify-center text-sm">
                    2
                  </span>
                  Laporan Rescue
                </h2>
              </div>
              <div className="p-6 md:p-8 grid grid-cols-2 md:grid-cols-3 gap-6">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Data Rescue
                  </label>
                  <input
                    type="number"
                    name="rescueData"
                    value={formData.rescueData}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                    <PhoneOff className="w-3 h-3" /> No Respon
                  </label>
                  <input
                    type="number"
                    name="rescueNoRespon"
                    value={formData.rescueNoRespon}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Cancel
                  </label>
                  <input
                    type="number"
                    name="rescueCancel"
                    value={formData.rescueCancel}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                    <Package className="w-3 h-3" /> Diterima
                  </label>
                  <input
                    type="number"
                    name="rescueDiterima"
                    value={formData.rescueDiterima}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                    <Truck className="w-3 h-3" /> M. Kurir
                  </label>
                  <input
                    type="number"
                    name="rescueMenungguKurir"
                    value={formData.rescueMenungguKurir}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                    <MessageSquareX className="w-3 h-3" /> No Wa (-){' '}
                  </label>
                  <input
                    type="number"
                    name="rescueNoWa"
                    value={formData.rescueNoWa}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    placeholder="0"
                  />
                </div>

                <div className="space-y-2 col-span-2 md:col-span-3 pt-2">
                  <label className="text-sm font-medium text-gray-700">
                    Alasan Cancel (Jika ada)
                  </label>
                  <textarea
                    name="rescueAlasanCancel"
                    value={formData.rescueAlasanCancel}
                    onChange={handleInputChange}
                    rows="2"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 resize-none"
                    placeholder="Contoh: Uang sudah terpakai, sedang diluar kota, tidak merasa pesan..."
                  ></textarea>
                </div>
              </div>
            </div>

            {/* BAGIAN 3: MENU ODZ */}
            <div className="bg-white rounded-xl shadow-sm border border-purple-200 overflow-hidden">
              <div className="bg-purple-50 border-b border-purple-100 px-6 py-4">
                <h2 className="text-lg font-bold text-purple-800 flex items-center gap-2">
                  <span className="bg-purple-200 text-purple-700 w-6 h-6 rounded-full flex items-center justify-center text-sm">
                    3
                  </span>
                  Laporan ODZ
                </h2>
              </div>
              <div className="p-6 md:p-8 grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Data ODZ
                  </label>
                  <input
                    type="number"
                    name="odzData"
                    value={formData.odzData}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-green-600 uppercase tracking-wide">
                    Bersedia TF
                  </label>
                  <input
                    type="number"
                    name="odzBersedia"
                    value={formData.odzBersedia}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-red-600 uppercase tracking-wide">
                    Tdk Bersedia
                  </label>
                  <input
                    type="number"
                    name="odzTidakBersedia"
                    value={formData.odzTidakBersedia}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-2 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                    <PhoneOff className="w-3 h-3" /> No Respon
                  </label>
                  <input
                    type="number"
                    name="odzNoRespon"
                    value={formData.odzNoRespon}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    placeholder="0"
                  />
                </div>

                <div className="space-y-2 col-span-2 md:col-span-4 pt-2">
                  <label className="text-sm font-medium text-gray-700">
                    Alasan Tidak Mau Transfer (Jika ada)
                  </label>
                  <textarea
                    name="odzAlasanTidakMau"
                    value={formData.odzAlasanTidakMau}
                    onChange={handleInputChange}
                    rows="2"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 resize-none"
                    placeholder="Contoh: Ingin COD, belum ada uang, uang tidak cukup..."
                  ></textarea>
                </div>
              </div>
            </div>

            {/* BAGIAN 4: CATATAN & SUBMIT */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
              <div className="space-y-2 mb-6">
                <label className="block text-sm font-medium text-gray-700">
                  Catatan Akhir Shift (Opsional)
                </label>
                <textarea
                  name="catatan"
                  value={formData.catatan}
                  onChange={handleInputChange}
                  rows="2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 resize-none"
                  placeholder="Tulis kendala umum hari ini..."
                ></textarea>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-8 py-3 rounded-xl font-bold shadow-md transition-all flex items-center gap-2 ${
                    isSubmitting
                      ? 'bg-gray-400 cursor-not-allowed text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg'
                  }`}
                >
                  <CheckSquare className="w-5 h-5" />
                  {isSubmitting ? 'Mengirim Data...' : 'Kirim Laporan Harian'}
                </button>
              </div>
            </div>
          </form>
        )}

        {activeTab === 'data' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 space-y-4">
              <h2 className="text-gray-800 font-semibold flex items-center gap-2">
                <Filter className="w-5 h-5 text-blue-600" /> Filter & Periode
                Laporan
              </h2>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 space-y-1.5">
                  <label className="text-xs font-medium text-gray-500">
                    Nama Pegawai
                  </label>
                  <select
                    value={filterPegawai}
                    onChange={(e) => setFilterPegawai(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50"
                  >
                    <option value="Semua">Semua Pegawai</option>
                    {daftarPegawai.map((pegawai, index) => (
                      <option key={index} value={pegawai}>
                        {pegawai}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex-1 space-y-1.5">
                  <label className="text-xs font-medium text-gray-500">
                    Dari Tanggal
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div className="flex-1 space-y-1.5">
                  <label className="text-xs font-medium text-gray-500">
                    Sampai Tanggal
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                {(startDate || endDate || filterPegawai !== 'Semua') && (
                  <div className="flex items-end">
                    <button
                      onClick={() => {
                        setStartDate('');
                        setEndDate('');
                        setFilterPegawai('Semua');
                      }}
                      className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 text-sm font-medium w-full md:w-auto"
                    >
                      Reset Filter
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-center">
                <p className="text-xs text-gray-500 font-semibold uppercase">
                  Total Hari Kerja
                </p>
                <p className="text-2xl font-bold text-gray-800">
                  {totalHariKerja}
                </p>
              </div>
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 shadow-sm flex flex-col justify-center">
                <p className="text-xs text-blue-600 font-semibold uppercase">
                  Cust. Transfer
                </p>
                <p className="text-2xl font-bold text-blue-800">
                  {totalCustomerTransfer}
                </p>
              </div>
              <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 shadow-sm flex flex-col justify-center">
                <p className="text-xs text-orange-600 font-semibold uppercase">
                  Total Rescue
                </p>
                <p className="text-2xl font-bold text-orange-800">
                  {totalRescue}
                </p>
              </div>
              <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 shadow-sm flex flex-col justify-center">
                <p className="text-xs text-purple-600 font-semibold uppercase">
                  Total ODZ
                </p>
                <p className="text-2xl font-bold text-purple-800">{totalOdz}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-gray-700">
                    Tabel Rincian Laporan Harian
                  </h2>
                  <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded hidden md:inline-block">
                    Geser ke kanan untuk detail ➜
                  </span>
                </div>
                <button
                  onClick={handleDownloadCSV}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm w-full sm:w-auto justify-center"
                >
                  <Download className="w-4 h-4" /> Unduh Laporan (CSV)
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1200px]">
                  <thead>
                    <tr className="bg-gray-100 text-gray-600 text-xs uppercase tracking-wider border-b border-gray-200">
                      <th className="p-3 font-semibold w-24">Tanggal</th>
                      <th className="p-3 font-semibold">Nama</th>
                      <th className="p-3 font-semibold text-center border-l border-gray-200 bg-blue-50/50">
                        TF
                      </th>
                      <th className="p-3 font-semibold bg-blue-50/50 text-blue-800 min-w-[140px]">
                        Detail Customer
                      </th>
                      <th className="p-3 font-semibold bg-blue-50/50 min-w-[110px]">
                        Waktu
                      </th>
                      <th className="p-3 font-semibold text-center border-l border-gray-200 bg-orange-50/50">
                        Rescue
                      </th>
                      <th className="p-3 font-semibold bg-orange-50/50 text-orange-800">
                        Detail Rescue
                      </th>
                      <th className="p-3 font-semibold text-center border-l border-gray-200 bg-purple-50/50">
                        ODZ
                      </th>
                      <th className="p-3 font-semibold bg-purple-50/50 text-purple-800">
                        Detail ODZ
                      </th>
                      <th className="p-3 font-semibold border-l border-gray-200 bg-gray-50 min-w-[150px]">
                        Catatan Akhir
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td
                          colSpan="10"
                          className="p-8 text-center text-gray-500"
                        >
                          Belum ada data laporan yang tersimpan.
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((record) => (
                        <tr
                          key={record.id}
                          className="border-b border-gray-100 hover:bg-gray-50 text-sm"
                        >
                          <td className="p-3 text-gray-600 align-top">
                            <div className="font-medium text-gray-800">
                              {record.tanggal}
                            </div>
                            <div className="text-xs">{record.hari}</div>
                          </td>
                          <td className="p-3 font-medium text-gray-800 align-top">
                            {record.nama}
                          </td>

                          {/* Absen & TF */}
                          <td className="p-3 text-center border-l border-gray-100 align-top">
                            <span className="inline-block bg-blue-100 text-blue-800 font-bold px-2 py-1 rounded">
                              {record.jumlahTransfer}
                            </span>
                          </td>
                          <td className="p-3 align-top min-w-[140px]">
                            {record.customers && record.customers.length > 0 ? (
                              <div className="flex flex-col gap-1.5">
                                {record.customers.map((c, idx) => (
                                  <div
                                    key={idx}
                                    className="bg-white border border-blue-200 p-1.5 rounded flex flex-col text-[11px] leading-tight shadow-sm"
                                  >
                                    <span className="font-semibold text-gray-700">
                                      {c.idCustomer || '-'}
                                    </span>
                                    <span className="text-gray-500">
                                      {c.noHpCustomer || '-'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : record.idCustomer || record.noHpCustomer ? (
                              <div className="flex flex-col gap-1.5">
                                <div className="bg-white border border-blue-200 p-1.5 rounded flex flex-col text-[11px] leading-tight shadow-sm">
                                  <span className="font-semibold text-gray-700">
                                    {record.idCustomer || '-'}
                                  </span>
                                  <span className="text-gray-500">
                                    {record.noHpCustomer || '-'}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400 italic">
                                -
                              </span>
                            )}
                          </td>
                          <td className="p-3 align-top whitespace-nowrap">
                            <div className="bg-white border border-gray-200 rounded p-1.5 shadow-sm flex flex-col gap-0.5 min-w-[85px]">
                              <div className="text-xs text-gray-500 flex justify-between items-center gap-2">
                                <span>In:</span>{' '}
                                <span className="text-gray-800 font-bold">
                                  {record.checkIn}
                                </span>
                              </div>
                              <div className="text-xs text-gray-500 flex justify-between items-center gap-2">
                                <span>Out:</span>{' '}
                                <span className="text-gray-800 font-bold">
                                  {record.checkOut || '-'}
                                </span>
                              </div>
                              <div className="text-xs text-blue-700 font-bold text-center border-t border-gray-100 pt-1 mt-1 bg-blue-50/50 rounded-b">
                                {record.durasi}
                              </div>
                            </div>
                          </td>

                          {/* Rescue */}
                          <td className="p-3 text-center border-l border-gray-100 align-top">
                            <span className="inline-block bg-orange-100 text-orange-800 font-bold px-2 py-1 rounded">
                              {record.rescueData || 0}
                            </span>
                          </td>
                          <td className="p-3 align-top text-xs space-y-1 min-w-[200px]">
                            <div className="grid grid-cols-2 gap-1 text-gray-600">
                              <div>
                                No Respon: <b>{record.rescueNoRespon || 0}</b>
                              </div>
                              <div>
                                Cancel: <b>{record.rescueCancel || 0}</b>
                              </div>
                              <div>
                                Diterima: <b>{record.rescueDiterima || 0}</b>
                              </div>
                              <div>
                                M. Kurir:{' '}
                                <b>{record.rescueMenungguKurir || 0}</b>
                              </div>
                              <div className="col-span-2">
                                No WA (-): <b>{record.rescueNoWa || 0}</b>
                              </div>
                            </div>
                            {record.rescueAlasanCancel &&
                              record.rescueAlasanCancel !== '-' && (
                                <div className="mt-1 bg-orange-50 p-1.5 rounded border border-orange-100 text-orange-800 italic">
                                  Alasan: {record.rescueAlasanCancel}
                                </div>
                              )}
                          </td>

                          {/* ODZ */}
                          <td className="p-3 text-center border-l border-gray-100 align-top">
                            <span className="inline-block bg-purple-100 text-purple-800 font-bold px-2 py-1 rounded">
                              {record.odzData || 0}
                            </span>
                          </td>
                          <td className="p-3 align-top text-xs space-y-1 min-w-[200px]">
                            <div className="grid grid-cols-1 gap-1 text-gray-600">
                              <div>
                                Bersedia:{' '}
                                <b className="text-green-600">
                                  {record.odzBersedia || 0}
                                </b>
                              </div>
                              <div>
                                Tdk Bersedia:{' '}
                                <b className="text-red-500">
                                  {record.odzTidakBersedia || 0}
                                </b>
                              </div>
                              <div>
                                No Respon: <b>{record.odzNoRespon || 0}</b>
                              </div>
                            </div>
                            {record.odzAlasanTidakMau &&
                              record.odzAlasanTidakMau !== '-' && (
                                <div className="mt-1 bg-purple-50 p-1.5 rounded border border-purple-100 text-purple-800 italic">
                                  Alasan: {record.odzAlasanTidakMau}
                                </div>
                              )}
                          </td>

                          {/* Catatan Akhir */}
                          <td className="p-3 align-top border-l border-gray-100">
                            <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded border border-gray-200 max-w-[200px] break-words whitespace-pre-wrap">
                              {record.catatan || '-'}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
