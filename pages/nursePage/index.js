import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import LoadingAnimetion from "@/components/LoadingAnimetion";
import dayjs from "dayjs";

function formatDate(date) {
  return dayjs(date).format("YYYY-MM-DD");
}

function getDayName(date) {
  const dayNames = [
    "อาทิตย์",
    "จันทร์",
    "อังคาร",
    "พุธ",
    "พฤหัสบดี",
    "ศุกร์",
    "เสาร์",
  ];
  return dayNames[dayjs(date).day()];
}

function getShiftPeriod(startTime) {
  const hour = parseInt(startTime.split(":")[0], 10);
  if (hour >= 8 && hour < 16) return "เช้า (08:00 - 16:00)";
  if (hour >= 16 && hour < 24) return "บ่าย (16:00 - 24:00)";
  return "ดึก (24:00 - 08:00)";
}

export default function NursePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());

  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [leaveShiftId, setLeaveShiftId] = useState(null);
  const [leaveDate, setLeaveDate] = useState("");
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveMsg, setLeaveMsg] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchData = async () => {
      try {
        const userRes = await axios.get("/api/nurse/data", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(userRes.data.user);

        const scheduleRes = await axios.get("/api/nurse/schedule", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSchedule(scheduleRes.data);
      } catch (error) {
        console.error(error);
        localStorage.removeItem("token");
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDateChange = (e) => {
    const newDate = dayjs(e.target.value).toDate();
    setCurrentDate(newDate);
  };

  const handlePrevDay = () => {
    const newDate = dayjs(currentDate).subtract(1, "day").toDate();
    setCurrentDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = dayjs(currentDate).add(1, "day").toDate();
    setCurrentDate(newDate);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const todayStr = dayjs(currentDate).format("YYYY-MM-DD");

  const shiftsToday = schedule.filter(
    (item) => dayjs(item.shift.date).format("YYYY-MM-DD") === todayStr
  );

  const shiftStatusClass =
    shiftsToday.length > 0
      ? "bg-green-100 border border-green-400 text-green-700 p-6 rounded-lg shadow-md text-center"
      : "bg-gray-100 border border-gray-400 text-gray-700 p-6 rounded-lg shadow-md";

  const openLeaveForm = (assignmentId, date) => {
    setLeaveShiftId(assignmentId);
    setLeaveDate(date);
    setLeaveReason("");
    setLeaveMsg("");
    setShowLeaveForm(true);
  };

  const submitLeave = async () => {
    setLeaveMsg("");
    if (!leaveReason.trim()) {
      setLeaveMsg("กรุณากรอกเหตุผลก่อนส่งคำขอ");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "/api/leave-requests/data",
        { shift_assignment_id: leaveShiftId, reason: leaveReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLeaveMsg("ส่งคำขอลาเรียบร้อย!");
      setTimeout(() => setShowLeaveForm(false), 1500);
      router.reload();
    } catch (error) {
      console.error(error.response?.data || error);
      setLeaveMsg("ส่งคำขอไม่สำเร็จ โปรดลองใหม่อีกครั้ง");
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex justify-center items-center">
        <LoadingAnimetion size={80} color="text-blue-600" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen p-4 sm:p-6 md:p-8 font-inter bg-gray-50">
      <button
        onClick={handleLogout}
        className="fixed top-4 right-4 z-50 text-red-600 hover:text-red-800 font-semibold px-4 py-2 border border-red-600 rounded-lg bg-white shadow-lg transition duration-200 cursor-pointer"
      >
        ออกจากระบบ
      </button>

      <div className="max-w-2xl mx-auto bg-white p-4 sm:p-8 rounded-2xl shadow-xl">
        <div className="mb-6 border-b pb-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
            ตารางเวรของฉัน
          </h1>
          <p className="text-xl text-gray-600 mt-2">
            <span id="nurse-name">{user?.name || "-"}</span>
          </p>
        </div>

        <div className="flex justify-between items-center mb-8 space-x-4">
          <button
            onClick={handlePrevDay}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition duration-200 cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            <span className="hidden sm:inline">วันก่อนหน้า</span>
          </button>

          <input
            type="date"
            onChange={handleDateChange}
            value={formatDate(currentDate)}
            className="px-3 py-2 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={handleNextDay}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition duration-200 cursor-pointer"
          >
            <span className="hidden sm:inline">วันถัดไป</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>

        <div className="text-center mb-4">
          <p className="text-lg font-bold text-gray-700">
            {getDayName(currentDate)}
          </p>
          <p className="text-3xl sm:text-4xl font-extrabold text-gray-800">
            {dayjs(currentDate).format("DD MMMM YYYY")}
          </p>
        </div>

        <div className={shiftStatusClass}>
          <h2 className="text-2xl font-bold mb-4">สถานะเวร</h2>
          {shiftsToday.length > 0 ? (
            <div className="flex flex-col space-y-4">
              {shiftsToday.map((item) => (
                <div
                  key={item.assignment_id}
                  className="bg-white border border-green-400 rounded-lg p-4 shadow-md flex justify-between items-center"
                >
                  <p className="text-xl font-semibold">
                    {getShiftPeriod(item.shift.start_time)}
                  </p>

                  {item.leave_request ? (
                    <div className="mt-4">
                      <span
                        className={`inline-block px-3 py-1 rounded text-white text-sm font-semibold ${
                          item.leave_request.status === "pending"
                            ? "bg-yellow-500"
                            : item.leave_request.status === "approved"
                            ? "bg-green-600"
                            : "bg-red-600"
                        }`}
                      >
                        {item.leave_request.status === "pending"
                          ? "รอดำเนินการ"
                          : item.leave_request.status === "approved"
                          ? "อนุมัติแล้ว"
                          : "ปฏิเสธ"}
                      </span>
                    </div>
                  ) : (
                    <button
                      onClick={() =>
                        openLeaveForm(item.assignment_id, item.shift.date)
                      }
                      className=" px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition cursor-pointer"
                    >
                      ขอลา
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-4xl font-semibold">คุณไม่มีเวรในวันนี้</p>
          )}
        </div>
      </div>
      {showLeaveForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md p-6 rounded-xl shadow-xl animate-fade-in">
            <h2 className="text-2xl font-bold mb-4 text-center text-gray-800">
              ขออนุมัติลาเวร
            </h2>

            {leaveMsg && (
              <p className="text-sm text-center text-red-600 mb-2">
                {leaveMsg}
              </p>
            )}

            <p className="text-gray-700 mb-2 text-center">
              วันที่: <strong>{dayjs(leaveDate).format("DD MMMM YYYY")}</strong>
            </p>

            <label className="block text-gray-700 mb-1">เหตุผลในการลา</label>
            <textarea
              rows="3"
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="ระบุเหตุผล เช่น ไม่สบาย ฯลฯ"
            />

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowLeaveForm(false)}
                className="px-4 py-2 border border-gray-400 text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={submitLeave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
              >
                ส่งคำขอ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
