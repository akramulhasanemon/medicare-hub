<?php
// backend/api/doctors.php
require_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $dept = $_GET['department_id'] ?? null;
    $hospital = $_GET['hospital'] ?? null;
    $branch = $_GET['branch'] ?? null;
    $symptom = $_GET['symptom'] ?? null;
    $search = $_GET['search'] ?? null;

    $query = "
        SELECT d.*, dept.name AS department_name
        FROM doctors d
        LEFT JOIN departments dept ON d.department_id = dept.id
        WHERE d.is_active = 1
    ";

    $params = [];
    if (!empty($dept) && $dept !== 'all') {
        $query .= " AND d.department_id = :dept";
        $params[':dept'] = $dept;
    }

    if (!empty($hospital) && $hospital !== 'all') {
        $query .= " AND d.hospital_name LIKE :hospital";
        $params[':hospital'] = '%' . $hospital . '%';
    }

    if (!empty($branch) && $branch !== 'all') {
        $query .= " AND (d.branch_name LIKE :branch OR d.chamber_address LIKE :branch)";
        $params[':branch'] = '%' . $branch . '%';
    }

    if (!empty($symptom)) {
        $query .= " AND d.symptoms_tags LIKE :symptom";
        $params[':symptom'] = '%' . $symptom . '%';
    }

    if (!empty($search)) {
        $query .= " AND (
            d.name LIKE :search 
            OR d.specialty LIKE :search 
            OR d.qualification LIKE :search 
            OR d.hospital_name LIKE :search 
            OR d.branch_name LIKE :search 
            OR d.chamber_address LIKE :search 
            OR d.symptoms_tags LIKE :search 
            OR dept.name LIKE :search
        )";
        $params[':search'] = '%' . $search . '%';
    }

    $query .= " ORDER BY d.id ASC";

    $stmt = $db->prepare($query);
    $stmt->execute($params);
    $doctors = $stmt->fetchAll(PDO::FETCH_ASSOC);

    sendResponse('success', $doctors, 'Doctors retrieved successfully');
} 
else if ($method === 'POST') {
    // Add Doctor (Admin only)
    $input = json_decode(file_get_contents("php://input"), true);
    
    if (empty($input['name']) || empty($input['specialty'])) {
        sendResponse('error', null, 'Doctor name and specialty are required', 400);
    }

    $stmt = $db->prepare("
        INSERT INTO doctors (
            doctor_code, bmdc_reg, name, specialty, department_id, qualification, 
            experience_years, consultation_fee, available_days, available_time, 
            bio, image_url, hospital_name, branch_name, chamber_address, serial_phone, symptoms_tags
        )
        VALUES (
            :doctor_code, :bmdc_reg, :name, :specialty, :department_id, :qualification, 
            :experience_years, :consultation_fee, :available_days, :available_time, 
            :bio, :image_url, :hospital_name, :branch_name, :chamber_address, :serial_phone, :symptoms_tags
        )
    ");

    $success = $stmt->execute([
        ':doctor_code' => $input['doctor_code'] ?? 'D' . rand(100, 999),
        ':bmdc_reg' => $input['bmdc_reg'] ?? null,
        ':name' => $input['name'],
        ':specialty' => $input['specialty'],
        ':department_id' => $input['department_id'] ?? 1,
        ':qualification' => $input['qualification'] ?? 'MBBS, Specialist',
        ':experience_years' => $input['experience_years'] ?? 5,
        ':consultation_fee' => $input['consultation_fee'] ?? 500.00,
        ':available_days' => $input['available_days'] ?? 'Sat, Mon, Wed',
        ':available_time' => $input['available_time'] ?? '05:00 PM - 09:00 PM',
        ':bio' => $input['bio'] ?? '',
        ':image_url' => $input['image_url'] ?? 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80',
        ':hospital_name' => $input['hospital_name'] ?? 'Popular Diagnostic Centre',
        ':branch_name' => $input['branch_name'] ?? 'Dhanmondi',
        ':chamber_address' => $input['chamber_address'] ?? 'Dhaka, Bangladesh',
        ':serial_phone' => $input['serial_phone'] ?? '09611530530',
        ':symptoms_tags' => $input['symptoms_tags'] ?? ''
    ]);

    if ($success) {
        sendResponse('success', ['id' => $db->lastInsertId()], 'Doctor added successfully', 201);
    } else {
        sendResponse('error', null, 'Failed to add doctor', 500);
    }
}
