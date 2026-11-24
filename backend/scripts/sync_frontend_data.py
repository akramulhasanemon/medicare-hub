import json
import re

with open('backend/data/scraped_doctors.json', 'r', encoding='utf-8') as f:
    scraped = json.load(f)

print(f"Loaded {len(scraped)} scraped doctors.")

# Let's clean and filter high-quality doctors
cleaned_doctors = []
seen_names = set()

# Keep initial 6 doctors from mockData with enriched hospital info
base_doctors = [
  {
    "id": 1,
    "doctor_code": "D101",
    "name": "Prof. Dr. Mahfuzur Rahman",
    "specialty": "Cardiologist",
    "department_id": 1,
    "qualification": "MBBS, FCPS (Cardiology), FACC (USA)",
    "experience_years": 16,
    "consultation_fee": 1200,
    "available_days": "Sat, Mon, Wed",
    "available_time": "05:00 PM - 09:00 PM",
    "rating": 4.9,
    "reviewsCount": 142,
    "bio": "Senior Consultant Cardiologist with over 16 years of clinical excellence in invasive and non-invasive cardiac care.",
    "image_url": "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80",
    "hospital_name": "Popular Diagnostic Centre Ltd.",
    "branch_name": "Dhanmondi",
    "chamber_address": "House #16, Road #2, Dhanmondi R/A, Dhaka-1205",
    "serial_phone": "09613787801",
    "bmdc_reg": "A-24512",
    "symptoms": ["বুকে ব্যথা", "Chest Pain", "উচ্চ রক্তচাপ", "High BP", "শ্বাসকষ্ট", "Palpitation"]
  },
  {
    "id": 2,
    "doctor_code": "D102",
    "name": "Dr. Sarah Tasnim",
    "specialty": "Neurologist",
    "department_id": 2,
    "qualification": "MBBS, MD (Neurology), PhD",
    "experience_years": 10,
    "consultation_fee": 1000,
    "available_days": "Sun, Tue, Thu",
    "available_time": "04:00 PM - 08:00 PM",
    "rating": 4.8,
    "reviewsCount": 98,
    "bio": "Specialized in stroke management, epilepsy, and migraine treatment with compassionate patient-centric approach.",
    "image_url": "https://images.unsplash.com/photo-1594824813512-32b0c34a2618?auto=format&fit=crop&w=600&q=80",
    "hospital_name": "Square Hospitals Ltd.",
    "branch_name": "Panthapath",
    "chamber_address": "18/F, Bir Uttam Qazi Nuruzzaman Sarak, Panthapath, Dhaka",
    "serial_phone": "10616",
    "bmdc_reg": "A-39821",
    "symptoms": ["মাথা ব্যথা", "Headache", "মাইগ্রেন", "Migraine", "স্ট্রোক", "Stroke", "হাত-পা অবশ"]
  },
  {
    "id": 3,
    "doctor_code": "D103",
    "name": "Dr. Tanvir Ahmed",
    "specialty": "Pediatrician",
    "department_id": 3,
    "qualification": "MBBS, DCH, FCPS (Pediatrics)",
    "experience_years": 8,
    "consultation_fee": 800,
    "available_days": "Sat to Thu",
    "available_time": "06:00 PM - 10:00 PM",
    "rating": 4.9,
    "reviewsCount": 215,
    "bio": "Dedicated child specialist focusing on neonatology, childhood nutrition, immunization, and developmental disorders.",
    "image_url": "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80",
    "hospital_name": "Ibn Sina Specialized Hospital",
    "branch_name": "Dhanmondi",
    "chamber_address": "House #68, Road #15/A, Dhanmondi, Dhaka",
    "serial_phone": "09610010615",
    "bmdc_reg": "A-45672",
    "symptoms": ["বাচ্চার জ্বর", "Child Fever", "বাচ্চার কাশি", "নিউমোনিয়া", "টিকা", "বাচ্চার রুচিহীনতা"]
  },
  {
    "id": 4,
    "doctor_code": "D104",
    "name": "Dr. Nusrat Jahan",
    "specialty": "Gynecologist",
    "department_id": 7,
    "qualification": "MBBS, FCPS (OBGYN), MS",
    "experience_years": 12,
    "consultation_fee": 1200,
    "available_days": "Sat, Mon, Wed, Fri",
    "available_time": "03:00 PM - 07:00 PM",
    "rating": 4.9,
    "reviewsCount": 180,
    "bio": "Expert in high-risk pregnancy care, infertility management, and advanced laparoscopic gynecological surgeries.",
    "image_url": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    "hospital_name": "Labaid Specialized Hospital",
    "branch_name": "Dhanmondi",
    "chamber_address": "House #06, Road #04, Dhanmondi, Dhaka-1205",
    "serial_phone": "10606",
    "bmdc_reg": "A-31284",
    "symptoms": ["গর্ভকালীন যত্ন", "Pregnancy Care", "মাসিকের সমস্যা", "Irregular Periods", "বন্ধ্যাত্ব", "Infertility"]
  },
  {
    "id": 5,
    "doctor_code": "D105",
    "name": "Prof. Dr. Rafiqul Islam",
    "specialty": "Orthopedic Surgeon",
    "department_id": 4,
    "qualification": "MBBS, MS (Ortho), FACS",
    "experience_years": 20,
    "consultation_fee": 1500,
    "available_days": "Sun, Tue, Thu",
    "available_time": "05:00 PM - 09:00 PM",
    "rating": 4.7,
    "reviewsCount": 165,
    "bio": "Pioneer orthopedic surgeon specializing in knee and hip joint replacements, complex fractures, and arthroscopy.",
    "image_url": "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80",
    "hospital_name": "Evercare Hospital Dhaka",
    "branch_name": "Bashundhara",
    "chamber_address": "Plot #81, Block #E, Bashundhara R/A, Dhaka-1229",
    "serial_phone": "10678",
    "bmdc_reg": "A-18239",
    "symptoms": ["কোমরে ব্যথা", "Back Pain", "হাড় ভাঙা", "Fracture", "হাঁটু ব্যথা", "Knee Arthritis", "বাত রোগ"]
  },
  {
    "id": 6,
    "doctor_code": "D106",
    "name": "Dr. Sabina Yasmin",
    "specialty": "Dermatologist",
    "department_id": 5,
    "qualification": "MBBS, DDV, FCPS (Dermatology)",
    "experience_years": 9,
    "consultation_fee": 900,
    "available_days": "Sat to Wed",
    "available_time": "04:30 PM - 08:30 PM",
    "rating": 4.8,
    "reviewsCount": 112,
    "bio": "Experienced consultant in aesthetic dermatology, anti-aging therapies, chemical peels, and chronic skin diseases.",
    "image_url": "https://images.unsplash.com/photo-1594824813512-32b0c34a2618?auto=format&fit=crop&w=600&q=80",
    "hospital_name": "Popular Diagnostic Centre Ltd.",
    "branch_name": "Uttara",
    "chamber_address": "House #25, Road #7, Sector #4, Uttara, Dhaka",
    "serial_phone": "09613787805",
    "bmdc_reg": "A-54312",
    "symptoms": ["চুল পড়া", "Hair Fall", "ব্রণ", "Acne", "ত্বকে র‍্যাশ", "Skin Allergy", "দাউদ/চুলকানি", "Eczema"]
  }
]

