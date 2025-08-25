import { useEffect, useState } from "react";
import axios from "axios";
import LoadingAnimetion from "@/components/LoadingAnimetion";
import { useRouter } from "next/router";
import dayjs from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";

dayjs.extend(isSameOrAfter);

export default function HeadNursePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shifts, setShifts] = useState([]);
  const [nurses, setNurses] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);

  const [shiftDate, setShiftDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [shiftType, setShiftType] = useState("");

  const [selectedShiftId, setSelectedShiftId] = useState("");
  const [selectedNurseId, setSelectedNurseId] = useState("");

  const router = useRouter();

  const shiftTimeMap = {
    morning: { start: "08:00", end: "16:00" },
    afternoon: { start: "16:00", end: "24:00" },
    night: { start: "00:00", end: "08:00" },
  };

  const getStartTime = () => shiftTimeMap[shiftType]?.start || "08:00";
  const getEndTime = () => shiftTimeMap[shiftType]?.end || "16:00";

  useEffect(() => {
    const fetchAllData = async () => {
      const token = localStorage.getItem("token");
      if (!token) return router.push("/login");

      try {
        const headers = { Authorization: `Bearer ${token}` };

        const [userRes, shiftsRes, nursesRes, leaveRes] = await Promise.all([
          axios.get("/api/headnurse/data", { headers }),
          axios.get("/api/shifts/data", { headers }),
          axios.get("/api/nurses/data", { headers }),
          axios.get("/api/leave-requests/data", { headers }),
        ]);

        setUser(userRes.data.user);
        setShifts(shiftsRes.data);
        setNurses(nursesRes.data);
        setLeaveRequests(leaveRes.data);
      } catch (error) {
        console.error("Fetch error", error);
        localStorage.removeItem("token");
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const handleCreateShift = async (e) => {
    e.preventDefault();

    const today = dayjs().startOf("day");
    const selectedDay = dayjs(shiftDate).startOf("day");

    if (selectedDay.isBefore(today)) {
      alert("ไม่สามารถสร้างเวรในอดีตได้");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      await axios.post(
        "/api/shifts/data",
        {
          date: shiftDate,
          start_time: getStartTime(),
          end_time: getEndTime(),
        },
        { headers }
      );

      alert("สร้างเวรสำเร็จ");
      setShiftType("");
      setShiftDate(dayjs().format("YYYY-MM-DD"));
      const res = await axios.get("/api/shifts/data", { headers });
      setShifts(res.data);
    } catch (err) {
      alert("สร้างเวรไม่สำเร็จ");
      console.error(err);
    }
  };

  const handleAssignShift = async (e) => {
    e.preventDefault();
    if (!selectedShiftId || !selectedNurseId) {
      alert("กรุณาเลือกเวรและพยาบาล");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "/api/shift-assignments/data",
        { shift_id: selectedShiftId, user_id: selectedNurseId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("จัดเวรสำเร็จ");

      setSelectedShiftId("");
      setSelectedNurseId("");

      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.get("/api/shifts/data", { headers });
      setShifts(res.data);
    } catch (err) {
      if (err.response?.status === 400) {
        alert(err.response.data.message || "จัดเวรซ้ำ");
      } else {
        alert("จัดเวรไม่สำเร็จ");
      }
      console.error(err);
    }
  };

  const handleApproveLeave = async (id, approve) => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      await axios.patch(
        `/api/leave-requests/${id}/approve`,
        { approve, approve_by: user.id },
        { headers }
      );

      alert(approve ? "อนุมัติคำขอลาเรียบร้อย" : "ปฏิเสธคำขอลาเรียบร้อย");

      const res = await axios.get("/api/leave-requests/data", { headers });
      setLeaveRequests(res.data);
    } catch (err) {
      alert("ดำเนินการไม่สำเร็จ");
      console.error(err);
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
    <div className="relative min-h-screen bg-gray-50 font-inter p-8 mx-auto">
      {/* Logout */}
      <button
        onClick={handleLogout}
        className="absolute top-5 right-5 text-red-600 hover:text-red-800 font-semibold px-4 py-2 border border-red-600 rounded-lg bg-white shadow-lg transition duration-200 cursor-pointer"
        aria-label="ออกจากระบบ"
      >
        ออกจากระบบ
      </button>

      <header className="w-[80%] bg-blue-600 rounded-xl p-6 mb-10 ml-28 shadow-md">
        <h1 className="text-4xl font-extrabold text-white">
          👩‍⚕️ หัวหน้าพยาบาล:{" "}
          <span className="text-yellow-300">{user?.name}</span>
        </h1>
      </header>

      <section className="flex flex-col md:flex-row md:space-x-10 space-y-10 md:space-y-0 justify-center mb-12 max-w-full">
        <div className="flex-1 bg-white rounded-xl shadow-md p-6 max-w-lg mx-auto">
          <h2 className="text-2xl font-semibold mb-6 text-gray-900 border-b pb-2">
            สร้างเวรใหม่
          </h2>
          <form onSubmit={handleCreateShift} className="space-y-6">
            <div>
              <label
                htmlFor="shiftDate"
                className="block mb-2 font-medium text-gray-700"
              >
                วันที่
              </label>
              <input
                id="shiftDate"
                type="date"
                value={shiftDate}
                onChange={(e) => setShiftDate(e.target.value)}
                className="w-full border px-4 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label
                htmlFor="shiftType"
                className="block mb-2 font-medium text-gray-700"
              >
                ช่วงเวร
              </label>
              <select
                id="shiftType"
                value={shiftType}
                onChange={(e) => setShiftType(e.target.value)}
                className="w-full border px-4 py-2 rounded-md focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">-- กรุณาเลือกช่วงเวร --</option>
                <option value="morning">เช้า (08:00 - 16:00)</option>
                <option value="afternoon">บ่าย (16:00 - 24:00)</option>
                <option value="night">ดึก (00:00 - 08:00)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
            >
              สร้างเวร
            </button>
          </form>
        </div>

        <div className="flex-1 bg-white rounded-xl shadow-md p-6 max-w-lg mx-auto">
          <h2 className="text-2xl font-semibold mb-6 text-gray-900 border-b pb-2">
            จัดเวรให้พยาบาล
          </h2>
          <form onSubmit={handleAssignShift} className="space-y-6">
            <div>
              <label
                htmlFor="selectShift"
                className="block mb-2 font-medium text-gray-700"
              >
                เลือกเวร
              </label>
              <select
                id="selectShift"
                value={selectedShiftId}
                onChange={(e) => setSelectedShiftId(e.target.value)}
                className="w-full border px-4 py-2 rounded-md focus:ring-2 focus:ring-green-500"
                required
              >
                <option value="">-- เลือกเวร --</option>
                {[...shifts]
                  .filter((shift) =>
                    dayjs(shift.date).isSameOrAfter(dayjs(), "day")
                  )
                  .sort(
                    (a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf()
                  )
                  .map((shift) => (
                    <option key={shift.id} value={shift.id}>
                      {dayjs(shift.date).format("DD/MM/YYYY")} (
                      {shift.start_time} - {shift.end_time})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="selectNurse"
                className="block mb-2 font-medium text-gray-700"
              >
                เลือกพยาบาล
              </label>
              <select
                id="selectNurse"
                className="w-full border px-4 py-2 rounded-md focus:ring-2 focus:ring-green-500"
                value={selectedNurseId}
                onChange={(e) => setSelectedNurseId(e.target.value)}
                required
              >
                <option value="">-- เลือกพยาบาล --</option>
                {nurses.map((nurse) => (
                  <option key={nurse.id} value={nurse.id}>
                    {nurse.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition cursor-pointer"
            >
              จัดเวร
            </button>
          </form>
        </div>
      </section>

      <section className="p-6 bg-white rounded-xl shadow-md max-w-5xl mx-auto">
        <h2 className="text-2xl font-semibold mb-6 text-gray-900 border-b pb-2">
          รายการขอลา
        </h2>

        {leaveRequests.length === 0 ? (
          <p className="text-gray-500 text-center py-10">ไม่มีคำขอลา</p>
        ) : (
          <div className="overflow-x-auto max-h-[400px]">
            <table className="w-full border-collapse border text-left">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  <th className="border px-4 py-3">พยาบาล</th>
                  <th className="border px-4 py-3">วันที่เวร</th>
                  <th className="border px-4 py-3">เหตุผล</th>
                  <th className="border px-4 py-3">สถานะ</th>
                  <th className="border px-4 py-3">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {[...leaveRequests]
                  .sort(
                    (a, b) =>
                      dayjs(b.shift_date).valueOf() -
                      dayjs(a.shift_date).valueOf()
                  )
                  .map((leave, idx) => (
                    <tr
                      key={leave.id}
                      className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                    >
                      <td className="border px-4 py-2">{leave.nurse_name}</td>
                      <td className="border px-4 py-2">
                        {dayjs(leave.shift_date).format("DD/MM/YYYY")}
                      </td>
                      <td className="border px-4 py-2">{leave.reason}</td>
                      <td className="border px-4 py-2 capitalize text-gray-700 font-medium">
                        {leave.status}
                      </td>
                      <td className="border px-4 py-2 space-x-3">
                        {leave.status === "pending" ? (
                          <>
                            <button
                              onClick={() => handleApproveLeave(leave.id, true)}
                              className="px-4 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                            >
                              อนุมัติ
                            </button>
                            <button
                              onClick={() =>
                                handleApproveLeave(leave.id, false)
                              }
                              className="px-4 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
                            >
                              ปฏิเสธ
                            </button>
                          </>
                        ) : (
                          <span className="text-gray-500">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
