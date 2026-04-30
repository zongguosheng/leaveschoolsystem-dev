/**
 * 流程配置和静态页面生成演示脚本
 *
 * 使用方法:
 * 1. 确保数据库已运行并创建了流程引擎表
 * 2. 运行: npx ts-node scripts/demo-process-generator.ts
 */

import processConfigService from '../src/services/processConfig.service';
import processPageGenerator from '../src/services/processPageGenerator.service';
import pool from '../src/config/database';

async function demo() {
  console.log('🚀 开始流程配置和静态页面生成演示\n');

  try {
    // 1. 创建示例流程配置
    console.log('📋 Step 1: 创建本科生离校流程配置');

    const configData = {
      batchId: 1,
      studentType: 'undergraduate',
      name: '2026届本科生离校流程',
      description: '本科生毕业离校办理流程，包含信息确认、财务清算、图书归还、宿舍退寝等环节',
      groups: [
        {
          name: '基础确认',
          order: 1,
          description: '学生基础信息确认和核对',
          nodes: [
            {
              nodeCode: 'info_confirm',
              name: '个人信息确认',
              description: '确认个人基本信息、联系方式等',
              isRequired: true,
              icon: 'UserOutlined',
              order: 1
            },
            {
              nodeCode: 'doc_verify',
              name: '资料核对',
              description: '核对毕业资料是否齐全',
              isRequired: false,
              icon: 'FileSearchOutlined',
              order: 2
            }
          ]
        },
        {
          name: '清算办理',
          order: 2,
          description: '财务、图书、宿舍等各项清算',
          nodes: [
            {
              nodeCode: 'finance',
              name: '财务清算',
              description: '清缴学费、住宿费等费用',
              isRequired: true,
              icon: 'CreditCardOutlined',
              order: 1
            },
            {
              nodeCode: 'library',
              name: '图书归还',
              description: '归还借阅的图书资料',
              isRequired: true,
              icon: 'BookOutlined',
              order: 2
            },
            {
              nodeCode: 'dorm',
              name: '宿舍清算',
              description: '宿舍物品归还、退宿手续',
              isRequired: true,
              icon: 'HomeOutlined',
              order: 3
            }
          ]
        },
        {
          name: '最终办理',
          order: 3,
          description: '证书领取和离校办结',
          nodes: [
            {
              nodeCode: 'certificate',
              name: '证书领取',
              description: '领取毕业证书、学位证书',
              isRequired: true,
              icon: 'FileTextOutlined',
              order: 1
            },
            {
              nodeCode: 'dorm_checkout',
              name: '退寝申请',
              description: '提交退寝申请，归还钥匙',
              isRequired: false,
              icon: 'LogoutOutlined',
              order: 2
            },
            {
              nodeCode: 'final_exit',
              name: '离校办结',
              description: '生成离校办结单，完成离校',
              isRequired: true,
              icon: 'CheckCircleOutlined',
              order: 3
            }
          ]
        }
      ]
    };

    const configId = await processConfigService.createConfig(configData);
    console.log(`✅ 流程配置创建成功，ID: ${configId}\n`);

    // 2. 获取流程配置详情
    console.log('📖 Step 2: 获取流程配置详情');
    const config = await processConfigService.getConfigById(configId);
    if (config) {
      console.log(`   流程名称: ${config.name}`);
      console.log(`   学生类型: ${config.studentType}`);
      console.log(`   分组数量: ${config.groups.length}`);
      config.groups.forEach((group, index) => {
        console.log(`   分组 ${index + 1}: ${group.name} (${group.nodes.length}个节点)`);
      });
    }
    console.log();

    // 3. 生成流程展示页面（默认主题）
    console.log('🎨 Step 3: 生成流程展示页面（默认主题）');
    const defaultPagePath = await processPageGenerator.generateProcessPage(config!, {
      title: config!.name,
      theme: 'default',
      showProgress: true,
      editable: false,
      outputDir: './public/process-pages'
    });
    console.log(`✅ 默认主题页面生成: ${defaultPagePath}\n`);

    // 4. 生成流程展示页面（现代主题）
    console.log('🎨 Step 4: 生成流程展示页面（现代主题）');
    const modernPagePath = await processPageGenerator.generateProcessPage(config!, {
      title: config!.name,
      theme: 'modern',
      showProgress: true,
      editable: false,
      outputDir: './public/process-pages'
    });
    console.log(`✅ 现代主题页面生成: ${modernPagePath}\n`);

    // 5. 生成流程展示页面（简约主题）
    console.log('🎨 Step 5: 生成流程展示页面（简约主题）');
    const simplePagePath = await processPageGenerator.generateProcessPage(config!, {
      title: config!.name,
      theme: 'simple',
      showProgress: true,
      editable: false,
      outputDir: './public/process-pages'
    });
    console.log(`✅ 简约主题页面生成: ${simplePagePath}\n`);

    // 6. 生成预览页面
    console.log('👁️ Step 6: 生成预览页面');
    const previewPath = await processPageGenerator.generatePreviewPage(config!);
    console.log(`✅ 预览页面生成: ${previewPath}\n`);

    // 7. 获取节点代码选项
    console.log('📋 Step 7: 获取节点代码选项');
    const nodeOptions = processConfigService.getNodeCodeOptions();
    console.log(`   可用节点代码 (${nodeOptions.length}个):`);
    nodeOptions.forEach(opt => {
      console.log(`   - ${opt.code}: ${opt.name} (图标: ${opt.icon})`);
    });
    console.log();

    console.log('✨ 演示完成！');
    console.log('\n📁 生成的文件:');
    console.log(`   - 默认主题: ${defaultPagePath}`);
    console.log(`   - 现代主题: ${modernPagePath}`);
    console.log(`   - 简约主题: ${simplePagePath}`);
    console.log(`   - 预览页面: ${previewPath}`);
    console.log('\n🌐 访问地址示例:');
    console.log(`   http://localhost:3000/process-pages/${defaultPagePath.split('/').pop()}`);

  } catch (error) {
    console.error('❌ 演示失败:', error);
  } finally {
    // 关闭数据库连接
    await pool.end();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  demo();
}

export default demo;
