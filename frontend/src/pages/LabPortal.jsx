import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import ProfileSettingsView from '../components/ProfileSettingsView';
import { 
  FlaskConical, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  Printer, 
  Plus, 
  Eye, 
  FileText, 
  Activity, 
  Check, 
  Microscope, 
  ShieldCheck, 
  QrCode,
  Droplet,
  Trash2,
  Settings,
  User,
  X,
  MapPin,
  Phone,
  Stethoscope
} from 'lucide-react';

const LabPortal = ({ setActivePage }) => {
  const { user } = useAuth();
  const { isBn } = useLanguage();
  const { labBookings, updateLabBookingStatus, labReports, issueLabReport, prescriptions } = useData();

  // Access Control Guard
  if (!user || (user.role !== 'lab_staff' && user.role !== 'admin')) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-rose-200 text-center space-y-4 shadow-xl">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {isBn ? 'অনুমতি সংরক্ষিত' : 'Access Restricted'}
          </h2>
          <p className="text-xs text-slate-500">
            {isBn
              ? 'এই পোর্টালটি শুধুমাত্র ল্যাব কর্মকর্তা ও প্যাথলজিস্টদের (L101+) জন্য সংরক্ষিত। আপনার বর্তমান রোল: '
              : 'This portal is restricted to lab staff & pathologists (L101+). Your current role: '}
            <strong>{user?.role || (isBn ? 'অতিথি' : 'Guest')}</strong>
          </p>
          <button
            onClick={() => setActivePage(user?.role === 'patient' ? 'patient-dashboard' : 'home')}
            className="w-full bg-blue-600 text-white font-bold py-2.5 rounded-xl text-xs"
          >
            {isBn ? 'আপনার নির্ধারিত পোর্টালে যান' : 'Go to Your Designated Portal'}
          </button>
        </div>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState('requests'); // 'requests' | 'reports' | 'patient-lookup' | 'equipment' | 'profile'
  const [requestScope, setRequestScope] = useState('recent'); // 'recent' | 'archive'
  const [searchTerm, setSearchTerm] = useState('');
  const [reportSearchTerm, setReportSearchTerm] = useState('');
  const [patientSearchId, setPatientSearchId] = useState('P01');
  const [selectedBookingForReport, setSelectedBookingForReport] = useState(null);
  const [viewingReport, setViewingReport] = useState(null);

  // Gate: ONLY diagnostic tests submitted and paid from Accounts
  const accountsPaidBookings = labBookings.filter(b => b.created_from_accounts || b.invoice_code || b.paid);

  // Helper to fetch complete patient info across database & local cache
  const getPatientMasterInfo = (searchId) => {
    if (!searchId) return null;
    const query = searchId.trim().toUpperCase();

    // 1. Check if query is a Test Number (e.g. 112233)
    const testMatch = accountsPaidBookings.find(b => b.test_number && b.test_number.toUpperCase() === query);
    const resolvedId = testMatch ? (testMatch.patient_id || 'P01').toUpperCase() : query;

    const registered = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');
    let found = registered.find(u => u.patient_id && u.patient_id.toUpperCase() === resolvedId);
    
    if (!found && (resolvedId === 'P01' || resolvedId === 'JOHN DOE' || resolvedId.includes('01811112233'))) {
      found = {
        patient_id: 'P01',
        name: 'John Doe',
        phone: '01811112233',
        email: 'patient@medicare.com',
        address: 'House 14, Road 5, Dhanmondi, Dhaka',
        blood_group: 'B+',
        gender: 'Male',
        age: 45
      };
    }

    if (!found && (resolvedId === 'P02' || resolvedId.includes('AKRAMUL') || resolvedId.includes('TANVIR') || resolvedId.includes('01568812468') || resolvedId.includes('01712345678'))) {
      found = {
        patient_id: 'P02',
        name: 'Akramul Hasan',
        phone: '01568812468',
        email: 'akramul@medicare.com',
        address: 'Dhaka, Bangladesh',
        blood_group: 'A+',
        gender: 'Male',
        age: 32
      };
    }

    if (!found) {
      found = registered.find(u => 
        (u.name && u.name.toUpperCase().includes(resolvedId)) ||
        (u.phone && u.phone.includes(resolvedId)) ||
        (u.patient_id && u.patient_id.toUpperCase().includes(resolvedId))
      );
    }

    // Also check accounts bookings if user not found in registered
    if (!found && testMatch) {
      found = {
        patient_id: testMatch.patient_id || 'P01',
        name: testMatch.patient_name || 'Patient',
        phone: testMatch.patient_phone || '',
        email: '',
        address: 'Dhaka, Bangladesh',
        blood_group: 'A+',
        gender: 'Other',
        age: 35
      };
    }

    return found || null;
  };

  const currentLookupPatient = getPatientMasterInfo(patientSearchId);
  const patientPrescriptions = prescriptions.filter(p => 
    (currentLookupPatient && p.patient_id && p.patient_id.toUpperCase() === currentLookupPatient.patient_id.toUpperCase()) ||
    (currentLookupPatient && p.patient_name && p.patient_name.toLowerCase() === currentLookupPatient.name.toLowerCase())
  );
  const patientBookings = accountsPaidBookings.filter(b => 
    (currentLookupPatient && b.patient_id && b.patient_id.toUpperCase() === currentLookupPatient.patient_id.toUpperCase()) ||
    (currentLookupPatient && b.patient_name && b.patient_name.toLowerCase() === currentLookupPatient.name.toLowerCase())
  );

  // New Report Entry Form
  const [reportForm, setReportForm] = useState({
    testName: 'Complete Blood Count (CBC) with ESR',
    specimen: 'Whole Blood (EDTA)',
    parameters: [
      { parameter: 'Hemoglobin (Hb)', result: '14.2', unit: 'g/dL', reference: '13.0 - 17.0 g/dL', flag: 'NORMAL' },
      { parameter: 'Total WBC Count', result: '7,800', unit: '/cu.mm', reference: '4,000 - 11,000', flag: 'NORMAL' },
      { parameter: 'Platelet Count', result: '240,000', unit: '/cu.mm', reference: '150,000 - 450,000', flag: 'NORMAL' },
      { parameter: 'ESR (Westergren)', result: '12', unit: 'mm in 1st hr', reference: '0 - 15 mm', flag: 'NORMAL' }
    ],
    impression: 'Normal hematological profile. No significant cytopenia or leukocytosis noted.'
  });

  const staffName = user?.name || 'Md. Rafiqul Islam';
  const staffCode = user?.patient_id || user?.employee_code || 'L101';

  // Helper to determine if a test report has already been submitted / verified
  const isReportSubmitted = (booking) => {
    if (!booking) return false;
    if (booking.status === 'Completed') return true;
    return labReports.some(r => {
      if (r.booking_id && String(r.booking_id) === String(booking.id)) return true;
      if (booking.test_number && r.test_number) {
        return String(r.test_number) === String(booking.test_number);
      }
      // Only fall back to name matching when report lacks a specific test_number/booking_id
      if (!r.test_number && !r.booking_id) {
        return r.patient_id === booking.patient_id && (r.test_name === booking.package_name || r.test_name === booking.test_name);
      }
      return false;
    });
  };

  // Only ACTIVE tests in Requests queue (Awaiting sample collection or entering findings)
  // Sorted latest-first so newly billed tests always appear at the top
  const activeLabBookings = [...accountsPaidBookings]
    .filter(b => !isReportSubmitted(b))
    .sort((a, b) => {
      const numA = parseInt(a.test_number || 0, 10) || 0;
      const numB = parseInt(b.test_number || 0, 10) || 0;
      if (numA !== numB) return numB - numA;
      return String(b.id).localeCompare(String(a.id));
    });

  const RECENT_LIMIT = 5;
  const recentActiveBookings = activeLabBookings.slice(0, RECENT_LIMIT);
  const archiveActiveBookings = activeLabBookings.slice(RECENT_LIMIT);

  const pendingSamples = activeLabBookings.filter(b => b.status === 'Pending');
  const confirmedSamples = activeLabBookings.filter(b => b.status === 'Confirmed');
  const completedSamples = labReports;

  const baseBookingsForScope = searchTerm.trim()
    ? activeLabBookings
    : (requestScope === 'recent' ? recentActiveBookings : archiveActiveBookings);

  const filteredBookings = baseBookingsForScope.filter(b => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase().trim();
    return (
      (b.test_number && b.test_number.toLowerCase().includes(q)) ||
      (b.patient_id && b.patient_id.toLowerCase().includes(q)) ||
      (b.patient_name && b.patient_name.toLowerCase().includes(q)) ||
      (b.package_name && b.package_name.toLowerCase().includes(q)) ||
      (b.invoice_code && b.invoice_code.toLowerCase().includes(q)) ||
      (b.id && String(b.id).toLowerCase().includes(q)) ||
      (b.patient_phone && b.patient_phone.includes(q))
    );
  });

  // Filtered reports for TAB 2 (Verified Diagnostic Reports Archive) - sorted latest first
  const filteredReports = [...labReports]
    .sort((a, b) => {
      const timeA = typeof a.id === 'number' ? a.id : 0;
      const timeB = typeof b.id === 'number' ? b.id : 0;
      return timeB - timeA;
    })
    .filter(rep => {
      if (!reportSearchTerm.trim()) return true;
      const q = reportSearchTerm.toLowerCase().trim();
      return (
        (rep.report_code && rep.report_code.toLowerCase().includes(q)) ||
        (rep.patient_id && rep.patient_id.toLowerCase().includes(q)) ||
        (rep.patient_name && rep.patient_name.toLowerCase().includes(q)) ||
        (rep.test_name && rep.test_name.toLowerCase().includes(q)) ||
        (rep.patient_phone && rep.patient_phone.includes(q)) ||
        (rep.test_number && String(rep.test_number).toLowerCase().includes(q))
      );
    });

  // Auto-Match detector for immediate highlight card in Requests tab
  const matchedTestOrPatient = (() => {
    if (!searchTerm.trim()) return null;
    const q = searchTerm.trim().toUpperCase();

    // 1. Check match on test_number in active bookings
    const testMatch = activeLabBookings.find(b => b.test_number && b.test_number.toUpperCase() === q);
    if (testMatch) {
      const allTestsForThisPatient = activeLabBookings.filter(b => 
        (testMatch.patient_id && b.patient_id && b.patient_id.toUpperCase() === testMatch.patient_id.toUpperCase()) ||
        (testMatch.invoice_code && b.invoice_code && b.invoice_code === testMatch.invoice_code)
      );
      return {
        matchType: 'test',
        highlightTestId: testMatch.test_number,
        patient_id: testMatch.patient_id,
        patient_name: testMatch.patient_name,
        patient_phone: testMatch.patient_phone,
        invoice_code: testMatch.invoice_code,
        tests: allTestsForThisPatient
      };
    }

    // 2. Check match on patient_id in active bookings
    const patientMatches = activeLabBookings.filter(b => b.patient_id && b.patient_id.toUpperCase() === q);
    if (patientMatches.length > 0) {
      return {
        matchType: 'patient',
        patient_id: patientMatches[0].patient_id,
        patient_name: patientMatches[0].patient_name,
        patient_phone: patientMatches[0].patient_phone,
        invoice_code: patientMatches[0].invoice_code,
        tests: patientMatches
      };
    }

    // 3. If no active tests match, check if already completed and in Verified Reports Archive
    const completedReport = labReports.find(r => 
      (r.test_number && String(r.test_number).toUpperCase() === q) ||
      (r.patient_id && r.patient_id.toUpperCase() === q) ||
      (r.report_code && r.report_code.toUpperCase() === q) ||
      (r.booking_id && String(r.booking_id).toUpperCase() === q)
    );
    if (completedReport) {
      return {
        matchType: 'already_submitted',
        report: completedReport
      };
    }

    return null;
  })();

  // Dynamic Test Templates Resolver - ensures CBC shows only CBC, Creatinine shows only Creatinine, etc.
  const getTestTemplate = (rawTestName = '') => {
    const name = String(rawTestName).toLowerCase().trim();

    // 1. Serum Creatinine / Kidney Function alone
    if (name.includes('creatinin') && !name.includes('full body') && !name.includes('executive')) {
      return {
        testName: rawTestName || 'Serum Creatinine (Kidney Function)',
        specimen: 'Venous Blood (Serum)',
        parameters: [
          { parameter: 'Serum Creatinine', result: '1.0', unit: 'mg/dL', reference: '0.7 - 1.3 mg/dL', flag: 'NORMAL' }
        ],
        impression: 'Serum creatinine level is normal. Glomerular filtration and renal clearance function are satisfactory.'
      };
    }

    // 2. Complete Blood Count / CBC / Hemoglobin / ESR alone
    if ((name.includes('cbc') || name.includes('blood count') || name.includes('hemoglobin') || name.includes('esr')) && !name.includes('urine') && !name.includes('full body') && !name.includes('executive')) {
      return {
        testName: rawTestName || 'Complete Blood Count (CBC) with ESR',
        specimen: 'Whole Blood (EDTA)',
        parameters: [
          { parameter: 'Hemoglobin (Hb)', result: '14.2', unit: 'g/dL', reference: '13.0 - 17.5 g/dL', flag: 'NORMAL' },
          { parameter: 'Total WBC Count', result: '7,800', unit: '/cu.mm', reference: '4,000 - 11,000 /cu.mm', flag: 'NORMAL' },
          { parameter: 'Platelet Count', result: '240,000', unit: '/cu.mm', reference: '150,000 - 450,000 /cu.mm', flag: 'NORMAL' },
          { parameter: 'ESR (Westergren)', result: '12', unit: 'mm in 1st hr', reference: '0 - 15 mm', flag: 'NORMAL' },
          { parameter: 'RBC Count', result: '4.8', unit: 'million/uL', reference: '4.5 - 5.9 million/uL', flag: 'NORMAL' }
        ],
        impression: 'Normal hematological profile. No acute infection, leukocytosis, or anemia detected.'
      };
    }

    // 3. Routine Clinical Diagnostic Package (CBC & Urine R/E Combo)
    if ((name.includes('cbc') && name.includes('urine')) || name.includes('routine clinical diagnostic package')) {
      return {
        testName: rawTestName || 'Routine Clinical Diagnostic Package (CBC & Urine R/E)',
        specimen: 'Whole Blood (EDTA) & Fresh Urine',
        parameters: [
          { parameter: 'Hemoglobin (Hb)', result: '13.8', unit: 'g/dL', reference: '13.0 - 17.5 g/dL', flag: 'NORMAL' },
          { parameter: 'Total WBC Count', result: '7,400', unit: '/cu.mm', reference: '4,000 - 11,000 /cu.mm', flag: 'NORMAL' },
          { parameter: 'Platelet Count', result: '250,000', unit: '/cu.mm', reference: '150,000 - 450,000 /cu.mm', flag: 'NORMAL' },
          { parameter: 'ESR (Westergren)', result: '10', unit: 'mm in 1st hr', reference: '0 - 15 mm', flag: 'NORMAL' },
          { parameter: 'Urine Pus Cells', result: '2-3', unit: '/HPF', reference: '0 - 5 /HPF', flag: 'NORMAL' },
          { parameter: 'Urine Sugar / Albumin', result: 'Nil', unit: '', reference: 'Nil', flag: 'NORMAL' }
        ],
        impression: 'Hematological and urine routine parameters are within normal biological limits.'
      };
    }

    // 4. Urine Routine / Urine R/E alone
    if (name.includes('urine')) {
      return {
        testName: rawTestName || 'Urine Routine & Microscopic Examination (R/E)',
        specimen: 'Fresh Mid-Stream Urine',
        parameters: [
          { parameter: 'Physical: Color & Clarity', result: 'Pale Yellow, Clear', unit: '', reference: 'Pale Yellow, Clear', flag: 'NORMAL' },
          { parameter: 'Pus Cells (WBC)', result: '2-3', unit: '/HPF', reference: '0 - 5 /HPF', flag: 'NORMAL' },
          { parameter: 'Epithelial Cells', result: '1-2', unit: '/HPF', reference: 'Occasional (0-4 /HPF)', flag: 'NORMAL' },
          { parameter: 'RBC', result: 'Nil', unit: '/HPF', reference: 'Nil', flag: 'NORMAL' },
          { parameter: 'Protein / Albumin', result: 'Nil', unit: '', reference: 'Nil', flag: 'NORMAL' },
          { parameter: 'Glucose / Sugar', result: 'Nil', unit: '', reference: 'Nil', flag: 'NORMAL' }
        ],
        impression: 'Routine and microscopic examination of urine reveals no significant abnormality or active infection.'
      };
    }

    // 5. Lipid Profile / Cholesterol
    if (name.includes('lipid') || name.includes('cholesterol') || name.includes('triglyceride')) {
      return {
        testName: rawTestName || 'Lipid Profile (Fasting Serum)',
        specimen: 'Venous Blood (Fasting Serum)',
        parameters: [
          { parameter: 'Total Cholesterol', result: '185', unit: 'mg/dL', reference: '< 200 mg/dL', flag: 'NORMAL' },
          { parameter: 'HDL Cholesterol (Good)', result: '48', unit: 'mg/dL', reference: '> 40 mg/dL', flag: 'NORMAL' },
          { parameter: 'LDL Cholesterol (Bad)', result: '110', unit: 'mg/dL', reference: '< 100 mg/dL', flag: 'BORDERLINE' },
          { parameter: 'Triglycerides', result: '145', unit: 'mg/dL', reference: '< 150 mg/dL', flag: 'NORMAL' }
        ],
        impression: 'Lipid profile shows borderline LDL with normal Total Cholesterol and Triglycerides.'
      };
    }

    // 6. Blood Glucose / Sugar / FBS / 2HABF / RBS
    if ((name.includes('glucose') || name.includes('sugar') || name.includes('fbs') || name.includes('rbs') || name.includes('diabetes')) && !name.includes('hba1c')) {
      return {
        testName: rawTestName || 'Fasting Blood Sugar (FBS)',
        specimen: 'Fluoride Plasma / Venous Blood',
        parameters: [
          { parameter: 'Fasting Blood Sugar (FBS)', result: '5.4', unit: 'mmol/L', reference: '4.0 - 6.0 mmol/L', flag: 'NORMAL' }
        ],
        impression: 'Fasting glycemic level is within normal physiologic limits.'
      };
    }

    // 7. HbA1c
    if (name.includes('hba1c')) {
      return {
        testName: rawTestName || 'HbA1c (Glycated Hemoglobin)',
        specimen: 'Whole Blood (EDTA)',
        parameters: [
          { parameter: 'HbA1c (Glycated Hemoglobin)', result: '5.5', unit: '%', reference: '< 5.7% (Non-Diabetic)', flag: 'NORMAL' },
          { parameter: 'Estimated Average Glucose (eAG)', result: '111', unit: 'mg/dL', reference: '< 117 mg/dL', flag: 'NORMAL' }
        ],
        impression: 'Satisfactory three-month glycemic control within non-diabetic reference range.'
      };
    }

    // 8. Liver Function / LFT / SGPT / ALT / Bilirubin
    if (name.includes('liver') || name.includes('lft') || name.includes('sgpt') || name.includes('alt') || name.includes('bilirubin')) {
      return {
        testName: rawTestName || 'Liver Function Test (LFT Profile)',
        specimen: 'Venous Blood (Serum)',
        parameters: [
          { parameter: 'SGPT / ALT', result: '32', unit: 'U/L', reference: '< 45 U/L', flag: 'NORMAL' },
          { parameter: 'SGOT / AST', result: '28', unit: 'U/L', reference: '< 40 U/L', flag: 'NORMAL' },
          { parameter: 'Serum Bilirubin (Total)', result: '0.8', unit: 'mg/dL', reference: '0.2 - 1.2 mg/dL', flag: 'NORMAL' },
          { parameter: 'Alkaline Phosphatase (ALP)', result: '85', unit: 'U/L', reference: '40 - 130 U/L', flag: 'NORMAL' }
        ],
        impression: 'Hepatic enzymes and bilirubin markers are within normal physiological limits.'
      };
    }

    // 9. Thyroid / TSH / Hormone
    if (name.includes('thyroid') || name.includes('tsh') || name.includes('hormone')) {
      return {
        testName: rawTestName || 'Thyroid Stimulating Hormone (TSH)',
        specimen: 'Venous Blood (Serum)',
        parameters: [
          { parameter: 'TSH (Thyroid Stimulating Hormone)', result: '2.4', unit: 'uIU/mL', reference: '0.4 - 4.2 uIU/mL', flag: 'NORMAL' },
          { parameter: 'Free T4 (FT4)', result: '1.2', unit: 'ng/dL', reference: '0.8 - 1.8 ng/dL', flag: 'NORMAL' }
        ],
        impression: 'Euthyroid state. Thyroid function parameters are within optimal biological range.'
      };
    }

    // 10. Serum Electrolytes
    if (name.includes('electrolyte') || name.includes('sodium') || name.includes('potassium')) {
      return {
        testName: rawTestName || 'Serum Electrolytes Profile',
        specimen: 'Venous Blood (Serum)',
        parameters: [
          { parameter: 'Serum Sodium (Na+)', result: '140', unit: 'mmol/L', reference: '135 - 145 mmol/L', flag: 'NORMAL' },
          { parameter: 'Serum Potassium (K+)', result: '4.2', unit: 'mmol/L', reference: '3.5 - 5.0 mmol/L', flag: 'NORMAL' },
          { parameter: 'Serum Chloride (Cl-)', result: '102', unit: 'mmol/L', reference: '96 - 106 mmol/L', flag: 'NORMAL' }
        ],
        impression: 'Serum electrolytes balance is within normal homeostatic range.'
      };
    }

    // 11. Vitamin D / Vitamin D3
    if (name.includes('vitamin d') || name.includes('vit d') || name.includes('d3')) {
      return {
        testName: rawTestName || 'Serum 25-OH Vitamin D3',
        specimen: 'Venous Blood (Serum)',
        parameters: [
          { parameter: '25-OH Vitamin D Total', result: '38.5', unit: 'ng/mL', reference: '30 - 100 ng/mL (Sufficient)', flag: 'NORMAL' }
        ],
        impression: 'Optimal serum Vitamin D concentration. Adequate bone and immune status.'
      };
    }

    // 12. Dengue / NS1 / Serology
    if (name.includes('dengue') || name.includes('ns1')) {
      return {
        testName: rawTestName || 'Dengue NS1 Antigen & Antibody Panel',
        specimen: 'Venous Blood (Serum)',
        parameters: [
          { parameter: 'Dengue NS1 Antigen', result: 'Negative', unit: '', reference: 'Negative', flag: 'NORMAL' },
          { parameter: 'Dengue IgM Antibody', result: 'Negative', unit: '', reference: 'Negative', flag: 'NORMAL' },
          { parameter: 'Dengue IgG Antibody', result: 'Negative', unit: '', reference: 'Negative', flag: 'NORMAL' }
        ],
        impression: 'No serological evidence of acute or recent Dengue virus infection detected.'
      };
    }

    // 13. Cardiac / ECG / Echo
    if (name.includes('ecg') || name.includes('echo') || name.includes('cardiac')) {
      return {
        testName: rawTestName || 'Electrocardiogram (ECG / EKG)',
        specimen: 'Digital Diagnostic Tracing',
        parameters: [
          { parameter: 'Heart Rate & Rhythm', result: '74 bpm, Normal Sinus Rhythm', unit: '', reference: '60 - 100 bpm', flag: 'NORMAL' },
          { parameter: 'PR & QRS Interval', result: 'Normal Duration', unit: '', reference: 'PR: 0.12-0.20s, QRS: < 0.12s', flag: 'NORMAL' },
          { parameter: 'ST-T Segment', result: 'No ST elevation or depression', unit: '', reference: 'Isoelectric', flag: 'NORMAL' }
        ],
        impression: 'Normal electrocardiographic tracing. No acute ischemic or conduction disturbance seen.'
      };
    }

    // Default Fallback: Exactly 1 clean parameter matching that specific test name!
    return {
      testName: rawTestName || 'Diagnostic Laboratory Test',
      specimen: rawTestName && rawTestName.toLowerCase().includes('urine') ? 'Urine Sample' : 'Venous Blood (Serum)',
      parameters: [
        { parameter: rawTestName || 'Test Finding', result: 'Normal / Negative', unit: '', reference: 'Within Normal Limits', flag: 'NORMAL' }
      ],
      impression: `Test findings for ${rawTestName || 'this diagnostic test'} are within standard clinical physiological biological limits.`
    };
  };

  const handleOpenReportModal = (booking) => {
    setSelectedBookingForReport(booking);
    const template = getTestTemplate(booking.package_name || booking.test_name);
    setReportForm({
      testName: template.testName,
      specimen: template.specimen,
      parameters: template.parameters,
      impression: template.impression
    });
  };

  const handleParameterChange = (index, field, val) => {
    setReportForm(prev => {
      const updated = [...prev.parameters];
      updated[index][field] = val;
      return { ...prev, parameters: updated };
    });
  };

  const handleAddParameter = () => {
    setReportForm(prev => ({
      ...prev,
      parameters: [
        ...prev.parameters,
        { parameter: '', result: '', unit: '', reference: '', flag: 'NORMAL' }
      ]
    }));
  };

  const handleSaveReport = (e) => {
    e.preventDefault();
    if (!selectedBookingForReport) return;

    const reportData = {
      booking_id: selectedBookingForReport.id,
      test_number: selectedBookingForReport.test_number || selectedBookingForReport.id,
      invoice_code: selectedBookingForReport.invoice_code,
      patient_name: selectedBookingForReport.patient_name,
      patient_phone: selectedBookingForReport.patient_phone,
      patient_id: selectedBookingForReport.patient_id || 'P01',
      test_name: reportForm.testName,
      specimen: reportForm.specimen,
      technician_code: staffCode,
      technician_name: staffName,
      parameters: reportForm.parameters.filter(p => p.parameter.trim() !== ''),
      impression: reportForm.impression
    };

    const res = issueLabReport(reportData);
    setSelectedBookingForReport(null);
    setViewingReport(res.report);
    // Automatically switch activeTab to 'reports' (Verified Reports Archive) so the user immediately sees it in the archive
    setActiveTab('reports');
    setReportSearchTerm('');
  };

  return (
    <div className="py-8 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        
        {/* Lab Header Banner */}
        <div className="bg-gradient-to-r from-blue-900 via-sky-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-blue-500/20">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-black font-mono tracking-wider bg-blue-500/30 text-blue-200 border border-blue-400/30">
                Lab Officer ID: {staffCode}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/10 text-cyan-300">
                Department: Pathology & Clinical Biochemistry
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
              <span>{staffName}</span>
              <ShieldCheck className="w-6 h-6 text-cyan-400" />
            </h1>
            <p className="text-blue-200 text-xs sm:text-sm max-w-xl">
              MediCare Laboratory Information Management System (LIMS) • Real-time Analyzer Sync
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-blue-200">
              <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-xl">
                <Microscope className="w-3.5 h-3.5 text-cyan-400" /> Station: Diagnostic Lab Counter #02
              </span>
              <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-xl">
                <Clock className="w-3.5 h-3.5 text-cyan-400" /> Shift: Morning & Midday
              </span>
            </div>
          </div>

          <div className="bg-white/10 p-3.5 rounded-2xl border border-white/15 space-y-1.5 text-right shrink-0">
            <span className="text-[11px] text-blue-200 block font-medium">Auto-Analyzer Link:</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white shadow-sm">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
              All Analyzers Calibrated
            </span>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase mb-1">
              <span>Pending Samples</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-3xl font-black text-slate-900">{pendingSamples.length}</div>
            <p className="text-[11px] text-amber-600 font-semibold mt-1">Awaiting sample draw</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase mb-1">
              <span>In Analyzer</span>
              <Activity className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-3xl font-black text-slate-900">{confirmedSamples.length}</div>
            <p className="text-[11px] text-blue-600 font-semibold mt-1">Under testing run</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase mb-1">
              <span>Released Reports</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-3xl font-black text-slate-900">{labReports.length}</div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1">Verified & signed</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase mb-1">
              <span>Lab Billings</span>
              <FlaskConical className="w-4 h-4 text-cyan-600" />
            </div>
            <div className="text-3xl font-black text-slate-900">৳ {labBookings.reduce((s, b) => s + (b.price || 0), 0).toLocaleString()}</div>
            <p className="text-[11px] text-cyan-600 font-semibold mt-1">Total revenue processed</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('requests')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              activeTab === 'requests'
                ? 'bg-blue-800 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            Test Requests & Samples ({activeLabBookings.length})
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              activeTab === 'reports'
                ? 'bg-blue-800 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            Verified Diagnostic Reports ({labReports.length})
          </button>

          <button
            onClick={() => setActiveTab('equipment')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              activeTab === 'equipment'
                ? 'bg-blue-800 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Microscope className="w-4 h-4" />
            Analyzers & Equipment Health
          </button>

          <button
            onClick={() => setActiveTab('patient-lookup')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              activeTab === 'patient-lookup'
                ? 'bg-blue-800 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <User className="w-4 h-4" />
            {isBn ? 'রোগীর তথ্য ও প্রেসক্রিপশন (আইডি দিয়ে)' : 'Patient Search by ID'}
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              activeTab === 'profile'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Settings className="w-4 h-4 text-cyan-400" />
            {isBn ? 'প্রোফাইল ও নিরাপত্তা' : 'Profile & Security'}
          </button>
        </div>

        {/* TAB 1: Test Requests & Workflows */}
        {activeTab === 'requests' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Diagnostic Test Requests & Sample Flow</h3>
                <p className="text-xs text-slate-500">
                  Real-time synchronization with Accounts. Only tests paid at Accounts are shown here.
                </p>
              </div>

              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search Patient ID (P02, P01) or Test # (112233)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Recent vs Older Archive Toggle & Quick Select Patient Chips (Recent Only) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-400 font-bold text-[10px] uppercase">
                  {isBn ? 'সাম্প্রতিক রোগী:' : 'Recent Patients:'}
                </span>
                {Array.from(new Set(recentActiveBookings.map(b => b.patient_id).filter(Boolean))).map(pid => {
                  const sampleBooking = recentActiveBookings.find(b => b.patient_id === pid);
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setSearchTerm(pid)}
                      className={`px-2.5 py-0.5 rounded-lg font-mono font-bold text-[11px] border transition-all ${
                        searchTerm.toUpperCase() === pid.toUpperCase()
                          ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      {pid} ({sampleBooking?.patient_name?.split(' ')[0]})
                    </button>
                  );
                })}
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="text-[11px] font-bold text-rose-600 hover:underline px-1"
                  >
                    Clear Filter
                  </button>
                )}
              </div>

              {!searchTerm.trim() && (
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 self-start sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setRequestScope('recent')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      requestScope === 'recent'
                        ? 'bg-blue-700 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {isBn ? `সাম্প্রতিক (${recentActiveBookings.length})` : `Recent (${recentActiveBookings.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRequestScope('archive')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      requestScope === 'archive'
                        ? 'bg-slate-800 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {isBn ? `আর্কাইভ (${archiveActiveBookings.length})` : `Older Archive (${archiveActiveBookings.length})`}
                  </button>
                </div>
              )}
            </div>

            {/* When Searched Test/Patient is already completed & in Archive */}
            {matchedTestOrPatient && matchedTestOrPatient.matchType === 'already_submitted' && (
              <div className="bg-emerald-50 border-2 border-emerald-300 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm animate-in fade-in duration-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-bold shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-900 font-mono">
                      Report #{matchedTestOrPatient.report.report_code} &bull; Submitted & Verified
                    </span>
                    <h5 className="font-bold text-slate-900 text-sm mt-0.5">
                      {matchedTestOrPatient.report.test_name} — {matchedTestOrPatient.report.patient_name} (ID: {matchedTestOrPatient.report.patient_id})
                    </h5>
                    <p className="text-xs text-slate-600">
                      এই টেস্টের রিপোর্ট সফলভাবে সাবমিট ও ভেরিফাই করা হয়েছে। এটি শুধুমাত্র "Verified Diagnostic Reports" আর্কাইভে সংরক্ষিত আছে।
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setViewingReport(matchedTestOrPatient.report);
                    setActiveTab('reports');
                  }}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all shrink-0"
                >
                  <Eye className="w-4 h-4" />
                  <span>View in Archive</span>
                </button>
              </div>
            )}

            {/* Auto-Matched Highlight Card when Active Patient ID or Test ID is searched */}
            {matchedTestOrPatient && matchedTestOrPatient.matchType !== 'already_submitted' && (
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-300 p-5 rounded-2xl shadow-sm space-y-3 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-blue-200 pb-2.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-blue-600 text-white font-mono font-black text-xs px-2.5 py-0.5 rounded-md">
                        {matchedTestOrPatient.matchType === 'test' ? `Test Token Match: #${matchedTestOrPatient.highlightTestId}` : `Patient ID Match: ${matchedTestOrPatient.patient_id}`}
                      </span>
                      <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded border border-emerald-200">
                        ✓ Paid at Accounts ({matchedTestOrPatient.invoice_code || 'Accounts POS'})
                      </span>
                    </div>
                    <h4 className="text-base font-black text-slate-900 mt-1">
                      {matchedTestOrPatient.patient_name} <span className="font-mono text-cyan-800 text-xs font-bold">(Patient ID: {matchedTestOrPatient.patient_id})</span>
                    </h4>
                    <p className="text-xs text-slate-600">📞 Phone: {matchedTestOrPatient.patient_phone || 'N/A'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800 bg-white border border-slate-200 px-3 py-1 rounded-xl shadow-xs"
                  >
                    View All Tests
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-blue-900">
                    Prescribed & Paid Diagnostic Tests for this Patient ({matchedTestOrPatient.tests.length}):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {matchedTestOrPatient.tests.map(test => (
                      <div 
                        key={test.id} 
                        className={`p-3.5 rounded-xl border bg-white flex flex-col justify-between gap-3 shadow-xs ${
                          matchedTestOrPatient.highlightTestId === test.test_number ? 'ring-2 ring-blue-500 border-blue-400 bg-blue-50/40' : 'border-blue-200'
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <span className="font-mono font-black text-xs text-blue-900 bg-blue-100 px-2 py-0.5 rounded border border-blue-200">
                              Test ID: #{test.test_number || test.id}
                            </span>
                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              test.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                              test.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' :
                              'bg-amber-100 text-amber-800'
                            }`}>
                              {test.status}
                            </span>
                          </div>
                          <h5 className="font-bold text-slate-900 text-sm mt-1.5">{test.package_name}</h5>
                          <p className="text-xs text-slate-500">Specimen: {test.package_name.toLowerCase().includes('urine') ? 'Urine Sample' : 'Venous Blood'}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <span className="font-bold text-slate-900 text-xs">৳ {test.price} (Paid)</span>
                          <div className="flex items-center gap-2">
                            {test.status === 'Pending' && (
                              <button
                                type="button"
                                onClick={() => updateLabBookingStatus(test.id, 'Confirmed')}
                                className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg border border-blue-200 text-xs"
                              >
                                Collect Sample
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleOpenReportModal(test)}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center gap-1 shadow-sm"
                            >
                              <FileText className="w-3.5 h-3.5" /> Enter Findings
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                    <th className="py-3 px-4">Test Token & Date</th>
                    <th className="py-3 px-4">Patient Information</th>
                    <th className="py-3 px-4">Test Package & Specimen</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">LIMS Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-400">
                        No lab tests found. Tests submitted from Accounts billing will appear here automatically.
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-blue-50/40 transition-colors">
                        <td className="py-4 px-4">
                          <span className="font-mono font-black text-xs text-blue-900 bg-blue-100 border border-blue-300 px-2 py-0.5 rounded-md shadow-xs inline-block">
                            Test #{b.test_number || b.id}
                          </span>
                          <span className="font-mono text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-bold block mt-1">
                            ✓ Paid ({b.invoice_code || 'Accounts POS'})
                          </span>
                          <span className="text-slate-400 text-[10px] block mt-0.5">{b.booking_date} • {b.collection_type || 'Lab Counter #02'}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-bold text-slate-900 block text-sm">{b.patient_name}</span>
                          <span className="text-slate-500 text-[11px]">{b.patient_phone}</span>
                          <span className="font-mono text-[10px] text-cyan-700 font-bold">ID: {b.patient_id || 'P01'}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-bold text-blue-900 block text-xs">{b.package_name}</span>
                          <span className="text-slate-500 text-[11px]">Fee: ৳ {b.price}</span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            b.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                            b.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            {b.status === 'Pending' && (
                              <button
                                onClick={() => updateLabBookingStatus(b.id, 'Confirmed')}
                                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl border border-blue-200 text-xs transition-colors"
                              >
                                Collect Sample
                              </button>
                            )}
                            <button
                              onClick={() => handleOpenReportModal(b)}
                              className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-gradient-to-r from-blue-700 to-cyan-700 hover:from-blue-800 hover:to-cyan-800 text-white font-bold rounded-xl shadow-sm text-xs transition-all"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Enter Findings</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Verified Reports Archive */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Released Pathology & Diagnostic Reports (Archive)</h3>
                <p className="text-xs text-slate-500">Official lab slips verified by {staffName} ({staffCode}) • Submissions stored permanently</p>
              </div>

              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search report by Patient Name, ID, or Test..."
                  value={reportSearchTerm}
                  onChange={(e) => setReportSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {filteredReports.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <FileText className="w-9 h-9 mx-auto text-slate-300" />
                <p className="font-bold text-sm text-slate-600">কোনো ভেরিফাইড রিপোর্ট পাওয়া যায়নি</p>
                <p className="text-xs">
                  {reportSearchTerm ? `"${reportSearchTerm}" এর সাথে মিল রেখে কোনো রিপোর্ট নেই।` : 'ল্যাব টেস্ট থেকে রিপোর্ট সাবমিট করা হলে তা এখানে আর্কাইভে স্থায়ীভাবে প্রদর্শিত হবে।'}
                </p>
                {reportSearchTerm && (
                  <button
                    type="button"
                    onClick={() => setReportSearchTerm('')}
                    className="mt-2 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg hover:bg-blue-100"
                  >
                    Clear Search Filter
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReports.map(rep => (
                  <div key={rep.id} className="p-5 rounded-2xl border border-slate-200 hover:border-blue-300 transition-all bg-slate-50/50 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-mono font-black text-blue-800 bg-blue-100 px-2.5 py-0.5 rounded-lg">
                          {rep.report_code}
                        </span>
                        <h4 className="font-bold text-slate-900 text-base mt-1">{rep.test_name}</h4>
                        <p className="text-xs text-slate-600 font-medium">Patient: {rep.patient_name} (ID: {rep.patient_id})</p>
                        <span className="text-[11px] text-slate-400 block font-mono">Released: {rep.verified_at}</span>
                      </div>

                      <button
                        onClick={() => setViewingReport(rep)}
                        className="flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-800 bg-white border border-blue-200 px-3 py-1.5 rounded-xl shadow-sm hover:bg-blue-50 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View & Print</span>
                      </button>
                    </div>

                    <div className="bg-white p-3 rounded-xl border border-slate-200/70 text-xs">
                      <span className="font-bold text-slate-800 block mb-1">Impression:</span>
                      <p className="text-slate-600 line-clamp-2">{rep.impression}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Analyzers & Equipment Health */}
        {activeTab === 'equipment' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-5">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Laboratory Equipment & Analyzer Status</h3>
              <p className="text-xs text-slate-500">Live hardware calibration and diagnostic test capacities</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-900 text-sm">Sysmex XN-550</span>
                  <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-800">Operational</span>
                </div>
                <p className="text-slate-500">Automated 5-Part Hematology Analyzer</p>
                <div className="pt-2 border-t border-emerald-200/60 text-slate-600 font-medium">
                  Calibration: Verified Today 07:00 AM
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-900 text-sm">Roche Cobas c311</span>
                  <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-800">Operational</span>
                </div>
                <p className="text-slate-500">Clinical Chemistry & Electrolyte System</p>
                <div className="pt-2 border-t border-emerald-200/60 text-slate-600 font-medium">
                  QC Quality Control: Passed 100%
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/50 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-900 text-sm">Bio-Rad D-10</span>
                  <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-blue-100 text-blue-800">Calibrated</span>
                </div>
                <p className="text-slate-500">HPLC Hemoglobin & HbA1c Analyzer</p>
                <div className="pt-2 border-t border-blue-200/60 text-slate-600 font-medium">
                  Reagent Buffer: 88% Full
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Patient Lookup by ID */}
        {activeTab === 'patient-lookup' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  <span>Patient ID Lookup & Diagnostic History (রোগীর তথ্য ও প্রেসক্রিপশন)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Search by permanent Patient ID (e.g. P01) to view contact details, doctor advice, and clinical lab investigations.
                </p>
              </div>

              {/* Patient Search Input */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={patientSearchId}
                    onChange={(e) => setPatientSearchId(e.target.value)}
                    placeholder="Enter Patient ID (P02, P01) or Test # (112233)..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Quick Demo Patient ID Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="text-slate-400 font-semibold text-[11px]">Quick Patient Lookups:</span>
              <button
                type="button"
                onClick={() => setPatientSearchId('P01')}
                className={`px-3 py-1 rounded-xl font-mono text-xs font-bold transition-all ${
                  patientSearchId.toUpperCase() === 'P01'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                P01 (John Doe)
              </button>
              <button
                type="button"
                onClick={() => setPatientSearchId('P02')}
                className={`px-3 py-1 rounded-xl font-mono text-xs font-bold transition-all ${
                  patientSearchId.toUpperCase() === 'P02'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                P02 (Akramul Hasan)
              </button>
              {accountsPaidBookings.filter(b => b.test_number).slice(0, 2).map(b => (
                <button
                  key={b.test_number}
                  type="button"
                  onClick={() => setPatientSearchId(b.test_number)}
                  className={`px-3 py-1 rounded-xl font-mono text-xs font-bold transition-all ${
                    patientSearchId === b.test_number
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  Test #{b.test_number} ({b.patient_name.split(' ')[0]})
                </button>
              ))}
            </div>

            {currentLookupPatient ? (
              <div className="space-y-6">
                {/* Patient Profile Card */}
                <div className="bg-gradient-to-r from-blue-900 via-sky-900 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-black font-mono tracking-wider bg-white/20 text-cyan-200 border border-white/20">
                        Patient ID: {currentLookupPatient.patient_id}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/30 text-emerald-300">
                        Verified Patient
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                      {currentLookupPatient.name}
                    </h2>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-200 pt-1">
                      <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-xl">
                        <Phone className="w-3.5 h-3.5 text-cyan-400" /> {currentLookupPatient.phone}
                      </span>
                      <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-xl">
                        <MapPin className="w-3.5 h-3.5 text-rose-400" /> {currentLookupPatient.address || 'Dhaka, Bangladesh'}
                      </span>
                      <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-xl">
                        <Droplet className="w-3.5 h-3.5 text-rose-300" /> Blood: {currentLookupPatient.blood_group || 'B+'}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white/10 p-4 rounded-2xl border border-white/15 text-center shrink-0 min-w-[160px]">
                    <div className="text-xs text-slate-300">Prescriptions on File</div>
                    <div className="text-2xl font-black text-white">{patientPrescriptions.length}</div>
                    <div className="text-[10px] text-cyan-300 mt-0.5">Doctor Consultations</div>
                  </div>
                </div>

                {/* Section 1: Doctor Prescriptions & Advised Lab Tests */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-purple-600" />
                      <span>Doctor's Clinical Prescriptions & Advised Tests (ডাক্তারের টেস্ট নির্দেশিকা)</span>
                    </h4>
                    <span className="text-xs text-slate-500">{patientPrescriptions.length} record(s)</span>
                  </div>

                  {patientPrescriptions.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                      {patientPrescriptions.map((rx) => (
                        <div key={rx.id} className="p-5 bg-purple-50/50 border border-purple-200 rounded-2xl space-y-3">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <div>
                              <span className="text-xs font-mono font-bold text-purple-800 bg-purple-100 px-2 py-0.5 rounded">
                                {rx.prescription_code}
                              </span>
                              <h5 className="font-bold text-slate-900 text-sm mt-1">{rx.doctor_name}</h5>
                              <p className="text-xs text-purple-700">{rx.doctor_specialty}</p>
                            </div>
                            <span className="text-xs text-slate-500 font-mono">{rx.date}</span>
                          </div>

                          <div className="text-xs bg-white p-3 rounded-xl border border-purple-100">
                            <span className="font-bold text-slate-700 block mb-1">Clinical Diagnosis:</span>
                            <p className="text-slate-800">{rx.diagnosis}</p>
                          </div>

                          {/* Tests Advised By Doctor */}
                          {rx.tests_advised && rx.tests_advised.length > 0 && (
                            <div className="bg-blue-50/80 p-3.5 rounded-xl border border-blue-200 space-y-2">
                              <span className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
                                <FlaskConical className="w-4 h-4 text-blue-700" />
                                <span>Tests Advised by Doctor (ল্যাব টেস্ট করার পরামর্শ):</span>
                              </span>
                              <div className="flex flex-wrap gap-2 pt-1">
                                {rx.tests_advised.map((testName, i) => (
                                  <div key={i} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-blue-200 text-xs font-bold text-blue-900 shadow-sm">
                                    <span>• {testName}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenReportModal({
                                        id: `LAB-AUTO-${Date.now()}`,
                                        patient_name: currentLookupPatient.name,
                                        patient_id: currentLookupPatient.patient_id,
                                        package_name: testName,
                                        status: 'Pending'
                                      })}
                                      className="text-[10px] bg-blue-700 hover:bg-blue-800 text-white px-2 py-0.5 rounded font-medium ml-1"
                                    >
                                      Create Report
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                      No prescriptions found for this patient.
                    </div>
                  )}
                </div>

                {/* Section 2: Patient's Lab Samples History */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Microscope className="w-4 h-4 text-blue-600" />
                      <span>Lab Test Requests & Diagnostic History ({patientBookings.length})</span>
                    </h4>
                  </div>

                  {patientBookings.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {patientBookings.map((b) => (
                        <div key={b.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs">
                          <div className="flex justify-between items-center">
                            <span className="font-mono font-black text-xs text-blue-900 bg-blue-100 border border-blue-200 px-2 py-0.5 rounded">
                              Test #{b.test_number || b.id}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                              b.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                              b.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' :
                              'bg-amber-100 text-amber-800'
                            }`}>
                              {b.status}
                            </span>
                          </div>
                          <div className="font-bold text-slate-900 text-sm">{b.package_name}</div>
                          <div className="text-slate-500 flex flex-wrap items-center gap-2 text-[11px]">
                            <span>📅 {b.booking_date}</span>
                            <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              ✓ Paid ({b.invoice_code || 'Accounts POS'})
                            </span>
                          </div>
                          <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                            <span className="font-black text-blue-800">৳ {b.price}</span>
                            <button
                              type="button"
                              onClick={() => handleOpenReportModal(b)}
                              className="text-[11px] font-bold text-blue-700 hover:text-blue-900 underline flex items-center gap-1"
                            >
                              <FileText className="w-3.5 h-3.5" /> Enter Findings / Release Report
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                      No prior lab bookings recorded for this patient.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center bg-slate-50 rounded-3xl border border-slate-200 space-y-2">
                <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="font-bold text-slate-700 text-sm">No Patient Found</h4>
                <p className="text-xs text-slate-500">
                  Could not locate any patient with ID "{patientSearchId}". Please try searching with "P01" or patient mobile number.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Profile & Security */}
        {activeTab === 'profile' && (
          <ProfileSettingsView theme="blue" />
        )}

      </div>

      {/* MODAL 1: Enter Findings & Generate Report */}
      {selectedBookingForReport && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedBookingForReport(null); }}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-6">
            <div className="bg-gradient-to-r from-blue-800 via-sky-800 to-blue-900 p-6 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded uppercase">
                  LIMS Report Generator
                </span>
                <h3 className="text-xl font-bold mt-1">Enter Findings for: {selectedBookingForReport.package_name}</h3>
                <p className="text-xs text-blue-200">Patient: {selectedBookingForReport.patient_name} (ID: {selectedBookingForReport.patient_id || 'P01'})</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBookingForReport(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveReport} className="p-6 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Test Title</label>
                  <input
                    type="text"
                    required
                    value={reportForm.testName}
                    onChange={(e) => setReportForm({ ...reportForm, testName: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 font-bold text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Specimen Type</label>
                  <input
                    type="text"
                    value={reportForm.specimen}
                    onChange={(e) => setReportForm({ ...reportForm, specimen: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 text-xs"
                  />
                </div>
              </div>

              {/* Parameters Table */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-slate-800 text-xs">
                    Laboratory Parameters & Findings:
                  </label>
                  <button
                    type="button"
                    onClick={handleAddParameter}
                    className="flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 hover:bg-blue-100"
                  >
                    <Plus className="w-3 h-3" /> Add Parameter
                  </button>
                </div>

                <div className="space-y-2">
                  {reportForm.parameters.map((param, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 items-center">
                      <div className="col-span-4">
                        <input
                          type="text"
                          required
                          placeholder="Parameter Name"
                          value={param.parameter}
                          onChange={(e) => handleParameterChange(idx, 'parameter', e.target.value)}
                          className="w-full border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="text"
                          required
                          placeholder="Result"
                          value={param.result}
                          onChange={(e) => handleParameterChange(idx, 'result', e.target.value)}
                          className="w-full border border-slate-200 rounded-lg px-2 py-1 text-xs text-center font-bold"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="text"
                          placeholder="Unit"
                          value={param.unit}
                          onChange={(e) => handleParameterChange(idx, 'unit', e.target.value)}
                          className="w-full border border-slate-200 rounded-lg px-2 py-1 text-xs text-center"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="text"
                          placeholder="Normal Range"
                          value={param.reference}
                          onChange={(e) => handleParameterChange(idx, 'reference', e.target.value)}
                          className="w-full border border-slate-200 rounded-lg px-2 py-1 text-xs"
                        />
                      </div>
                      <div className="col-span-1 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setReportForm(prev => ({
                              ...prev,
                              parameters: prev.parameters.filter((_, i) => i !== idx)
                            }));
                          }}
                          className="text-slate-400 hover:text-rose-600"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Impression */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">Pathologist Clinical Impression & Comments</label>
                <textarea
                  rows={2}
                  required
                  value={reportForm.impression}
                  onChange={(e) => setReportForm({ ...reportForm, impression: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 text-xs"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-700 to-cyan-700 hover:from-blue-800 hover:to-cyan-800 text-white font-bold py-3 rounded-xl text-xs shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verify & Release Diagnostic Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBookingForReport(null)}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: View / Print Official Lab Report */}
      {viewingReport && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setViewingReport(null); }}
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 animate-in fade-in zoom-in duration-150">
            
            <div className="bg-slate-900 px-6 py-3.5 text-white flex justify-between items-center text-xs">
              <span className="font-bold flex items-center gap-1.5 text-cyan-300">
                <ShieldCheck className="w-4 h-4" /> Official Verified Laboratory Slip ({viewingReport.report_code})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setViewingReport(null);
                    setActiveTab('reports');
                    setReportSearchTerm('');
                  }}
                  className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-bold transition-all shadow-sm"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Archive (আর্কাইভে যান)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-bold"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Report Slip
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewingReport(null);
                    setActiveTab('reports');
                  }}
                  className="flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg font-bold transition-all shadow-sm"
                >
                  <X className="w-4 h-4" />
                  <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
                </button>
              </div>
            </div>

            <div className="p-8 space-y-6 text-slate-800 bg-white" id="printable-lab">
              
              {/* Header */}
              <div className="border-b-2 border-blue-900 pb-4 flex justify-between items-start">
                <div>
                  <div className="text-2xl font-black text-blue-900 tracking-tight">Medi<span className="text-cyan-600">Care</span> Diagnostic Lab</div>
                  <p className="text-xs text-slate-600 font-semibold">ISO 15189 Certified Clinical Pathology & Molecular Lab</p>
                  <span className="text-[11px] text-slate-400">Main Lab Center • Dhanmondi, Dhaka</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                    Report ID: {viewingReport.report_code}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-1 font-mono">{viewingReport.verified_at}</span>
                </div>
              </div>

              {/* Patient and Specimen Meta */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Patient Name:</span>
                  <span className="font-bold text-slate-900">{viewingReport.patient_name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Patient ID:</span>
                  <span className="font-bold font-mono text-cyan-700">{viewingReport.patient_id}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Test Name:</span>
                  <span className="font-bold text-blue-900">{viewingReport.test_name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Verified By:</span>
                  <span className="font-bold text-slate-900">{viewingReport.technician_code}</span>
                </div>
              </div>

              {/* Findings Table */}
              <div className="space-y-2">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-blue-50/80 text-blue-900 font-bold uppercase border-b border-blue-200 text-[11px]">
                      <th className="py-2.5 px-3">Test Parameter</th>
                      <th className="py-2.5 px-3 text-center">Observed Result</th>
                      <th className="py-2.5 px-3 text-center">Unit</th>
                      <th className="py-2.5 px-3 text-right">Biological Reference Interval</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {viewingReport.parameters?.map((p, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{p.parameter}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-slate-900">{p.result}</td>
                        <td className="py-2.5 px-3 text-center text-slate-500 font-mono text-[11px]">{p.unit}</td>
                        <td className="py-2.5 px-3 text-right text-slate-600 font-mono text-[11px]">{p.reference}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Impression */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                <span className="font-bold text-slate-900 block mb-1">Pathological Interpretation & Impression:</span>
                <p className="text-slate-700">{viewingReport.impression}</p>
              </div>

              {/* Footer Stamp */}
              <div className="pt-6 border-t border-slate-200 flex justify-between items-end text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">End of Laboratory Report</span>
                  <span className="text-[10px] text-emerald-700 font-bold">✓ Validated via Automatic Sysmex/Cobas LIMS</span>
                </div>
                <div className="text-right">
                  <div className="font-signature text-blue-900 font-bold text-base italic">
                    {viewingReport.technician_name}
                  </div>
                  <span className="border-t border-slate-400 pt-0.5 text-[10px] text-slate-500 block">
                    Chief Laboratory Technologist ({viewingReport.technician_code})
                  </span>
                </div>
              </div>

            </div>

            {/* Bottom Modal Action Footer */}
            <div className="bg-slate-100 p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-slate-600 font-medium">
                Report ID: <strong className="font-mono text-blue-900">{viewingReport.report_code}</strong> • Patient: <strong>{viewingReport.patient_name}</strong> ({viewingReport.patient_id})
              </span>
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    setViewingReport(null);
                    setActiveTab('reports');
                    setReportSearchTerm('');
                  }}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Go to Archive (আর্কাইভ দেখুন)</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-sm"
                >
                  <Printer className="w-4 h-4" /> Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewingReport(null);
                    setActiveTab('reports');
                  }}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-md shadow-rose-600/20 transition-all"
                >
                  <X className="w-4 h-4" />
                  <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default LabPortal;
