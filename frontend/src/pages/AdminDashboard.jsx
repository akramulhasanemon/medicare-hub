import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { dispatchRegistrationNotifications, isEmailAlreadyRegistered } from '../services/notificationService';
import {
  Users,
  UserCheck,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  Search,
  Filter,
  ShieldAlert,
  Stethoscope,
  AlertCircle,
  FileCheck,
  Building2,
  DollarSign,
  Pill,
  FlaskConical,
  Siren,
  ShoppingBag,
  Truck,
  Landmark,
  Trash2,
  UserPlus,
  Mail,
  Phone,
  ShieldCheck,
  BadgePercent,
  Droplet,
  MapPin,
  User,
  Printer,
  Eye,
  Receipt,
  CreditCard,
  Edit2,
  Edit3,
  X
} from 'lucide-react';

const AdminDashboard = ({ setActivePage }) => {
  const { user } = useAuth();
  const { isBn } = useLanguage();
  const {
    appointments,
    updateAppointmentStatus,
    deleteAppointment,
    bookAppointment,
    doctors,
    departments,
    addDoctor,
    updateDoctor,
    deleteDoctor,
    getNextDoctorCode,
    labEmployees,
    addLabEmployee,
    updateLabEmployee,
    deleteLabEmployee,
    getNextLabCode,
    accountsStaff,
    addAccountsStaff,
    updateAccountsStaff,
    deleteAccountsStaff,
    getNextAccountsCode,
    medicines,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    pharmacyOrders,
    updatePharmacyOrderStatus,
    deletePharmacyOrder,
    labTests,
    addLabTest,
    updateLabTest,
    deleteLabTest,
    labBookings,
    updateLabBookingStatus,
    deleteLabBooking,
    ambulanceRequests,
    requestAmbulance,
    updateAmbulanceStatus,
    deleteAmbulanceRequest,
    invoices,
    deleteInvoice
  } = useData();

  // Strict Access Control Guard - Only Admin allowed
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-rose-200 text-center space-y-4 shadow-xl">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {isBn ? 'অ্যাডমিন অনুমোদন প্রয়োজন' : 'Admin Clearance Required'}
          </h2>
          <p className="text-xs text-slate-500">
            {isBn
              ? 'এই কমান্ড সেন্টারটি শুধুমাত্র প্রধান অ্যাডমিনের জন্য সংরক্ষিত। আপনার বর্তমান অ্যাকাউন্ট রোল: '
              : 'This command center is restricted to the chief administrator. Your current role: '}
            <strong className="capitalize text-slate-800">{user?.role || (isBn ? 'অতিথি' : 'Guest')}</strong>
          </p>
          <button
            onClick={() => {
              if (user?.role === 'doctor') setActivePage('doctor-portal');
              else if (user?.role === 'lab_staff') setActivePage('lab-portal');
              else if (user?.role === 'accountant') setActivePage('accounts-portal');
              else if (user?.role === 'patient') setActivePage('patient-dashboard');
              else setActivePage('login');
            }}
            className="w-full bg-purple-700 hover:bg-purple-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
          >
            {isBn ? 'আপনার নির্ধারিত পোর্টালে যান' : 'Go to Your Designated Portal'}
          </button>
        </div>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState('appointments'); // 'appointments' | 'doctors' | 'pharmacy' | 'lab' | 'ambulance' | 'lab_employees' | 'accounts_section'
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');

  // Note editing state for an appointment
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [customNote, setCustomNote] = useState('');

  // Modals state
  const [isAddDoctorModalOpen, setIsAddDoctorModalOpen] = useState(false);
  const [isAddLabModalOpen, setIsAddLabModalOpen] = useState(false);
  const [isAddAccountsModalOpen, setIsAddAccountsModalOpen] = useState(false);
  const [isAddPatientModalOpen, setIsAddPatientModalOpen] = useState(false);

  // Sub-view toggles for Pharmacy and Lab
  const [pharmacySubTab, setPharmacySubTab] = useState('orders'); // 'orders' | 'inventory'
  const [labSubTab, setLabSubTab] = useState('bookings'); // 'bookings' | 'packages'

  // Modals for Editing Existing Records
  const [isEditDoctorModalOpen, setIsEditDoctorModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);

  const [isEditLabModalOpen, setIsEditLabModalOpen] = useState(false);
  const [editingLabStaff, setEditingLabStaff] = useState(null);

  const [isEditAccountsModalOpen, setIsEditAccountsModalOpen] = useState(false);
  const [editingAccountsStaff, setEditingAccountsStaff] = useState(null);

  const [isEditPatientModalOpen, setIsEditPatientModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);

  // Add Appointment Modal & Form
  const [isAddAppointmentModalOpen, setIsAddAppointmentModalOpen] = useState(false);
  const [appointmentForm, setAppointmentForm] = useState({
    patient_id: 'P01',
    patient_name: '',
    patient_phone: '',
    doctor_id: '',
    appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: '10:00 AM',
    symptoms: 'General Medical Consultation'
  });

  // Medicine Inventory Forms & Modals
  const [isAddMedicineModalOpen, setIsAddMedicineModalOpen] = useState(false);
  const [isEditMedicineModalOpen, setIsEditMedicineModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [medicineForm, setMedicineForm] = useState({
    name: '',
    category: 'General Medicine',
    form: 'Tablet (Box of 30)',
    price: 100,
    originalPrice: 120,
    manufacturer: 'Square Pharmaceuticals',
    prescriptionRequired: false,
    description: ''
  });

  // Diagnostic Test Package Forms & Modals
  const [isAddLabTestModalOpen, setIsAddLabTestModalOpen] = useState(false);
  const [isEditLabTestModalOpen, setIsEditLabTestModalOpen] = useState(false);
  const [editingLabTest, setEditingLabTest] = useState(null);
  const [labTestForm, setLabTestForm] = useState({
    title: '',
    category: 'Clinical Pathology',
    price: 800,
    originalPrice: 1000,
    testsIncluded: '',
    fastingRequired: 'No fasting required',
    reportDeliveryTime: 'Same Day (Express)',
    description: ''
  });

  // Ambulance Dispatch Modal & Form
  const [isAddAmbulanceModalOpen, setIsAddAmbulanceModalOpen] = useState(false);
  const [ambulanceForm, setAmbulanceForm] = useState({
    patient_name: '',
    phone: '',
    pickup_address: '',
    ambulance_type: 'AC ICU Life Support Ambulance'
  });

  // Accounts Section Audit & View State
  const [adminViewingReceipt, setAdminViewingReceipt] = useState(null);
  const [accountsFilterStaff, setAccountsFilterStaff] = useState('ALL');
  const [accountsSearchQuery, setAccountsSearchQuery] = useState('');

  // Patients Directory State across database & registered users
  const getRegisteredPatients = () => {
    const list = [
      {
        id: 1,
        patient_id: 'P01',
        name: 'John Doe',
        phone: '01811112233',
        email: 'patient@medicare.com',
        address: 'House 14, Road 5, Dhanmondi, Dhaka',
        blood_group: 'B+',
        gender: 'Male',
        created_at: '2026-11-20'
      },
      {
        id: 2,
        patient_id: 'P02',
        name: 'Tanvir Hassan',
        phone: '01712345678',
        email: 'tanvir@medicare.com',
        address: 'Mirpur-10, Dhaka',
        blood_group: 'A+',
        gender: 'Male',
        created_at: '2026-11-21'
      }
    ];

    try {
      const reg = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');
      reg.filter(u => u.role === 'patient' || !u.role || (u.patient_id && u.patient_id.startsWith('P'))).forEach(u => {
        const existingIdx = list.findIndex(p => p.patient_id?.toUpperCase() === u.patient_id?.toUpperCase());
        const patObj = {
          id: u.id || Date.now(),
          patient_id: u.patient_id || 'P03',
          name: u.name || 'Patient',
          phone: u.phone || '01700000000',
          email: u.email || 'patient@medicare.com',
          address: u.address || 'Dhaka, Bangladesh',
          blood_group: u.blood_group || 'O+',
          gender: u.gender || 'Male',
          created_at: u.created_at || '2026-11-22'
        };
        if (existingIdx >= 0) {
          list[existingIdx] = patObj;
        } else {
          list.push(patObj);
        }
      });
    } catch (e) {
      console.error(e);
    }

    return list;
  };

  const [patientsList, setPatientsList] = useState(() => getRegisteredPatients());
  const [patientSearchTerm, setPatientSearchTerm] = useState('');

  const getNextPatientCode = () => {
    let max = 0;
    patientsList.forEach(p => {
      const m = (p.patient_id || '').match(/^P(\d+)$/i);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > max) max = n;
      }
    });
    return `P${String(max + 1).padStart(2, '0')}`;
  };

  const [patientForm, setPatientForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: 'Dhaka, Bangladesh',
    blood_group: 'A+',
    gender: 'Male',
    password: '1234'
  });

  const handleAddPatientSubmit = (e) => {
    e.preventDefault();
    if (!patientForm.name) return;
    if (patientForm.email && isEmailAlreadyRegistered(patientForm.email)) {
      alert(isBn ? 'এই ইমেইল ঠিকানাটি ইতিমধ্যেই অন্য একটি অ্যাকাউন্টে ব্যবহৃত হয়েছে! অনুগ্রহ করে নতুন ইমেইল দিন।' : 'This email address is already registered with another account! Please use a unique email.');
      return;
    }
    const nextCode = getNextPatientCode();
    const newPatient = {
      id: Date.now(),
      patient_id: nextCode,
      name: patientForm.name,
      email: patientForm.email || `${nextCode.toLowerCase()}@medicare.com`,
      phone: patientForm.phone || '01700000000',
      address: patientForm.address || 'Dhaka, Bangladesh',
      blood_group: patientForm.blood_group || 'O+',
      gender: patientForm.gender || 'Male',
      created_at: new Date().toISOString().split('T')[0],
      role: 'patient',
      password: patientForm.password || '1234'
    };

    const updated = [newPatient, ...patientsList];
    setPatientsList(updated);

    const registered = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');
    registered.push(newPatient);
    localStorage.setItem('medicare_registered_users', JSON.stringify(registered));

    // Dispatch SMS and Email for the newly created patient
    dispatchRegistrationNotifications(newPatient);

    setIsAddPatientModalOpen(false);
    setPatientForm({
      name: '',
      email: '',
      phone: '',
      address: 'Dhaka, Bangladesh',
      blood_group: 'A+',
      gender: 'Male',
      password: '1234'
    });
  };

  const handleDeletePatient = (patientId) => {
    if (window.confirm(`Are you sure you want to delete patient ${patientId}?`)) {
      setPatientsList(prev => prev.filter(p => p.patient_id !== patientId));
      const registered = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');
      const filtered = registered.filter(u => u.patient_id !== patientId);
      localStorage.setItem('medicare_registered_users', JSON.stringify(filtered));
    }
  };

  const filteredPatientsList = patientsList.filter(p => {
    if (!patientSearchTerm.trim()) return true;
    const q = patientSearchTerm.trim().toLowerCase();
    return (
      (p.patient_id && p.patient_id.toLowerCase().includes(q)) ||
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.phone && p.phone.includes(q)) ||
      (p.blood_group && p.blood_group.toLowerCase().includes(q)) ||
      (p.address && p.address.toLowerCase().includes(q))
    );
  });

  // Default Gender-Aware Avatars (used when Admin leaves image optional/blank)
  const DEFAULT_AVATARS = {
    doctor: {
      Male: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80',
      Female: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80'
    },
    lab: {
      Male: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80',
      Female: 'https://images.unsplash.com/photo-1594824813512-32b0c34a2618?auto=format&fit=crop&w=600&q=80'
    },
    accounts: {
      Male: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
      Female: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80'
    }
  };

  const resolveAvatar = (roleType, gender, customUrl) => {
    const trimmed = String(customUrl || '').trim();
    if (trimmed) return trimmed;
    const g = gender === 'Female' ? 'Female' : 'Male';
    return DEFAULT_AVATARS[roleType]?.[g] || DEFAULT_AVATARS.doctor[g];
  };

  const handleAvatarFileUpload = (e, setter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(prev => ({ ...prev, image_url: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Forms
  const [doctorForm, setDoctorForm] = useState({
    name: '',
    specialty: '',
    gender: 'Male',
    phone: '',
    address: '',
    department_id: 1,
    qualification: '',
    experience_years: 5,
    consultation_fee: 800,
    available_days: 'Sat, Mon, Wed',
    available_time: '05:00 PM - 09:00 PM',
    bio: '',
    image_url: '',
    email: '',
    password: '1234'
  });

  const [labForm, setLabForm] = useState({
    name: '',
    gender: 'Male',
    email: '',
    phone: '',
    address: '',
    specialization: 'Pathologist & Lab Technologist',
    department: 'Pathology & Diagnostic Lab',
    image_url: '',
    password: '1234'
  });

  const [accountsForm, setAccountsForm] = useState({
    name: '',
    gender: 'Male',
    email: '',
    phone: '',
    address: '',
    designation: 'Accounts & Billing Officer',
    section: 'Hospital Billing & Cash Counter',
    image_url: '',
    password: '1234'
  });

  // Calculate Metrics
  const totalAppointments = appointments.length;
  const pendingAppointments = appointments.filter(a => a.status === 'pending');
  const confirmedAppointments = appointments.filter(a => a.status === 'confirmed');

  const totalPharmacySales = pharmacyOrders.reduce((sum, o) => sum + (o.total_amount || o.totalAmount || 0), 0);
  const totalLabRevenue = labBookings.reduce((sum, l) => sum + (l.price || 0), 0);
  const totalDoctorRevenue = appointments
    .filter(a => a.status === 'confirmed' || a.status === 'completed')
    .reduce((sum, a) => {
      const doc = doctors.find(d => d.id === a.doctor_id);
      return sum + (doc ? Number(doc.consultation_fee) : 500);
    }, 0);

  const grandRevenue = totalDoctorRevenue + totalPharmacySales + totalLabRevenue;

  // Accounts Section Financial Intelligence (কার আইডি থেকে কত টাকা আসলো এবং মোট কত টাকা)
  const allInvoices = invoices || [];
  const grandAccountsRevenue = allInvoices.reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0);

  // Group by Cashier Staff ID (Staff Collection Audit)
  const staffCollectionList = (accountsStaff || []).map(staff => {
    const code = (staff.account_code || `A${staff.id}`).toUpperCase();
    const staffInvoices = allInvoices.filter(inv => {
      const invCashier = (inv.cashier_code || '').toUpperCase();
      const invName = (inv.cashier_name || '').toLowerCase();
      return invCashier === code || (staff.name && invName === staff.name.toLowerCase());
    });
    const totalCollected = staffInvoices.reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0);
    const cashTotal = staffInvoices.filter(i => /cash/i.test(i.payment_method || '')).reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0);
    const digitalTotal = totalCollected - cashTotal;
    return {
      ...staff,
      code,
      totalCollected,
      invoiceCount: staffInvoices.length,
      cashTotal,
      digitalTotal,
      invoices: staffInvoices
    };
  });

  allInvoices.forEach(inv => {
    const code = (inv.cashier_code || 'A101').toUpperCase();
    if (!staffCollectionList.some(s => s.code === code)) {
      const staffInvoices = allInvoices.filter(i => (i.cashier_code || '').toUpperCase() === code);
      const total = staffInvoices.reduce((sum, i) => sum + (Number(i.total_amount) || 0), 0);
      staffCollectionList.push({
        id: code,
        code,
        name: inv.cashier_name || 'Accounts Cashier',
        designation: 'Counter Billing Officer',
        section: 'OPD Billing Counter',
        phone: '01700000000',
        email: `${code.toLowerCase()}@medicare.com`,
        totalCollected: total,
        invoiceCount: staffInvoices.length,
        cashTotal: staffInvoices.filter(i => /cash/i.test(i.payment_method || '')).reduce((sum, i) => sum + (Number(i.total_amount) || 0), 0),
        digitalTotal: total - staffInvoices.filter(i => /cash/i.test(i.payment_method || '')).reduce((sum, i) => sum + (Number(i.total_amount) || 0), 0),
        invoices: staffInvoices
      });
    }
  });

  // Group by Patient ID (রোগী আইডি অনুযায়ী আদায়কৃত টাকা)
  const patientPaymentsMap = {};
  allInvoices.forEach(inv => {
    const pId = (inv.patient_id || 'P01').toUpperCase();
    if (!patientPaymentsMap[pId]) {
      patientPaymentsMap[pId] = {
        patient_id: pId,
        patient_name: inv.patient_name || 'Patient',
        patient_phone: inv.patient_phone || '',
        totalPaid: 0,
        invoiceCount: 0,
        invoices: []
      };
    }
    patientPaymentsMap[pId].totalPaid += (Number(inv.total_amount) || 0);
    patientPaymentsMap[pId].invoiceCount += 1;
    patientPaymentsMap[pId].invoices.push(inv);
  });
  const patientPaymentsList = Object.values(patientPaymentsMap);

  // Filtered invoices for ledger table
  const filteredAccountsInvoices = allInvoices.filter(inv => {
    const q = accountsSearchQuery.trim().toUpperCase();
    const matchesFilter = accountsFilterStaff === 'ALL' || (inv.cashier_code && inv.cashier_code.toUpperCase() === accountsFilterStaff.toUpperCase());
    if (!matchesFilter) return false;
    if (!q) return true;
    return (
      (inv.invoice_code && inv.invoice_code.toUpperCase().includes(q)) ||
      (inv.cashier_code && inv.cashier_code.toUpperCase().includes(q)) ||
      (inv.cashier_name && inv.cashier_name.toUpperCase().includes(q)) ||
      (inv.patient_id && inv.patient_id.toUpperCase().includes(q)) ||
      (inv.patient_name && inv.patient_name.toUpperCase().includes(q)) ||
      (inv.payment_method && inv.payment_method.toUpperCase().includes(q))
    );
  });

  // Filtered Appointments
  const filteredAppointments = appointments.filter(app => {
    const matchStatus = filterStatus === 'all' || app.status === filterStatus;
    const matchSearch = searchTerm.trim() === '' ||
      app.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.doctor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.patient_phone.includes(searchTerm) ||
      String(app.id).includes(searchTerm);
    return matchStatus && matchSearch;
  });

  const handleStatusChange = (id, newStatus) => {
    let note = '';
    if (newStatus === 'confirmed') note = 'Slot confirmed. Room 304. Please visit 15 mins prior to time.';
    if (newStatus === 'cancelled') note = 'Sorry, doctor is unavailable at this slot.';
    if (newStatus === 'completed') note = 'Consultation successfully completed.';
    updateAppointmentStatus(id, newStatus, note);
  };

  const handleSaveNote = (id) => {
    const app = appointments.find(a => a.id === id);
    if (app) {
      updateAppointmentStatus(id, app.status, customNote);
    }
    setEditingNoteId(null);
    setCustomNote('');
  };

  const handleAddDoctorSubmit = (e) => {
    e.preventDefault();
    if (!doctorForm.name || !doctorForm.specialty) return;
    const res = addDoctor({
      ...doctorForm,
      image_url: resolveAvatar('doctor', doctorForm.gender, doctorForm.image_url)
    });
    if (res && res.success === false) {
      alert(isBn ? 'এই ইমেইল ঠিকানাটি ইতিমধ্যেই অন্য একটি অ্যাকাউন্টে ব্যবহৃত হয়েছে! অনুগ্রহ করে নতুন ইমেইল দিন।' : res.message);
      return;
    }
    setIsAddDoctorModalOpen(false);
    setDoctorForm({
      name: '',
      specialty: '',
      gender: 'Male',
      phone: '',
      address: '',
      department_id: 1,
      qualification: '',
      experience_years: 5,
      consultation_fee: 800,
      available_days: 'Sat, Mon, Wed',
      available_time: '05:00 PM - 09:00 PM',
      bio: '',
      image_url: '',
      email: '',
      password: '1234'
    });
  };

  const handleAddLabSubmit = (e) => {
    e.preventDefault();
    if (!labForm.name) return;
    const res = addLabEmployee({
      ...labForm,
      image_url: resolveAvatar('lab', labForm.gender, labForm.image_url)
    });
    if (res && res.success === false) {
      alert(isBn ? 'এই ইমেইল ঠিকানাটি ইতিমধ্যেই অন্য একটি অ্যাকাউন্টে ব্যবহৃত হয়েছে! অনুগ্রহ করে নতুন ইমেইল দিন।' : res.message);
      return;
    }
    setIsAddLabModalOpen(false);
    setLabForm({
      name: '',
      gender: 'Male',
      email: '',
      phone: '',
      address: '',
      specialization: 'Pathologist & Lab Technologist',
      department: 'Pathology & Diagnostic Lab',
      image_url: '',
      password: '1234'
    });
  };

  const handleAddAccountsSubmit = (e) => {
    e.preventDefault();
    if (!accountsForm.name) return;
    const res = addAccountsStaff({
      ...accountsForm,
      image_url: resolveAvatar('accounts', accountsForm.gender, accountsForm.image_url)
    });
    if (res && res.success === false) {
      alert(isBn ? 'এই ইমেইল ঠিকানাটি ইতিমধ্যেই অন্য একটি অ্যাকাউন্টে ব্যবহৃত হয়েছে! অনুগ্রহ করে নতুন ইমেইল দিন।' : res.message);
      return;
    }
    setIsAddAccountsModalOpen(false);
    setAccountsForm({
      name: '',
      gender: 'Male',
      email: '',
      phone: '',
      address: '',
      designation: 'Accounts & Billing Officer',
      section: 'Hospital Billing & Cash Counter',
      image_url: '',
      password: '1234'
    });
  };

  // Submit Handlers for Updates & Direct Admin Additions
  const handleUpdateDoctorSubmit = (e) => {
    e.preventDefault();
    if (!editingDoctor) return;
    updateDoctor(editingDoctor.id, editingDoctor);
    setIsEditDoctorModalOpen(false);
    setEditingDoctor(null);
  };

  const handleUpdateLabSubmit = (e) => {
    e.preventDefault();
    if (!editingLabStaff) return;
    updateLabEmployee(editingLabStaff.id, editingLabStaff);
    setIsEditLabModalOpen(false);
    setEditingLabStaff(null);
  };

  const handleUpdateAccountsSubmit = (e) => {
    e.preventDefault();
    if (!editingAccountsStaff) return;
    updateAccountsStaff(editingAccountsStaff.id, editingAccountsStaff);
    setIsEditAccountsModalOpen(false);
    setEditingAccountsStaff(null);
  };

  const handleUpdatePatientSubmit = (e) => {
    e.preventDefault();
    if (!editingPatient) return;
    setPatientsList(prev => prev.map(p => p.patient_id === editingPatient.patient_id ? { ...p, ...editingPatient } : p));
    try {
      const registered = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');
      const updatedReg = registered.map(u => u.patient_id === editingPatient.patient_id ? { ...u, ...editingPatient } : u);
      localStorage.setItem('medicare_registered_users', JSON.stringify(updatedReg));
    } catch (err) {
      console.error(err);
    }
    setIsEditPatientModalOpen(false);
    setEditingPatient(null);
  };

  const handleScheduleAppointmentSubmit = async (e) => {
    e.preventDefault();
    if (!appointmentForm.doctor_id) return;
    const selectedDoc = doctors.find(d => String(d.id) === String(appointmentForm.doctor_id) || String(d.doctor_code) === String(appointmentForm.doctor_id));
    await bookAppointment({
      ...appointmentForm,
      doctor_id: selectedDoc ? selectedDoc.id : appointmentForm.doctor_id,
      doctor_name: selectedDoc ? selectedDoc.name : 'Specialist Doctor',
      doctor_specialty: selectedDoc ? selectedDoc.specialty : 'General Medicine'
    });
    setIsAddAppointmentModalOpen(false);
    setAppointmentForm({
      patient_id: 'P01',
      patient_name: '',
      patient_phone: '',
      doctor_id: '',
      appointment_date: new Date().toISOString().split('T')[0],
      appointment_time: '10:00 AM',
      symptoms: 'General Medical Consultation'
    });
  };

  const handleAddMedicineSubmit = (e) => {
    e.preventDefault();
    if (!medicineForm.name) return;
    addMedicine(medicineForm);
    setIsAddMedicineModalOpen(false);
    setMedicineForm({
      name: '',
      category: 'General Medicine',
      form: 'Tablet (Box of 30)',
      price: 100,
      originalPrice: 120,
      manufacturer: 'Square Pharmaceuticals',
      prescriptionRequired: false,
      description: ''
    });
  };

  const handleUpdateMedicineSubmit = (e) => {
    e.preventDefault();
    if (!editingMedicine) return;
    updateMedicine(editingMedicine.id, editingMedicine);
    setIsEditMedicineModalOpen(false);
    setEditingMedicine(null);
  };

  const handleAddLabTestSubmit = (e) => {
    e.preventDefault();
    if (!labTestForm.title) return;
    addLabTest(labTestForm);
    setIsAddLabTestModalOpen(false);
    setLabTestForm({
      title: '',
      category: 'Clinical Pathology',
      price: 800,
      originalPrice: 1000,
      testsIncluded: '',
      fastingRequired: 'No fasting required',
      reportDeliveryTime: 'Same Day (Express)',
      description: ''
    });
  };

  const handleUpdateLabTestSubmit = (e) => {
    e.preventDefault();
    if (!editingLabTest) return;
    updateLabTest(editingLabTest.id, editingLabTest);
    setIsEditLabTestModalOpen(false);
    setEditingLabTest(null);
  };

  const handleAddAmbulanceSubmit = (e) => {
    e.preventDefault();
    if (!ambulanceForm.patient_name || !ambulanceForm.pickup_address) return;
    requestAmbulance(ambulanceForm);
    setIsAddAmbulanceModalOpen(false);
    setAmbulanceForm({
      patient_name: '',
      phone: '',
      pickup_address: '',
      ambulance_type: 'AC ICU Life Support Ambulance'
    });
  };

  return (
    <div className="py-10 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        {/* Admin Header */}
        <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {isBn ? 'ক্লিনিক প্রশাসন' : 'Clinic Administration'}
              </span>
              <span className="text-xs text-slate-400">
                {isBn ? 'লাইভ হাসপাতাল ও স্টাফ ম্যানেজমেন্ট' : 'Live Hospital & Staff Management'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {isBn ? 'মেডিকেয়ার কমান্ড সেন্টার' : 'MediCare Command Center'}
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm">
              {isBn
                ? 'ডাক্তার অ্যাপয়েন্টমেন্ট, স্টাফ অ্যাকাউন্ট (D101, L101, A101), ল্যাব টেস্ট এবং হাসপাতাল ফার্মেসির রিয়েল-টাইম মনিটরিং।'
                : 'Real-time monitoring for doctor appointments, staff accounts (D101, L101, A101), lab tests, and hospital pharmacy.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => setIsAddDoctorModalOpen(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-purple-600/30 transition-all text-xs"
            >
              <Plus className="w-3.5 h-3.5" /> {isBn ? 'ডাক্তার যোগ করুন' : 'Add Doctor'} ({getNextDoctorCode()})
            </button>
            <button
              onClick={() => setIsAddLabModalOpen(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 transition-all text-xs"
            >
              <Plus className="w-3.5 h-3.5" /> {isBn ? 'ল্যাব স্টাফ যোগ করুন' : 'Add Lab Staff'} ({getNextLabCode()})
            </button>
            <button
              onClick={() => setIsAddAccountsModalOpen(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-600/30 transition-all text-xs"
            >
              <Plus className="w-3.5 h-3.5" /> {isBn ? 'অ্যাকাউন্টস কর্মী যোগ' : 'Add Account Employee'} ({getNextAccountsCode()})
            </button>
            <button
              onClick={() => setIsAddPatientModalOpen(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-cyan-600/30 transition-all text-xs"
            >
              <UserPlus className="w-3.5 h-3.5" /> {isBn ? 'রোগী যোগ করুন' : 'Add Patient'} ({getNextPatientCode()})
            </button>
          </div>
        </div>

        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">{isBn ? 'অ্যাপয়েন্টমেন্ট' : 'Appointments'}</span>
              <Calendar className="w-4 h-4 text-cyan-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{totalAppointments}</div>
            <div className="text-[11px] text-amber-600 font-semibold mt-1">
              {pendingAppointments.length} {isBn ? 'টি অপেক্ষমাণ' : 'pending review'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">{isBn ? 'রোগী (P01+)' : 'Patients (P01+)'}</span>
              <Users className="w-4 h-4 text-cyan-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{patientsList.length}</div>
            <div className="text-[11px] text-cyan-600 font-semibold mt-1">
              {isBn ? 'নিবন্ধিত রোগী' : 'Registered Patients'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">{isBn ? 'ডাক্তার (D101+)' : 'Doctors (D101+)'}</span>
              <Stethoscope className="w-4 h-4 text-purple-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{doctors.length}</div>
            <div className="text-[11px] text-purple-600 font-semibold mt-1">
              {isBn ? 'সক্রিয় বিশেষজ্ঞ' : 'Active Specialists'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">{isBn ? 'ল্যাব স্টাফ (L101+)' : 'Lab Staff (L101+)'}</span>
              <FlaskConical className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{labEmployees.length}</div>
            <div className="text-[11px] text-blue-600 font-semibold mt-1">
              {isBn ? 'টেকনিশিয়ান ও প্যাথলজিস্ট' : 'Technicians & Pathologists'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">{isBn ? 'হিসাব বিভাগ (A101+)' : 'Accounts (A101+)'}</span>
              <Landmark className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{accountsStaff.length}</div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-1">
              {isBn ? 'ফাইন্যান্স ও বিলিং' : 'Finance & Billing'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">{isBn ? 'মোট আয়' : 'Total Revenue'}</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">৳ {grandRevenue.toLocaleString()}</div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-1">
              {isBn ? 'লাইভ সমন্বিত বিলিং' : 'Live Combined Billing'}
            </div>
          </div>
        </div>

        {/* GLOBAL UNIVERSAL SEARCH SYSTEM (Search anyone by ID, Name, Phone, or Email) */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0">
                <Search className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  {isBn ? 'ইউনিভার্সাল সার্চ (আইডি বা নাম দিয়ে সবাইকে খুঁজুন)' : 'Universal Hospital Search (Search Everyone by ID or Name)'}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {isBn
                    ? 'যেকোনো রোগী (P01+), ডাক্তার (D101+), ল্যাব কর্মী (L101+), অ্যাকাউন্টস (A101+), অ্যাপয়েন্টমেন্ট বা ভাউচার একসাথে খুঁজুন।'
                    : 'Instantly find any Patient (P01+), Doctor (D101+), Lab Staff (L101+), Accounts Officer (A101+), Appointment, Lab Test, or Voucher.'}
                </p>
              </div>
            </div>

            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                placeholder={isBn ? 'আইডি, নাম, মোবাইল নম্বর বা ইমেইল লিখুন (যেমন: P01, D101, Akramul)...' : 'Search by ID, Name, Phone, or Email (e.g. P01, D101, John)...'}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all"
              />
              {globalSearchQuery && (
                <button
                  type="button"
                  onClick={() => setGlobalSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-600 p-1"
                  title={isBn ? 'ক্লিয়ার করুন' : 'Clear search'}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Global Search Results Dropdown / Panel */}
          {globalSearchQuery.trim() !== '' && (() => {
            const q = globalSearchQuery.trim().toLowerCase();
            const results = [];

            // 1. Patients
            patientsList.forEach(p => {
              const pid = String(p.patient_id || '').toLowerCase();
              if (
                pid.includes(q) ||
                String(p.name || '').toLowerCase().includes(q) ||
                String(p.phone || '').toLowerCase().includes(q) ||
                String(p.email || '').toLowerCase().includes(q)
              ) {
                results.push({
                  key: `pat-${p.patient_id || p.id}`,
                  badge: isBn ? 'রোগী' : 'Patient',
                  badgeClass: 'bg-cyan-100 text-cyan-800 border-cyan-200',
                  code: p.patient_id || `P${p.id}`,
                  title: p.name,
                  subtitle: `${p.phone || 'N/A'} • ${p.email || 'No email'} • ${p.blood_group || 'O+'}`,
                  targetTab: 'patients'
                });
              }
            });

            // 2. Doctors
            doctors.forEach(d => {
              const dcode = String(d.doctor_code || `D${d.id}`).toLowerCase();
              if (
                dcode.includes(q) ||
                String(d.name || '').toLowerCase().includes(q) ||
                String(d.specialty || '').toLowerCase().includes(q) ||
                String(d.phone || '').toLowerCase().includes(q)
              ) {
                results.push({
                  key: `doc-${d.id}`,
                  badge: isBn ? 'ডাক্তার' : 'Doctor',
                  badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
                  code: d.doctor_code || `D${d.id}`,
                  title: d.name,
                  subtitle: `${d.specialty || ''} • ৳${d.consultation_fee || 0} • ${d.phone || ''}`,
                  targetTab: 'doctors'
                });
              }
            });

            // 3. Lab Employees
            labEmployees.forEach(l => {
              const lcode = String(l.employee_code || `L${l.id}`).toLowerCase();
              if (
                lcode.includes(q) ||
                String(l.name || '').toLowerCase().includes(q) ||
                String(l.department || '').toLowerCase().includes(q) ||
                String(l.phone || '').toLowerCase().includes(q)
              ) {
                results.push({
                  key: `labemp-${l.id}`,
                  badge: isBn ? 'ল্যাব কর্মী' : 'Lab Staff',
                  badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
                  code: l.employee_code || `L${l.id}`,
                  title: l.name,
                  subtitle: `${l.designation || l.department || 'Lab'} • ${l.phone || ''}`,
                  targetTab: 'lab_employees'
                });
              }
            });

            // 4. Accounts Staff
            accountsStaff.forEach(a => {
              const acode = String(a.account_code || `A${a.id}`).toLowerCase();
              if (
                acode.includes(q) ||
                String(a.name || '').toLowerCase().includes(q) ||
                String(a.designation || '').toLowerCase().includes(q) ||
                String(a.phone || '').toLowerCase().includes(q)
              ) {
                results.push({
                  key: `acc-${a.id}`,
                  badge: isBn ? 'অ্যাকাউন্টস' : 'Accounts',
                  badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                  code: a.account_code || `A${a.id}`,
                  title: a.name,
                  subtitle: `${a.designation || 'Accounts'} • ${a.phone || ''}`,
                  targetTab: 'account_employees'
                });
              }
            });

            // 5. Appointments
            appointments.forEach(app => {
              if (
                String(app.id || '').toLowerCase().includes(q) ||
                String(app.patient_name || '').toLowerCase().includes(q) ||
                String(app.patient_phone || '').toLowerCase().includes(q) ||
                String(app.doctor_name || '').toLowerCase().includes(q)
              ) {
                results.push({
                  key: `app-${app.id}`,
                  badge: isBn ? 'অ্যাপয়েন্টমেন্ট' : 'Appointment',
                  badgeClass: 'bg-slate-200 text-slate-800 border-slate-300',
                  code: `#${app.id}`,
                  title: `${app.patient_name} → ${app.doctor_name}`,
                  subtitle: `${app.appointment_date} (${app.appointment_time}) • ${app.status}`,
                  targetTab: 'appointments'
                });
              }
            });

            // 6. Lab Bookings
            labBookings.forEach(b => {
              if (
                String(b.id || '').toLowerCase().includes(q) ||
                String(b.test_number || '').toLowerCase().includes(q) ||
                String(b.patient_id || '').toLowerCase().includes(q) ||
                String(b.patient_name || '').toLowerCase().includes(q) ||
                String(b.package_name || '').toLowerCase().includes(q)
              ) {
                results.push({
                  key: `labb-${b.id}`,
                  badge: isBn ? 'ল্যাব টেস্ট' : 'Lab Test',
                  badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
                  code: b.test_number ? `#${b.test_number}` : b.id,
                  title: `${b.package_name || 'Lab Test'} (${b.patient_name})`,
                  subtitle: `PID: ${b.patient_id || 'N/A'} • ৳${b.price} • ${b.status}`,
                  targetTab: 'lab'
                });
              }
            });

            // 7. Invoices / Vouchers
            allInvoices.forEach(inv => {
              if (
                String(inv.invoice_code || '').toLowerCase().includes(q) ||
                String(inv.patient_id || '').toLowerCase().includes(q) ||
                String(inv.patient_name || '').toLowerCase().includes(q) ||
                String(inv.cashier_code || '').toLowerCase().includes(q)
              ) {
                results.push({
                  key: `inv-${inv.invoice_code || inv.id}`,
                  badge: isBn ? 'ভাউচার' : 'Voucher',
                  badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
                  code: inv.invoice_code,
                  title: `${inv.patient_name} (${inv.patient_id || 'P01'})`,
                  subtitle: `৳${Number(inv.total_amount || 0).toLocaleString()} • Cashier: ${inv.cashier_code || 'A101'}`,
                  targetTab: 'accounts_section'
                });
              }
            });

            return (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                  <span>
                    {isBn
                      ? `মোট ${results.length}টি ফলাফল পাওয়া গেছে`
                      : `Found ${results.length} matching record(s) across all departments`}
                  </span>
                </div>

                {results.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    {isBn ? `"${globalSearchQuery}" এর জন্য কোনো তথ্য পাওয়া যায়নি।` : `No records found matching "${globalSearchQuery}".`}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
                    {results.slice(0, 30).map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.targetTab);
                        }}
                        className="p-3 rounded-2xl bg-slate-50 hover:bg-cyan-50/60 border border-slate-200 hover:border-cyan-300 text-left transition-all flex items-start justify-between gap-2.5 group"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${item.badgeClass}`}>
                              {item.badge}
                            </span>
                            <span className="font-mono font-black text-[11px] text-slate-800 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                              {item.code}
                            </span>
                          </div>
                          <div className="font-bold text-xs text-slate-900 truncate group-hover:text-cyan-800">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {item.subtitle}
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-cyan-600 shrink-0 mt-1">
                          {isBn ? 'দেখুন →' : 'View →'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Sidebar + Main Content Layout */}
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* Left Navigation Sidebar */}
          <aside className="w-full lg:w-64 xl:w-72 shrink-0 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-3 lg:sticky lg:top-24 space-y-4">
            <div>
              <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {isBn ? 'ক্লিনিক্যাল ও অপারেশনস' : 'Clinical & Operations'}
              </p>
              <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
                {[
                  { id: 'appointments', label: isBn ? 'অ্যাপয়েন্টমেন্ট' : 'Appointments', count: appointments.length, icon: Calendar, activeClass: 'bg-slate-900 text-white shadow-md', badgeActive: 'bg-white/20 text-white', badgeInactive: 'bg-slate-100 text-slate-600' },
                  { id: 'patients', label: isBn ? 'রোগী তালিকা' : 'Patients', count: patientsList.length, icon: Users, activeClass: 'bg-cyan-700 text-white shadow-md shadow-cyan-700/20', badgeActive: 'bg-white/20 text-white', badgeInactive: 'bg-cyan-50 text-cyan-700' },
                  { id: 'pharmacy', label: isBn ? 'ফার্মেসি অর্ডার' : 'Pharmacy Orders', count: pharmacyOrders.length, icon: Pill, activeClass: 'bg-emerald-700 text-white shadow-md', badgeActive: 'bg-white/20 text-white', badgeInactive: 'bg-emerald-50 text-emerald-700' },
                  { id: 'lab', label: isBn ? 'ল্যাব টেস্ট' : 'Lab Tests', count: labBookings.length, icon: FlaskConical, activeClass: 'bg-blue-700 text-white shadow-md', badgeActive: 'bg-white/20 text-white', badgeInactive: 'bg-blue-50 text-blue-700' },
                  { id: 'ambulance', label: isBn ? 'অ্যাম্বুলেন্স SOS' : 'Ambulance SOS', count: ambulanceRequests.length, icon: Siren, activeClass: 'bg-rose-700 text-white shadow-md', badgeActive: 'bg-white/20 text-white', badgeInactive: 'bg-rose-50 text-rose-700' },
                  { id: 'doctors', label: isBn ? 'ডাক্তার তালিকা' : 'Doctors Roster', count: doctors.length, icon: Stethoscope, activeClass: 'bg-purple-800 text-white shadow-md', badgeActive: 'bg-white/20 text-white', badgeInactive: 'bg-purple-50 text-purple-700' },
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left ${
                        isActive ? item.activeClass : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        isActive ? item.badgeActive : item.badgeInactive
                      }`}>
                        {item.count}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {isBn ? 'স্টাফ ও ফাইন্যান্স' : 'Staff & Finance'}
              </p>
              <nav className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
                {[
                  { id: 'lab_employees', label: isBn ? 'ল্যাব কর্মী' : 'Lab Employees', count: labEmployees.length, icon: FlaskConical, activeClass: 'bg-cyan-700 text-white shadow-md', badgeActive: 'bg-white/20 text-white', badgeInactive: 'bg-cyan-50 text-cyan-700' },
                  { id: 'accounts_section', label: isBn ? 'হিসাব ও বিলিং' : 'Accounts & Billing', count: allInvoices.length, icon: DollarSign, activeClass: 'bg-emerald-800 text-white shadow-md', badgeActive: 'bg-white/20 text-white', badgeInactive: 'bg-emerald-50 text-emerald-700' },
                  { id: 'account_employees', label: isBn ? 'অ্যাকাউন্টস কর্মী' : 'Account Employees', count: accountsStaff.length, icon: Landmark, activeClass: 'bg-emerald-700 text-white shadow-md', badgeActive: 'bg-white/20 text-white', badgeInactive: 'bg-emerald-50 text-emerald-700' },
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left ${
                        isActive ? item.activeClass : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        isActive ? item.badgeActive : item.badgeInactive
                      }`}>
                        {item.count}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Main Tab Content Area */}
          <div className="flex-1 min-w-0 w-full space-y-6">

        {/* TAB 1: Appointments Management */}
        {activeTab === 'appointments' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden space-y-4">

            {/* Filter, Search Bar & Add Appointment Action */}
            <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by patient name, phone, or doctor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setIsAddAppointmentModalOpen(true)}
                  className="flex items-center gap-1.5 bg-cyan-700 hover:bg-cyan-800 text-white font-bold px-3.5 py-2 rounded-xl text-xs shadow-sm transition-all shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Book Appointment
                </button>

                {/* Status filter buttons */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(status => (
                    <button
                      key={status}
                      onClick={() => setFilterStatus(status)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize whitespace-nowrap transition-all ${filterStatus === status
                        ? 'bg-cyan-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                    <th className="py-3 px-4">ID & Patient</th>
                    <th className="py-3 px-4">Doctor & Specialty</th>
                    <th className="py-3 px-4">Date & Slot</th>
                    <th className="py-3 px-4">Symptoms / Clinic Notice</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredAppointments.length > 0 ? (
                    filteredAppointments.map(app => (
                      <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="text-[10px] text-slate-400 font-mono">#{app.id}</span>
                            <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-cyan-50 text-cyan-700 border border-cyan-200">
                              ID: {app.patient_code || (typeof app.patient_id === 'string' && app.patient_id.startsWith('P') ? app.patient_id : 'P01')}
                            </span>
                          </div>
                          <span className="font-bold text-slate-900 block text-sm">{app.patient_name}</span>
                          <span className="text-slate-500 text-[11px]">{app.patient_phone}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-bold text-slate-800 block">{app.doctor_name}</span>
                          <span className="text-cyan-600 font-semibold text-[11px]">{app.doctor_specialty}</span>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="font-bold text-slate-800 block">{app.appointment_date}</span>
                          <span className="text-slate-500 text-[11px]">{app.appointment_time}</span>
                        </td>
                        <td className="py-4 px-4 max-w-xs">
                          {app.symptoms && (
                            <p className="text-slate-600 truncate mb-1" title={app.symptoms}>
                              <span className="font-semibold text-slate-800">Symp:</span> {app.symptoms}
                            </p>
                          )}
                          {editingNoteId === app.id ? (
                            <div className="flex gap-1.5 mt-1">
                              <input
                                type="text"
                                value={customNote}
                                onChange={(e) => setCustomNote(e.target.value)}
                                placeholder="Add instruction/room..."
                                className="border border-slate-300 rounded px-2 py-0.5 text-[11px] w-full"
                              />
                              <button
                                onClick={() => handleSaveNote(app.id)}
                                className="bg-cyan-600 text-white px-2 py-0.5 rounded text-[10px] font-bold"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-[11px]">
                              <span className="text-cyan-700 font-medium italic truncate">
                                {app.admin_notes || 'No instructions added'}
                              </span>
                              <button
                                onClick={() => { setEditingNoteId(app.id); setCustomNote(app.admin_notes || ''); }}
                                className="text-cyan-600 hover:underline text-[10px] font-bold shrink-0"
                              >
                                Edit
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${app.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                            app.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                              app.status === 'cancelled' ? 'bg-rose-100 text-rose-800' :
                                'bg-amber-100 text-amber-800'
                            }`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {app.status !== 'confirmed' && (
                              <button
                                onClick={() => handleStatusChange(app.id, 'confirmed')}
                                className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg border border-emerald-200 transition-colors"
                              >
                                Confirm
                              </button>
                            )}
                            {app.status !== 'completed' && (
                              <button
                                onClick={() => handleStatusChange(app.id, 'completed')}
                                className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg border border-blue-200 transition-colors"
                              >
                                Complete
                              </button>
                            )}
                            {app.status !== 'cancelled' && (
                              <button
                                onClick={() => handleStatusChange(app.id, 'cancelled')}
                                className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg border border-rose-200 transition-colors"
                              >
                                Cancel
                              </button>
                            )}
                            <button
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to delete appointment #${app.id}?`)) {
                                  deleteAppointment(app.id);
                                }
                              }}
                              className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg border border-rose-200 transition-colors"
                              title="Delete Appointment"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-400">
                        No appointments found matching this criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Pharmacy Orders */}
        {/* TAB 2: Pharmacy Management (Orders & Medicines Catalog) */}
        {activeTab === 'pharmacy' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Hospital E-Pharmacy & Medicine Inventory</h3>
                <p className="text-xs text-slate-500">Manage patient medicine orders and hospital drug catalog (Full CRUD)</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPharmacySubTab('orders')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    pharmacySubTab === 'orders'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Orders ({pharmacyOrders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPharmacySubTab('inventory')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    pharmacySubTab === 'inventory'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Medicine Catalog ({medicines.length})
                </button>
                {pharmacySubTab === 'inventory' && (
                  <button
                    type="button"
                    onClick={() => setIsAddMedicineModalOpen(true)}
                    className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition-colors shadow-xs ml-2"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Medicine
                  </button>
                )}
              </div>
            </div>

            {pharmacySubTab === 'orders' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                      <th className="py-3 px-4">Order ID & Customer</th>
                      <th className="py-3 px-4">Delivery Address</th>
                      <th className="py-3 px-4">Items Count</th>
                      <th className="py-3 px-4">Total Amount</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {pharmacyOrders.map(order => (
                      <tr key={order.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-900 block font-mono">{order.id}</span>
                          <span className="text-slate-600">{order.customer_name}</span>
                          <span className="text-slate-400 block text-[11px]">{order.customer_phone}</span>
                        </td>
                        <td className="py-3 px-4 max-w-xs truncate">{order.delivery_address}</td>
                        <td className="py-3 px-4 font-semibold">{order.items ? order.items.length : 1} items</td>
                        <td className="py-3 px-4 font-bold text-emerald-700">৳ {order.total_amount || order.totalAmount}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                            order.status === 'Cancelled' ? 'bg-rose-100 text-rose-800' :
                              'bg-amber-100 text-amber-800'
                            }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <select
                            value={order.status}
                            onChange={(e) => updatePharmacyOrderStatus(order.id, e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold mr-2"
                          >
                            <option value="Processing">Processing</option>
                            <option value="Dispatched">Dispatched</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                          {deletePharmacyOrder && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete order #${order.id}?`)) {
                                  deletePharmacyOrder(order.id);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                              title="Delete Order"
                            >
                              <Trash2 className="w-3.5 h-3.5 inline" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                      <th className="py-3 px-4">Medicine Name</th>
                      <th className="py-3 px-4">Category & Form</th>
                      <th className="py-3 px-4">Manufacturer</th>
                      <th className="py-3 px-4">Unit Price</th>
                      <th className="py-3 px-4 text-center">Rx Required</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {medicines.map(med => (
                      <tr key={med.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-bold text-slate-900">{med.name}</td>
                        <td className="py-3 px-4">
                          <span className="text-cyan-700 font-medium block">{med.category}</span>
                          <span className="text-slate-400 text-[11px]">{med.form}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{med.manufacturer}</td>
                        <td className="py-3 px-4 font-bold text-emerald-700">৳ {med.price}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            med.prescriptionRequired ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {med.prescriptionRequired ? 'Yes (Rx)' : 'No (OTC)'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMedicine({ ...med });
                              setIsEditMedicineModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 font-bold rounded-lg border border-cyan-200 text-xs mr-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete medicine ${med.name}?`)) {
                                deleteMedicine(med.id);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg border border-rose-200 text-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Diagnostic Lab Management (Bookings & Test Packages) */}
        {activeTab === 'lab' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Lab Diagnostic & Pathology Management</h3>
                <p className="text-xs text-slate-500">Manage patient test requisitions and diagnostic package catalog (Full CRUD)</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLabSubTab('bookings')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    labSubTab === 'bookings'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Bookings ({labBookings.length})
                </button>
                <button
                  type="button"
                  onClick={() => setLabSubTab('packages')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    labSubTab === 'packages'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Test Packages ({labTests.length})
                </button>
                {labSubTab === 'packages' && (
                  <button
                    type="button"
                    onClick={() => setIsAddLabTestModalOpen(true)}
                    className="flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition-colors shadow-xs ml-2"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Lab Test
                  </button>
                )}
              </div>
            </div>

            {labSubTab === 'bookings' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                      <th className="py-3 px-4">ID & Patient</th>
                      <th className="py-3 px-4">Test Package</th>
                      <th className="py-3 px-4">Booking Date</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Status Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {labBookings.map(b => (
                      <tr key={b.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-900 block font-mono">{b.id}</span>
                          <span className="text-slate-700">{b.patient_name}</span>
                          <span className="text-slate-400 block text-[11px]">{b.patient_phone}</span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-blue-700">{b.package_name}</td>
                        <td className="py-3 px-4">{b.booking_date}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">৳ {b.price}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${b.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                            b.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' :
                              b.status === 'Cancelled' ? 'bg-rose-100 text-rose-800' :
                                'bg-amber-100 text-amber-800'
                            }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <select
                            value={b.status}
                            onChange={(e) => updateLabBookingStatus(b.id, e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                      <th className="py-3 px-4">Test Package Title</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Fasting Requirement</th>
                      <th className="py-3 px-4">Delivery Time</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {labTests.map(test => (
                      <tr key={test.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-bold text-slate-900">{test.title}</td>
                        <td className="py-3 px-4 font-medium text-blue-700">{test.category}</td>
                        <td className="py-3 px-4 text-slate-600">{test.fastingRequired || 'None'}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{test.reportDeliveryTime || 'Same Day'}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">৳ {test.price}</td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingLabTest({ ...test });
                              setIsEditLabTestModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg border border-blue-200 text-xs mr-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete test package ${test.title}?`)) {
                                deleteLabTest(test.id);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg border border-rose-200 text-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Ambulance Requests */}
        {activeTab === 'ambulance' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">24/7 Emergency Ambulance Dispatches</h3>
                <p className="text-xs text-slate-500">Live GPS dispatch records for ICU & AC Ambulances</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                    <th className="py-3 px-4">Emergency ID</th>
                    <th className="py-3 px-4">Caller / Patient</th>
                    <th className="py-3 px-4">Pickup Address</th>
                    <th className="py-3 px-4">Ambulance Type</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Dispatch Control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {ambulanceRequests.map(amb => (
                    <tr key={amb.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-mono font-bold text-rose-700">{amb.id}</td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900 block">{amb.patient_name}</span>
                        <span className="text-slate-500">{amb.phone}</span>
                      </td>
                      <td className="py-3 px-4 max-w-xs">{amb.pickup_address}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800">{amb.ambulance_type}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                          {amb.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <select
                          value={amb.status}
                          onChange={(e) => updateAmbulanceStatus(amb.id, e.target.value)}
                          className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold"
                        >
                          <option value="Dispatched">Dispatched</option>
                          <option value="En Route">En Route</option>
                          <option value="Arrived">Arrived</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: Doctors Roster with D101, D102 and Delete action */}
        {activeTab === 'doctors' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Hospital Medical Faculty (Doctors)</h3>
                <p className="text-xs text-slate-500">Each doctor has an auto-incremented ID (e.g. D101, D102...). Admin can add & delete doctors.</p>
              </div>
              <button
                onClick={() => setIsAddDoctorModalOpen(true)}
                className="flex items-center gap-2 bg-purple-700 hover:bg-purple-800 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Add Doctor ({getNextDoctorCode()})
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {doctors.map(doc => (
                <div key={doc.id} className="p-4 rounded-2xl border border-slate-200/80 hover:border-purple-300 transition-all flex gap-3.5 bg-slate-50/50 relative group">
                  <img
                    src={doc.image_url}
                    alt={doc.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 shadow-sm"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                        {doc.doctor_code || `D${100 + doc.id}`}
                      </span>
                      <button
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete doctor ${doc.name}?`)) {
                            deleteDoctor(doc.id);
                          }
                        }}
                        title="Delete Doctor"
                        className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingDoctor({ ...doc });
                            setIsEditDoctorModalOpen(true);
                          }}
                          title="Edit Doctor"
                          className="text-slate-400 hover:text-purple-600 p-1 rounded-lg hover:bg-purple-50 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete doctor ${doc.name}?`)) {
                              deleteDoctor(doc.id);
                            }
                          }}
                          title="Delete Doctor"
                          className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm truncate">{doc.name}</h4>
                    <span className="text-xs text-cyan-600 font-semibold block">{doc.specialty}</span>
                    <p className="text-[11px] text-slate-500 mt-1">{doc.available_days}</p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/60 text-xs">
                      <span className="font-bold text-slate-800">৳ {doc.consultation_fee}</span>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">Active</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: Lab Employees Management with L101, L102, Add & Delete */}
        {activeTab === 'lab_employees' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">Lab Employees & Technicians</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-800">
                    ID Prefix: L101+
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Admin can Add and Delete lab staff. Each employee gets an auto-incremented ID (e.g. L101, L102...) to login.
                </p>
              </div>
              <button
                onClick={() => setIsAddLabModalOpen(true)}
                className="flex items-center gap-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-sm"
              >
                <UserPlus className="w-4 h-4" /> Add Lab Employee ({getNextLabCode()})
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                    <th className="py-3 px-4">Employee ID</th>
                    <th className="py-3 px-4">Employee Name & Role</th>
                    <th className="py-3 px-4">Contact Info</th>
                    <th className="py-3 px-4">Department / Unit</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Delete Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {labEmployees.length > 0 ? (
                    labEmployees.map(emp => (
                      <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="font-mono font-black text-cyan-700 bg-cyan-50 border border-cyan-200 px-2.5 py-1 rounded-lg text-xs">
                            {emp.employee_code}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-900 block text-sm">{emp.name}</span>
                          <span className="text-slate-500 text-[11px]">{emp.specialization}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="flex items-center gap-1.5 text-slate-700">
                            <Mail className="w-3 h-3 text-slate-400" /> {emp.email}
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                            <Phone className="w-3 h-3 text-slate-400" /> {emp.phone}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-700">
                          {emp.department}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            Active
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => {
                              setEditingLabStaff({ ...emp });
                              setIsEditLabModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 font-bold rounded-xl border border-cyan-200 transition-colors text-xs mr-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to remove Lab Employee ${emp.name} (${emp.employee_code})?`)) {
                                deleteLabEmployee(emp.id);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl border border-rose-200 transition-colors text-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-400">
                        No lab employees registered yet. Click "Add Lab Employee" to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 7: Accounts Section Management with A101, A102, Cashier Revenue Breakdown & Invoices Ledger */}
        {activeTab === 'accounts_section' && (
          <div className="space-y-6">

            {/* TOP FINANCIAL METRICS OVERVIEW (Interactive Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => {
                  setAccountsFilterStaff('ALL');
                  setAccountsSearchQuery('');
                  document.getElementById('accounts-cashier-breakdown')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="bg-gradient-to-br from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white p-5 rounded-3xl shadow-sm hover:shadow-lg transition-all text-left space-y-1 cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center justify-between opacity-85 text-xs font-semibold">
                  <span>{isBn ? 'মোট আদায়কৃত রাজস্ব' : 'Total Invoiced Revenue'}</span>
                  <DollarSign className="w-5 h-5" />
                </div>
                <div className="text-2xl sm:text-3xl font-black font-mono">
                  ৳ {grandAccountsRevenue.toLocaleString()}
                </div>
                <p className="text-[11px] text-emerald-100">
                  {isBn ? 'ক্যাশিয়ার সংগ্রহ দেখতে ক্লিক করুন →' : 'Click to view cashier breakdown →'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAccountsFilterStaff('ALL');
                  setAccountsSearchQuery('');
                  document.getElementById('accounts-vouchers-ledger')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="bg-white hover:bg-emerald-50/40 p-5 rounded-3xl border border-slate-200/80 hover:border-emerald-300 shadow-sm hover:shadow-md transition-all text-left space-y-1 cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
                  <span>{isBn ? 'মোট ইস্যুকৃত ভাউচার' : 'Total Vouchers Issued'}</span>
                  <Receipt className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
                  {allInvoices.length}
                </div>
                <p className="text-[11px] text-emerald-700 font-semibold">
                  {isBn ? 'সকল ভাউচার লেজার দেখতে ক্লিক করুন →' : 'Click to open all vouchers ledger →'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('account_employees')}
                className="bg-white hover:bg-emerald-50/40 p-5 rounded-3xl border border-slate-200/80 hover:border-emerald-300 shadow-sm hover:shadow-md transition-all text-left space-y-1 cursor-pointer active:scale-[0.99]"
              >
                <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
                  <span>{isBn ? 'সক্রিয় বিলিং কাউন্টার' : 'Active Billing Counters'}</span>
                  <Landmark className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
                  {staffCollectionList.length}
                </div>
                <p className="text-[11px] text-emerald-700 font-semibold">
                  {isBn ? 'হিসাব কর্মকর্তাদের তালিকা দেখুন (A101+) →' : 'Click to manage billing officers (A101+) →'}
                </p>
              </button>
            </div>

            {/* SECTION 1: CASHIER ACCOUNT BREAKDOWN */}
            <div id="accounts-cashier-breakdown" className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Landmark className="w-5 h-5 text-emerald-600" />
                    <span>{isBn ? 'কার আইডি থেকে কত টাকা আসলো' : 'Cashier Account-wise Collection'}</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isBn
                      ? 'প্রতিটি হিসাব কর্মকর্তা (A101, A102, A103...) এর আইডি অনুযায়ী মোট আদায় ও ভাউচার পরিসংখ্যান'
                      : 'Total collection and voucher statistics per accounts officer ID (A101, A102, A103...)'}
                  </p>
                </div>
                {accountsFilterStaff !== 'ALL' && (
                  <button
                    onClick={() => setAccountsFilterStaff('ALL')}
                    className="text-xs text-emerald-700 bg-emerald-50 hover:bg-emerald-100 font-bold px-3 py-1.5 rounded-xl border border-emerald-200 transition-colors"
                  >
                    {isBn ? 'ফিল্টার রিসেট (সকল অফিসার দেখান)' : 'Reset Filter (Show All Officers)'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {staffCollectionList.map(staff => {
                  const isSelected = accountsFilterStaff === staff.code;
                  return (
                    <div
                      key={`cashier-${staff.code}`}
                      className={`p-4 rounded-2xl border transition-all space-y-3 ${
                        isSelected
                          ? 'bg-emerald-50/70 border-emerald-400 ring-2 ring-emerald-500/20'
                          : 'bg-slate-50/50 hover:bg-white border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-xs px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 border border-emerald-300">
                            {staff.code}
                          </span>
                          <div>
                            <h4 className="font-bold text-slate-900 text-sm">{staff.name}</h4>
                            <span className="text-[10px] text-slate-500 block">{staff.designation}</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold bg-white text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                          {staff.invoiceCount} {isBn ? 'ভাউচার' : 'Vouchers'}
                        </span>
                      </div>

                      <div className="bg-white p-3 rounded-xl border border-slate-200/80 flex items-baseline justify-between">
                        <span className="text-xs text-slate-500 font-semibold">{isBn ? 'মোট সংগৃহীত টাকা:' : 'Total Collected:'}</span>
                        <span className="text-lg font-black text-emerald-700 font-mono">
                          ৳ {staff.totalCollected.toLocaleString()}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                        <div className="bg-slate-100/70 p-2 rounded-lg">
                          <span className="text-slate-400 block text-[10px]">{isBn ? 'নগদ আদায়' : 'Cash Collected'}</span>
                          <span className="font-bold font-mono text-slate-800">৳ {staff.cashTotal.toLocaleString()}</span>
                        </div>
                        <div className="bg-slate-100/70 p-2 rounded-lg">
                          <span className="text-slate-400 block text-[10px]">{isBn ? 'ডিজিটাল / কার্ড' : 'Digital / Card'}</span>
                          <span className="font-bold font-mono text-slate-800">৳ {staff.digitalTotal.toLocaleString()}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setAccountsFilterStaff(isSelected ? 'ALL' : staff.code)}
                        className={`w-full py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                          isSelected
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'bg-white hover:bg-emerald-600 hover:text-white text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>
                          {isSelected
                            ? (isBn ? '✓ ফিল্টার সক্রিয় (ভাউচার তালিকাভুক্ত)' : '✓ Filter Active (Vouchers Listed)')
                            : (isBn ? 'এই আইডির ভাউচার ফিল্টার করুন' : 'Filter Vouchers by This ID')}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SECTION 2: VOUCHERS / INVOICES AUDIT LEDGER */}
            <div id="accounts-vouchers-ledger" className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-purple-600" />
                    <span>{isBn ? 'কোন কোন ভাউচারে কত টাকা (ভাউচার ও ইনভয়েস লেজার)' : 'Vouchers & Invoices Audit Ledger'}</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isBn
                      ? 'প্রতিটি মানি রিসিপ্ট / ভাউচারের বিস্তারিত বিবরণ, সংগৃহীত টাকা ও ক্যাশিয়ার আইডি'
                      : 'Detailed breakdown of every money receipt, collected amount, and cashier ID'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder={isBn ? 'ভাউচার (INV-), ক্যাশিয়ার, রোগী খুঁজুন...' : 'Search Voucher (INV-), Cashier, Patient...'}
                      value={accountsSearchQuery}
                      onChange={(e) => setAccountsSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>

                  <select
                    value={accountsFilterStaff}
                    onChange={(e) => setAccountsFilterStaff(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl px-3 py-1.5 focus:bg-white focus:outline-none"
                  >
                    <option value="ALL">{isBn ? 'সকল ক্যাশিয়ার কাউন্টার' : 'All Cashiers'}</option>
                    {staffCollectionList.map(s => (
                      <option key={s.code} value={s.code}>{s.code} - {s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Invoices Ledger Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                      <th className="py-3 px-4">{isBn ? 'ভাউচার নং ও তারিখ' : 'Voucher No & Date'}</th>
                      <th className="py-3 px-4">{isBn ? 'ক্যাশিয়ার (আইডি)' : 'Cashier (Account ID)'}</th>
                      <th className="py-3 px-4">{isBn ? 'রোগীর তথ্য' : 'Patient Information'}</th>
                      <th className="py-3 px-4">{isBn ? 'সেবা / টেস্ট সমূহ' : 'Billed Services / Tests'}</th>
                      <th className="py-3 px-4 text-center">{isBn ? 'পেমেন্ট মাধ্যম' : 'Payment Method'}</th>
                      <th className="py-3 px-4 text-right">{isBn ? 'ভাউচার পরিমাণ' : 'Voucher Amount'}</th>
                      <th className="py-3 px-4 text-center">{isBn ? 'অ্যাকশন' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredAccountsInvoices.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="py-8 text-center text-slate-400">
                          {isBn ? 'কোন ভাউচার বা রিসিপ্ট পাওয়া যায়নি।' : 'No vouchers or receipts found.'}
                        </td>
                      </tr>
                    ) : (
                      filteredAccountsInvoices.map((inv) => (
                        <tr key={inv.id || inv.invoice_code} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-mono">
                            <span className="font-black text-purple-900 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-lg block w-max">
                              {inv.invoice_code}
                            </span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">{inv.created_at || '2026-11-24'}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[11px] inline-block mb-0.5">
                              {inv.cashier_code || 'A101'}
                            </span>
                            <span className="font-bold text-slate-900 block text-xs">{inv.cashier_name || 'Counter Cashier'}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-slate-900 block text-xs">{inv.patient_name}</span>
                            <span className="font-mono text-[10px] text-cyan-800 font-bold bg-cyan-50 px-1.5 py-0.2 rounded border border-cyan-200 inline-block">
                              {inv.patient_id || 'P01'}
                            </span>
                            {inv.patient_phone && (
                              <span className="text-[10px] text-slate-500 ml-1.5">{inv.patient_phone}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 max-w-[240px]">
                            <div className="space-y-0.5">
                              {inv.items && inv.items.slice(0, 2).map((item, idx) => (
                                <span key={idx} className="text-[11px] text-slate-700 block truncate">
                                  • {item.description} (৳{item.amount})
                                </span>
                              ))}
                              {inv.items && inv.items.length > 2 && (
                                <span className="text-[10px] text-slate-400 font-medium">
                                  +{inv.items.length - 2} {isBn ? 'টি আরও আইটেম...' : 'more items...'}
                                </span>
                              )}
                              {inv.referred_doctor && (
                                <span className="text-[10px] text-purple-700 font-bold block pt-0.5">
                                  Ref: {inv.referred_doctor.name}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                              <CreditCard className="w-3 h-3 text-emerald-600" />
                              {inv.payment_method || 'Cash Counter'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <span className="text-sm font-black text-emerald-800 font-mono">
                              ৳ {Number(inv.total_amount).toLocaleString()}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => setAdminViewingReceipt(inv)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold rounded-xl border border-purple-200 transition-colors text-xs"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              <span>{isBn ? 'ভাউচার রশিদ' : 'View Receipt'}</span>
                            </button>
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

        {/* TAB 8: Account Employees Management with A101, A102, Add & Delete */}
        {activeTab === 'account_employees' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">Hospital Accounts Officers Roster</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                    ID Prefix: A101+
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Admin can Add and Delete account officers. Each staff member gets an auto-incremented ID (e.g. A101, A102...) to login.
                </p>
              </div>
              <button
                onClick={() => setIsAddAccountsModalOpen(true)}
                className="flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-sm"
              >
                <UserPlus className="w-4 h-4" /> Add Account Employee ({getNextAccountsCode()})
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                    <th className="py-3 px-4">Account ID</th>
                    <th className="py-3 px-4">Staff Name & Designation</th>
                    <th className="py-3 px-4">Contact Info</th>
                    <th className="py-3 px-4">Assigned Section</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Delete Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {accountsStaff.length > 0 ? (
                    accountsStaff.map(staff => (
                      <tr key={staff.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="font-mono font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg text-xs">
                            {staff.account_code}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-900 block text-sm">{staff.name}</span>
                          <span className="text-slate-500 text-[11px]">{staff.designation}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="flex items-center gap-1.5 text-slate-700">
                            <Mail className="w-3 h-3 text-slate-400" /> {staff.email}
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                            <Phone className="w-3 h-3 text-slate-400" /> {staff.phone}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-700">
                          {staff.section}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            Active
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => {
                              setEditingAccountsStaff({ ...staff });
                              setIsEditAccountsModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl border border-emerald-200 transition-colors text-xs mr-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to remove Account Officer ${staff.name} (${staff.account_code})?`)) {
                                deleteAccountsStaff(staff.id);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl border border-rose-200 transition-colors text-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-400">
                        No accounts staff registered yet. Click "Add Account Employee" to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 8: Patients Management */}
                          {activeTab === 'patients' && (
                            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-4">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h3 className="text-lg font-bold text-slate-900">Hospital Registered Patients Directory</h3>
                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-800">
                                      ID Prefix: P01+
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-500">
                                    Admin can view all registered patients in the hospital system, search by ID or name, add new patient accounts, and manage profiles.
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                                  <div className="relative flex-1 sm:w-64">
                                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                    <input
                                      type="text"
                                      placeholder="Search patient ID (P01), name..."
                                      value={patientSearchTerm}
                                      onChange={(e) => setPatientSearchTerm(e.target.value)}
                                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 font-medium"
                                    />
                                  </div>

                                  <button
                                    onClick={() => setIsAddPatientModalOpen(true)}
                                    className="flex items-center gap-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-sm shrink-0"
                                  >
                                    <UserPlus className="w-4 h-4" /> Add Patient ({getNextPatientCode()})
                                  </button>
                                </div>
                              </div>

                              {/* Patients List Table */}
                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                  <thead>
                                    <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                                      <th className="py-3 px-4">Patient ID</th>
                                      <th className="py-3 px-4">Patient Full Name</th>
                                      <th className="py-3 px-4">Contact Info</th>
                                      <th className="py-3 px-4">Residential Address</th>
                                      <th className="py-3 px-4 text-center">Blood Group</th>
                                      <th className="py-3 px-4 text-center">Registered Date</th>
                                      <th className="py-3 px-4 text-right">Delete Action</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 text-slate-700">
                                    {filteredPatientsList.length === 0 ? (
                                      <tr>
                                        <td colSpan="7" className="py-8 text-center text-slate-400">
                                          No registered patients found matching your search. Click "Add Patient" to register one.
                                        </td>
                                      </tr>
                                    ) : (
                                      filteredPatientsList.map((pat) => (
                                        <tr key={pat.id || pat.patient_id} className="hover:bg-slate-50/80 transition-colors">
                                          <td className="py-4 px-4 font-mono font-black text-cyan-800">
                                            <span className="bg-cyan-50 border border-cyan-200 px-2.5 py-1 rounded-lg">
                                              {pat.patient_id}
                                            </span>
                                          </td>
                                          <td className="py-4 px-4">
                                            <div className="flex items-center gap-2.5">
                                              <div className="w-8 h-8 rounded-full bg-cyan-700 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                                                {pat.name ? pat.name.charAt(0).toUpperCase() : 'P'}
                                              </div>
                                              <div>
                                                <span className="font-bold text-slate-900 block">{pat.name}</span>
                                                <span className="text-[10px] text-slate-400 capitalize">{pat.gender || 'Patient'}</span>
                                              </div>
                                            </div>
                                          </td>
                                          <td className="py-4 px-4 space-y-0.5">
                                            <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                                              <Phone className="w-3.5 h-3.5 text-slate-400" />
                                              <span>{pat.phone || 'N/A'}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                                              <span>{pat.email || 'N/A'}</span>
                                            </div>
                                          </td>
                                          <td className="py-4 px-4 text-slate-600 font-medium">
                                            {pat.address || 'Dhaka, Bangladesh'}
                                          </td>
                                          <td className="py-4 px-4 text-center">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-rose-50 text-rose-700 border border-rose-200 text-[11px]">
                                              <Droplet className="w-3 h-3 text-rose-500" /> {pat.blood_group || 'O+'}
                                            </span>
                                          </td>
                                          <td className="py-4 px-4 text-center font-mono text-[11px] text-slate-500">
                                            {pat.created_at || '2026-11-20'}
                                          </td>
                                          <td className="py-4 px-4 text-right whitespace-nowrap">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setEditingPatient({ ...pat });
                                                setIsEditPatientModalOpen(true);
                                              }}
                                              className="inline-flex items-center gap-1 text-cyan-700 hover:text-white hover:bg-cyan-700 px-3 py-1.5 rounded-xl border border-cyan-200 text-xs font-bold transition-all shadow-xs mr-1.5"
                                            >
                                              <Edit3 className="w-3.5 h-3.5" />
                                              <span>Edit</span>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleDeletePatient(pat.patient_id)}
                                              className="inline-flex items-center gap-1 text-rose-600 hover:text-white hover:bg-rose-600 px-3 py-1.5 rounded-xl border border-rose-200 text-xs font-bold transition-all shadow-xs"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                              <span>Delete</span>
                                            </button>
                                          </td>
                                        </tr>
                                      ))
                                    )}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

          </div>
        </div>

                        </div>

                        {/* MODAL 1: Add Doctor Modal */}
                        {isAddDoctorModalOpen && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150">
                              <div className="bg-gradient-to-r from-purple-700 to-indigo-700 p-5 text-white flex items-center justify-between shrink-0">
                                <div>
                                  <span className="text-[10px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded uppercase">
                                    Auto ID: {getNextDoctorCode()}
                                  </span>
                                  <h3 className="text-lg font-bold mt-1">{isBn ? 'নতুন বিশেষজ্ঞ ডাক্তার যোগ করুন' : 'Add Specialist Doctor'}</h3>
                                  <p className="text-xs text-purple-200">
                                    {isBn ? `নতুন ডাক্তারের আইডি হবে ${getNextDoctorCode()}` : `New doctor will be assigned ID ${getNextDoctorCode()}`}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setIsAddDoctorModalOpen(false)}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleAddDoctorSubmit} className="p-6 space-y-3.5 text-xs overflow-y-auto flex-1">
                                <div className="bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 p-3 rounded-2xl flex items-center gap-2 text-purple-900 dark:text-purple-200 font-medium">
                                  <ShieldCheck className="w-4 h-4 text-purple-700 dark:text-purple-400 shrink-0" />
                                  <span>
                                    {isBn ? (
                                      <><strong>স্থায়ী আইডি:</strong> তৈরি হওয়ার পর এই ডাক্তারের আইডি (<strong>{getNextDoctorCode()}</strong>) স্থায়ী ও অপরিবর্তনশীল থাকবে।</>
                                    ) : (
                                      <><strong>Permanent ID:</strong> Once created, this Doctor ID (<strong>{getNextDoctorCode()}</strong>) is permanently locked.</>
                                    )}
                                  </span>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Doctor Full Name *</label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. Dr. Sabrina Zaman"
                                    value={doctorForm.name}
                                    onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Specialty / Title *</label>
                                    <input
                                      type="text"
                                      required
                                      placeholder="e.g. Gynecologist"
                                      value={doctorForm.specialty}
                                      onChange={(e) => setDoctorForm({ ...doctorForm, specialty: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                  </div>

                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Department</label>
                                    <select
                                      value={doctorForm.department_id}
                                      onChange={(e) => setDoctorForm({ ...doctorForm, department_id: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    >
                                      {departments.map(d => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                      ))}
                                    </select>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                        {isBn ? 'মোবাইল নম্বর *' : 'Phone Number *'}
                      </label>
                                    <input
                                      type="tel"
                                      required
                                      placeholder="017xxxxxxxx"
                                      value={doctorForm.phone}
                                      onChange={(e) => setDoctorForm({ ...doctorForm, phone: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                  </div>

                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                                      {isBn ? 'ডাক্তার ইমেইল *' : 'Doctor Email *'}
                                    </label>
                                    <input
                                      type="email"
                                      required
                                      placeholder="example@gmail.com"
                                      value={doctorForm.email}
                                      onChange={(e) => setDoctorForm({ ...doctorForm, email: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                        {isBn ? 'বর্তমান ঠিকানা *' : 'Present Address *'}
                      </label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. House 24, Road 7, Banani, Dhaka"
                                    value={doctorForm.address}
                                    onChange={(e) => setDoctorForm({ ...doctorForm, address: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                  />
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Degrees & Qualifications *</label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. MBBS, FCPS (Obs & Gynae)"
                                    value={doctorForm.qualification}
                                    onChange={(e) => setDoctorForm({ ...doctorForm, qualification: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Login Password *</label>
                                    <input
                                      type="text"
                                      required
                                      value={doctorForm.password}
                                      onChange={(e) => setDoctorForm({ ...doctorForm, password: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                  </div>

                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Consultation Fee (৳)</label>
                                    <input
                                      type="number"
                                      value={doctorForm.consultation_fee}
                                      onChange={(e) => setDoctorForm({ ...doctorForm, consultation_fee: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                  </div>
                                </div>

                                {/* Gender & Optional Photo (Auto Male/Female Avatar if empty) */}
                                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={resolveAvatar('doctor', doctorForm.gender, doctorForm.image_url)}
                                      alt="Avatar preview"
                                      className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                                    />
                                    <div className="flex-1 grid grid-cols-2 gap-2">
                                      <div>
                                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">{isBn ? 'লিঙ্গ (Gender)' : 'Gender'}</label>
                                        <select
                                          value={doctorForm.gender}
                                          onChange={(e) => setDoctorForm({ ...doctorForm, gender: e.target.value })}
                                          className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-2.5 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
                                        >
                                          <option value="Male">{isBn ? 'পুরুষ (Male)' : 'Male'}</option>
                                          <option value="Female">{isBn ? 'মহিলা (Female)' : 'Female'}</option>
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">{isBn ? 'ছবি আপলোড (ঐচ্ছিক)' : 'Upload Photo (Optional)'}</label>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={(e) => handleAvatarFileUpload(e, setDoctorForm)}
                                          className="w-full text-[10px] text-slate-500 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-purple-100 file:text-purple-800 hover:file:bg-purple-200"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                  <input
                                    type="url"
                                    placeholder={isBn ? 'অথবা ছবির লিংক দিন (খালি রাখলে অটো অ্যাভাটার হবে)' : 'Or paste Image URL (leave blank for auto Male/Female avatar)'}
                                    value={doctorForm.image_url}
                                    onChange={(e) => setDoctorForm({ ...doctorForm, image_url: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3 py-1.5 bg-white dark:bg-slate-800 text-[11px]"
                                  />
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-purple-700 hover:bg-purple-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Save & Assign ID ({getNextDoctorCode()})
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setIsAddDoctorModalOpen(false)}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 2: Add Lab Employee Modal */}
                        {isAddLabModalOpen && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150">
                              <div className="bg-gradient-to-r from-cyan-700 to-blue-700 p-5 text-white flex items-center justify-between shrink-0">
                                <div>
                                  <span className="text-[10px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded uppercase">
                                    Auto ID: {getNextLabCode()}
                                  </span>
                                  <h3 className="text-lg font-bold mt-1">{isBn ? 'ল্যাবরেটরি কর্মী যোগ করুন' : 'Add Laboratory Employee'}</h3>
                                  <p className="text-xs text-cyan-200">
                                    {isBn ? `লগইনের জন্য নির্ধারিত আইডি: ${getNextLabCode()}` : `Will be assigned ID ${getNextLabCode()} for login`}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setIsAddLabModalOpen(false)}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleAddLabSubmit} className="p-6 space-y-3.5 text-xs overflow-y-auto flex-1">
                                <div className="bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800 p-3 rounded-2xl flex items-center gap-2 text-cyan-900 dark:text-cyan-200 font-medium">
                                  <ShieldCheck className="w-4 h-4 text-cyan-700 dark:text-cyan-400 shrink-0" />
                                  <span>
                                    {isBn ? (
                                      <><strong>স্থায়ী আইডি:</strong> তৈরি হওয়ার পর এই ল্যাব কর্মীর আইডি (<strong>{getNextLabCode()}</strong>) স্থায়ী ও অপরিবর্তনশীল থাকবে।</>
                                    ) : (
                                      <><strong>Permanent ID:</strong> Once created, this Lab Staff ID (<strong>{getNextLabCode()}</strong>) is permanently locked.</>
                                    )}
                                  </span>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Employee Full Name *</label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. Md. Jahangir Alam"
                                    value={labForm.name}
                                    onChange={(e) => setLabForm({ ...labForm, name: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                                      {isBn ? 'ইমেইল ঠিকানা *' : 'Email Address *'}
                                    </label>
                                    <input
                                      type="email"
                                      required
                                      placeholder="example@gmail.com"
                                      value={labForm.email}
                                      onChange={(e) => setLabForm({ ...labForm, email: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>

                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                        {isBn ? 'মোবাইল নম্বর *' : 'Phone Number *'}
                      </label>
                                    <input
                                      type="tel"
                                      required
                                      placeholder="017xxxxxxxx"
                                      value={labForm.phone}
                                      onChange={(e) => setLabForm({ ...labForm, phone: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                        {isBn ? 'বর্তমান ঠিকানা *' : 'Present Address *'}
                      </label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. House 12, Road 4, Mirpur 10, Dhaka"
                                    value={labForm.address}
                                    onChange={(e) => setLabForm({ ...labForm, address: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                  />
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Specialization / Role</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Senior Hematologist & Lab Analyst"
                                    value={labForm.specialization}
                                    onChange={(e) => setLabForm({ ...labForm, specialization: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Department</label>
                                    <input
                                      type="text"
                                      value={labForm.department}
                                      onChange={(e) => setLabForm({ ...labForm, department: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>

                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Initial Password *</label>
                                    <input
                                      type="text"
                                      required
                                      value={labForm.password}
                                      onChange={(e) => setLabForm({ ...labForm, password: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                </div>

                                {/* Gender & Optional Photo for Lab Staff */}
                                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={resolveAvatar('lab', labForm.gender, labForm.image_url)}
                                      alt="Lab avatar preview"
                                      className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                                    />
                                    <div className="flex-1 grid grid-cols-2 gap-2">
                                      <div>
                                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">{isBn ? 'লিঙ্গ (Gender)' : 'Gender'}</label>
                                        <select
                                          value={labForm.gender}
                                          onChange={(e) => setLabForm({ ...labForm, gender: e.target.value })}
                                          className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-2.5 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
                                        >
                                          <option value="Male">{isBn ? 'পুরুষ (Male)' : 'Male'}</option>
                                          <option value="Female">{isBn ? 'মহিলা (Female)' : 'Female'}</option>
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">{isBn ? 'ছবি আপলোড (ঐচ্ছিক)' : 'Upload Photo (Optional)'}</label>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={(e) => handleAvatarFileUpload(e, setLabForm)}
                                          className="w-full text-[10px] text-slate-500 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-cyan-100 file:text-cyan-800 hover:file:bg-cyan-200"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                  <input
                                    type="url"
                                    placeholder={isBn ? 'অথবা ছবির লিংক দিন (খালি রাখলে অটো অ্যাভাটার হবে)' : 'Or paste Image URL (leave blank for auto Male/Female avatar)'}
                                    value={labForm.image_url}
                                    onChange={(e) => setLabForm({ ...labForm, image_url: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3 py-1.5 bg-white dark:bg-slate-800 text-[11px]"
                                  />
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-cyan-700 hover:bg-cyan-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Create Lab Employee ({getNextLabCode()})
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setIsAddLabModalOpen(false)}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 3: Add Accounts Staff Modal */}
                        {isAddAccountsModalOpen && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150">
                              <div className="bg-gradient-to-r from-emerald-800 to-teal-800 p-5 text-white flex items-center justify-between shrink-0">
                                <div>
                                  <span className="text-[10px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded uppercase">
                                    Auto ID: {getNextAccountsCode()}
                                  </span>
                                  <h3 className="text-lg font-bold mt-1">{isBn ? 'হিসাব ও ফাইন্যান্স কর্মকর্তা যোগ করুন' : 'Add Accounts & Finance Officer'}</h3>
                                  <p className="text-xs text-emerald-200">
                                    {isBn ? `লগইনের জন্য নির্ধারিত আইডি: ${getNextAccountsCode()}` : `Will be assigned ID ${getNextAccountsCode()} for login`}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setIsAddAccountsModalOpen(false)}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleAddAccountsSubmit} className="p-6 space-y-3.5 text-xs overflow-y-auto flex-1">
                                <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3 rounded-2xl flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-medium">
                                  <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                                  <span>
                                    {isBn ? (
                                      <><strong>স্থায়ী আইডি:</strong> তৈরি হওয়ার পর এই হিসাব কর্মকর্তার আইডি (<strong>{getNextAccountsCode()}</strong>) স্থায়ী ও অপরিবর্তনশীল থাকবে।</>
                                    ) : (
                                      <><strong>Permanent ID:</strong> Once created, this Accounts Officer ID (<strong>{getNextAccountsCode()}</strong>) is permanently locked.</>
                                    )}
                                  </span>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Officer Full Name *</label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. Mahbubul Haque"
                                    value={accountsForm.name}
                                    onChange={(e) => setAccountsForm({ ...accountsForm, name: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                                      {isBn ? 'ইমেইল ঠিকানা *' : 'Email Address *'}
                                    </label>
                                    <input
                                      type="email"
                                      required
                                      placeholder="example@gmail.com"
                                      value={accountsForm.email}
                                      onChange={(e) => setAccountsForm({ ...accountsForm, email: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>

                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                        {isBn ? 'মোবাইল নম্বর *' : 'Phone Number *'}
                      </label>
                                    <input
                                      type="tel"
                                      required
                                      placeholder="017xxxxxxxx"
                                      value={accountsForm.phone}
                                      onChange={(e) => setAccountsForm({ ...accountsForm, phone: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                        {isBn ? 'বর্তমান ঠিকানা *' : 'Present Address *'}
                      </label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. Sector 7, Uttara, Dhaka"
                                    value={accountsForm.address}
                                    onChange={(e) => setAccountsForm({ ...accountsForm, address: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                  />
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Designation / Role Title</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Senior Billing Executive & Cashier"
                                    value={accountsForm.designation}
                                    onChange={(e) => setAccountsForm({ ...accountsForm, designation: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Assigned Section / Desk</label>
                                    <input
                                      type="text"
                                      value={accountsForm.section}
                                      onChange={(e) => setAccountsForm({ ...accountsForm, section: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>

                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Initial Password *</label>
                                    <input
                                      type="text"
                                      required
                                      value={accountsForm.password}
                                      onChange={(e) => setAccountsForm({ ...accountsForm, password: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                </div>

                                {/* Gender & Optional Photo for Account Staff */}
                                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={resolveAvatar('accounts', accountsForm.gender, accountsForm.image_url)}
                                      alt="Accounts avatar preview"
                                      className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                                    />
                                    <div className="flex-1 grid grid-cols-2 gap-2">
                                      <div>
                                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">{isBn ? 'লিঙ্গ (Gender)' : 'Gender'}</label>
                                        <select
                                          value={accountsForm.gender}
                                          onChange={(e) => setAccountsForm({ ...accountsForm, gender: e.target.value })}
                                          className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-2.5 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
                                        >
                                          <option value="Male">{isBn ? 'পুরুষ (Male)' : 'Male'}</option>
                                          <option value="Female">{isBn ? 'মহিলা (Female)' : 'Female'}</option>
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">{isBn ? 'ছবি আপলোড (ঐচ্ছিক)' : 'Upload Photo (Optional)'}</label>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={(e) => handleAvatarFileUpload(e, setAccountsForm)}
                                          className="w-full text-[10px] text-slate-500 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-emerald-100 file:text-emerald-800 hover:file:bg-emerald-200"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                  <input
                                    type="url"
                                    placeholder={isBn ? 'অথবা ছবির লিংক দিন (খালি রাখলে অটো অ্যাভাটার হবে)' : 'Or paste Image URL (leave blank for auto Male/Female avatar)'}
                                    value={accountsForm.image_url}
                                    onChange={(e) => setAccountsForm({ ...accountsForm, image_url: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3 py-1.5 bg-white dark:bg-slate-800 text-[11px]"
                                  />
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Create Account Officer ({getNextAccountsCode()})
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setIsAddAccountsModalOpen(false)}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 4: Add Patient Modal */}
                        {isAddPatientModalOpen && (
                          <div
                            onClick={(e) => { if (e.target === e.currentTarget) setIsAddPatientModalOpen(false); }}
                            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
                          >
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150 my-6">
                              <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-6 text-white flex items-center justify-between">
                                <div>
                                  <span className="text-[10px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded uppercase">
                                    Auto Patient ID: {getNextPatientCode()}
                                  </span>
                                  <h3 className="text-lg font-bold mt-1">Register New Hospital Patient</h3>
                                  <p className="text-xs text-cyan-100">Patient will be permanently assigned ID {getNextPatientCode()}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setIsAddPatientModalOpen(false)}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleAddPatientSubmit} className="p-6 space-y-3.5 text-xs">
                                <div className="bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800 p-3 rounded-2xl flex items-center gap-2 text-cyan-900 dark:text-cyan-200 font-medium">
                                  <ShieldCheck className="w-4 h-4 text-cyan-700 dark:text-cyan-400 shrink-0" />
                                  <span>
                                    <strong>স্থায়ী রোগী আইডি:</strong> নিবন্ধনের পর এই রোগীর সিস্টেম আইডি (<strong>{getNextPatientCode()}</strong>) স্থায়ী ও অপরিবর্তনশীল থাকবে।
                                  </span>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Patient Full Name *</label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. Akramul Hasan"
                                    value={patientForm.name}
                                    onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                                      {isBn ? 'ইমেইল ঠিকানা *' : 'Email Address *'}
                                    </label>
                                    <input
                                      type="email"
                                      required
                                      placeholder="example@gmail.com"
                                      value={patientForm.email}
                                      onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Phone Number *</label>
                                    <input
                                      type="tel"
                                      required
                                      placeholder="017XXXXXXXX"
                                      value={patientForm.phone}
                                      onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Residential Address</label>
                                  <input
                                    type="text"
                                    placeholder="e.g. House 14, Road 5, Dhanmondi, Dhaka"
                                    value={patientForm.address}
                                    onChange={(e) => setPatientForm({ ...patientForm, address: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Blood Group</label>
                                    <select
                                      value={patientForm.blood_group}
                                      onChange={(e) => setPatientForm({ ...patientForm, blood_group: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    >
                                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                                        <option key={bg} value={bg}>{bg}</option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Gender</label>
                                    <select
                                      value={patientForm.gender}
                                      onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    >
                                      <option value="Male">Male</option>
                                      <option value="Female">Female</option>
                                      <option value="Other">Other</option>
                                    </select>
                                  </div>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Initial Password *</label>
                                  <input
                                    type="text"
                                    required
                                    value={patientForm.password}
                                    onChange={(e) => setPatientForm({ ...patientForm, password: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                  />
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-cyan-700 hover:bg-cyan-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Register Patient ({getNextPatientCode()})
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setIsAddPatientModalOpen(false)}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 5: Admin View Official Money Receipt & Voucher */}
                        {/* MODAL 6: Edit Doctor Modal */}
                        {isEditDoctorModalOpen && editingDoctor && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150 my-6">
                              <div className="bg-gradient-to-r from-purple-700 to-indigo-700 p-6 text-white flex items-center justify-between">
                                <div>
                                  <span className="text-[10px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded uppercase">
                                    Doctor ID: {editingDoctor.doctor_code || `D${editingDoctor.id}`}
                                  </span>
                                  <h3 className="text-lg font-bold mt-1">Edit Doctor Profile</h3>
                                  <p className="text-xs text-purple-200">Update medical credentials and consultation details</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => { setIsEditDoctorModalOpen(false); setEditingDoctor(null); }}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleUpdateDoctorSubmit} className="p-6 space-y-3.5 text-xs">
                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Doctor Full Name *</label>
                                  <input
                                    type="text"
                                    required
                                    value={editingDoctor.name || ''}
                                    onChange={(e) => setEditingDoctor({ ...editingDoctor, name: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Specialty / Title *</label>
                                    <input
                                      type="text"
                                      required
                                      value={editingDoctor.specialty || ''}
                                      onChange={(e) => setEditingDoctor({ ...editingDoctor, specialty: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Consultation Fee (৳)</label>
                                    <input
                                      type="number"
                                      value={editingDoctor.consultation_fee || ''}
                                      onChange={(e) => setEditingDoctor({ ...editingDoctor, consultation_fee: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Phone Number *</label>
                                    <input
                                      type="tel"
                                      required
                                      value={editingDoctor.phone || ''}
                                      onChange={(e) => setEditingDoctor({ ...editingDoctor, phone: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Doctor Email</label>
                                    <input
                                      type="email"
                                      value={editingDoctor.email || ''}
                                      onChange={(e) => setEditingDoctor({ ...editingDoctor, email: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Degrees & Qualifications</label>
                                  <input
                                    type="text"
                                    value={editingDoctor.qualification || ''}
                                    onChange={(e) => setEditingDoctor({ ...editingDoctor, qualification: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                  />
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Chamber Address</label>
                                  <input
                                    type="text"
                                    value={editingDoctor.address || ''}
                                    onChange={(e) => setEditingDoctor({ ...editingDoctor, address: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                                  />
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-purple-700 hover:bg-purple-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Save Changes
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => { setIsEditDoctorModalOpen(false); setEditingDoctor(null); }}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 7: Edit Lab Employee Modal */}
                        {isEditLabModalOpen && editingLabStaff && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150 my-6">
                              <div className="bg-gradient-to-r from-cyan-700 to-blue-700 p-6 text-white flex items-center justify-between">
                                <div>
                                  <span className="text-[10px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded uppercase">
                                    Staff ID: {editingLabStaff.employee_code || `L${editingLabStaff.id}`}
                                  </span>
                                  <h3 className="text-lg font-bold mt-1">Edit Lab Employee</h3>
                                  <p className="text-xs text-cyan-200">Update pathologist / technician credentials</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => { setIsEditLabModalOpen(false); setEditingLabStaff(null); }}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleUpdateLabSubmit} className="p-6 space-y-3.5 text-xs">
                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Employee Full Name *</label>
                                  <input
                                    type="text"
                                    required
                                    value={editingLabStaff.name || ''}
                                    onChange={(e) => setEditingLabStaff({ ...editingLabStaff, name: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Specialization / Role</label>
                                    <input
                                      type="text"
                                      value={editingLabStaff.specialization || ''}
                                      onChange={(e) => setEditingLabStaff({ ...editingLabStaff, specialization: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Department</label>
                                    <input
                                      type="text"
                                      value={editingLabStaff.department || ''}
                                      onChange={(e) => setEditingLabStaff({ ...editingLabStaff, department: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Phone Number *</label>
                                    <input
                                      type="tel"
                                      required
                                      value={editingLabStaff.phone || ''}
                                      onChange={(e) => setEditingLabStaff({ ...editingLabStaff, phone: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Email Address</label>
                                    <input
                                      type="email"
                                      value={editingLabStaff.email || ''}
                                      onChange={(e) => setEditingLabStaff({ ...editingLabStaff, email: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Address</label>
                                  <input
                                    type="text"
                                    value={editingLabStaff.address || ''}
                                    onChange={(e) => setEditingLabStaff({ ...editingLabStaff, address: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                  />
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-cyan-700 hover:bg-cyan-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Save Changes
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => { setIsEditLabModalOpen(false); setEditingLabStaff(null); }}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 8: Edit Accounts Staff Modal */}
                        {isEditAccountsModalOpen && editingAccountsStaff && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150 my-6">
                              <div className="bg-gradient-to-r from-emerald-800 to-teal-800 p-6 text-white flex items-center justify-between">
                                <div>
                                  <span className="text-[10px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded uppercase">
                                    Officer ID: {editingAccountsStaff.account_code || `A${editingAccountsStaff.id}`}
                                  </span>
                                  <h3 className="text-lg font-bold mt-1">Edit Accounts Officer</h3>
                                  <p className="text-xs text-emerald-200">Update cashier & billing desk profile</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => { setIsEditAccountsModalOpen(false); setEditingAccountsStaff(null); }}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleUpdateAccountsSubmit} className="p-6 space-y-3.5 text-xs">
                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Officer Full Name *</label>
                                  <input
                                    type="text"
                                    required
                                    value={editingAccountsStaff.name || ''}
                                    onChange={(e) => setEditingAccountsStaff({ ...editingAccountsStaff, name: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Designation</label>
                                    <input
                                      type="text"
                                      value={editingAccountsStaff.designation || ''}
                                      onChange={(e) => setEditingAccountsStaff({ ...editingAccountsStaff, designation: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Assigned Section</label>
                                    <input
                                      type="text"
                                      value={editingAccountsStaff.section || ''}
                                      onChange={(e) => setEditingAccountsStaff({ ...editingAccountsStaff, section: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Phone Number *</label>
                                    <input
                                      type="tel"
                                      required
                                      value={editingAccountsStaff.phone || ''}
                                      onChange={(e) => setEditingAccountsStaff({ ...editingAccountsStaff, phone: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Email Address</label>
                                    <input
                                      type="email"
                                      value={editingAccountsStaff.email || ''}
                                      onChange={(e) => setEditingAccountsStaff({ ...editingAccountsStaff, email: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Save Changes
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => { setIsEditAccountsModalOpen(false); setEditingAccountsStaff(null); }}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 9: Edit Patient Modal */}
                        {isEditPatientModalOpen && editingPatient && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150 my-6">
                              <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-6 text-white flex items-center justify-between">
                                <div>
                                  <span className="text-[10px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded uppercase">
                                    Patient ID: {editingPatient.patient_id}
                                  </span>
                                  <h3 className="text-lg font-bold mt-1">Edit Patient Profile</h3>
                                  <p className="text-xs text-cyan-100">Update medical records & patient contact information</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => { setIsEditPatientModalOpen(false); setEditingPatient(null); }}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleUpdatePatientSubmit} className="p-6 space-y-3.5 text-xs">
                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Patient Full Name *</label>
                                  <input
                                    type="text"
                                    required
                                    value={editingPatient.name || ''}
                                    onChange={(e) => setEditingPatient({ ...editingPatient, name: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Phone Number *</label>
                                    <input
                                      type="tel"
                                      required
                                      value={editingPatient.phone || ''}
                                      onChange={(e) => setEditingPatient({ ...editingPatient, phone: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Email Address</label>
                                    <input
                                      type="email"
                                      value={editingPatient.email || ''}
                                      onChange={(e) => setEditingPatient({ ...editingPatient, email: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Residential Address</label>
                                  <input
                                    type="text"
                                    value={editingPatient.address || ''}
                                    onChange={(e) => setEditingPatient({ ...editingPatient, address: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Blood Group</label>
                                    <select
                                      value={editingPatient.blood_group || 'O+'}
                                      onChange={(e) => setEditingPatient({ ...editingPatient, blood_group: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    >
                                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                                        <option key={bg} value={bg}>{bg}</option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Gender</label>
                                    <select
                                      value={editingPatient.gender || 'Male'}
                                      onChange={(e) => setEditingPatient({ ...editingPatient, gender: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    >
                                      <option value="Male">Male</option>
                                      <option value="Female">Female</option>
                                      <option value="Other">Other</option>
                                    </select>
                                  </div>
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-cyan-700 hover:bg-cyan-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Save Changes
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => { setIsEditPatientModalOpen(false); setEditingPatient(null); }}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 10: Add Appointment Modal */}
                        {isAddAppointmentModalOpen && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150 my-6">
                              <div className="bg-gradient-to-r from-cyan-700 to-blue-700 p-6 text-white flex items-center justify-between">
                                <div>
                                  <h3 className="text-lg font-bold">Admin Doctor Appointment Booking</h3>
                                  <p className="text-xs text-cyan-200">Book new serial directly into doctor's consultation queue</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setIsAddAppointmentModalOpen(false)}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleScheduleAppointmentSubmit} className="p-6 space-y-3.5 text-xs">
                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Patient ID *</label>
                                    <input
                                      type="text"
                                      required
                                      placeholder="e.g. P01"
                                      value={appointmentForm.patient_id}
                                      onChange={(e) => setAppointmentForm({ ...appointmentForm, patient_id: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Patient Name *</label>
                                    <input
                                      type="text"
                                      required
                                      placeholder="e.g. Akramul Hasan"
                                      value={appointmentForm.patient_name}
                                      onChange={(e) => setAppointmentForm({ ...appointmentForm, patient_name: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Patient Phone *</label>
                                    <input
                                      type="tel"
                                      required
                                      placeholder="017xxxxxxxx"
                                      value={appointmentForm.patient_phone}
                                      onChange={(e) => setAppointmentForm({ ...appointmentForm, patient_phone: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Select Doctor *</label>
                                    <select
                                      required
                                      value={appointmentForm.doctor_id}
                                      onChange={(e) => setAppointmentForm({ ...appointmentForm, doctor_id: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    >
                                      <option value="">-- Choose Specialist Doctor --</option>
                                      {doctors.map(d => (
                                        <option key={d.id} value={d.id}>{d.name} ({d.specialty})</option>
                                      ))}
                                    </select>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Appointment Date *</label>
                                    <input
                                      type="date"
                                      required
                                      value={appointmentForm.appointment_date}
                                      onChange={(e) => setAppointmentForm({ ...appointmentForm, appointment_date: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Time Slot *</label>
                                    <input
                                      type="text"
                                      value={appointmentForm.appointment_time}
                                      onChange={(e) => setAppointmentForm({ ...appointmentForm, appointment_time: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Symptoms / Purpose</label>
                                  <input
                                    type="text"
                                    value={appointmentForm.symptoms}
                                    onChange={(e) => setAppointmentForm({ ...appointmentForm, symptoms: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                  />
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-cyan-700 hover:bg-cyan-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Confirm & Book Serial
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setIsAddAppointmentModalOpen(false)}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 11: Add Medicine Modal */}
                        {isAddMedicineModalOpen && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150 my-6">
                              <div className="bg-gradient-to-r from-emerald-800 to-teal-800 p-6 text-white flex items-center justify-between">
                                <div>
                                  <h3 className="text-lg font-bold">Add Medicine to Pharmacy</h3>
                                  <p className="text-xs text-emerald-200">Register new drug into hospital inventory</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setIsAddMedicineModalOpen(false)}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleAddMedicineSubmit} className="p-6 space-y-3.5 text-xs">
                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Medicine Brand Name *</label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. Napa Extra, Maxpro 20mg"
                                    value={medicineForm.name}
                                    onChange={(e) => setMedicineForm({ ...medicineForm, name: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Therapeutic Category</label>
                                    <input
                                      type="text"
                                      value={medicineForm.category}
                                      onChange={(e) => setMedicineForm({ ...medicineForm, category: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Dosage Form</label>
                                    <input
                                      type="text"
                                      value={medicineForm.form}
                                      onChange={(e) => setMedicineForm({ ...medicineForm, form: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Selling Price (৳) *</label>
                                    <input
                                      type="number"
                                      required
                                      value={medicineForm.price}
                                      onChange={(e) => setMedicineForm({ ...medicineForm, price: Number(e.target.value) })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Manufacturer / Pharma</label>
                                    <input
                                      type="text"
                                      value={medicineForm.manufacturer}
                                      onChange={(e) => setMedicineForm({ ...medicineForm, manufacturer: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 pt-1">
                                  <input
                                    type="checkbox"
                                    id="add-rx-req"
                                    checked={medicineForm.prescriptionRequired}
                                    onChange={(e) => setMedicineForm({ ...medicineForm, prescriptionRequired: e.target.checked })}
                                    className="w-4 h-4 text-emerald-600 rounded border-slate-300"
                                  />
                                  <label htmlFor="add-rx-req" className="font-bold text-slate-800 dark:text-slate-200">
                                    {isBn ? 'ডাক্তারের প্রেসক্রিপশন আবশ্যক' : "Requires Doctor's Prescription"}
                                  </label>
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Add to Medicine Roster
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setIsAddMedicineModalOpen(false)}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 12: Edit Medicine Modal */}
                        {isEditMedicineModalOpen && editingMedicine && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150 my-6">
                              <div className="bg-gradient-to-r from-emerald-800 to-teal-800 p-6 text-white flex items-center justify-between">
                                <div>
                                  <h3 className="text-lg font-bold">Edit Medicine Details</h3>
                                  <p className="text-xs text-emerald-200">Update drug name, price and manufacturer</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => { setIsEditMedicineModalOpen(false); setEditingMedicine(null); }}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleUpdateMedicineSubmit} className="p-6 space-y-3.5 text-xs">
                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Medicine Brand Name *</label>
                                  <input
                                    type="text"
                                    required
                                    value={editingMedicine.name || ''}
                                    onChange={(e) => setEditingMedicine({ ...editingMedicine, name: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Therapeutic Category</label>
                                    <input
                                      type="text"
                                      value={editingMedicine.category || ''}
                                      onChange={(e) => setEditingMedicine({ ...editingMedicine, category: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Dosage Form</label>
                                    <input
                                      type="text"
                                      value={editingMedicine.form || ''}
                                      onChange={(e) => setEditingMedicine({ ...editingMedicine, form: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Price (৳) *</label>
                                    <input
                                      type="number"
                                      required
                                      value={editingMedicine.price || ''}
                                      onChange={(e) => setEditingMedicine({ ...editingMedicine, price: Number(e.target.value) })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Manufacturer</label>
                                    <input
                                      type="text"
                                      value={editingMedicine.manufacturer || ''}
                                      onChange={(e) => setEditingMedicine({ ...editingMedicine, manufacturer: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                  </div>
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Save Changes
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => { setIsEditMedicineModalOpen(false); setEditingMedicine(null); }}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 13: Add Lab Test Modal */}
                        {isAddLabTestModalOpen && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150 my-6">
                              <div className="bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white flex items-center justify-between">
                                <div>
                                  <h3 className="text-lg font-bold">Add Diagnostic Test Package</h3>
                                  <p className="text-xs text-blue-200">Register new pathology test into laboratory catalog</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setIsAddLabTestModalOpen(false)}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleAddLabTestSubmit} className="p-6 space-y-3.5 text-xs">
                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Test Package Title *</label>
                                  <input
                                    type="text"
                                    required
                                    placeholder="e.g. Complete Blood Count (CBC) with ESR"
                                    value={labTestForm.title}
                                    onChange={(e) => setLabTestForm({ ...labTestForm, title: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Diagnostic Category</label>
                                    <input
                                      type="text"
                                      value={labTestForm.category}
                                      onChange={(e) => setLabTestForm({ ...labTestForm, category: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Test Price (৳) *</label>
                                    <input
                                      type="number"
                                      required
                                      value={labTestForm.price}
                                      onChange={(e) => setLabTestForm({ ...labTestForm, price: Number(e.target.value) })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Fasting Requirement</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. 10-12 hours fasting"
                                      value={labTestForm.fastingRequired}
                                      onChange={(e) => setLabTestForm({ ...labTestForm, fastingRequired: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Report Delivery Time</label>
                                    <input
                                      type="text"
                                      placeholder="e.g. Within 24 Hours"
                                      value={labTestForm.reportDeliveryTime}
                                      onChange={(e) => setLabTestForm({ ...labTestForm, reportDeliveryTime: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                  </div>
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Add Diagnostic Test
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setIsAddLabTestModalOpen(false)}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}

                        {/* MODAL 14: Edit Lab Test Modal */}
                        {isEditLabTestModalOpen && editingLabTest && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150 my-6">
                              <div className="bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white flex items-center justify-between">
                                <div>
                                  <h3 className="text-lg font-bold">Edit Diagnostic Test Package</h3>
                                  <p className="text-xs text-blue-200">Update pathology test parameters and pricing</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => { setIsEditLabTestModalOpen(false); setEditingLabTest(null); }}
                                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
                                >
                                  ✕
                                </button>
                              </div>

                              <form onSubmit={handleUpdateLabTestSubmit} className="p-6 space-y-3.5 text-xs">
                                <div>
                                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Test Title *</label>
                                  <input
                                    type="text"
                                    required
                                    value={editingLabTest.title || ''}
                                    onChange={(e) => setEditingLabTest({ ...editingLabTest, title: e.target.value })}
                                    className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Category</label>
                                    <input
                                      type="text"
                                      value={editingLabTest.category || ''}
                                      onChange={(e) => setEditingLabTest({ ...editingLabTest, category: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Test Price (৳) *</label>
                                    <input
                                      type="number"
                                      required
                                      value={editingLabTest.price || ''}
                                      onChange={(e) => setEditingLabTest({ ...editingLabTest, price: Number(e.target.value) })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Fasting Requirement</label>
                                    <input
                                      type="text"
                                      value={editingLabTest.fastingRequired || ''}
                                      onChange={(e) => setEditingLabTest({ ...editingLabTest, fastingRequired: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Delivery Time</label>
                                    <input
                                      type="text"
                                      value={editingLabTest.reportDeliveryTime || ''}
                                      onChange={(e) => setEditingLabTest({ ...editingLabTest, reportDeliveryTime: e.target.value })}
                                      className="w-full border border-slate-300 dark:border-slate-600 rounded-xl px-3.5 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                  </div>
                                </div>

                                <div className="flex gap-3 pt-3">
                                  <button
                                    type="submit"
                                    className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                                  >
                                    Save Changes
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => { setIsEditLabTestModalOpen(false); setEditingLabTest(null); }}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}
                        {adminViewingReceipt && (
                          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                            <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-6">

                              {/* Header Banner */}
                              <div className="bg-gradient-to-r from-emerald-800 to-teal-900 p-6 text-white flex justify-between items-start">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-bold">
                                      <Receipt className="w-4 h-4 text-emerald-200" />
                                    </div>
                                    <div>
                                      <h3 className="text-base font-black tracking-wide">MEDICARE HOSPITAL & DIAGNOSTIC CENTER</h3>
                                      <p className="text-[10px] text-emerald-200">Official Cash Collection Receipt & Accounts Voucher</p>
                                    </div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setAdminViewingReceipt(null)}
                                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Receipt Body */}
                              <div className="p-6 space-y-5 text-xs text-slate-700 bg-white" id="admin-printable-receipt">

                                {/* Receipt & Voucher Meta */}
                                <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                                  <div className="space-y-1">
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Voucher / Invoice No</span>
                                    <span className="font-mono font-black text-sm text-purple-950 block">
                                      {adminViewingReceipt.invoice_code}
                                    </span>
                                    <span className="text-[10px] text-slate-500 block">
                                      Date: <strong>{adminViewingReceipt.created_at || '2026-11-24'}</strong>
                                    </span>
                                  </div>
                                  <div className="space-y-1 text-right">
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Cashier / Billing Counter</span>
                                    <span className="font-mono font-bold text-xs text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
                                      {adminViewingReceipt.cashier_code || 'A101'}
                                    </span>
                                    <span className="text-[11px] font-bold text-slate-800 block">
                                      {adminViewingReceipt.cashier_name || 'Accounts Officer'}
                                    </span>
                                  </div>
                                </div>

                                {/* Patient & Doctor Meta */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50/60 rounded-2xl border border-slate-100">
                                  <div className="space-y-1">
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Patient Details</span>
                                    <span className="font-extrabold text-slate-900 block text-xs">
                                      {adminViewingReceipt.patient_name}
                                    </span>
                                    <span className="font-mono text-[11px] font-bold text-cyan-800 block">
                                      ID: {adminViewingReceipt.patient_id}
                                    </span>
                                    {adminViewingReceipt.patient_phone && (
                                      <span className="text-[11px] text-slate-500 block">
                                        📞 {adminViewingReceipt.patient_phone}
                                      </span>
                                    )}
                                  </div>
                                  <div className="space-y-1 sm:text-right">
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Referred By (পরামর্শক)</span>
                                    <span className="font-bold text-purple-900 block text-xs">
                                      {adminViewingReceipt.referred_doctor?.name || 'Hospital General OPD / Self'}
                                    </span>
                                    <span className="text-[10px] text-slate-500 block">
                                      Payment Method: <strong className="text-emerald-700">{adminViewingReceipt.payment_method || 'Cash Counter'}</strong>
                                    </span>
                                  </div>
                                </div>

                                {/* Itemized Table */}
                                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                                  <table className="w-full text-left text-xs">
                                    <thead>
                                      <tr className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px] border-b border-slate-200">
                                        <th className="py-2.5 px-3">#</th>
                                        <th className="py-2.5 px-3">Service Description / Test Charge</th>
                                        <th className="py-2.5 px-3 text-right">Amount (৳)</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                      {adminViewingReceipt.items && adminViewingReceipt.items.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/50">
                                          <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                                          <td className="py-2.5 px-3 font-semibold text-slate-800">{item.description}</td>
                                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                                            ৳ {Number(item.amount).toLocaleString()}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                    <tfoot>
                                      <tr className="border-t border-slate-200 bg-slate-50/80">
                                        <td colSpan="2" className="py-2 px-3 text-right font-bold text-slate-600">Subtotal:</td>
                                        <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                          ৳ {Number(adminViewingReceipt.subtotal || adminViewingReceipt.total_amount).toLocaleString()}
                                        </td>
                                      </tr>
                                      {Number(adminViewingReceipt.discount_amount) > 0 && (
                                        <tr className="bg-slate-50/80 text-rose-600">
                                          <td colSpan="2" className="py-1 px-3 text-right font-bold text-xs">Discount:</td>
                                          <td className="py-1 px-3 text-right font-mono font-bold">
                                            - ৳ {Number(adminViewingReceipt.discount_amount).toLocaleString()}
                                          </td>
                                        </tr>
                                      )}
                                      <tr className="border-t-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-black">
                                        <td colSpan="2" className="py-2.5 px-3 text-right text-xs">
                                          {isBn ? 'সর্বমোট পরিশোধিত:' : 'Net Amount Paid:'}
                                        </td>
                                        <td className="py-2.5 px-3 text-right font-mono text-base">
                                          ৳ {Number(adminViewingReceipt.total_amount).toLocaleString()}
                                        </td>
                                      </tr>
                                    </tfoot>
                                  </table>
                                </div>

                                {/* Status & Hospital Seal */}
                                <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-xs">
                                  <div>
                                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-100/70 border border-emerald-200 px-2.5 py-1 rounded-full text-[10px]">
                                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> PAID IN FULL (পরিশোধিত)
                                    </span>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-[10px] text-slate-400 block">Authorized Cashier Signature</span>
                                    <span className="font-mono font-bold text-xs text-slate-800">
                                      {adminViewingReceipt.cashier_code || 'A101'}
                                    </span>
                                  </div>
                                </div>

                              </div>

                              {/* Modal Bottom Actions */}
                              <div className="bg-slate-100 p-4 border-t border-slate-200 flex items-center justify-between gap-3">
                                <span className="text-xs text-slate-500 font-medium">
                                  Receipt: <strong className="font-mono text-purple-900">{adminViewingReceipt.invoice_code}</strong>
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors shadow-sm"
                                  >
                                    <Printer className="w-4 h-4" /> Print / Save Voucher PDF
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setAdminViewingReceipt(null)}
                                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                                  >
                                    Close
                                  </button>
                                </div>
                              </div>

                            </div>
                          </div>
                        )}

                    </div>
                    );
};

                    export default AdminDashboard;
