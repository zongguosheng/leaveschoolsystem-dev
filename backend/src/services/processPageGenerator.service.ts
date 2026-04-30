/**
 * 流程静态页面生成器
 * Process Static Page Generator
 *
 * 根据流程配置生成静态HTML展示页面
 */

import * as fs from 'fs';
import * as path from 'path';
import { ProcessConfigWithGroups, ProcessGroupWithNodes, ProcessNode } from '../models/processConfig.model';
import logger from '../utils/logger';

export interface GeneratePageOptions {
  title?: string;
  theme?: 'default' | 'modern' | 'simple';
  showProgress?: boolean;
  editable?: boolean;
  outputDir?: string;
}

export class ProcessPageGenerator {
  private defaultOptions: GeneratePageOptions = {
    title: '离校流程办理',
    theme: 'default',
    showProgress: true,
    editable: false,
    outputDir: './public/process-pages'
  };

  /**
   * 生成流程展示页面
   * @param config 流程配置
   * @param options 生成选项
   * @returns 生成的文件路径
   */
  async generateProcessPage(
    config: ProcessConfigWithGroups,
    options: GeneratePageOptions = {}
  ): Promise<string> {
    const opts = { ...this.defaultOptions, ...options };
    const timestamp = Date.now();
    const filename = `process-${config.id}-${config.studentType}-${timestamp}.html`;
    const outputPath = path.resolve(opts.outputDir!, filename);

    // 确保输出目录存在
    if (!fs.existsSync(opts.outputDir!)) {
      fs.mkdirSync(opts.outputDir!, { recursive: true });
    }

    // 生成HTML内容
    const html = this.buildHTML(config, opts);

    // 写入文件
    fs.writeFileSync(outputPath, html, 'utf-8');

    logger.info(`Process page generated: ${outputPath}`);
    return outputPath;
  }

  /**
   * 生成流程预览页面（用于管理端预览）
   */
  async generatePreviewPage(config: ProcessConfigWithGroups): Promise<string> {
    return this.generateProcessPage(config, {
      title: `[预览] ${config.name}`,
      theme: 'modern',
      showProgress: true,
      editable: true,
      outputDir: './public/process-pages/preview'
    });
  }

  /**
   * 生成学生办理页面
   */
  async generateStudentPage(
    config: ProcessConfigWithGroups,
    studentId: number,
    studentName: string
  ): Promise<string> {
    return this.generateProcessPage(config, {
      title: `${studentName} - 离校办理`,
      theme: 'default',
      showProgress: true,
      editable: false,
      outputDir: `./public/process-pages/students/${studentId}`
    });
  }

  /**
   * 构建HTML页面
   */
  private buildHTML(config: ProcessConfigWithGroups, options: GeneratePageOptions): string {
    const groupsHTML = config.groups.map((group, index) =>
      this.buildGroupHTML(group, index, options)
    ).join('');

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${options.title}</title>
  <style>
    ${this.getCSS(options.theme!)}
  </style>
</head>
<body>
  <div class="process-container">
    <header class="process-header">
      <h1>${config.name}</h1>
      <p class="process-description">${config.description || '请按顺序完成以下流程节点'}</p>
      ${options.showProgress ? this.buildProgressBar(config) : ''}
    </header>

    <main class="process-content">
      <div class="process-timeline">
        ${groupsHTML}
      </div>
    </main>

    <footer class="process-footer">
      <p>© 2026 离校管理系统 | 流程ID: ${config.id}</p>
    </footer>
  </div>

  <script>
    ${this.getJavaScript(options.editable!)}
  </script>
</body>
</html>`;
  }

  /**
   * 构建分组HTML
   */
  private buildGroupHTML(group: ProcessGroupWithNodes, index: number, options: GeneratePageOptions): string {
    const nodesHTML = group.nodes.map((node, nodeIndex) =>
      this.buildNodeHTML(node, nodeIndex, options)
    ).join('');

    return `
    <div class="process-group" data-group-id="${group.id}">
      <div class="group-header">
        <div class="group-number">${index + 1}</div>
        <div class="group-info">
          <h3 class="group-name">${group.name}</h3>
          ${group.description ? `<p class="group-description">${group.description}</p>` : ''}
        </div>
        <div class="group-status" data-status="locked">
          <span class="status-text">未开始</span>
        </div>
      </div>
      <div class="group-nodes">
        ${nodesHTML}
      </div>
    </div>`;
  }

  /**
   * 构建节点HTML
   */
  private buildNodeHTML(node: ProcessNode, index: number, options: GeneratePageOptions): string {
    const icon = this.getNodeIcon(node.nodeCode);
    const requiredBadge = node.isRequired
      ? '<span class="required-badge">必须</span>'
      : '<span class="optional-badge">可选</span>';

    return `
    <div class="process-node" data-node-id="${node.id}" data-node-code="${node.nodeCode}" data-required="${node.isRequired}">
      <div class="node-icon">${icon}</div>
      <div class="node-content">
        <div class="node-header">
          <h4 class="node-name">${node.name}</h4>
          ${requiredBadge}
        </div>
        ${node.description ? `<p class="node-description">${node.description}</p>` : ''}
      </div>
      <div class="node-actions">
        ${options.editable ? `
          <button class="btn-action" onclick="handleNodeAction(${node.id}, 'edit')">编辑</button>
        ` : `
          <button class="btn-action btn-start" onclick="handleNodeAction(${node.id}, 'start')">开始办理</button>
        `}
      </div>
      <div class="node-status-indicator" data-status="not-started"></div>
    </div>`;
  }

  /**
   * 构建进度条
   */
  private buildProgressBar(config: ProcessConfigWithGroups): string {
    const totalNodes = config.groups.reduce((sum, g) => sum + g.nodes.length, 0);

    return `
    <div class="progress-section">
      <div class="progress-info">
        <span class="progress-text">办理进度</span>
        <span class="progress-count"><span id="completed-count">0</span> / ${totalNodes}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" id="progress-fill" style="width: 0%"></div>
      </div>
    </div>`;
  }

  /**
   * 获取节点图标
   */
  private getNodeIcon(nodeCode: string): string {
    const iconMap: Record<string, string> = {
      'info_confirm': '👤',
      'doc_verify': '📄',
      'photo_collect': '📷',
      'finance': '💳',
      'library': '📚',
      'dorm': '🏠',
      'dorm_checkout': '🚪',
      'certificate': '📜',
      'final_exit': '✅'
    };
    return iconMap[nodeCode] || '📋';
  }

  /**
   * 获取CSS样式
   */
  private getCSS(theme: string): string {
    const themes: Record<string, string> = {
      default: this.getDefaultTheme(),
      modern: this.getModernTheme(),
      simple: this.getSimpleTheme()
    };
    return themes[theme] || themes.default;
  }

  /**
   * 默认主题CSS
   */
  private getDefaultTheme(): string {
    return `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB',
                   'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 20px;
    }

