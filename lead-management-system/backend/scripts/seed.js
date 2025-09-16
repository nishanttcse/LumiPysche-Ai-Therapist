const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const sampleLeads = [
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+1-555-0123',
    company: 'Tech Solutions Inc',
    city: 'San Francisco',
    state: 'CA',
    source: 'website',
    status: 'new',
    score: 75,
    leadValue: 5000.00,
    isQualified: true,
    lastActivityAt: new Date('2024-01-15')
  },
  {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@marketing.com',
    phone: '+1-555-0124',
    company: 'Marketing Pro',
    city: 'New York',
    state: 'NY',
    source: 'facebook_ads',
    status: 'contacted',
    score: 85,
    leadValue: 7500.00,
    isQualified: true,
    lastActivityAt: new Date('2024-01-20')
  },
  {
    firstName: 'Mike',
    lastName: 'Johnson',
    email: 'mike.j@startup.io',
    phone: '+1-555-0125',
    company: 'Startup Innovations',
    city: 'Austin',
    state: 'TX',
    source: 'google_ads',
    status: 'qualified',
    score: 90,
    leadValue: 12000.00,
    isQualified: true,
    lastActivityAt: new Date('2024-01-22')
  },
  {
    firstName: 'Sarah',
    lastName: 'Wilson',
    email: 'sarah.wilson@corporate.com',
    phone: '+1-555-0126',
    company: 'Corporate Solutions',
    city: 'Chicago',
    state: 'IL',
    source: 'referral',
    status: 'won',
    score: 95,
    leadValue: 25000.00,
    isQualified: true,
    lastActivityAt: new Date('2024-01-25')
  },
  {
    firstName: 'David',
    lastName: 'Brown',
    email: 'david.brown@smallbiz.net',
    phone: '+1-555-0127',
    company: 'Small Business Co',
    city: 'Denver',
    state: 'CO',
    source: 'events',
    status: 'lost',
    score: 40,
    leadValue: 2000.00,
    isQualified: false,
    lastActivityAt: new Date('2024-01-10')
  },
  {
    firstName: 'Lisa',
    lastName: 'Anderson',
    email: 'lisa.anderson@enterprise.org',
    phone: '+1-555-0128',
    company: 'Enterprise Corp',
    city: 'Seattle',
    state: 'WA',
    source: 'website',
    status: 'contacted',
    score: 80,
    leadValue: 15000.00,
    isQualified: true,
    lastActivityAt: new Date('2024-01-18')
  },
  {
    firstName: 'Robert',
    lastName: 'Davis',
    email: 'robert.davis@consulting.biz',
    phone: '+1-555-0129',
    company: 'Davis Consulting',
    city: 'Boston',
    state: 'MA',
    source: 'other',
    status: 'new',
    score: 60,
    leadValue: 8000.00,
    isQualified: false,
    lastActivityAt: null
  },
  {
    firstName: 'Emily',
    lastName: 'Garcia',
    email: 'emily.garcia@agency.com',
    phone: '+1-555-0130',
    company: 'Creative Agency',
    city: 'Los Angeles',
    state: 'CA',
    source: 'google_ads',
    status: 'qualified',
    score: 88,
    leadValue: 18000.00,
    isQualified: true,
    lastActivityAt: new Date('2024-01-21')
  },
  {
    firstName: 'Chris',
    lastName: 'Martinez',
    email: 'chris.martinez@retail.shop',
    phone: '+1-555-0131',
    company: 'Retail Solutions',
    city: 'Miami',
    state: 'FL',
    source: 'facebook_ads',
    status: 'contacted',
    score: 70,
    leadValue: 6500.00,
    isQualified: true,
    lastActivityAt: new Date('2024-01-19')
  },
  {
    firstName: 'Amanda',
    lastName: 'Taylor',
    email: 'amanda.taylor@nonprofit.org',
    phone: '+1-555-0132',
    company: 'Community Nonprofit',
    city: 'Portland',
    state: 'OR',
    source: 'referral',
    status: 'new',
    score: 45,
    leadValue: 3000.00,
    isQualified: false,
    lastActivityAt: new Date('2024-01-12')
  }
];

async function main() {
  console.log('Starting database seed...');

  try {
    // Create demo user
    const hashedPassword = await bcrypt.hash('demo123', 12);
    
    const demoUser = await prisma.user.upsert({
      where: { email: 'demo@leadmanagement.com' },
      update: {},
      create: {
        email: 'demo@leadmanagement.com',
        password: hashedPassword,
        firstName: 'Demo',
        lastName: 'User'
      }
    });

    console.log('Created demo user:', demoUser.email);

    // Create sample leads
    for (const leadData of sampleLeads) {
      try {
        await prisma.lead.upsert({
          where: { email: leadData.email },
          update: leadData,
          create: leadData
        });
        console.log(`Created/updated lead: ${leadData.firstName} ${leadData.lastName}`);
      } catch (error) {
        console.error(`Error creating lead ${leadData.email}:`, error.message);
      }
    }

    console.log('Database seeding completed successfully!');
    
    console.log('\\n=== Demo Credentials ===');
    console.log('Email: demo@leadmanagement.com');
    console.log('Password: demo123');
    console.log('========================\\n');

  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });