// frontend/src/services/notificationService.js
/**
 * MediCare Hub Notification Service
 * Handles SMS Gateway & Email Dispatch Simulation & Logging
 */

const NOTIFICATIONS_STORAGE_KEY = 'medicare_notifications';

export const getNotificationHistory = () => {
  try {
    return JSON.parse(localStorage.getItem(NOTIFICATIONS_STORAGE_KEY) || '[]');
  } catch (e) {
    console.error('Error loading notification history', e);
    return [];
  }
};

const saveNotification = (notification) => {
  try {
    const history = getNotificationHistory();
    const updated = [notification, ...history].slice(0, 100); // keep last 100
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving notification', e);
  }
};

/**
 * Format registration SMS based on user role and details
 */
export const formatRegistrationSMS = (user) => {
  const name = user.name || 'User';
  const id = user.patient_id || user.id || 'N/A';
  const role = user.role || 'patient';

  let roleTitle = 'পেশেন্ট';
  if (role === 'doctor') roleTitle = 'ডাক্তার কনসালট্যান্ট';
  else if (role === 'lab_staff') roleTitle = 'ল্যাব টেকনোলজিস্ট';
  else if (role === 'accountant') roleTitle = 'অ্যাকাউন্টস অফিসার';

  return `[MediCare Hub] স্বাগতম ${name}! আপনার ${roleTitle} একাউন্ট রেজিস্ট্রেশন সফল হয়েছে। আপনার স্থায়ী লগইন আইডি: ${id}। পাসওয়ার্ড ও আইডি দিয়ে পোর্টালে লগইন করুন: medicare-hub.live | জরুরি প্রয়োজনে হটলাইন: 10666`;
};

/**
 * Format registration Email based on user role and details
 */
export const formatRegistrationEmail = (user) => {
  const name = user.name || 'Valued Member';
  const id = user.patient_id || user.id || 'N/A';
  const role = (user.role || 'patient').toUpperCase();
  const phone = user.phone || 'N/A';

  const subject = `Welcome to MediCare Hub - Your Official Registration ID: ${id}`;
  
  const bodyText = `Dear ${name},

Welcome to MediCare Hub Smart Healthcare System! Your account has been registered successfully.

Here are your account access details:
------------------------------------------
• Permanent Login ID: ${id}
• Assigned Role     : ${role}
• Registered Phone  : ${phone}
• Registered Email  : ${user.email}
• Portal Access URL : http://localhost:3000

HOW TO SIGN IN:
1. Open MediCare Hub (or click Sign In).
2. Enter your Permanent ID (${id}) or Email in the ID/Email field.
3. Enter the password you created during registration.

Important: Please keep your ID and password confidential. If you did not create this account, please immediately contact our 24/7 hospital security desk at hotline: 10666 or email support@medicare.com.

Warm regards,
MediCare Hospital Administration & IT Services
Dhanmondi, Dhaka, Bangladesh`;

  return { subject, bodyText };
};

export const getSmsGatewayConfig = () => {
  try {
    return JSON.parse(localStorage.getItem('medicare_sms_gateway_config') || '{}');
  } catch (e) {
    return {};
  }
};

export const setSmsGatewayConfig = (config) => {
  localStorage.setItem('medicare_sms_gateway_config', JSON.stringify(config));
};

/**
 * Send / Dispatch Registration SMS
 */