    .process-container {
      max-width: 800px;
      margin: 0 auto;
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      overflow: hidden;
    }

    .process-header {
      background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
      color: #fff;
      padding: 30px;
      text-align: center;
    }

    .process-header h1 {
      font-size: 28px;
      font-weight: 600;
      margin-bottom: 10px;
    }

    .process-description {
      opacity: 0.9;
      font-size: 14px;
    }

    .progress-section {
      margin-top: 20px;
      background: rgba(255, 255, 255, 0.1);
      padding: 15px;
      border-radius: 8px;
    }

    .progress-info {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
      font-size: 14px;
    }

    .progress-bar {
      height: 8px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: #52c41a;
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .process-content {
      padding: 30px;
    }

    .process-timeline {
      position: relative;
    }

    .process-timeline::before {
      content: '';
      position: absolute;
      left: 24px;
      top: 0;
      bottom: 0;
      width: 2px;
      background: #e8e8e8;
    }

    .process-group {
      margin-bottom: 30px;
      position: relative;
    }

    .group-header {
      display: flex;
      align-items: center;
      margin-bottom: 15px;
      padding-left: 60px;
    }

    .group-number {
      position: absolute;
      left: 0;
      width: 50px;
      height: 50px;
      background: #1890ff;
      color: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      font-weight: bold;
      z-index: 1;
    }

    .group-info {
      flex: 1;
    }

    .group-name {
      font-size: 18px;
      color: #262626;
      margin-bottom: 4px;
    }

    .group-description {
      font-size: 13px;
      color: #8c8c8c;
    }

    .group-status {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      background: #f5f5f5;
      color: #8c8c8c;
    }

    .group-status[data-status="completed"] {
      background: #f6ffed;
      color: #52c41a;
    }

    .group-status[data-status="in-progress"] {
      background: #e6f7ff;
      color: #1890ff;
    }

    .group-nodes {
      margin-left: 60px;
      background: #fafafa;
      border-radius: 8px;
      padding: 15px;
    }

    .process-node {
      display: flex;
      align-items: center;
      padding: 15px;
      background: #fff;
      border-radius: 8px;
      margin-bottom: 10px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      transition: all 0.3s ease;
      position: relative;
    }

    .process-node:last-child {
      margin-bottom: 0;
    }

    .process-node:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      transform: translateY(-2px);
    }

    .node-icon {
      width: 40px;
      height: 40px;
      background: #f0f5ff;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      margin-right: 15px;
    }

    .node-content {
      flex: 1;
    }

