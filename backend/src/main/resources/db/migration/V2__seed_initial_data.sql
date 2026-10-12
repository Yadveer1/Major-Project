-- ==========================================================
-- CampusOS Initial Seed Data V2
-- Target: Development, Demo, and Production Base Configuration
-- Default password for all seed accounts: Password@123
-- BCrypt Hash (Cost 12): $2a$12$fde3fNSQ.agbTU1Kx3SzIuMT02P9EFYJ3eiPOIssadMnBIsNnJttq
-- ==========================================================

-- 1. Permissions
INSERT INTO permissions (id, name, description) VALUES
(1, 'USER_READ', 'View user profiles and directories'),
(2, 'USER_CREATE', 'Create user accounts'),
(3, 'USER_UPDATE', 'Modify user details'),
(4, 'USER_DELETE', 'Deactivate or delete users'),
(5, 'COMPLAINT_CREATE', 'Submit complaints'),
(6, 'COMPLAINT_VIEW', 'View filed complaints'),
(7, 'COMPLAINT_ASSIGN', 'Assign complaints to staff or departments'),
(8, 'COMPLAINT_UPDATE', 'Update complaint details and status'),
(9, 'COMPLAINT_RESOLVE', 'Mark complaints as resolved'),
(10, 'COMPLAINT_REOPEN', 'Reopen unresolved complaints'),
(11, 'FACILITY_CREATE', 'Register campus facilities'),
(12, 'FACILITY_UPDATE', 'Update facility specifications'),
(13, 'FACILITY_BOOK', 'Request facility bookings'),
(14, 'FACILITY_APPROVE', 'Approve or reject booking requests'),
(15, 'EVENT_CREATE', 'Create campus events'),
(16, 'EVENT_UPDATE', 'Modify event details and dates'),
(17, 'EVENT_APPROVE', 'Approve event proposals'),
(18, 'EVENT_CANCEL', 'Cancel published events'),
(19, 'CLUB_CREATE', 'Establish student clubs'),
(20, 'CLUB_UPDATE', 'Modify club details'),
(21, 'CLUB_MEMBER_MANAGE', 'Add, promote, or remove club members'),
(22, 'NOTICE_CREATE', 'Publish official campus notices'),
(23, 'NOTICE_UPDATE', 'Modify notices'),
(24, 'NOTICE_DELETE', 'Archive or delete notices'),
(25, 'CERTIFICATE_ISSUE', 'Generate digital credentials'),
(26, 'CERTIFICATE_VERIFY', 'Verify authenticity of certificates'),
(27, 'AUDIT_VIEW', 'Access immutable system audit trails'),
(28, 'ANALYTICS_VIEW', 'View operational analytics and dashboards');

-- 2. Roles
INSERT INTO roles (id, name, description) VALUES
(1, 'SUPER_ADMIN', 'Platform Super Administrator with complete system access'),
(2, 'ADMIN', 'Institutional Administrator managing campus operations'),
(3, 'HOD', 'Head of Academic / Operational Department'),
(4, 'FACULTY', 'Teaching and research faculty member'),
(5, 'STAFF', 'Campus operational and maintenance staff member'),
(6, 'CLUB_COORDINATOR', 'Student club lead or coordinator'),
(7, 'STUDENT', 'Enrolled undergraduate or postgraduate student');

-- 3. Role Permissions Mapping
-- Super Admin (All Permissions 1-28)
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions;

-- Admin (All Permissions 1-28)
INSERT INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions;

-- HOD (Department oversight, complaints, facilities, events, notices, analytics)
INSERT INTO role_permissions (role_id, permission_id) VALUES
(3, 1), (3, 5), (3, 6), (3, 7), (3, 8), (3, 9), (3, 10), (3, 13), (3, 14), (3, 15), (3, 16), (3, 17), (3, 22), (3, 23), (3, 26), (3, 27), (3, 28);

-- Faculty (Academic, bookings, notices, events)
INSERT INTO role_permissions (role_id, permission_id) VALUES
(4, 1), (4, 5), (4, 6), (4, 13), (4, 15), (4, 16), (4, 22), (4, 26);

-- Staff (Complaints execution, resolution, maintenance)
INSERT INTO role_permissions (role_id, permission_id) VALUES
(5, 1), (5, 6), (5, 8), (5, 9), (5, 26);

-- Club Coordinator (Club management, events, bookings, certificate issuance)
INSERT INTO role_permissions (role_id, permission_id) VALUES
(6, 1), (6, 5), (6, 6), (6, 13), (6, 15), (6, 16), (6, 19), (6, 20), (6, 21), (6, 25), (6, 26);

