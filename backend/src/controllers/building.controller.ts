// backend/src/controllers/building.controller.ts

import { Request, Response } from 'express';
import buildingService from '../services/building.service';
import logger from '../utils/logger';
import { BuildingType, BuildingStatus, DormitoryStatus, CheckOutType } from '../models/building.model';

export class BuildingController {
  // 楼栋 CRUD
  async createBuilding(req: Request, res: Response): Promise<void> {
    try {
      const { name, code, campus, type, address, longitude, latitude,
              managerName, managerPhone, totalDorms, totalBeds } = req.body;

      if (!name || !code || !type) {
        res.status(400).json({ code: 400, message: '名称、编号和类型为必填项', data: null });
        return;
      }

      const buildingId = await buildingService.createBuilding({
        name, code, campus, type, address, longitude, latitude,
        managerName, managerPhone, totalDorms, totalBeds
      });

      res.status(201).json({ code: 201, message: '创建成功', data: { id: buildingId } });
    } catch (error: any) {
      logger.error(`Create building error: ${error}`);
      res.status(500).json({ code: 500, message: error.message || '创建失败', data: null });
    }
  }

  async getBuildingById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const building = await buildingService.getBuildingById(Number(id));

      if (!building) {
        res.status(404).json({ code: 404, message: '楼栋不存在', data: null });
        return;
      }