    .node-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }

    .node-name {
      font-size: 15px;
      color: #262626;
      font-weight: 500;
    }

    .required-badge {
      font-size: 11px;
      padding: 2px 6px;
      background: #fff1f0;
      color: #f5222d;
      border-radius: 4px;
    }

    .optional-badge {
      font-size: 11px;
      padding: 2px 6px;
      background: #f6ffed;
      color: #52c41a;
      border-radius: 4px;
    }

    .node-description {
      font-size: 13px;
      color: #8c8c8c;
    }

    .node-actions {
      margin-left: 10px;
    }

    .btn-action {
      padding: 6px 16px;
      border: none;
      border-radius: 4px;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-start {
      background: #1890ff;
      color: #fff;
    }

    .btn-start:hover {
      background: #40a9ff;
    }

    .node-status-indicator {
      position: absolute;
      right: 15px;
      top: 50%;
      transform: translateY(-50%);
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #d9d9d9;
    }

    .node-status-indicator[data-status="completed"] {
      background: #52c41a;
    }

    .node-status-indicator[data-status="in-progress"] {
      background: #faad14;
    }

    .process-footer {
      text-align: center;
      padding: 20px;
      background: #fafafa;
      color: #8c8c8c;
      font-size: 12px;
      border-top: 1px solid #e8e8e8;
    }

    @media (max-width: 600px) {
      body {
        padding: 10px;
      }

      .process-header {
        padding: 20px;
      }

      .process-header h1 {
        font-size: 22px;
      }

      .process-content {
        padding: 20px;
      }

      .group-nodes {
        margin-left: 0;
      }

      .group-header {
        padding-left: 45px;
      }

      .group-number {
        width: 35px;
        height: 35px;
        font-size: 16px;
      }

      .process-timeline::before {
        left: 17px;
      }
    }
    `;
  }

  /**
   * 现代主题CSS
   */
  private getModernTheme(): string {
    return this.getDefaultTheme() + `
    .process-container {
      border-radius: 24px;
      box-shadow: 0 25px 80px rgba(0, 0, 0, 0.15);
    }

    .process-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 40px;
    }

    .group-number {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }

    .process-node {
      border-left: 3px solid transparent;
    }

    .process-node:hover {
      border-left-color: #667eea;
    }
    `;
  }

  /**
   * 简约主题CSS
   */
  private getSimpleTheme(): string {
    return `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #f5f5f5;
      min-height: 100vh;
      padding: 20px;
    }

    .process-container {
      max-width: 700px;
      margin: 0 auto;
      background: #fff;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .process-header {
      padding: 24px;
      border-bottom: 1px solid #e8e8e8;
    }

    .process-header h1 {
      font-size: 20px;
      font-weight: 500;
      color: #262626;
    }

    .process-description {
      color: #8c8c8c;
      font-size: 13px;
      margin-top: 8px;
    }

    .process-content {
      padding: 24px;
    }

    .process-group {
      margin-bottom: 24px;
    }

    .group-header {
      display: flex;
      align-items: center;
      margin-bottom: 12px;
    }

    .group-number {
      width: 28px;
      height: 28px;
      background: #1890ff;
      color: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      margin-right: 12px;
    }

    .group-name {
      font-size: 15px;
      color: #262626;
    }

    .group-nodes {
      padding-left: 40px;
    }

    .process-node {
      display: flex;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .node-icon {
      margin-right: 12px;
    }

    .node-name {
      flex: 1;
      font-size: 14px;
      color: #595959;
    }

    .required-badge {
      font-size: 11px;
      color: #f5222d;
    }

    .optional-badge {
      font-size: 11px;
      color: #52c41a;
    }

    .btn-action {
      padding: 4px 12px;
      border: 1px solid #d9d9d9;
      background: #fff;
      border-radius: 4px;
      font-size: 12px;
      cursor: pointer;
    }

    .btn-action:hover {
      border-color: #1890ff;
      color: #1890ff;
    }

    .process-footer {
      text-align: center;
      padding: 16px;
      color: #bfbfbf;
      font-size: 12px;
      border-top: 1px solid #e8e8e8;
    }
    `;
  }

  /**
   * 获取JavaScript代码
   */
  private getJavaScript(editable: boolean): string {
    return `
    // 节点状态管理
    const nodeStatus = {};

    function handleNodeAction(nodeId, action) {
      console.log('Node action:', nodeId, action);

      if (action === 'start') {
        updateNodeStatus(nodeId, 'in-progress');
      } else if (action === 'complete') {
        updateNodeStatus(nodeId, 'completed');
      } else if (action === 'edit') {
        alert('编辑节点: ' + nodeId);
      }
    }

    function updateNodeStatus(nodeId, status) {
      nodeStatus[nodeId] = status;

      const indicator = document.querySelector('[data-node-id="' + nodeId + '"] .node-status-indicator');
      if (indicator) {
        indicator.setAttribute('data-status', status);
      }

      updateProgress();
    }

    function updateProgress() {
      const nodes = document.querySelectorAll('.process-node');
      const completed = Object.values(nodeStatus).filter(s => s === 'completed').length;

      const countEl = document.getElementById('completed-count');
      if (countEl) {
        countEl.textContent = completed;
      }

      const fillEl = document.getElementById('progress-fill');
      if (fillEl) {
        const percent = (completed / nodes.length) * 100;
        fillEl.style.width = percent + '%';
      }
    }

    // 初始化
    document.addEventListener('DOMContentLoaded', function() {
      console.log('Process page loaded');
    });
    `;
  }
}

export default new ProcessPageGenerator();