-- Student (Complaints filing, bookings, registrations, certificates)
INSERT INTO role_permissions (role_id, permission_id) VALUES
(7, 5), (7, 6), (7, 10), (7, 13), (7, 26);

-- 4. Departments
INSERT INTO departments (id, code, name, description, building, status) VALUES
(1, 'CSE', 'Computer Science and Engineering', 'Department of Computer Science & Engineering', 'Aryabhata Block', 'ACTIVE'),
(2, 'IT', 'Information Technology', 'Department of Information Technology', 'Aryabhata Block', 'ACTIVE'),
(3, 'ECE', 'Electronics & Communication', 'Department of Electronics & Communication Engineering', 'Ramanujan Block', 'ACTIVE'),
(4, 'MECH', 'Mechanical Engineering', 'Department of Mechanical Engineering', 'Visvesvaraya Block', 'ACTIVE'),
(5, 'CIVIL', 'Civil Engineering', 'Department of Civil Engineering', 'Visvesvaraya Block', 'ACTIVE'),
(6, 'ADMIN', 'Central Administration', 'University Registrar and Administrative Secretariat', 'Administrative Central Tower', 'ACTIVE'),
(7, 'IT_SUPPORT', 'IT Infrastructure & Network Services', 'Campus Network, Server Infrastructure, and Hardware Support', 'Computing Center Block', 'ACTIVE'),
(8, 'MAINTENANCE', 'Campus Maintenance & Electrical', 'Civil, Electrical, Plumbing, and Sanitation Maintenance', 'Utility Services Block', 'ACTIVE'),
(9, 'SECURITY', 'Campus Security & Vigilance', 'Campus Security, Gate Control, and Surveillance Services', 'Main Gatehouse', 'ACTIVE');

-- 5. Demo Users (Password: Password@123)
INSERT INTO users (id, public_id, name, email, phone, password_hash, role_id, department_id, status) VALUES
(1, '00000000-0000-0000-0000-000000000001', 'Dr. System Administrator', 'superadmin@campusos.internal', '+91 9876543210', '$2a$12$fde3fNSQ.agbTU1Kx3SzIuMT02P9EFYJ3eiPOIssadMnBIsNnJttq', 1, 6, 'ACTIVE'),
(2, '00000000-0000-0000-0000-000000000002', 'Campus Administrator', 'admin@campusos.internal', '+91 9876543211', '$2a$12$fde3fNSQ.agbTU1Kx3SzIuMT02P9EFYJ3eiPOIssadMnBIsNnJttq', 2, 6, 'ACTIVE'),
(3, '00000000-0000-0000-0000-000000000003', 'Prof. Arvind Sharma (HOD)', 'hod.cse@campusos.internal', '+91 9876543212', '$2a$12$fde3fNSQ.agbTU1Kx3SzIuMT02P9EFYJ3eiPOIssadMnBIsNnJttq', 3, 1, 'ACTIVE'),
(4, '00000000-0000-0000-0000-000000000004', 'Dr. Meera Nambiar', 'faculty.cse@campusos.internal', '+91 9876543213', '$2a$12$fde3fNSQ.agbTU1Kx3SzIuMT02P9EFYJ3eiPOIssadMnBIsNnJttq', 4, 1, 'ACTIVE'),
(5, '00000000-0000-0000-0000-000000000005', 'Rajesh Kumar (Network Engg)', 'staff.it@campusos.internal', '+91 9876543214', '$2a$12$fde3fNSQ.agbTU1Kx3SzIuMT02P9EFYJ3eiPOIssadMnBIsNnJttq', 5, 7, 'ACTIVE'),
(6, '00000000-0000-0000-0000-000000000006', 'Suresh Verma (Electrician)', 'staff.maintenance@campusos.internal', '+91 9876543215', '$2a$12$fde3fNSQ.agbTU1Kx3SzIuMT02P9EFYJ3eiPOIssadMnBIsNnJttq', 5, 8, 'ACTIVE'),
(7, '00000000-0000-0000-0000-000000000007', 'Aryan Patel (Lead Coordinator)', 'coordinator.coding@campusos.internal', '+91 9876543216', '$2a$12$fde3fNSQ.agbTU1Kx3SzIuMT02P9EFYJ3eiPOIssadMnBIsNnJttq', 6, 1, 'ACTIVE'),
(8, '00000000-0000-0000-0000-000000000008', 'Rohan Gupta (Student)', 'student1@campusos.internal', '+91 9876543217', '$2a$12$fde3fNSQ.agbTU1Kx3SzIuMT02P9EFYJ3eiPOIssadMnBIsNnJttq', 7, 1, 'ACTIVE'),
(9, '00000000-0000-0000-0000-000000000009', 'Ananya Singh (Student)', 'student2@campusos.internal', '+91 9876543218', '$2a$12$fde3fNSQ.agbTU1Kx3SzIuMT02P9EFYJ3eiPOIssadMnBIsNnJttq', 7, 1, 'ACTIVE');

