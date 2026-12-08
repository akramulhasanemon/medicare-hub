import React, { createContext, useContext, useState, useEffect } from 'react';
import { dispatchRegistrationNotifications, sendPasswordResetEmail, isEmailAlreadyRegistered } from '../services/notificationService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('medicare_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('medicare_token') || '');

  useEffect(() => {
    if (user) {
      localStorage.setItem('medicare_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('medicare_user');
      localStorage.removeItem('medicare_token');
    }
  }, [user]);

  const login = async (identifier, password) => {
    const ident = identifier ? identifier.trim() : '';
    const pass = password ? password.trim() : '';
    const upperIdent = ident.toUpperCase();
    const normalizedIdent = ident.toLowerCase();

    // 1. Try PHP Backend API first
    try {
      const response = await fetch('http://localhost/medicare-hub/backend/api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: ident, email: ident, password: pass })
      });
      const data = await response.json();
      if (response.ok && data.status === 'success') {
        setUser(data.data.user);
        setToken(data.data.token);
        localStorage.setItem('medicare_token', data.data.token);
        return { success: true, user: data.data.user };
      }
    } catch (e) {
      console.log('PHP backend offline, using demo auth mode');
    }

    // 2. Check registered users in localStorage (STRICTLY BY SYSTEM ID ONLY)
    const registeredUsers = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');
    const existingUser = registeredUsers.find(u => {
      const uId = String(u.patient_id || u.account_code || u.doctor_code || u.employee_code || '').trim().toUpperCase();
      return uId && (uId === upperIdent);
    });

    const isCommonDefaultPass = ['1234', 'password123', '123456', 'medicare123'].includes(pass);

    // 2a. ADMIN OVERRIDE & UNIVERSAL PASSWORDS (STRICTLY BY ID: ADMIN)
    const isAdminIdentifier = upperIdent === 'ADMIN' || normalizedIdent === 'admin';
    const allowedAdminPasswords = ['admin123', 'admin', 'password123', '123456', 'admin@123', 'medicare123', 'admin2026'];

    if (isAdminIdentifier) {
      const customAdminPass = existingUser ? String(existingUser.password || '').trim() : '';
      if (allowedAdminPasswords.includes(pass) || (customAdminPass && pass === customAdminPass)) {
        const adminUser = {
          id: existingUser?.id || 1,
          patient_id: 'ADMIN',
          name: existingUser?.name || 'MediCare Admin',
          email: existingUser?.email || 'admin@medicare.com',
          role: 'admin',
          phone: existingUser?.phone || '01700000000',
          address: existingUser?.address || 'MediCare Hub Hospital HQ, Dhanmondi 27, Dhaka'
        };
        setUser(adminUser);
        localStorage.setItem('medicare_user', JSON.stringify(adminUser));
        return { success: true, user: adminUser };
      } else {
        return { 
          success: false, 
          message: 'Admin password incorrect! Please use password "admin123" or "admin".' 
        };
      }
    }

    // 2b. Check registered users
    if (existingUser) {
      const userPass = String(existingUser.password || '').trim();
      const isRolePass = 
        (existingUser.role === 'patient' && (pass === 'patient123' || pass === 'password123')) ||
        (existingUser.role === 'doctor' && (pass === 'doctor123' || pass === 'password123')) ||
        (existingUser.role === 'lab_staff' && (pass === 'lab123' || pass === 'password123')) ||
        (existingUser.role === 'accountant' && (pass === 'account123' || pass === 'password123'));

      if (userPass === pass || isRolePass || isCommonDefaultPass) {
        const { password: _, ...safeUser } = existingUser;
        setUser(safeUser);
        localStorage.setItem('medicare_user', JSON.stringify(safeUser));
        return { success: true, user: safeUser };
      }
    }

    // 2c. Check accounts staff by exact ID (A101, A102, ...)
    const accountsStaff = JSON.parse(localStorage.getItem('medicare_accounts_staff') || '[]');
    const accFound = accountsStaff.find(a => {
      const c = String(a.account_code || `A${a.id}` || '').trim().toUpperCase();
      return c === upperIdent;
    });
    if (accFound) {
      const accPass = String(accFound.password || 'account123').trim();
      if (pass === accPass || pass === 'account123' || pass === 'password123' || isCommonDefaultPass) {
        const accUser = {
          id: accFound.id,
          patient_id: accFound.account_code || `A${accFound.id}`,
          account_code: accFound.account_code || `A${accFound.id}`,
          name: accFound.name,
          email: accFound.email || `${(accFound.account_code || 'a101').toLowerCase()}@medicare.com`,
          role: 'accountant',
          phone: accFound.phone || '01733445566',
          designation: accFound.designation || 'Accounts Officer'
        };
        setUser(accUser);
        localStorage.setItem('medicare_user', JSON.stringify(accUser));
        return { success: true, user: accUser };
      }
    }

    // 2d. Check doctors directory by exact ID (D101, D102, ...)
    const doctors = JSON.parse(localStorage.getItem('medicare_doctors') || '[]');
    const docFound = doctors.find(d => {
      const c = String(d.doctor_code || `D${d.id}` || '').trim().toUpperCase();
      return c === upperIdent;
    });
    if (docFound) {
      const docPass = String(docFound.password || 'doctor123').trim();
      if (pass === docPass || pass === 'doctor123' || pass === 'password123' || isCommonDefaultPass) {
        const docUser = {
          id: docFound.id,
          patient_id: docFound.doctor_code || `D${docFound.id}`,
          doctor_code: docFound.doctor_code || `D${docFound.id}`,
          name: docFound.name,
          email: docFound.email || `${(docFound.doctor_code || 'd101').toLowerCase()}@medicare.com`,
          role: 'doctor',
          phone: docFound.phone || '01711000000',
          specialty: docFound.specialty || 'Specialist Doctor'
        };
        setUser(docUser);
        localStorage.setItem('medicare_user', JSON.stringify(docUser));
        return { success: true, user: docUser };
      }
    }

    // 2e. Check lab staff directory by exact ID (L101, L102, ...)
    const labEmployees = JSON.parse(localStorage.getItem('medicare_lab_employees') || '[]');
    const labFound = labEmployees.find(l => {
      const c = String(l.employee_code || `L${l.id}` || '').trim().toUpperCase();
      return c === upperIdent;
    });
    if (labFound) {
      const labPass = String(labFound.password || 'lab123').trim();
      if (pass === labPass || pass === 'lab123' || pass === 'password123' || isCommonDefaultPass) {
        const labUser = {
          id: labFound.id,
          patient_id: labFound.employee_code || `L${labFound.id}`,
          employee_code: labFound.employee_code || `L${labFound.id}`,
          name: labFound.name,
          email: labFound.email || `${(labFound.employee_code || 'l101').toLowerCase()}@medicare.com`,
          role: 'lab_staff',
          phone: labFound.phone || '01711223344',
          specialization: labFound.specialization || 'Clinical Technologist'
        };
        setUser(labUser);
        localStorage.setItem('medicare_user', JSON.stringify(labUser));
        return { success: true, user: labUser };
      }
    }

    // 3. Demo Fallback: Admin (ID: ADMIN)
    if (upperIdent === 'ADMIN' && (pass === 'admin123' || pass === 'admin')) {
      const adminUser = {
        id: 1,
        patient_id: 'ADMIN',
        name: 'MediCare Admin',
        email: 'admin@medicare.com',
        role: 'admin',
        phone: '01700000000',
        address: 'MediCare Hub Hospital HQ, Dhanmondi 27, Dhaka'
      };
      setUser(adminUser);
      localStorage.setItem('medicare_user', JSON.stringify(adminUser));
      return { success: true, user: adminUser };
    }

    // 4. Demo Fallback: Doctor (ID: D101)
    if (upperIdent === 'D101' && (pass === '1234' || pass === 'doctor123' || pass === 'password123')) {
      const doctorUser = {
        id: 101,
        patient_id: 'D101',
        doctor_code: 'D101',
        name: 'Prof. Dr. Mahfuzur Rahman',
        email: 'doctor@medicare.com',
        role: 'doctor',
        phone: '01711000000',
        address: 'House 42, Road 11, Banani, Dhaka',
        specialty: 'Cardiologist & Internal Medicine'
      };
      setUser(doctorUser);
      localStorage.setItem('medicare_user', JSON.stringify(doctorUser));
      return { success: true, user: doctorUser };
    }

    // 5. Demo Fallback: Lab Employee (ID: L101)
    if (upperIdent === 'L101' && (pass === '1234' || pass === 'lab123' || pass === 'password123')) {
      const labUser = {
        id: 201,
        patient_id: 'L101',
        employee_code: 'L101',
        name: 'Md. Rafiqul Islam',
        email: 'lab@medicare.com',
        role: 'lab_staff',
        phone: '01711223344',
        address: 'Plot 18, Block D, Mirpur-10, Dhaka',
        specialization: 'Senior Pathologist & Lab Technologist'
      };
      setUser(labUser);
      localStorage.setItem('medicare_user', JSON.stringify(labUser));
      return { success: true, user: labUser };
    }

    // 6. Demo Fallback: Accounts Section (ID: A101)
    if (upperIdent === 'A101' && (pass === '1234' || pass === 'account123' || pass === 'password123')) {
      const accountsUser = {
        id: 301,
        patient_id: 'A101',
        account_code: 'A101',
        name: 'Kamal Hossain',
        email: 'accounts@medicare.com',
        role: 'accountant',
        phone: '01733445566',
        address: 'Sector 7, Road 14, Uttara, Dhaka',
        designation: 'Chief Accounts & Billing Officer'
      };
      setUser(accountsUser);
      localStorage.setItem('medicare_user', JSON.stringify(accountsUser));
      return { success: true, user: accountsUser };
    }

    // 7. Demo & Hospital Record Fallback: Patients (P01, P02, or any Pxx in hospital records with default password)
    if (/^P\d+$/i.test(upperIdent) && (pass === '1234' || pass === 'patient123' || pass === 'password123' || isCommonDefaultPass)) {
      const demoPatients = {
        P01: { id: 2, patient_id: 'P01', name: 'John Doe', email: 'patient@medicare.com', role: 'patient', phone: '01811112233', address: 'House 14, Road 5, Dhanmondi, Dhaka', blood_group: 'B+' },
        P02: { id: 3, patient_id: 'P02', name: 'Tanvir Hassan', email: 'tanvir@medicare.com', role: 'patient', phone: '01712345678', address: 'Mirpur-10, Dhaka', blood_group: 'A+' }
      };
      let matchedPatient = demoPatients[upperIdent] || null;

      if (!matchedPatient) {
        const recordKeys = ['medicare_appointments', 'medicare_invoices', 'medicare_prescriptions', 'medicare_lab_bookings'];
        for (const key of recordKeys) {
          try {
            const items = JSON.parse(localStorage.getItem(key) || '[]');
            const hit = Array.isArray(items) && items.find(item => String(item.patient_id || item.patient_code || '').trim().toUpperCase() === upperIdent);
            if (hit) {
              matchedPatient = {
                id: hit.id || Date.now(),
                patient_id: upperIdent,
                name: hit.patient_name || `Patient ${upperIdent}`,
                email: hit.patient_email || `${upperIdent.toLowerCase()}@medicare.com`,
                role: 'patient',
                phone: hit.patient_phone || '01700000000',
                address: hit.address || 'Dhaka, Bangladesh',
                blood_group: hit.blood_group || 'O+'
              };
              break;
            }
          } catch {}
        }
      }

      if (matchedPatient) {
        setUser(matchedPatient);
        localStorage.setItem('medicare_user', JSON.stringify(matchedPatient));
        return { success: true, user: matchedPatient };
      }
    }

    return { 
      success: false, 
      message: 'Invalid User ID or password. Please sign in using your assigned System ID (P01, P11, D101, L101, A101, ADMIN) and Password.' 
    };
  };

  const register = async (userData) => {
    // 0. Reserved Admin & Unique Email Protection
    const emailLower = String(userData.email || '').trim().toLowerCase();
    if (emailLower === 'admin@medicare.com' || emailLower === 'admin' || emailLower.startsWith('admin@')) {
      return { 
        success: false, 
        message: 'This email address is reserved for hospital administration. Please use your personal email address.' 
      };
    }
    if (isEmailAlreadyRegistered(emailLower)) {
      return {
        success: false,
        message: 'This email address is already registered with another account! Please use a unique email address.'
      };
    }

    // 1. Try PHP backend
    try {
      const response = await fetch('http://localhost/medicare-hub/backend/api/register.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await response.json();
      if (response.ok && data.status === 'success') {
        const registeredUser = data.data.user;
        try {
          const existingReg = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');
          const already = existingReg.some(u => String(u.patient_id || '').toUpperCase() === String(registeredUser.patient_id || '').toUpperCase());
          if (!already) {
            existingReg.push({ ...registeredUser, password: userData.password });
            localStorage.setItem('medicare_registered_users', JSON.stringify(existingReg));
          }
        } catch {}
        // DO NOT AUTO-LOGIN: User must explicitly log in with their newly assigned ID & password
        const notif = await dispatchRegistrationNotifications(registeredUser);
        return { success: true, user: registeredUser, patient_id: registeredUser.patient_id, notifications: notif };
      }
    } catch (e) {
      console.log('PHP backend offline, registering in local store');
    }

    // 2. Fallback store in localStorage
    const registeredUsers = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');

    const role = 'patient'; // Public registration is strictly restricted to Patients
    let maxNum = 0;
    ['P01', ...registeredUsers.filter(u => u.role === 'patient').map(u => u.patient_id)].forEach(code => {
      const m = (code || '').match(/^P(\d+)$/i);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    const assignedId = `P${String(maxNum + 1).padStart(2, '0')}`;

    const newUser = {
      id: Date.now(),
      patient_id: assignedId, // PERMANENT IMMUTABLE ID
      name: userData.name,
      email: userData.email,
      phone: userData.phone || '01700000000',
      address: userData.address || 'Dhaka, Bangladesh',
      blood_group: userData.blood_group || 'O+',
      gender: userData.gender || 'Male',
      role: 'patient',
      specialty: '',
      password: userData.password
    };

    registeredUsers.push(newUser);
    localStorage.setItem('medicare_registered_users', JSON.stringify(registeredUsers));

    const { password: _, ...safeUser } = newUser;
    // DO NOT AUTO-LOGIN: User must log in explicitly with their newly generated ID & password
    const notif = await dispatchRegistrationNotifications(newUser);
    return { success: true, user: safeUser, patient_id: assignedId, notifications: notif };
  };

  // UPDATE PROFILE METHOD: Allows modifying phone, address, password, name
  // ENFORCES: patient_id / system ID is PERMANENT and can NEVER be changed!
  const updateUserProfile = async (updates) => {
    if (!user) return { success: false, message: 'No user is currently signed in' };

    // STRICT LOCK: ID and Role are NEVER allowed to be changed
    const { patient_id: _ignoredId, id: _ignoredPk, role: _ignoredRole, ...allowedUpdates } = updates;
    const permanentId = String(user.patient_id || user.account_code || user.doctor_code || user.employee_code || user.id || '').toUpperCase();
    const updatedPassword = allowedUpdates.password ? String(allowedUpdates.password).trim() : null;

    // Try PHP backend
    try {
      await fetch('http://localhost/medicare-hub/backend/api/update_profile.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: permanentId,
          email: user.email || '',
          id: user.id || '',
          name: allowedUpdates.name || user.name,
          phone: allowedUpdates.phone || user.phone,
          address: allowedUpdates.address || user.address,
          password: updatedPassword
        })
      });
    } catch (e) {
      console.log('PHP backend offline, synced profile in localStorage');
    }

    const updatedUser = {
      ...user,
      ...allowedUpdates,
      patient_id: permanentId, // LOCKED PERMANENT ID
      id: user.id,
      role: user.role
    };

    setUser(updatedUser);
    localStorage.setItem('medicare_user', JSON.stringify(updatedUser));

    // Update in registeredUsers
    const registeredUsers = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');
    const userIndex = registeredUsers.findIndex(u => {
      const uCode = String(u.patient_id || u.account_code || u.doctor_code || u.employee_code || u.id || '').toUpperCase();
      const uEmail = String(u.email || '').toLowerCase();
      return (permanentId && uCode === permanentId) || (user.email && uEmail === String(user.email).toLowerCase());
    });

    if (userIndex !== -1) {
      registeredUsers[userIndex] = {
        ...registeredUsers[userIndex],
        ...allowedUpdates,
        patient_id: permanentId,
        account_code: user.account_code || (user.role === 'accountant' ? permanentId : undefined),
        doctor_code: user.doctor_code || (user.role === 'doctor' ? permanentId : undefined),
        employee_code: user.employee_code || (user.role === 'lab_staff' ? permanentId : undefined),
        id: registeredUsers[userIndex].id || user.id,
        role: registeredUsers[userIndex].role || user.role,
        ...(updatedPassword ? { password: updatedPassword } : {})
      };
    } else {
      registeredUsers.push({
        ...updatedUser,
        patient_id: permanentId,
        account_code: user.account_code || (user.role === 'accountant' ? permanentId : undefined),
        doctor_code: user.doctor_code || (user.role === 'doctor' ? permanentId : undefined),
        employee_code: user.employee_code || (user.role === 'lab_staff' ? permanentId : undefined),
        password: updatedPassword || (user.role === 'doctor' ? 'doctor123' : user.role === 'lab_staff' ? 'lab123' : user.role === 'accountant' ? 'account123' : 'patient123')
      });
    }
    localStorage.setItem('medicare_registered_users', JSON.stringify(registeredUsers));

    // Sync in respective sub-tables
    if (user.role === 'doctor') {
      const doctors = JSON.parse(localStorage.getItem('medicare_doctors') || '[]');
      const docIdx = doctors.findIndex(d => {
        const c = String(d.doctor_code || d.id || '').toUpperCase();
        return c === permanentId || d.name === user.name;
      });
      if (docIdx !== -1) {
        doctors[docIdx].phone = allowedUpdates.phone || doctors[docIdx].phone;
        doctors[docIdx].address = allowedUpdates.address || doctors[docIdx].address;
        doctors[docIdx].name = allowedUpdates.name || doctors[docIdx].name;
        if (updatedPassword) doctors[docIdx].password = updatedPassword;
        localStorage.setItem('medicare_doctors', JSON.stringify(doctors));
      }
    } else if (user.role === 'lab_staff') {
      const labEmployees = JSON.parse(localStorage.getItem('medicare_lab_employees') || '[]');
      const labIdx = labEmployees.findIndex(l => {
        const c = String(l.employee_code || l.id || '').toUpperCase();
        return c === permanentId || l.name === user.name;
      });
      if (labIdx !== -1) {
        labEmployees[labIdx].phone = allowedUpdates.phone || labEmployees[labIdx].phone;
        labEmployees[labIdx].address = allowedUpdates.address || labEmployees[labIdx].address;
        labEmployees[labIdx].name = allowedUpdates.name || labEmployees[labIdx].name;
        if (updatedPassword) labEmployees[labIdx].password = updatedPassword;
        localStorage.setItem('medicare_lab_employees', JSON.stringify(labEmployees));
      }
    } else if (user.role === 'accountant') {
      const accounts = JSON.parse(localStorage.getItem('medicare_accounts_staff') || '[]');
      const accIdx = accounts.findIndex(a => {
        const c = String(a.account_code || a.id || '').toUpperCase();
        return c === permanentId || a.name === user.name;
      });
      if (accIdx !== -1) {
        accounts[accIdx].phone = allowedUpdates.phone || accounts[accIdx].phone;
        accounts[accIdx].address = allowedUpdates.address || accounts[accIdx].address;
        accounts[accIdx].name = allowedUpdates.name || accounts[accIdx].name;
        if (updatedPassword) accounts[accIdx].password = updatedPassword;
        localStorage.setItem('medicare_accounts_staff', JSON.stringify(accounts));
      }
    }

    return { 
      success: true, 
      user: updatedUser, 
      message: `Profile updated successfully! Permanent ID ${permanentId} is permanently locked.` 
    };
  };

  const requestPasswordReset = async (identifierOrEmail, expectedCategory = null) => {
    const raw = String(identifierOrEmail || '').trim();
    if (!raw) {
      return { success: false, message: 'Please enter your User ID or Email address.' };
    }
    const upper = raw.toUpperCase();
    const lower = raw.toLowerCase();

    const registeredUsers = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');
    const doctors = JSON.parse(localStorage.getItem('medicare_doctors') || '[]');
    const labStaff = JSON.parse(localStorage.getItem('medicare_lab_employees') || '[]');
    const accountsStaff = JSON.parse(localStorage.getItem('medicare_accounts_staff') || '[]');

    const demoFallbacks = [
      { id: 2, patient_id: 'P01', name: 'John Doe', email: 'patient@medicare.com', role: 'patient' },
      { id: 101, patient_id: 'D101', doctor_code: 'D101', name: 'Prof. Dr. Mahfuzur Rahman', email: 'doctor@medicare.com', role: 'doctor' },
      { id: 201, patient_id: 'L101', employee_code: 'L101', name: 'Dr. Mahmudul Hasan', email: 'lab@medicare.com', role: 'lab_staff' },
      { id: 301, patient_id: 'A101', account_code: 'A101', name: 'Kamal Hossain', email: 'accounts@medicare.com', role: 'accountant' },
      { id: 1, patient_id: 'ADMIN', name: 'MediCare Admin', email: 'admin@medicare.com', role: 'admin' }
    ];

    const matchRecord = (u) => {
      const code = String(u.patient_id || u.doctor_code || u.employee_code || u.account_code || '').trim().toUpperCase();
      const mail = String(u.email || '').trim().toLowerCase();
      return (code && code === upper) || (mail && mail === lower);
    };

    let found =
      registeredUsers.find(matchRecord) ||
      doctors.find(matchRecord) ||
      labStaff.find(matchRecord) ||
      accountsStaff.find(matchRecord) ||
      demoFallbacks.find(matchRecord);

    if (!found) {
      return {
        success: false,
        message: 'No account found with that User ID or Email address.'
      };
    }

    const resolvedRole = found.role || (found.doctor_code ? 'doctor' : found.employee_code ? 'lab_staff' : found.account_code ? 'accountant' : 'patient');
    if (expectedCategory === 'patient' && resolvedRole !== 'patient') {
      return {
        success: false,
        message: 'Patient Login mode allows password reset for Patient accounts only. Please select "Other Login (Staff & Admin)".'
      };
    }
    if (expectedCategory === 'other' && resolvedRole === 'patient') {
      return {
        success: false,
        message: 'Other Login mode is for Staff & Admin only. Please select "Patient Login" to reset a Patient password.'
      };
    }

    const targetId = String(found.patient_id || found.doctor_code || found.employee_code || found.account_code || upper).toUpperCase();
    const targetEmail = found.email || `${targetId.toLowerCase()}@medicare.com`;
    const otpCode = String(Math.floor(100000 + Math.random() * 900000));

    localStorage.setItem('medicare_password_reset_otp', JSON.stringify({
      targetId,
      email: targetEmail,
      role: found.role || 'patient',
      name: found.name,
      otp: otpCode,
      expiresAt: Date.now() + 10 * 60 * 1000 // 10 mins
    }));

    const emailRes = await sendPasswordResetEmail({ ...found, patient_id: targetId, email: targetEmail }, otpCode);

    const [localPart, domainPart] = targetEmail.split('@');
    const maskedEmail = domainPart
      ? `${localPart.slice(0, 2)}${'*'.repeat(Math.max(2, localPart.length - 2))}@${domainPart}`
      : targetEmail;

    const rawPhone = String(found.phone || '01700000000');
    const maskedPhone = rawPhone.length >= 6
      ? `${rawPhone.slice(0, 3)}${'*'.repeat(rawPhone.length - 5)}${rawPhone.slice(-2)}`
      : rawPhone;

    return {
      success: true,
      targetId,
      name: found.name,
      email: targetEmail,
      maskedEmail,
      maskedPhone,
      smtpDelivered: emailRes.smtpDelivered,
      gmailUrl: emailRes.gmailUrl
    };
  };

  const verifyResetOtp = (otpInput) => {
    const saved = localStorage.getItem('medicare_password_reset_otp');
    if (!saved) {
      return { success: false, message: 'No active password reset request found. Please request a new code.' };
    }

    const parsed = JSON.parse(saved);
    if (Date.now() > parsed.expiresAt) {
      localStorage.removeItem('medicare_password_reset_otp');
      return { success: false, message: 'Verification code expired. Please request a new code.' };
    }

    if (String(otpInput || '').trim() !== String(parsed.otp)) {
      return { success: false, message: 'Invalid OTP code. Please check your email/SMS and try again.' };
    }

    parsed.verified = true;
    localStorage.setItem('medicare_password_reset_otp', JSON.stringify(parsed));
    return { success: true, targetId: parsed.targetId };
  };

  const verifyAndResetPassword = async (otpInput, newPassword) => {
    const saved = localStorage.getItem('medicare_password_reset_otp');
    if (!saved) {
      return { success: false, message: 'No active password reset request found. Please request a new code.' };
    }

    const parsed = JSON.parse(saved);
    if (Date.now() > parsed.expiresAt) {
      localStorage.removeItem('medicare_password_reset_otp');
      return { success: false, message: 'Verification code expired. Please request a new code.' };
    }

    if (!parsed.verified && String(otpInput || '').trim() !== String(parsed.otp)) {
      return { success: false, message: 'OTP verification is required before setting a new password.' };
    }

    if (!newPassword || newPassword.length < 4) {
      return { success: false, message: 'New password must be at least 4 characters long.' };
    }

    const targetId = String(parsed.targetId).toUpperCase();

    // Update in registeredUsers (or create override entry if demo user)
    const registeredUsers = JSON.parse(localStorage.getItem('medicare_registered_users') || '[]');
    const regIdx = registeredUsers.findIndex(u => {
      const c = String(u.patient_id || u.doctor_code || u.employee_code || u.account_code || '').trim().toUpperCase();
      return c === targetId;
    });
    if (regIdx !== -1) {
      registeredUsers[regIdx].password = newPassword;
      localStorage.setItem('medicare_registered_users', JSON.stringify(registeredUsers));
    } else {
      registeredUsers.push({
        id: Date.now(),
        patient_id: targetId,
        name: parsed.name || targetId,
        email: parsed.email,
        role: parsed.role || 'patient',
        password: newPassword
      });
      localStorage.setItem('medicare_registered_users', JSON.stringify(registeredUsers));
    }

    // Also update role-specific lists if present
    const updateList = (key, codeField) => {
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      const idx = list.findIndex(item => String(item[codeField] || '').trim().toUpperCase() === targetId);
      if (idx !== -1) {
        list[idx].password = newPassword;
        localStorage.setItem(key, JSON.stringify(list));
      }
    };
    updateList('medicare_doctors', 'doctor_code');
    updateList('medicare_lab_employees', 'employee_code');
    updateList('medicare_accounts_staff', 'account_code');

    localStorage.removeItem('medicare_password_reset_otp');

    return {
      success: true,
      targetId,
      message: 'Password has been reset successfully!'
    };
  };

  const logout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('medicare_user');
    localStorage.removeItem('medicare_token');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      login, 
      register, 
      updateUserProfile,
      requestPasswordReset,
      verifyResetOtp,
      verifyAndResetPassword,
      logout, 
      isAdmin: user?.role === 'admin',
      isDoctor: user?.role === 'doctor',
      isLabStaff: user?.role === 'lab_staff',
      isAccountant: user?.role === 'accountant',
      isStaffOrAdmin: ['admin', 'doctor', 'lab_staff', 'accountant'].includes(user?.role)
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