export const sendRegistrationSMS = async (user) => {
  const message = formatRegistrationSMS(user);
  const phone = user.phone || '01700000000';
  const timestamp = new Date().toISOString();
  const gatewayConfig = getSmsGatewayConfig();

  let cellularDispatched = false;
  let gatewayName = gatewayConfig.provider ? gatewayConfig.provider.toUpperCase() : 'MediCare SMS Gateway';

  // Attempt real automated backend cellular dispatch
  try {
    const res = await fetch('http://localhost/medicare-hub/backend/api/send_sms.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: phone,
        message: message,
        api_key: gatewayConfig.apiKey || '',
        provider: gatewayConfig.provider || 'bulksmsbd',
        sender_id: gatewayConfig.senderId || ''
      })
    });
    const data = await res.json();
    if (data && data.status === 'success') {
      cellularDispatched = true;
      gatewayName = `${data.provider.toUpperCase()} Cellular SIM Gateway`;
    }
  } catch (e) {
    console.log('Local PHP SMS daemon offline, logging in hospital database:', e);
  }

  const smsRecord = {
    id: `SMS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type: 'sms',
    recipient: phone,
    recipient_name: user.name,
    patient_id: user.patient_id,
    role: user.role,
    title: 'Registration Confirmation SMS',
    message: message,
    status: cellularDispatched ? 'Delivered via Cellular SIM Gateway' : 'Queued (Ready for Gateway)',
    gateway: gatewayName,
    cellularDispatched: cellularDispatched,
    timestamp: timestamp,
    timeFormatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  saveNotification(smsRecord);
  console.log(`📱 [SMS Dispatched to ${phone}]: ${message}`);

  return {
    success: true,
    record: smsRecord,
    deliveredAt: timestamp,
    cellularDispatched
  };
};

/**
 * Generate 1-Click Direct URL to open compose window in Gmail Web
 */
export const getGmailComposeUrl = (user) => {
  const { subject, bodyText } = formatRegistrationEmail(user);
  const email = user.email || '';
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
};

/**
 * Generate standard mailto URL for native Gmail / Mail client on mobile or PC
 */
export const getMailtoUrl = (user) => {
  const { subject, bodyText } = formatRegistrationEmail(user);
  const email = user.email || '';
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
};

/**
 * Generate 1-Click WhatsApp direct message URL
 */
export const getWhatsAppShareUrl = (user) => {
  const message = formatRegistrationSMS(user);
  const phone = (user.phone || '').replace(/[^0-9]/g, '');
  const targetPhone = phone.startsWith('880') ? phone : phone.startsWith('0') ? `88${phone}` : `880${phone}`;
  return `https://api.whatsapp.com/send?phone=${encodeURIComponent(targetPhone)}&text=${encodeURIComponent(message)}`;
};

/**
 * Generate 1-Click Mobile SMS URL (opens Messages app on phone)
 */
export const getMobileSmsUrl = (user) => {
  const message = formatRegistrationSMS(user);
  const phone = (user.phone || '').trim();
  return `sms:${encodeURIComponent(phone)}?body=${encodeURIComponent(message)}`;
};

/**
 * Send / Dispatch Registration Email (Local Log + Webhook / API Relay)
 */
const MEDICAL_LOGO_URL = 'https://cdn-icons-png.flaticon.com/512/2966/2966327.png';

const isDeliverableEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim().toLowerCase();
  if (!trimmed.includes('@') || !trimmed.includes('.')) return false;
  if (trimmed.endsWith('@medicare.com') || trimmed.endsWith('@example.com')) return false;
  return true;
};

export const isEmailAlreadyRegistered = (email) => {
  const lower = String(email || '').trim().toLowerCase();
  if (!lower) return false;
  const reserved = ['admin@medicare.com', 'patient@medicare.com', 'doctor@medicare.com', 'lab@medicare.com', 'accounts@medicare.com'];
  if (reserved.includes(lower)) return true;

  const keys = [
    'medicare_registered_users',
    'medicare_doctors',
    'medicare_lab_employees',
    'medicare_accounts_staff'
  ];
  return keys.some((k) => {
    try {
      const list = JSON.parse(localStorage.getItem(k) || '[]');
      return Array.isArray(list) && list.some((u) => String(u.email || '').trim().toLowerCase() === lower);
    } catch {
      return false;
    }
  });
};