      res.json({ code: 200, message: '获取成功', data: building });
    } catch (error) {
      logger.error(`Get building error: ${error}`);
      res.status(500).json({ code: 500, message: '获取失败', data: null });
    }
  }

  async getBuildingList(req: Request, res: Response): Promise<void> {
    try {
      const { page, size, keyword, campus, type, status } = req.query;

      const result = await buildingService.getBuildingList({
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20,
        keyword: keyword as string,
        campus: campus as string,
        type: type !== undefined ? Number(type) : undefined,
        status: status !== undefined ? Number(status) : undefined
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list,
          pagination: {
            page: Number(page) || 1,
            size: Number(size) || 20,
            total: result.total,
            pages: Math.ceil(result.total / (Number(size) || 20))
          }
        }
      });
    } catch (error) {
      logger.error(`Get building list error: ${error}`);
      res.status(500).json({ code: 500, message: '获取列表失败', data: null });
    }
  }

  async updateBuilding(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await buildingService.updateBuilding(Number(id), req.body);
      res.json({ code: 200, message: '更新成功', data: null });
    } catch (error: any) {
      logger.error(`Update building error: ${error}`);
      res.status(500).json({ code: 500, message: error.message || '更新失败', data: null });
    }
  }

  async deleteBuilding(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await buildingService.deleteBuilding(Number(id));
      res.json({ code: 200, message: '删除成功', data: null });
    } catch (error: any) {
      logger.error(`Delete building error: ${error}`);
      res.status(500).json({ code: 500, message: error.message || '删除失败', data: null });
    }
  }

  // 寝室管理
  async createDormitory(req: Request, res: Response): Promise<void> {
    try {
      const { buildingId, roomNo, capacity } = req.body;

      if (!buildingId || !roomNo || !capacity) {
        res.status(400).json({ code: 400, message: '楼栋ID、寝室号和容量为必填项', data: null });
        return;
      }

      const dormitoryId = await buildingService.createDormitory({
        buildingId, roomNo, capacity
      });

      res.status(201).json({ code: 201, message: '创建成功', data: { id: dormitoryId } });
    } catch (error: any) {
      logger.error(`Create dormitory error: ${error}`);
      res.status(500).json({ code: 500, message: error.message || '创建失败', data: null });
    }
  }

  async getDormitoryList(req: Request, res: Response): Promise<void> {
    try {
      const { page, size, buildingId, floor, status, keyword } = req.query;

      const result = await buildingService.getDormitoryList({
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20,
        buildingId: buildingId ? Number(buildingId) : undefined,
        floor: floor !== undefined ? Number(floor) : undefined,
        status: status !== undefined ? Number(status) : undefined,
        keyword: keyword as string
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list,
          pagination: {
            page: Number(page) || 1,
            size: Number(size) || 20,
            total: result.total,
            pages: Math.ceil(result.total / (Number(size) || 20))
          }
        }
      });
    } catch (error) {
      logger.error(`Get dormitory list error: ${error}`);
      res.status(500).json({ code: 500, message: '获取列表失败', data: null });
    }
  }

  async deleteDormitory(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await buildingService.deleteDormitory(Number(id));
      res.json({ code: 200, message: '删除成功', data: null });
    } catch (error: any) {
      logger.error(`Delete dormitory error: ${error}`);
      res.status(500).json({ code: 500, message: error.message || '删除失败', data: null });
    }
  }

  // 学生住宿管理
  async assignStudent(req: Request, res: Response): Promise<void> {
    try {
      const { studentId, studentNo, studentName, dormitoryId, checkInDate } = req.body;

      if (!studentId || !studentNo || !dormitoryId || !checkInDate) {
        res.status(400).json({ code: 400, message: '学生ID、学号、寝室ID和入住日期为必填项', data: null });
        return;
      }

      await buildingService.assignStudent({
        studentId, studentNo, studentName, dormitoryId, checkInDate
      });

      res.json({ code: 200, message: '分配成功', data: null });
    } catch (error: any) {
      logger.error(`Assign student error: ${error}`);
      res.status(500).json({ code: 500, message: error.message || '分配失败', data: null });
    }
  }

  async checkoutStudent(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { checkOutDate, checkOutType, operatorId, remark } = req.body;

      if (!checkOutDate || !checkOutType) {
        res.status(400).json({ code: 400, message: '退寝日期和退寝方式为必填项', data: null });
        return;
      }

      await buildingService.checkoutStudent(Number(id), {
        checkOutDate, checkOutType, operatorId, remark
      });

      res.json({ code: 200, message: '退寝办理成功', data: null });
    } catch (error: any) {
      logger.error(`Checkout student error: ${error}`);
      res.status(500).json({ code: 500, message: error.message || '退寝失败', data: null });
    }
  }

  async getStudentDormList(req: Request, res: Response): Promise<void> {
    try {
      const { page, size, buildingId, dormitoryId, studentNo, status } = req.query;

      const result = await buildingService.getStudentDormList({
        page: page ? Number(page) : 1,
        size: size ? Number(size) : 20,
        buildingId: buildingId ? Number(buildingId) : undefined,
        dormitoryId: dormitoryId ? Number(dormitoryId) : undefined,
        studentNo: studentNo as string,
        status: status !== undefined ? Number(status) : undefined
      });

      res.json({
        code: 200,
        message: '获取成功',
        data: {
          list: result.list,
          pagination: {
            page: Number(page) || 1,
            size: Number(size) || 20,
            total: result.total,
            pages: Math.ceil(result.total / (Number(size) || 20))
          }
        }
      });
    } catch (error) {
      logger.error(`Get student dorm list error: ${error}`);
      res.status(500).json({ code: 500, message: '获取列表失败', data: null });
    }
  }

  // 选项接口
  getBuildingTypeOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: [
        { value: BuildingType.MALE, label: '男生', color: '#409EFF' },
        { value: BuildingType.FEMALE, label: '女生', color: '#FF69B4' },
        { value: BuildingType.MIXED, label: '混合', color: '#67C23A' }
      ]
    });
  }

  getDormitoryStatusOptions(req: Request, res: Response): void {
    res.json({
      code: 200,
      message: '获取成功',
      data: [
        { value: DormitoryStatus.EMPTY, label: '空置', color: '#909399' },
        { value: DormitoryStatus.FULL, label: '已满', color: '#F56C6C' },
        { value: DormitoryStatus.AVAILABLE, label: '未满', color: '#67C23A' }
      ]
    });
  }
}

export default new BuildingController();