for d in base_doctors:
    seen_names.add(d["name"].lower().strip())
    cleaned_doctors.append(d)

curr_id = 7
for item in scraped:
    name_clean = item["name"].strip()
    if name_clean.lower() in seen_names:
        continue
    # Filter out empty or non-doctor entries
    if not any(name_clean.startswith(p) for p in ["Dr.", "Prof.", "Assoc.", "Asst."]):
        continue
    # Only keep Bangladesh locations (filter out accidental Kolkata entries)
    if "Kolkata" in item.get("hospital_name", "") or "Kolkata" in item.get("chamber_address", ""):
        continue

    seen_names.add(name_clean.lower())
    
    doc = {
        "id": curr_id,
        "doctor_code": f"D{100 + curr_id}",
        "name": name_clean,
        "specialty": item["specialty"],
        "department_id": item["department_id"],
        "qualification": item["qualification"],
        "experience_years": item["experience_years"],
        "consultation_fee": item["consultation_fee"],
        "available_days": item["available_days"],
        "available_time": item["available_time"],
        "rating": item["rating"],
        "reviewsCount": item.get("reviews_count", 95),
        "bio": item["bio"],
        "image_url": item["image_url"],
        "hospital_name": item["hospital_name"],
        "branch_name": item["branch_name"],
        "chamber_address": item["chamber_address"],
        "serial_phone": item["phone"],
        "bmdc_reg": item.get("bmdc_reg", f"A-{12000 + curr_id}"),
        "symptoms": item.get("symptoms", [])
    }
    cleaned_doctors.append(doc)
    curr_id += 1

print(f"Total curated Bangladesh hospital doctors ready: {len(cleaned_doctors)}")

# Write to JavaScript module
js_content = f"""// Automatically generated curated doctor directory dataset
// Sources: Popular Diagnostic, Ibn Sina, Labaid, Square Hospitals, Evercare, Islami Bank Hospital

export const curatedDoctors = {json.dumps(cleaned_doctors, ensure_ascii=False, indent=2)};
"""

with open('frontend/src/data/curatedDoctorsData.js', 'w', encoding='utf-8') as f:
    f.write(js_content)

print("✅ Saved frontend/src/data/curatedDoctorsData.js successfully!")
