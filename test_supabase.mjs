const url = 'https://ebgzdrlpokvdggxqwdvc.supabase.co/rest/v1/reservations';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImViZ3pkcmxwb2t2ZGdneHF3ZHZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE5NjcyMjAsImV4cCI6MjA5NzU0MzIyMH0.xMELNHI5fv_i0F7hu3K4jStv9N-9iAmKK1EvNfSdTpw';

const mockData = [
  { customer_name: "สมชาย ใจดี", phone_number: "0812345678", booking_date: "2026-06-25", time_slot: "10:00 - 11:30 น.", guests_count: 2, notes: "ขอเก้าอี้เด็ก 1 ตัว", status: "booked" },
  { customer_name: "สมหญิง รักเรียน", phone_number: "0898765432", booking_date: "2026-06-25", time_slot: "10:00 - 11:30 น.", guests_count: 4, notes: null, status: "arrived" },
  { customer_name: "วิชัย สายเสมอ", phone_number: "0811112222", booking_date: "2026-06-25", time_slot: "11:30 - 13:00 น.", guests_count: 1, notes: "ขอโต๊ะริมหน้าต่าง", status: "no_show" },
  { customer_name: "อารีย์ ดีใจ", phone_number: "0833334444", booking_date: "2026-06-26", time_slot: "13:00 - 14:30 น.", guests_count: 6, notes: "มาฉลองวันเกิด", status: "booked" },
  { customer_name: "ธนา พาเพลิน", phone_number: "0855556666", booking_date: "2026-06-26", time_slot: "14:30 - 16:00 น.", guests_count: 2, notes: null, status: "cancelled" }
];

async function insertMockData() {
  console.log("Starting insertion...");
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${anonKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(mockData)
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Error inserting data:", response.status, response.statusText);
      console.error("Details:", errText);
    } else {
      const data = await response.json();
      console.log("Successfully inserted 5 records!");
    }
  } catch (error) {
    console.error("Fetch error:", error);
  }
}

insertMockData();