export const sendRegistrationEmail = async (user) => {
  const { subject, bodyText } = formatRegistrationEmail(user);
  const email = (user.email || '').trim();
  const name = user.name || 'Valued Member';
  const id = user.patient_id || user.id || 'N/A';
  const timestamp = new Date().toISOString();

  let apiDelivered = false;

  // 1. Try EmailJS REST API first (delivers directly to the newly registered user's real email)
  const emailJsConfig = JSON.parse(localStorage.getItem('medicare_emailjs_config') || '{}');
  const emailJsPublicKey = emailJsConfig.publicKey || 'jnnIRvPbYPA5uBX4c';
  const emailJsServiceId = emailJsConfig.serviceId || 'service_xuz8s1b';
  const emailJsTemplateId = emailJsConfig.templateId || 'template_pu3bb1s';

  if (isDeliverableEmail(email) && emailJsServiceId && emailJsTemplateId && emailJsPublicKey) {
    try {
      const ejRes = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: emailJsServiceId,
          template_id: emailJsTemplateId,
          user_id: emailJsPublicKey,
          template_params: {
            to_email: email,
            to_name: name,
            email: email,
            user_email: email,
            recipient: email,
            reply_to: 'no-reply@shasthopulse.com',
            from_name: 'ShasthoPulse | MediCare Hub',
            hospital_name: 'ShasthoPulse | MediCare Hub',
            logo_url: MEDICAL_LOGO_URL,
            name: name,
            user_id: id,
            title: subject,
            subject: subject,
            message: bodyText
          }
        })
      });
      if (ejRes.ok) {
        apiDelivered = true;
      }
    } catch (err) {
      console.log('EmailJS registration email failed:', err);
    }
  }

  // 2. Fallback to Web3Forms only if EmailJS didn't deliver and email is real
  if (!apiDelivered && isDeliverableEmail(email)) {
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: '0cb0bb0e-6f81-4322-8349-f53e3df6a1f8',
          name: `ShasthoPulse | MediCare Hub (${name})`,
          email: email,
          subject: subject,
          message: bodyText
        })
      });
      if (res.ok) {
        apiDelivered = true;
      }
    } catch (err) {
      console.log('Online email relay skipped, logging in hospital outbox:', err);
    }
  }

  const emailRecord = {
    id: `EMAIL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type: 'email',
    recipient: email,
    recipient_name: user.name,
    patient_id: user.patient_id,
    role: user.role,
    subject: subject,
    body: bodyText,
    status: apiDelivered ? 'Delivered via Web Mail Relay' : 'Delivered to Inbox Queue',
    sender: 'MediCare Hub Hospital <no-reply@medicare-hub.com>',
    timestamp: timestamp,
    timeFormatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  saveNotification(emailRecord);
  console.log(`📧 [Email Dispatched to ${email}]: ${subject}`);

  return {
    success: true,
    record: emailRecord,
    deliveredAt: timestamp,
    apiDelivered
  };
};

/**
 * Trigger both SMS and Email simultaneously for a newly registered user
 */
export const dispatchRegistrationNotifications = async (user) => {
  const [smsResult, emailResult] = await Promise.all([
    sendRegistrationSMS(user),
    sendRegistrationEmail(user)
  ]);

  return {
    sms: smsResult,
    email: emailResult,
    dispatched: true
  };
};

/**
 * Send Password Reset Verification Code (OTP) via Automatic Email & SMS
 */
export const sendPasswordResetEmail = async (targetUser, otpCode) => {
  const email = targetUser.email || 'user@medicare.com';
  const phone = targetUser.phone || '01700000000';
  const name = targetUser.name || 'Valued Member';
  const id = targetUser.patient_id || targetUser.doctor_code || targetUser.account_code || targetUser.employee_code || 'USER';
  const subject = `Password Reset OTP: ${otpCode} — ShasthoPulse / MediCare Hub`;
  const bodyText = `Dear ${name},

We received a request to reset the password for your ShasthoPulse / MediCare Hub account (ID: ${id}).

Your 6-Digit Verification OTP: ${otpCode}
(This code is valid for 10 minutes.)

If you did not request a password reset, please ignore this email or contact our support desk at +880 1700-000000.

Regards,
ShasthoPulse / MediCare Hub Security Team`;

  const smsMessage = `[ShasthoPulse] Password Reset OTP for ID ${id}: ${otpCode}. Valid for 10 mins. Do not share this code with anyone.`;

  let apiDelivered = false;
  let smtpDelivered = false;
  let smsDispatched = false;

  // 0. Try real Node.js Gmail SMTP Mailer Server (http://localhost:5000/api/send-otp)
  try {
    const smtpRes = await fetch('http://localhost:5000/api/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: email, name, userId: id, otpCode })
    });
    const smtpData = await smtpRes.json();
    if (smtpRes.ok && smtpData.status === 'success') {
      smtpDelivered = true;
      apiDelivered = true;
    }
  } catch (e) {
    console.log('Node SMTP mailer server not running on port 5000');
  }

  // 0b. Try EmailJS REST API if Service ID & Template ID are configured
  const emailJsConfig = JSON.parse(localStorage.getItem('medicare_emailjs_config') || '{}');
  const emailJsPublicKey = emailJsConfig.publicKey || 'jnnIRvPbYPA5uBX4c';
  const emailJsServiceId = emailJsConfig.serviceId || 'service_xuz8s1b';
  const emailJsTemplateId = emailJsConfig.templateId || 'template_pu3bb1s';

  if (!smtpDelivered && isDeliverableEmail(email) && emailJsServiceId && emailJsTemplateId && emailJsPublicKey) {
    try {
      const ejRes = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: emailJsServiceId,
          template_id: emailJsTemplateId,
          user_id: emailJsPublicKey,
          template_params: {
            to_email: email,
            to_name: name,
            email: email,
            user_email: email,
            recipient: email,
            reply_to: 'no-reply@shasthopulse.com',
            from_name: 'ShasthoPulse | MediCare Hub',
            hospital_name: 'ShasthoPulse | MediCare Hub',
            logo_url: MEDICAL_LOGO_URL,
            name: name,
            user_id: id,
            otp_code: otpCode,
            title: subject,
            subject: subject,
            message: bodyText
          }
        })
      });
      if (ejRes.ok) {
        smtpDelivered = true;
        apiDelivered = true;
      }
    } catch (e) {
      console.log('EmailJS send failed:', e);
    }
  }

  // 1. Try PHP backend mail + SMS if running
  try {
    const gatewayConfig = getSmsGatewayConfig();
    const smsRes = await fetch('http://localhost/medicare-hub/backend/api/send_sms.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone,
        message: smsMessage,
        api_key: gatewayConfig.apiKey || '',
        provider: gatewayConfig.provider || 'bulksmsbd',
        sender_id: gatewayConfig.senderId || ''
      })
    });
    const smsData = await smsRes.json();
    if (smsData && smsData.status === 'success') smsDispatched = true;
  } catch (e) {
    console.log('Local PHP SMS daemon offline, logging reset SMS locally');
  }

  // 2. Automatic Web Mail Relay (only as fallback if EmailJS/SMTP didn't deliver)
  if (!smtpDelivered) {
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: '0cb0bb0e-6f81-4322-8349-f53e3df6a1f8',
          name: `ShasthoPulse Security (${name})`,
          email,
          subject,
          message: bodyText
        })
      });
      if (res.ok) apiDelivered = true;
    } catch (err) {
      console.log('Password reset email relay skipped, logged locally:', err);
    }
  }

  const timestamp = new Date().toISOString();
  const timeFormatted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  saveNotification({
    id: `EMAIL-RESET-${Date.now()}`,
    type: 'email',
    recipient: email,
    recipient_name: name,
    patient_id: id,
    role: targetUser.role || 'patient',
    subject,
    body: bodyText,
    status: apiDelivered ? 'Delivered via Web Mail Relay' : 'Sent to Email Outbox',
    sender: 'ShasthoPulse Security <no-reply@medicare-hub.com>',
    timestamp,
    timeFormatted
  });

  saveNotification({
    id: `SMS-RESET-${Date.now()}`,
    type: 'sms',
    recipient: phone,
    recipient_name: name,
    patient_id: id,
    role: targetUser.role || 'patient',
    title: 'Password Reset OTP SMS',
    message: smsMessage,
    status: smsDispatched ? 'Delivered via Cellular SIM Gateway' : 'Sent to SMS Outbox',
    timestamp,
    timeFormatted
  });

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

  return {
    success: true,
    email,
    phone,
    otpCode,
    gmailUrl,
    apiDelivered,
    smtpDelivered,
    smsDispatched
  };
};