-- Profiles
INSERT INTO faculty_profiles (user_id, employee_id, designation, qualification, specialization) VALUES
(3, 'EMP-CSE-001', 'Professor & Head of Department', 'Ph.D. in Computer Science', 'Artificial Intelligence & Distributed Systems'),
(4, 'EMP-CSE-012', 'Associate Professor', 'Ph.D. in Computer Engineering', 'Cloud Computing & Cyber Security');

INSERT INTO staff_profiles (user_id, employee_id, designation, shift) VALUES
(5, 'STAFF-IT-004', 'Senior Network Administrator', 'General'),
(6, 'STAFF-MNT-009', 'Chief Electrician & Facility Supervisor', 'Morning');

INSERT INTO student_profiles (user_id, roll_number, registration_number, batch, semester, section, cgpa) VALUES
(7, '22CSE045', 'REG20220045', '2022-2026', 7, 'A', 8.85),
(8, '22CSE001', 'REG20220001', '2022-2026', 7, 'A', 9.12),
(9, '22CSE002', 'REG20220002', '2022-2026', 7, 'B', 8.74);

-- 6. Complaint Categories
INSERT INTO complaint_categories (id, code, name, description, default_department_id, active) VALUES
(1, 'IT_NETWORK', 'IT & Network Connectivity', 'Wi-Fi, LAN, Internet, Portal, and Server issues', 7, TRUE),
(2, 'ELECTRICAL', 'Electrical & Power', 'Lighting, fans, air conditioning, power sockets, and electrical safety', 8, TRUE),
(3, 'CLEANLINESS', 'Cleanliness & Sanitation', 'Washrooms, dustbins, corridor cleaning, and waste management', 8, TRUE),
(4, 'INFRASTRUCTURE', 'Classroom & Infrastructure', 'Desks, benches, whiteboards, podiums, doors, and windows', 8, TRUE),
(5, 'SECURITY', 'Campus Security & Safety', 'Unauthorized access, lost belongings, theft, and emergency safety', 9, TRUE),
(6, 'LABORATORY', 'Laboratory Facilities', 'Lab workstations, specialized instruments, software, and consumables', 1, TRUE),
(7, 'CLASSROOM', 'Classroom AV & Facilities', 'Projectors, sound systems, microphones, and smart boards', 7, TRUE),
(8, 'WATER', 'Drinking Water & Plumbing', 'Water coolers, filters, washroom taps, and drainage leakages', 8, TRUE),
(9, 'TRANSPORT', 'Campus Transport & Parking', 'College buses, parking slots, and transit logistics', 6, TRUE),
(10, 'EQUIPMENT', 'General Campus Equipment', 'Elevators, water heaters, gym equipment, and campus machinery', 8, TRUE),
(11, 'OTHER', 'Other Inquiries & Grievances', 'Miscellaneous student grievances and general campus operations', 6, TRUE);

-- 7. SLA Policies
INSERT INTO sla_policies (id, priority, target_resolution_hours, warning_threshold_percent) VALUES
(1, 'CRITICAL', 4, 75),
(2, 'HIGH', 24, 75),
(3, 'MEDIUM', 48, 75),
(4, 'LOW', 72, 75);

-- 8. Escalation Rules
INSERT INTO escalation_rules (id, priority, level, trigger_after_breach_hours, target_role) VALUES
(1, 'CRITICAL', 1, 1, 'STAFF'),
(2, 'CRITICAL', 2, 2, 'HOD'),
(3, 'CRITICAL', 3, 4, 'ADMIN'),
(4, 'HIGH', 1, 2, 'STAFF'),
(5, 'HIGH', 2, 6, 'HOD'),
(6, 'HIGH', 3, 12, 'ADMIN'),
(7, 'MEDIUM', 1, 4, 'STAFF'),
(8, 'MEDIUM', 2, 12, 'HOD'),
(9, 'MEDIUM', 3, 24, 'ADMIN'),
(10, 'LOW', 1, 8, 'STAFF'),
(11, 'LOW', 2, 24, 'HOD'),
(12, 'LOW', 3, 48, 'ADMIN');

