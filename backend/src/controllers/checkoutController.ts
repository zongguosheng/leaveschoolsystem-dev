import { Request, Response } from 'express';
import pool from '../config/database';
import DistributedLock from '../utils/distributedLock';

export class CheckoutController {
  /**
   * 办理退寝（带分布式锁）
   */
  async processCheckout(req: Request, res: Response): Promise<void> {
    const { studentNo, checkItems, problemPhotos, problemDesc, isDelay } = req.body;
    const batchId = parseInt(req.params.batchId as string);
    const operatorId = (req as any).user?.userId;
    const operatorName = (req as any).user?.username;

    if (!studentNo) {
      res.status(400).json({ code: 400, message: '学号不能为空', data: null });
      return;
    }

    try {
      // 1. 获取学生寝室信息
      const [dormitoryRows]: any = await pool.execute(
        `SELECT sc.dormitory_id, sc.building_id, di.room_no
         FROM student_dormitory sc
         JOIN dormitory_info di ON sc.dormitory_id = di.id
         WHERE sc.student_no = ? AND sc.batch_id = ?`,
        [studentNo, batchId]
      );

      if (dormitoryRows.length === 0) {
        res.status(404).json({ code: 404, message: '未找到学生住宿信息', data: null });
        return;
      }

      const dormitory = dormitoryRows[0];
      const roomNo = dormitory.room_no;

      // 2. 获取退寝配置
      const [configRows]: any = await pool.execute(
        'SELECT checkout_type FROM checkout_config WHERE batch_id = ?',
        [batchId]
      );

      const checkoutType = configRows.length > 0 ? configRows[0].checkout_type : 2;

      // 3. 使用分布式锁：按批次+寝室号加锁
      const lockKey = `checkout:${batchId}:${roomNo}`;

      await DistributedLock.withLock(
        lockKey,
        async () => {
          // 4. 执行退寝逻辑
          if (checkoutType === 1) {
            // 统一办理：更新全寝室状态
            await this.processUnifiedCheckout(batchId, roomNo, dormitory.dormitory_id, {
              checkItems,
              problemPhotos,
              problemDesc,
              isDelay,
              operatorId,
              operatorName
            });
          } else {
            // 独立办理：只更新当前学生
            await this.processSingleCheckout(batchId, studentNo, {
              checkItems,
              problemPhotos,
              problemDesc,
              isDelay,
              operatorId,
              operatorName
            });
          }
        },
        { timeout: 30, retry: 3, retryDelay: 100 }
      );

      res.json({
        code: 200,
        message: '办理成功',
        data: {
          checkoutType,
          message: checkoutType === 1 ? '统一办理成功' : '退寝办理成功'
        }
      });

    } catch (error: any) {
      if (error.message === '操作过于频繁，请稍后再试') {
        res.status(429).json({ code: 429, message: error.message, data: null });
      } else {
        console.error('Checkout error:', error);
        res.status(500).json({ code: 500, message: '办理失败', data: null });
      }
    }
  }

  /**
   * 统一办理：更新全寝室状态
   */
  private async processUnifiedCheckout(
    batchId: number,
    roomNo: string,
    dormitoryId: number,
    data: any
  ): Promise<void> {
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      // 获取寝室所有成员
      const [members]: any = await conn.execute(
        `SELECT student_no FROM student_dormitory
         WHERE dormitory_id = ? AND batch_id = ? AND deleted = 0`,
        [dormitoryId, batchId]
      );

      // 批量更新退寝状态
      for (const member of members) {
        await conn.execute(
          `INSERT INTO student_checkout
           (batch_id, student_no, status, checkout_type, checkout_time,
            checkout_by, checkout_by_name, check_items, problem_photos, problem_desc, is_delay)
           VALUES (?, ?, 1, 2, NOW(), ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
           status = 1, checkout_type = 2, checkout_time = NOW(),
           checkout_by = ?, checkout_by_name = ?`,
          [
            batchId, member.student_no,
            data.operatorId, data.operatorName,
            JSON.stringify(data.checkItems),
            JSON.stringify(data.problemPhotos),
            data.problemDesc,
            data.isDelay ? 1 : 0,
            data.operatorId, data.operatorName
          ]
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

  /**
   * 独立办理：只更新当前学生
   */
  private async processSingleCheckout(
    batchId: number,
    studentNo: string,
    data: any
  ): Promise<void> {
    await pool.execute(
      `INSERT INTO student_checkout
       (batch_id, student_no, status, checkout_type, checkout_time,
        checkout_by, checkout_by_name, check_items, problem_photos, problem_desc, is_delay)
       VALUES (?, ?, 1, 1, NOW(), ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
       status = 1, checkout_type = 1, checkout_time = NOW(),
       checkout_by = ?, checkout_by_name = ?`,
      [
        batchId, studentNo,
        data.operatorId, data.operatorName,
        JSON.stringify(data.checkItems),
        JSON.stringify(data.problemPhotos),
        data.problemDesc,
        data.isDelay ? 1 : 0,
        data.operatorId, data.operatorName
      ]
    );
  }
}

export default new CheckoutController();
