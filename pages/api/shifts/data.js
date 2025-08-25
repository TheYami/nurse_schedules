import { pool } from "@/lib/db";
import { requireRole } from "@/lib/authMiddleware";

const handler = async (req, res) => {
  if (req.method === "POST") {
    const { date, start_time, end_time } = req.body;
    try {

      const existing = await pool.query(
        `SELECT id FROM shifts WHERE date = $1 AND start_time = $2 AND end_time = $3`,
        [date, start_time, end_time]
      );

      if (existing.rows.length > 0) {
        return res.status(400).json({ message: "มีเวรนี้อยู่แล้วในระบบ" });
      }

      await pool.query(
        "INSERT INTO shifts (date, start_time, end_time) VALUES ($1, $2, $3)",
        [date, start_time, end_time]
      );

      return res.status(201).json({ message: "Shift created" });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Failed to create shift" });
    }
  } else if (req.method === "GET") {
    try {

      const result = await pool.query(`
        SELECT
          s.*,
          COALESCE(
            json_agg(
              json_build_object('user_id', sa.user_id, 'id', sa.id)
            ) FILTER (WHERE sa.id IS NOT NULL),
            '[]'
          ) AS assignments
        FROM shifts s
        LEFT JOIN shift_assignments sa ON s.id = sa.shift_id
        GROUP BY s.id
        ORDER BY s.date ASC
      `);
      return res.status(200).json(result.rows);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Failed to fetch shifts" });
    }
  } else {
    return res.status(405).end();
  }
};

export default requireRole(handler, ["head_nurse"]);
