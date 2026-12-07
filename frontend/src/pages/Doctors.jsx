import React, { useState, useMemo } from 'react';
import DoctorCard from '../components/DoctorCard';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  Search, 
  Filter, 
  Stethoscope, 
  Building2, 
  MapPin, 
  Sparkles, 
  X,
  SlidersHorizontal,
  CheckCircle2
} from 'lucide-react';

const POPULAR_SYMPTOMS = [
  { bn: "বুকে ব্যথা", en: "Chest Pain", value: "বুকে ব্যথা" },
  { bn: "মাথা ব্যথা", en: "Headache", value: "মাথা ব্যথা" },
  { bn: "চুল পড়া / ব্রণ", en: "Skin / Hair", value: "চুল পড়া" },
  { bn: "বাচ্চার জ্বর", en: "Child Fever", value: "বাচ্চার জ্বর" },
  { bn: "কোমর/হাঁটু ব্যথা", en: "Joint Pain", value: "ব্যথা" },
  { bn: "ডায়াবেটিস", en: "Diabetes", value: "ডায়াবেটিস" },
  { bn: "গ্যাস্ট্রিক/পেট ব্যথা", en: "Stomach Pain", value: "পেটে ব্যথা" },
  { bn: "গর্ভকালীন যত্ন", en: "Maternity Care", value: "গর্ভকালীন" },
  { bn: "কানে/গলায় সমস্যা", en: "ENT Problem", value: "গলা ব্যথা" }
];

