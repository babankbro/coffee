# Supabase Database Schema
## ระบบรับจองโต๊ะร้านกาแฟ (Coffee Shop Table Reservation)

### 1. ชื่อตาราง (Table Name)
`reservations`

### 2. โครงสร้างคอลัมน์ (Columns & Types)
| ชื่อคอลัมน์ (Column) | ชนิดข้อมูล (Data Type) | ข้อกำหนด (Constraints) | คำอธิบาย (Description) |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | Primary Key, `gen_random_uuid()` | รหัสอ้างอิงการจอง (Booking ID) ไม่ซ้ำกัน |
| `customer_name` | `text` | Not Null | ชื่อ-นามสกุลลูกค้า |
| `phone_number` | `text` | Not Null | เบอร์โทรศัพท์สำหรับติดต่อกลับ |
| `booking_date` | `date` | Not Null | วันที่ลูกค้าต้องการเข้ามาที่ร้าน |
| `time_slot` | `text` | Not Null | รอบเวลาที่เลือก เช่น `10:00-11:30`, `11:30-13:00` |
| `guests_count` | `integer` | Not Null, Default: `1` | จำนวนคน (เพื่อประเมินความจุโต๊ะ) |
| `notes` | `text` | Nullable | หมายเหตุเพิ่มเติม (เช่น ขอเก้าอี้เด็ก) |
| `status` | `text` | Not Null, Default: `'booked'` | สถานะ: `booked` (จอง), `arrived` (มาแล้ว), `no_show` (ไม่มา), `cancelled` (ยกเลิก) |
| `created_at` | `timestamptz` | Not Null, Default: `now()` | วันเวลาที่ทำรายการจอง (ใช้จัดเรียงหรือเก็บสถิติ) |

### 3. ข้อมูลตัวอย่าง 5 แถว (Sample Data)
| id | customer_name | phone_number | booking_date | time_slot | guests_count | notes | status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `550e8400-e29b-...` | สมชาย ใจดี | 0812345678 | 2026-06-25 | 10:00-11:30 | 2 | ขอเก้าอี้เด็ก 1 ตัว | `booked` |
| `123e4567-e89b-...` | สมหญิง รักเรียน | 0898765432 | 2026-06-25 | 10:00-11:30 | 4 | | `arrived` |
| `987fbc97-4cb3-...` | วิชัย สายเสมอ | 0811112222 | 2026-06-25 | 11:30-13:00 | 1 | ขอโต๊ะริมหน้าต่าง | `no_show` |
| `a1b2c3d4-e5f6-...` | อารีย์ ดีใจ | 0833334444 | 2026-06-26 | 13:00-14:30 | 6 | มาฉลองวันเกิด | `booked` |
| `f9e8d7c6-b5a4-...` | ธนา พาเพลิน | 0855556666 | 2026-06-26 | 14:30-16:00 | 2 | | `cancelled` |

---

### 4. คำแนะนำในการอ่าน/เขียนข้อมูลบนหน้าเว็บ (Data Access Guidelines)

#### **ฝั่งลูกค้า (Customer Frontend)**
1. **การอ่านข้อมูล (Read - Check Availability):**
   - เมื่อลูกค้าเลือกวันที่บนปฏิทิน หน้าเว็บควร Query ข้อมูล `time_slot` และ `guests_count` เฉพาะของวันที่นั้น 
   - **Query ตัวอย่าง:** `supabase.from('reservations').select('time_slot, guests_count').eq('booking_date', '2026-06-25').neq('status', 'cancelled')`
   - **Logic:** นำผลลัพธ์มาบวกจำนวนคน (`guests_count`) ในแต่ละรอบเวลา ถ้ารอบไหนจำนวนคนเต็มโควตาของร้านแล้ว ให้ Disable ปุ่มรอบเวลานั้นใน Dropdown
2. **การเขียนข้อมูล (Insert - Create Booking):**
   - เมื่อลูกค้ากดปุ่ม "ยืนยันการจองโต๊ะ" ให้ทำการ Insert แถวใหม่
   - **Query ตัวอย่าง:** `supabase.from('reservations').insert([{ customer_name: '...', phone_number: '...', booking_date: '...', time_slot: '...', guests_count: 2, notes: '...' }])`
   - นำ `id` ที่ได้กลับมาดึงบางส่วนแสดงเป็น Booking Reference (เช่น 6 ตัวท้ายของ UUID) ให้ลูกค้าแคปหน้าจอ

#### **ฝั่งพนักงาน (Staff Dashboard)**
1. **การอ่านข้อมูล (Read - Daily Queue):**
   - หน้าแดชบอร์ดดึงรายการจองของวันนี้มาแสดง โดยเรียงตามเวลา
   - **Query ตัวอย่าง:** `supabase.from('reservations').select('*').eq('booking_date', '2026-06-25').order('time_slot', { ascending: true })`
2. **การอัปเดตสถานะ (Update - Check-in / No-show):**
   - เมื่อลูกค้ามาถึง พนักงานกดปุ่ม "เช็คอิน" หน้าเว็บจะส่งคำสั่งเปลี่ยน `status` เป็น `'arrived'`
   - เมื่อลูกค้าไม่มาตามนัด พนักงานกดปุ่ม "ไม่มา (No-show)" หน้าเว็บจะส่งคำสั่งเปลี่ยน `status` เป็น `'no_show'`
   - **Query ตัวอย่าง:** `supabase.from('reservations').update({ status: 'arrived' }).eq('id', 'รหัส-uuid-ของลูกค้ารายนั้น')`

---
**💡 Security Tip (RLS - Row Level Security):**
- แนะนำให้ตั้งค่า Supabase RLS โดยเปิดสิทธิ์ให้ **Anonymous (public)** สามารถ `INSERT` ข้อมูลใหม่ และ `SELECT` เฉพาะ `time_slot` กับ `guests_count` ได้เพื่อความปลอดภัย
- ส่วนการ `SELECT *` (ดูข้อมูลส่วนตัวเบอร์โทรศัพท์ทั้งหมด) และการ `UPDATE` (แก้สถานะ) ควรสงวนสิทธิ์ไว้ให้เฉพาะบัญชี Role **Authenticated (พนักงานที่ล็อกอินแล้ว)** เท่านั้น