-- 9. Service Types
INSERT INTO service_types (id, code, name, description, target_department_id, estimated_days, requires_approval, active) VALUES
(1, 'BONAFIDE_CERTIFICATE', 'Bonafide Certificate Request', 'Official institutional bonafide letter for internships, passports, or bank loans', 6, 2, TRUE, TRUE),
(2, 'ID_CARD_REPLACEMENT', 'Student ID Card Replacement', 'Reissuance of lost or damaged smart campus RFID student identity card', 6, 3, TRUE, TRUE),
(3, 'LEAVE_REQUEST', 'Duty / Medical Leave Request', 'Formal student leave application for inter-college hackathons, conferences, or medical reasons', 1, 1, TRUE, TRUE),
(4, 'DOCUMENT_VERIFICATION', 'Academic Transcripts & Verification', 'Official academic transcripts, grade verification, and recommendation letters', 6, 4, TRUE, TRUE),
(5, 'IT_SUPPORT_REQUEST', 'Email / Portal Access Support', 'Campus email reset, Wi-Fi MAC address registration, and ERP portal troubleshooting', 7, 1, FALSE, TRUE);

-- 10. Facilities
INSERT INTO facilities (id, name, facility_type, building, floor, capacity, description, equipment, status) VALUES
(1, 'Main University Auditorium', 'AUDITORIUM', 'APJ Abdul Kalam Central Complex', 'Ground Floor', 800, 'Central state-of-the-art acoustic auditorium with stage and green rooms', 'Full Stage Lighting, Dolby 7.1 Audio, 4K Projector, 4 Wireless Mics', 'AVAILABLE'),
(2, 'Turing Advanced Computing Lab', 'LABORATORY', 'Aryabhata Block', '3rd Floor', 75, 'High performance computing and AI development lab', '75 HP Workstations (i7, 32GB RAM, RTX 4070), Gigabit LAN, 2 Projectors', 'AVAILABLE'),
(3, 'Seminar Hall A', 'SEMINAR_HALL', 'Ramanujan Block', '1st Floor', 150, 'Tiered seminar and guest lecture hall', 'Dual HD Displays, Audio System, Smart Podium, Video Conferencing Kit', 'AVAILABLE'),
(4, 'Robotics & Embedded Systems Lab', 'LABORATORY', 'Visvesvaraya Block', 'Ground Floor', 45, 'Hardware prototyping, 3D printing, and robotics testing facility', 'Oscilloscopes, Soldering Stations, 3D Printers, Drone Flight Cage', 'AVAILABLE'),
(5, 'Executive Conference Room', 'CONFERENCE_ROOM', 'Administrative Central Tower', '2nd Floor', 30, 'Executive boardroom for committee meetings and academic councils', 'Motorized Projector Screen, Polycom Video Conferencing, High-speed Wi-Fi', 'AVAILABLE'),
(6, 'Classroom 301 (Smart Lecture Room)', 'CLASSROOM', 'Aryabhata Block', '3rd Floor', 70, 'Smart classroom with hybrid teaching facility', 'Interactive Smart Board, Ceiling Mic Array, HD Camera, Air Conditioned', 'AVAILABLE');

-- 11. Clubs
INSERT INTO clubs (id, name, code, description, department_id, faculty_coordinator_id, student_coordinator_id, active) VALUES
(1, 'Coding & Algorithms Society (CodeCraft)', 'CODECRAFT', 'Premier campus competitive programming and software engineering community', 1, 4, 7, TRUE),
(2, 'Robotics & Hardware Innovators Club', 'ROBO_INNOVATE', 'Hands-on robotics, IoT, and embedded electronics development group', 3, 3, 7, TRUE),
(3, 'Cultural & Arts Guild', 'CULTURE_GUILD', 'Campus theatre, music, dance, and creative arts society', 6, 4, 8, TRUE);

-- 12. Sample Club Members
INSERT INTO club_members (club_id, user_id, position, role_in_club, joined_date, active) VALUES
(1, 7, 'President & Lead Coordinator', 'COORDINATOR', '2023-08-01', TRUE),
(1, 8, 'Vice President (Technical)', 'CORE_MEMBER', '2023-08-15', TRUE),
(1, 9, 'Head of PR & Events', 'CORE_MEMBER', '2023-09-01', TRUE);

-- 13. Sample Notice
INSERT INTO notices (id, title, content, author_id, department_id, target_audience, priority, published_at, status) VALUES
(1, 'Welcome to Academic Year 2026-2027 & CampusOS Portal Launch', 'Welcome students and faculty! The new unified CampusOS platform is now live for all student services, complaint management, facility bookings, and hackathons.', 2, 6, 'ALL', 'HIGH', CURRENT_TIMESTAMP, 'PUBLISHED');

-- 14. Initialize Sequence Counters
INSERT INTO system_sequences (sequence_key, current_val) VALUES
('CMP_2026', 10),
('REQ_2026', 5),
('EVT_2026', 3),
('CERT_2026', 1);
