import React from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { 
  Star, 
  Calendar, 
  Clock, 
  Award, 
  CheckCircle,
  Building2,
  MapPin,
  Phone,
  Lock,
  Tag
} from 'lucide-react';

const DoctorCard = ({ doctor, setActivePage }) => {
  const { openBookingModal } = useData();
  const { user } = useAuth();

  const handleBookingClick = () => {
    if (!user) {
      if (setActivePage) {
        openBookingModal(doctor);
      } else {
        openBookingModal(doctor);
      }
    } else {
      openBookingModal(doctor);
    }
  };

  const serialPhone = doctor.serial_phone || doctor.phone || '09611530530';
  const hospital = doctor.hospital_name || 'Specialist Medical Chamber';
  const branch = doctor.branch_name || 'Dhaka';

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group">
      
      {/* Top Image + Badges */}
      <div className="relative h-60 w-full overflow-hidden bg-slate-100">
        <img
          src={doctor.image_url}
          alt={doctor.name}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/30 to-transparent" />

        {/* Verified & BMDC Badge */}
        <div className="absolute top-3 left-3 flex flex-col gap-1 items-start">
          <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm text-xs font-semibold text-slate-800">
            <CheckCircle className="w-3.5 h-3.5 text-cyan-600" />
            <span>Verified</span>
          </div>
          {doctor.bmdc_reg && (
            <span className="bg-slate-900/80 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-mono font-medium text-cyan-300">
              BMDC {doctor.bmdc_reg}
            </span>
          )}
        </div>

        {/* Rating Badge */}
        <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1.5 text-xs font-bold text-white shadow-sm">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>{doctor.rating}</span>
          {doctor.reviewsCount && (
            <span className="text-[10px] text-slate-300 font-normal">({doctor.reviewsCount})</span>
          )}
        </div>

        {/* Doctor Name & Specialty overlay */}
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <span className="text-xs uppercase font-bold tracking-wider text-cyan-300 block mb-0.5">
            {doctor.specialty}
          </span>
          <h3 className="text-lg font-bold leading-snug drop-shadow-sm line-clamp-1">
            {doctor.name}
          </h3>
        </div>
      </div>

      {/* Details Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
          {/* Hospital & Chamber Branch */}
          <div className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 p-2 rounded-xl border border-slate-100">
            <Building2 className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="font-bold text-slate-800 block truncate">{hospital}</span>
              <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="truncate">{doctor.chamber_address || branch}</span>
              </div>
            </div>
          </div>

          {/* Qualification */}
          <div className="flex items-start gap-2 text-xs text-slate-600">
            <Award className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
            <span className="line-clamp-2 font-medium">{doctor.qualification}</span>
          </div>

          {/* Schedule */}
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">{doctor.available_days}</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{doctor.available_time}</span>
          </div>

          {/* Symptoms Treated Chips */}
          {doctor.symptoms && doctor.symptoms.length > 0 && (
            <div className="pt-1 flex flex-wrap gap-1.5">
              {doctor.symptoms.slice(0, 3).map((symp, sIdx) => (
                <span 
                  key={sIdx}
                  className="inline-flex items-center gap-1 text-[10px] font-medium bg-cyan-50 text-cyan-800 border border-cyan-100 px-2 py-0.5 rounded-lg"
                >
                  <Tag className="w-2.5 h-2.5 text-cyan-600" />
                  {symp}
                </span>
              ))}
              {doctor.symptoms.length > 3 && (
                <span className="text-[10px] text-slate-400 self-center">
                  +{doctor.symptoms.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom Section: Fee, Serial Hotline & Booking Button */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-slate-400 font-medium block">Consultation Fee</span>
            <div className="flex items-center text-slate-900 font-extrabold text-base">
              ৳ {doctor.consultation_fee}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Direct Dial Serial Hotline */}
            <a
              href={`tel:${serialPhone}`}
              title={`Call Serial Desk: ${serialPhone}`}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-cyan-600 hover:border-cyan-300 hover:bg-cyan-50 transition-all flex items-center justify-center active:scale-95"
            >
              <Phone className="w-4 h-4" />
            </a>

            {/* Book Appointment Button */}
            <button
              onClick={handleBookingClick}
              className="bg-cyan-600 hover:bg-cyan-700 active:scale-95 text-white text-xs font-bold py-2.5 px-3.5 rounded-xl shadow-md shadow-cyan-600/20 transition-all text-center flex items-center justify-center gap-1.5"
            >
              {!user && <Lock className="w-3 h-3 text-cyan-200" />}
              <span>Book Slot</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default DoctorCard;