const Doctors = ({ setActivePage }) => {
  const { doctors, departments } = useData();
  const { isBn } = useLanguage();
  const [selectedDeptId, setSelectedDeptId] = useState('all');
  const [selectedHospital, setSelectedHospital] = useState('all');
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSymptom, setActiveSymptom] = useState(null);

  // Extract unique hospitals & branches from doctors list
  const availableHospitals = useMemo(() => {
    const set = new Set();
    doctors.forEach(d => {
      if (d.hospital_name) {
        // Group into clean brand names
        if (d.hospital_name.includes('Popular')) set.add('Popular Diagnostic Centre');
        else if (d.hospital_name.includes('Ibn Sina')) set.add('Ibn Sina Hospital');
        else if (d.hospital_name.includes('Labaid') || d.hospital_name.includes('LABAID')) set.add('Labaid Hospital');
        else if (d.hospital_name.includes('Square')) set.add('Square Hospitals');
        else if (d.hospital_name.includes('Evercare')) set.add('Evercare Hospital');
        else if (d.hospital_name.includes('Islami Bank')) set.add('Islami Bank Hospital');
        else set.add(d.hospital_name.split('|')[0].trim());
      }
    });
    return Array.from(set).slice(0, 10);
  }, [doctors]);

  const availableBranches = useMemo(() => {
    const set = new Set();
    doctors.forEach(d => {
      if (d.branch_name && d.branch_name !== 'Dhaka Central') {
        set.add(d.branch_name);
      }
    });
    return Array.from(set).sort();
  }, [doctors]);

  // Combined Multi-dimensional Filter
  const filteredDoctors = useMemo(() => {
    return doctors.filter(doctor => {
      // 1. Department Filter
      const matchDept = selectedDeptId === 'all' || Number(doctor.department_id) === Number(selectedDeptId);

      // 2. Hospital Filter
      const matchHospital = selectedHospital === 'all' || 
        (doctor.hospital_name && doctor.hospital_name.toLowerCase().includes(selectedHospital.toLowerCase()));

      // 3. Branch / Location Filter
      const matchBranch = selectedBranch === 'all' || 
        (doctor.branch_name && doctor.branch_name.toLowerCase().includes(selectedBranch.toLowerCase())) ||
        (doctor.chamber_address && doctor.chamber_address.toLowerCase().includes(selectedBranch.toLowerCase()));

      // 4. Symptom Filter
      const matchSymptom = !activeSymptom || 
        (Array.isArray(doctor.symptoms) && doctor.symptoms.some(s => s.toLowerCase().includes(activeSymptom.toLowerCase()))) ||
        (doctor.specialty && doctor.specialty.toLowerCase().includes(activeSymptom.toLowerCase()));

      // 5. Text Search (Doctor name, specialty, degree, hospital, branch, symptoms)
      const term = searchTerm.trim().toLowerCase();
      const matchSearch = term === '' || 
        doctor.name.toLowerCase().includes(term) ||
        doctor.specialty.toLowerCase().includes(term) ||
        (doctor.qualification && doctor.qualification.toLowerCase().includes(term)) ||
        (doctor.hospital_name && doctor.hospital_name.toLowerCase().includes(term)) ||
        (doctor.branch_name && doctor.branch_name.toLowerCase().includes(term)) ||
        (doctor.chamber_address && doctor.chamber_address.toLowerCase().includes(term)) ||
        (Array.isArray(doctor.symptoms) && doctor.symptoms.some(s => s.toLowerCase().includes(term)));

      return matchDept && matchHospital && matchBranch && matchSymptom && matchSearch;
    });
  }, [doctors, selectedDeptId, selectedHospital, selectedBranch, activeSymptom, searchTerm]);

  const resetFilters = () => {
    setSelectedDeptId('all');
    setSelectedHospital('all');
    setSelectedBranch('all');
    setActiveSymptom(null);
    setSearchTerm('');
  };

  const hasActiveFilters = selectedDeptId !== 'all' || selectedHospital !== 'all' || selectedBranch !== 'all' || activeSymptom || searchTerm;

  return (
    <div className="py-12 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-100 text-cyan-800 text-xs font-bold mb-3">
            <Stethoscope className="w-3.5 h-3.5" />
            <span>{isBn ? 'বাংলাদেশ বিশেষজ্ঞ ডাক্তার ডিরেক্টরি' : 'Bangladesh Specialist Doctor Directory'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {isBn ? 'সেরা হাসপাতালের বিশেষজ্ঞ ডাক্তার খুঁজুন' : 'Find Top Doctors Across Hospitals'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-2">
            {isBn ? (
              <>পপুলার, ইবনে সিনা, ল্যাবএইড, স্কয়ার ও এভারকেয়ারের <span className="font-bold text-cyan-700">{doctors.length}+ যাচাইকৃত বিশেষজ্ঞ</span> ডাক্তারের তালিকা থেকে লক্ষণ, বিভাগ বা এলাকা অনুযায়ী খুঁজুন।</>
            ) : (
              <>Search from <span className="font-bold text-cyan-700">{doctors.length}+ verified specialists</span> at Popular, Ibn Sina, Labaid, Square & Evercare. Search by symptom, specialty, or branch.</>
            )}
          </p>
        </div>

        {/* Search, Hospital & Location Filters Container */}
        <div className="bg-white p-5 sm:p-7 rounded-3xl shadow-sm border border-slate-200/80 mb-8 space-y-4">
          
          {/* Main Search Input */}
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={isBn ? 'ডাক্তারের নাম, লক্ষণ (যেমন: বুকে ব্যথা, জ্বর), হাসপাতাল বা ডিগ্রি দিয়ে খুঁজুন...' : 'Search by doctor name, symptom (e.g. chest pain, fever), hospital (e.g. Popular), or degree...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-10 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all shadow-inner"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Hospital & Area Filter Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Hospital Selector */}
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedHospital}
                onChange={(e) => setSelectedHospital(e.target.value)}
                className="w-full pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all appearance-none cursor-pointer"
              >
                <option value="all">
                  {isBn ? `🏥 সকল হাসপাতাল ও ডায়াগনস্টিক (${availableHospitals.length}+ চেইন)` : `🏥 All Hospitals & Diagnostics (${availableHospitals.length}+ Chains)`}
                </option>
                {availableHospitals.map(h => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>

            {/* Branch / City Area Selector */}
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="w-full pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all appearance-none cursor-pointer"
              >
                <option value="all">
                  {isBn ? `📍 সকল এলাকা / শাখা (${availableBranches.length}+ জোন)` : `📍 All Locations / Areas (${availableBranches.length}+ Zones)`}
                </option>
                {availableBranches.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Symptom Quick Chips (Common Patient Needs) */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
              <span>{isBn ? 'সাধারণ লক্ষণ ও সমস্যা দিয়ে খুঁজুন:' : 'Filter by Common Symptoms:'}</span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
              {POPULAR_SYMPTOMS.map((symp, sIdx) => {
                const isSelected = activeSymptom === symp.value;
                return (
                  <button
                    key={sIdx}
                    onClick={() => setActiveSymptom(isSelected ? null : symp.value)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all border ${
                      isSelected
                        ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    {isBn ? symp.bn : symp.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Department Specialty Filter Pills */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
              <button
                onClick={() => setSelectedDeptId('all')}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedDeptId === 'all'
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All Departments ({doctors.length})
              </button>
              {departments.map(dept => (
                <button
                  key={dept.id}
                  onClick={() => setSelectedDeptId(dept.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    Number(selectedDeptId) === Number(dept.id)
                      ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {dept.name}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Results Header & Active Filters Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 px-2 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-2">
            <span>Showing <strong className="text-cyan-700 text-sm">{filteredDoctors.length}</strong> available doctor(s)</span>
            {hasActiveFilters && (
              <span className="bg-cyan-50 text-cyan-800 px-2 py-0.5 rounded-full text-[11px] font-medium border border-cyan-200">
                Filtered Results
              </span>
            )}
          </div>
          {hasActiveFilters && (
            <button 
              onClick={resetFilters} 
              className="text-cyan-600 hover:text-cyan-800 font-bold flex items-center gap-1 hover:underline"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>

        {/* Doctors Grid */}
        {filteredDoctors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredDoctors.map(doctor => (
              <DoctorCard key={doctor.id} doctor={doctor} setActivePage={setActivePage} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
              <Stethoscope className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No doctors match your criteria</h3>
            <p className="text-slate-500 text-xs sm:text-sm mt-1 max-w-md mx-auto">
              Try adjusting your search terms, changing the hospital or branch filter, or selecting a broader specialty.
            </p>
            <button
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
            >
              Reset Filters
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default Doctors;
