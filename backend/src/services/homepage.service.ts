// backend/src/services/homepage.service.ts

import pool from '../config/database';
import {
  HomepageConfig,
  HomepageService as HomepageServiceType,
  HomepageAnnouncement,
  HomepageFullConfig,
  HomepageQueryParams
} from '../models/homepage.model';
import logger from '../utils/logger';
import { formatDateTime } from '../utils/format';

export class HomepageService {
  // 数据映射：配置
  private mapConfigRow(row: any): HomepageConfig {
    return {
      id: row.id,
      batchId: row.batch_id,
      title: row.title,
      welcome: row.welcome,
      showBanner: row.show_banner === 1,
      showProgress: row.show_progress === 1,
      showStats: row.show_stats === 1,
      isDefault: row.is_default === 1,
      status: row.status,
      createUser: row.create_user,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  // 数据映射：服务
  private mapServiceRow(row: any): HomepageServiceType {
    return {
      id: row.id,
      configId: row.config_id,
      name: row.name,
      icon: row.icon,
      description: row.description,
      type: row.type,
      link: row.link,
      visible: row.visible === 1,
      sortOrder: row.sort_order,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  // 数据映射：公告
  private mapAnnouncementRow(row: any): HomepageAnnouncement {
    return {
      id: row.id,
      configId: row.config_id,
      title: row.title,
      content: row.content,
      position: row.position,
      startTime: formatDateTime(row.start_time),
      endTime: formatDateTime(row.end_time),
      isActive: row.is_active === 1,
      sortOrder: row.sort_order,
      createTime: formatDateTime(row.create_time),
      updateTime: formatDateTime(row.update_time),
      deleted: row.deleted
    };
  }

  // 创建首页配置
  async createConfig(data: {
    batchId: number;
    title: string;
    welcome?: string;
    showBanner?: boolean;
    showProgress?: boolean;
    showStats?: boolean;
    isDefault?: boolean;
  }): Promise<number> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [result]: any = await conn.execute(
        `INSERT INTO homepage_config (batch_id, title, welcome, show_banner, show_progress, show_stats, is_default, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          data.batchId,
          data.title,
          data.welcome || '欢迎使用离校管理系统',
          data.showBanner !== false ? 1 : 0,
          data.showProgress !== false ? 1 : 0,
          data.showStats !== false ? 1 : 0,
          data.isDefault ? 1 : 0
        ]
      );

      await conn.commit();
      return result.insertId;
    } catch (error) {
      await conn.rollback();
      logger.error(`Create homepage config error: ${error}`);
      throw error;
    } finally {
      conn.release();
    }
  }

  // 获取配置详情
  async getConfigById(id: number): Promise<HomepageFullConfig | null> {
    // 获取基础配置
    const [configRows]: any = await pool.execute(
      `SELECT * FROM homepage_config WHERE id = ? AND deleted = 0`,
      [id]
    );

    if (configRows.length === 0) return null;

    const config = this.mapConfigRow(configRows[0]);

    // 获取服务列表
    const [serviceRows]: any = await pool.execute(
      `SELECT * FROM homepage_service
       WHERE config_id = ? AND deleted = 0
       ORDER BY sort_order ASC, id ASC`,
      [id]
    );
    const services = serviceRows.map(this.mapServiceRow);

    // 获取公告列表
    const [announcementRows]: any = await pool.execute(
      `SELECT * FROM homepage_announcement
       WHERE config_id = ? AND deleted = 0 AND is_active = 1
       ORDER BY sort_order ASC, id ASC`,
      [id]
    );
    const announcements = announcementRows.map(this.mapAnnouncementRow);

    return { config, services, announcements };
  }

  // 获取批次的首页配置
  async getConfigByBatchId(batchId: number): Promise<HomepageFullConfig | null> {
    // 先查找该批次的配置
    const [rows]: any = await pool.execute(
      `SELECT id FROM homepage_config
       WHERE batch_id = ? AND status = 1 AND deleted = 0
       ORDER BY is_default DESC, id DESC
       LIMIT 1`,
      [batchId]
    );

    if (rows.length === 0) {
      // 如果没有找到，查找默认配置
      const [defaultRows]: any = await pool.execute(
        `SELECT id FROM homepage_config
         WHERE is_default = 1 AND status = 1 AND deleted = 0
         LIMIT 1`
      );
      if (defaultRows.length === 0) return null;
      return this.getConfigById(defaultRows[0].id);
    }

    return this.getConfigById(rows[0].id);
  }

  // 获取配置列表
  async getConfigList(params: HomepageQueryParams = {}): Promise<{ list: HomepageConfig[]; total: number }> {
    const { page = 1, size = 20, batchId, status } = params;

    let whereClause = 'WHERE deleted = 0';
    const queryParams: any[] = [];

    if (batchId) {
      whereClause += ' AND batch_id = ?';
      queryParams.push(batchId);
    }

    if (status !== undefined) {
      whereClause += ' AND status = ?';
      queryParams.push(status);
    }

    // 查询总数
    const [countRows]: any = await pool.execute(
      `SELECT COUNT(*) as total FROM homepage_config ${whereClause}`,
      queryParams
    );
    const total = countRows[0].total;

    // 查询列表
    const [rows]: any = await pool.execute(
      `SELECT * FROM homepage_config
       ${whereClause}
       ORDER BY is_default DESC, create_time DESC
       LIMIT ? OFFSET ?`,
      [...queryParams, size, (page - 1) * size]
    );

    return {
      list: rows.map(this.mapConfigRow),
      total
    };
  }

  // 更新配置
  async updateConfig(id: number, data: Partial<HomepageConfig>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.title !== undefined) {
      fields.push('title = ?');
      values.push(data.title);
    }
    if (data.welcome !== undefined) {
      fields.push('welcome = ?');
      values.push(data.welcome);
    }
    if (data.showBanner !== undefined) {
      fields.push('show_banner = ?');
      values.push(data.showBanner ? 1 : 0);
    }
    if (data.showProgress !== undefined) {
      fields.push('show_progress = ?');
      values.push(data.showProgress ? 1 : 0);
    }
    if (data.showStats !== undefined) {
      fields.push('show_stats = ?');
      values.push(data.showStats ? 1 : 0);
    }
    if (data.isDefault !== undefined) {
      fields.push('is_default = ?');
      values.push(data.isDefault ? 1 : 0);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      values.push(data.status);
    }

    if (fields.length === 0) return;

    values.push(id);
    await pool.execute(
      `UPDATE homepage_config SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  // 删除配置
  async deleteConfig(id: number): Promise<void> {
    await pool.execute(
      `UPDATE homepage_config SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [id]
    );
  }

  // 添加服务
  async addService(configId: number, data: {
    name: string;
    icon?: string;
    description?: string;
    type: 'internal' | 'external';
    link: string;
    visible?: boolean;
    sortOrder?: number;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO homepage_service (config_id, name, icon, description, type, link, visible, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        configId,
        data.name,
        data.icon || 'Document',
        data.description || null,
        data.type,
        data.link,
        data.visible !== false ? 1 : 0,
        data.sortOrder || 0
      ]
    );
    return result.insertId;
  }

  // 更新服务
  async updateService(serviceId: number, data: Partial<HomepageServiceType>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.icon !== undefined) {
      fields.push('icon = ?');
      values.push(data.icon);
    }
    if (data.description !== undefined) {
      fields.push('description = ?');
      values.push(data.description);
    }
    if (data.type !== undefined) {
      fields.push('type = ?');
      values.push(data.type);
    }
    if (data.link !== undefined) {
      fields.push('link = ?');
      values.push(data.link);
    }
    if (data.visible !== undefined) {
      fields.push('visible = ?');
      values.push(data.visible ? 1 : 0);
    }
    if (data.sortOrder !== undefined) {
      fields.push('sort_order = ?');
      values.push(data.sortOrder);
    }

    if (fields.length === 0) return;

    values.push(serviceId);
    await pool.execute(
      `UPDATE homepage_service SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  // 删除服务
  async deleteService(serviceId: number): Promise<void> {
    await pool.execute(
      `UPDATE homepage_service SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [serviceId]
    );
  }

  // 添加公告
  async addAnnouncement(configId: number, data: {
    title: string;
    content?: string;
    position?: 'top' | 'banner' | 'popup';
    startTime?: string;
    endTime?: string;
    isActive?: boolean;
    sortOrder?: number;
  }): Promise<number> {
    const [result]: any = await pool.execute(
      `INSERT INTO homepage_announcement (config_id, title, content, position, start_time, end_time, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        configId,
        data.title,
        data.content || null,
        data.position || 'top',
        data.startTime || null,
        data.endTime || null,
        data.isActive !== false ? 1 : 0,
        data.sortOrder || 0
      ]
    );
    return result.insertId;
  }

  // 更新公告
  async updateAnnouncement(announcementId: number, data: Partial<HomepageAnnouncement>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.title !== undefined) {
      fields.push('title = ?');
      values.push(data.title);
    }
    if (data.content !== undefined) {
      fields.push('content = ?');
      values.push(data.content);
    }
    if (data.position !== undefined) {
      fields.push('position = ?');
      values.push(data.position);
    }
    if (data.startTime !== undefined) {
      fields.push('start_time = ?');
      values.push(data.startTime);
    }
    if (data.endTime !== undefined) {
      fields.push('end_time = ?');
      values.push(data.endTime);
    }
    if (data.isActive !== undefined) {
      fields.push('is_active = ?');
      values.push(data.isActive ? 1 : 0);
    }
    if (data.sortOrder !== undefined) {
      fields.push('sort_order = ?');
      values.push(data.sortOrder);
    }

    if (fields.length === 0) return;

    values.push(announcementId);
    await pool.execute(
      `UPDATE homepage_announcement SET ${fields.join(', ')}, update_time = NOW() WHERE id = ?`,
      values
    );
  }

  // 删除公告
  async deleteAnnouncement(announcementId: number): Promise<void> {
    await pool.execute(
      `UPDATE homepage_announcement SET deleted = 1, update_time = NOW() WHERE id = ?`,
      [announcementId]
    );
  }
}

export default new HomepageService();
