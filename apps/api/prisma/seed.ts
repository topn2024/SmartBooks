import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('开始初始化数据...');

  // 创建默认租户
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'default' },
    update: {},
    create: {
      name: '演示企业',
      slug: 'default',
      schema: 'tenant_default',
      plan: 'FREE',
    },
  });

  console.log('创建租户:', tenant.name);

  // 创建管理员用户
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: {
      tenantId_email: {
        tenantId: tenant.id,
        email: 'admin@smartbooks.io',
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'admin@smartbooks.io',
      password: hashedPassword,
      name: '系统管理员',
      role: 'ADMIN',
    },
  });

  console.log('创建管理员:', admin.email);

  // 创建示例公司
  const company = await prisma.company.upsert({
    where: { id: 'demo-company' },
    update: {},
    create: {
      id: 'demo-company',
      tenantId: tenant.id,
      name: '智慧记账演示公司',
      shortName: '智慧记账',
      fiscalYearStart: 1,
      baseCurrency: 'CNY',
    },
  });

  console.log('创建公司:', company.name);

  // 关联用户和公司
  await prisma.companyUser.upsert({
    where: {
      companyId_userId: {
        companyId: company.id,
        userId: admin.id,
      },
    },
    update: {},
    create: {
      companyId: company.id,
      userId: admin.id,
      role: 'OWNER',
    },
  });

  // 更新用户当前公司
  await prisma.user.update({
    where: { id: admin.id },
    data: { currentCompanyId: company.id },
  });

  // 创建当前年度会计期间
  const currentYear = new Date().getFullYear();
  for (let month = 1; month <= 12; month++) {
    const startDate = new Date(currentYear, month - 1, 1);
    const endDate = new Date(currentYear, month, 0);

    await prisma.period.upsert({
      where: {
        companyId_year_month: {
          companyId: company.id,
          year: currentYear,
          month,
        },
      },
      update: {},
      create: {
        companyId: company.id,
        year: currentYear,
        month,
        startDate,
        endDate,
        status: 'OPEN',
      },
    });
  }

  console.log(`创建 ${currentYear} 年会计期间`);

  console.log('数据初始化完成！');
  console.log('');
  console.log('默认登录账号:');
  console.log('  邮箱: admin@smartbooks.io');
  console.log('  密码: admin123');
}

main()
  .catch((e) => {
    console.error('初始化失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
