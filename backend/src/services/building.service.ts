// backend/src/services/building.service.ts

import pool from '../config/database';
import {
  Building,
  BuildingType,
  BuildingStatus,
  BuildingQueryParams,
  Dormitory,
  DormitoryStatus,
  DormitoryQueryParams,
  StudentDorm,
  StudentDormStatus,
  CheckOutType
} from '../models/building.model';
import logger from '../utils/logger';
import { formatDateTime, formatDate } from '../utils/format';

export class BuildingService {
  // 数据映射方法
  private mapBuildingRow(row: any): Building {
    return {
      id: row.id,
      name: row.name,
      code: row.code,
      campus: row.campus,
      type: row.type,
      address: row.address,
      longitude: row.longitude ? parseFloat(row.longitude) : undefined,
      latitude: row.latitude ? parseFloat(row.latitude) : undefined,
      managerName: row.manager_name,
      managerPhone: row.manager_phone,
      managerUserId: row.manager_user_id,
      totalDorms: row.total_dorms,
      totalBeds: row.total_beds,
      occupiedBeds: row.occupied_beds,
      status: row.status,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  private mapDormitoryRow(row: any): Dormitory {
    return {
      id: row.id,
      buildingId: row.building_id,
      roomNo: row.room_no,
      floor: row.floor,
      capacity: row.capacity,
      occupiedCount: row.occupied_count,
      status: row.status,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  private mapStudentDormRow(row: any): StudentDorm {
    return {
      id: row.id,
      studentId: row.student_id,
      studentNo: row.student_no,
      studentName: row.student_name,
      dormitoryId: row.dormitory_id,
      checkInDate: formatDate(row.check_in_date),
      checkOutDate: formatDate(row.check_out_date),
      checkOutType: row.check_out_type,
      checkOutOperator: row.check_out_operator,
      status: row.status,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  // 楼栋 CRUD
  async createBuilding(data: {
    name: string;
    code: string;
    campus?: string;
    type: BuildingType;
    address?: string;
    longitude?: number;
    latitude?: number;
    managerName?: string;
    managerPhone?: string;
    totalDorms?: number;
    totalBeds?: number;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO building (name, code, campus, type, address, longitude, latitude,
                            manager_name, manager_phone, total_dorms, total_beds, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        data.name, data.code, data.campus || null, data.type,
        data.address || null, data.longitude || null, data.latitude || null,
        data.managerName || null, data.managerPhone || null,
        data.totalDorms || 0, data.totalBeds || 0
      ]
    );
    return result.insertId;
  }

  async getBuildingById(id: number): Promise<Building | null> {
    const [rows]: any = await pool.execute(
      `SELECT * FROM building WHERE id = ? AND deleted = 0`,
      [id]
    );
    if (rows.length === 0) return null;
    return this.mapBuildingRow(rows[0]);
  }

  async getBuildingList(params: BuildingQueryParams = {}): Promise<{ list: Building[]; total: number }> {
    const { page = 1, size = 20, keyword, campus, type, status } = params;

    let whereClause = 'WHERE deleted = 0';
    const queryParams: any[] = [];

    if (keyword) {
      whereClause += ' AND (name LIKE ? OR code LIKE ?)';
      queryParams.push(`%${keyword}%`, `%${keyword}%`);
    }
    if (campus) {
      whereClause += ' AND campus = ?';
      queryParams.push(campus);
    }
    if (type !== undefined) {
      whereClause += ' AND type = ?';
      queryParams.push(type);
    }
    if (status !== undefined) {
      whereClause += ' AND status = ?';
      queryParams.push(status);
    }

    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM building ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    const [rows]: any = await pool.execute(
      `SELECT * FROM building ${whereClause}
       ORDER BY create_time DESC
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    return { list: rows.map(this.mapBuildingRow), total };
  }

  async updateBuilding(id: number, data: Partial<Building>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    const fieldMap: { [key: string]: string } = {
      name: 'name', code: 'code', campus: 'campus', type: 'type',
      address: 'address', longitude: 'longitude', latitude: 'latitude',
      managerName: 'manager_name', managerPhone: 'manager_phone',
      managerUserId: 'manager_user_id', totalDorms: 'total_dorms',
      totalBeds: 'total_beds', status: 'status'
    };

    for (const [key, dbField] of Object.entries(fieldMap)) {
      if (data[key as keyof Building] !== undefined) {
        fields.push(`${dbField} = ?`);
        values.push(data[key as keyof Building]);
      }
    }

    if (fields.length === 0) return;

    values.push(id);
    await pool.execute(
      `UPDATE building SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  async deleteBuilding(id: number): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [dormRows]: any = await conn.execute(
        `SELECT COUNT(*) as count FROM dormitory WHERE building_id = ? AND deleted = 0`,
        [id]
      );
      if (dormRows[0].count > 0) {
        throw new Error('楼栋下存在寝室，无法删除');
      }

      await conn.execute(
        `UPDATE building SET deleted = 1 WHERE id = ?`,
        [id]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  // 寝室管理
  async createDormitory(data: {
    buildingId: number;
    roomNo: string;
    capacity: number;
  }): Promise<number> {
    const floor = this.parseFloorFromRoomNo(data.roomNo);

    const [result]: any = await pool.execute(
      `INSERT INTO dormitory (building_id, room_no, floor, capacity, status)
       VALUES (?, ?, ?, ?, 2)`,
      [data.buildingId, data.roomNo, floor, data.capacity]
    );

    await pool.execute(
      `UPDATE building SET total_dorms = total_dorms + 1 WHERE id = ?`,
      [data.buildingId]
    );

    return result.insertId;
  }

  private parseFloorFromRoomNo(roomNo: string): number | null {
    const match = roomNo.match(/^(\d)/);
    return match ? parseInt(match[1]) : null;
  }

  async getDormitoryById(id: number): Promise<Dormitory | null> {
    const [rows]: any = await pool.execute(
      `SELECT d.*, b.name as building_name
       FROM dormitory d
       JOIN building b ON d.building_id = b.id
       WHERE d.id = ? AND d.deleted = 0`,
      [id]
    );
    if (rows.length === 0) return null;
    return this.mapDormitoryRow(rows[0]);
  }

  async getDormitoryList(params: DormitoryQueryParams = {}): Promise<{ list: Dormitory[]; total: number }> {
    const { page = 1, size = 20, buildingId, floor, status, keyword } = params;

    let whereClause = 'WHERE d.deleted = 0';
    const queryParams: any[] = [];

    if (buildingId) {
      whereClause += ' AND d.building_id = ?';
      queryParams.push(buildingId);
    }
    if (floor !== undefined) {
      whereClause += ' AND d.floor = ?';
      queryParams.push(floor);
    }
    if (status !== undefined) {
      whereClause += ' AND d.status = ?';
      queryParams.push(status);
    }
    if (keyword) {
      whereClause += ' AND d.room_no LIKE ?';
      queryParams.push(`%${keyword}%`);
    }

    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM dormitory d ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    const [rows]: any = await pool.execute(
      `SELECT d.*, b.name as building_name
       FROM dormitory d
       JOIN building b ON d.building_id = b.id
       ${whereClause}
       ORDER BY d.building_id, d.room_no
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    return { list: rows.map(this.mapDormitoryRow), total };
  }

  async deleteDormitory(id: number): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [studentRows]: any = await conn.execute(
        `SELECT COUNT(*) as count FROM student_dorm
         WHERE dormitory_id = ? AND status = 0 AND deleted = 0`,
        [id]
      );
      if (studentRows[0].count > 0) {
        throw new Error('寝室中有在住学生，无法删除');
      }

      const [dormRows]: any = await conn.execute(
        `SELECT building_id FROM dormitory WHERE id = ?`,
        [id]
      );
      const buildingId = dormRows[0]?.building_id;

      await conn.execute(
        `UPDATE dormitory SET deleted = 1 WHERE id = ?`,
        [id]
      );

      if (buildingId) {
        await conn.execute(
          `UPDATE building SET total_dorms = total_dorms - 1 WHERE id = ?`,
          [buildingId]
        );
      }

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  // 学生住宿管理
  async assignStudent(data: {
    studentId: number;
    studentNo: string;
    studentName?: string;
    dormitoryId: number;
    checkInDate: string;
  }): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [existingRows]: any = await conn.execute(
        `SELECT id FROM student_dorm WHERE student_id = ? AND status = 0 AND deleted = 0`,
        [data.studentId]
      );
      if (existingRows.length > 0) {
        throw new Error('该学生已有住宿，请先退寝或换寝');
      }

      const [dormRows]: any = await conn.execute(
        `SELECT capacity, occupied_count, building_id FROM dormitory WHERE id = ?`,
        [data.dormitoryId]
      );
      if (dormRows.length === 0) {
        throw new Error('寝室不存在');
      }
      const dorm = dormRows[0];
      if (dorm.occupied_count >= dorm.capacity) {
        throw new Error('寝室已满');
      }

      await conn.execute(
        `INSERT INTO student_dorm (student_id, student_no, student_name, dormitory_id, check_in_date, status)
         VALUES (?, ?, ?, ?, ?, 0)`,
        [data.studentId, data.studentNo, data.studentName || null, data.dormitoryId, data.checkInDate]
      );

      const newOccupied = dorm.occupied_count + 1;
      const newStatus = newOccupied >= dorm.capacity ? DormitoryStatus.FULL : DormitoryStatus.AVAILABLE;
      await conn.execute(
        `UPDATE dormitory SET occupied_count = ?, status = ? WHERE id = ?`,
        [newOccupied, newStatus, data.dormitoryId]
      );

      await conn.execute(
        `UPDATE building SET occupied_beds = occupied_beds + 1 WHERE id = ?`,
        [dorm.building_id]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  async checkoutStudent(studentDormId: number, data: {
    checkOutDate: string;
    checkOutType: CheckOutType;
    operatorId?: number;
    remark?: string;
  }): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [recordRows]: any = await conn.execute(
        `SELECT dormitory_id, status FROM student_dorm WHERE id = ?`,
        [studentDormId]
      );
      if (recordRows.length === 0) {
        throw new Error('住宿记录不存在');
      }
      if (recordRows[0].status === 1) {
        throw new Error('该学生已退寝');
      }

      const dormitoryId = recordRows[0].dormitory_id;

      await conn.execute(
        `UPDATE student_dorm SET status = 1, check_out_date = ?, check_out_type = ?, check_out_operator = ?
         WHERE id = ?`,
        [data.checkOutDate, data.checkOutType, data.operatorId || null, studentDormId]
      );

      const [dormRows]: any = await conn.execute(
        `SELECT occupied_count, capacity, building_id FROM dormitory WHERE id = ?`,
        [dormitoryId]
      );
      const dorm = dormRows[0];

      const newOccupied = Math.max(0, dorm.occupied_count - 1);
      const newStatus = newOccupied === 0 ? DormitoryStatus.EMPTY : DormitoryStatus.AVAILABLE;
      await conn.execute(
        `UPDATE dormitory SET occupied_count = ?, status = ? WHERE id = ?`,
        [newOccupied, newStatus, dormitoryId]
      );

      await conn.execute(
        `UPDATE building SET occupied_beds = GREATEST(0, occupied_beds - 1) WHERE id = ?`,
        [dorm.building_id]
      );

      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  async getStudentDormList(params: any = {}): Promise<{ list: any[]; total: number }> {
    const { page = 1, size = 20, buildingId, dormitoryId, studentNo, status } = params;

    let whereClause = 'WHERE sd.deleted = 0';
    const queryParams: any[] = [];

    if (buildingId) {
      whereClause += ' AND d.building_id = ?';
      queryParams.push(buildingId);
    }
    if (dormitoryId) {
      whereClause += ' AND sd.dormitory_id = ?';
      queryParams.push(dormitoryId);
    }
    if (studentNo) {
      whereClause += ' AND sd.student_no LIKE ?';
      queryParams.push(`%${studentNo}%`);
    }
    if (status !== undefined) {
      whereClause += ' AND sd.status = ?';
      queryParams.push(status);
    }

    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM student_dorm sd
       JOIN dormitory d ON sd.dormitory_id = d.id
       ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    const [rows]: any = await pool.execute(
      `SELECT sd.*, d.room_no, d.building_id, b.name as building_name
       FROM student_dorm sd
       JOIN dormitory d ON sd.dormitory_id = d.id
       JOIN building b ON d.building_id = b.id
       ${whereClause}
       ORDER BY sd.create_time DESC
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    return { list: rows.map(this.mapStudentDormRow), total };
  }
}

export default new BuildingService();
