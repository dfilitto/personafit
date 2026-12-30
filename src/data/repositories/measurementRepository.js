import { calculateBmi } from '../../domain/profile';
import { generateId } from '../../utils/id';

function parseNullableNumber(value, min, max, decimals = 1) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const parsed = Number.parseFloat(String(value).replace(',', '.'));
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    return null;
  }
  const factor = 10 ** decimals;
  return Math.round(parsed * factor) / factor;
}

function mapMeasurementRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    userId: row.user_id,
    recordedAt: row.recorded_at,
    weightKg: row.weight_kg,
    heightCm: row.height_cm ?? null,
    bmi: row.bmi ?? null,
    waistCm: row.waist_cm ?? null,
    chestCm: row.chest_cm ?? null,
    armCm: row.arm_cm ?? null,
    hipCm: row.hip_cm ?? null,
    note: row.note ?? '',
    updatedAt: row.updated_at,
    syncStatus: row.sync_status,
  };
}

export async function getBodyMeasurements(db, userId, limit = 50) {
  const rows = await db.getAllAsync(
    `SELECT *
     FROM body_measurements
     WHERE user_id = ?
     ORDER BY recorded_at DESC
     LIMIT ?`,
    [userId, limit]
  );

  const mapped = rows.map(mapMeasurementRow);

  // Attach delta vs immediately older measurement (next item in DESC order)
  return mapped.map((entry, index) => {
    const older = mapped[index + 1];
    const deltaWeightKg = older
      ? Math.round((entry.weightKg - older.weightKg) * 10) / 10
      : null;

    return {
      ...entry,
      deltaWeightKg,
    };
  });
}

export async function addBodyMeasurement(
  db,
  {
    userId,
    weightKg,
    heightCm = null,
    waistCm = null,
    chestCm = null,
    armCm = null,
    hipCm = null,
    note = '',
    recordedAt = new Date().toISOString(),
  }
) {
  const safeWeight = parseNullableNumber(weightKg, 20, 350, 1);
  if (safeWeight === null) {
    throw new Error('Informe um peso válido entre 20 kg e 350 kg.');
  }

  const userRow = await db.getFirstAsync(
    'SELECT height_cm FROM user_profile WHERE id = ?',
    [userId]
  );
  if (!userRow) {
    throw new Error(`Usuário "${userId}" não encontrado.`);
  }

  const parsedHeight = parseNullableNumber(heightCm, 100, 250, 0);
  const effectiveHeight = parsedHeight ?? userRow.height_cm ?? null;
  const bmiInfo = calculateBmi(safeWeight, effectiveHeight);
  const bmiValue = bmiInfo ? bmiInfo.value : null;

  const safeWaist = parseNullableNumber(waistCm, 30, 220, 1);
  const safeChest = parseNullableNumber(chestCm, 40, 220, 1);
  const safeArm = parseNullableNumber(armCm, 15, 80, 1);
  const safeHip = parseNullableNumber(hipCm, 40, 220, 1);
  const safeNote = String(note || '').trim().slice(0, 120) || null;

  const id = generateId();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO body_measurements (
        id, user_id, recorded_at, weight_kg, height_cm, bmi,
        waist_cm, chest_cm, arm_cm, hip_cm, note, updated_at, sync_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        id,
        userId,
        recordedAt,
        safeWeight,
        effectiveHeight,
        bmiValue,
        safeWaist,
        safeChest,
        safeArm,
        safeHip,
        safeNote,
        recordedAt,
      ]
    );

    await db.runAsync(
      `UPDATE user_profile
       SET weight_kg = ?,
           height_cm = COALESCE(?, height_cm),
           updated_at = ?,
           sync_status = 'pending'
       WHERE id = ?`,
      [safeWeight, effectiveHeight, recordedAt, userId]
    );
  });

  const row = await db.getFirstAsync(
    'SELECT * FROM body_measurements WHERE id = ?',
    [id]
  );
  return mapMeasurementRow(row);
}

export async function deleteBodyMeasurement(
  db,
  userId,
  measurementId,
  now = new Date().toISOString()
) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'DELETE FROM body_measurements WHERE id = ? AND user_id = ?',
      [measurementId, userId]
    );

    const latestRemaining = await db.getFirstAsync(
      `SELECT weight_kg
       FROM body_measurements
       WHERE user_id = ?
       ORDER BY recorded_at DESC
       LIMIT 1`,
      [userId]
    );

    if (latestRemaining) {
      await db.runAsync(
        `UPDATE user_profile
         SET weight_kg = ?, updated_at = ?, sync_status = 'pending'
         WHERE id = ?`,
        [latestRemaining.weight_kg, now, userId]
      );
    }
  });
}
