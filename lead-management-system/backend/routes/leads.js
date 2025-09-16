const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticateToken);

// Helper function to build Prisma where clause from query parameters
const buildWhereClause = (query) => {
  const where = {};

  // String filters (email, company, city)
  ['email', 'company', 'city'].forEach(field => {
    if (query[field]) {
      where[field] = { equals: query[field], mode: 'insensitive' };
    }
    if (query[`${field}_contains`]) {
      where[field] = { contains: query[`${field}_contains`], mode: 'insensitive' };
    }
  });

  // Enum filters (status, source)
  ['status', 'source'].forEach(field => {
    if (query[field]) {
      if (query[field].includes(',')) {
        where[field] = { in: query[field].split(',') };
      } else {
        where[field] = query[field];
      }
    }
  });

  // Number filters (score, leadValue)
  ['score', 'leadValue'].forEach(field => {
    const dbField = field === 'leadValue' ? 'leadValue' : field;
    
    if (query[field]) {
      where[dbField] = parseInt(query[field]);
    }
    if (query[`${field}_gt`]) {
      where[dbField] = { ...where[dbField], gt: parseFloat(query[`${field}_gt`]) };
    }
    if (query[`${field}_lt`]) {
      where[dbField] = { ...where[dbField], lt: parseFloat(query[`${field}_lt`]) };
    }
    if (query[`${field}_between`]) {
      const [min, max] = query[`${field}_between`].split(',').map(parseFloat);
      where[dbField] = { ...where[dbField], gte: min, lte: max };
    }
  });

  // Date filters (createdAt, lastActivityAt)
  const dateFields = [
    { query: 'created', db: 'createdAt' },
    { query: 'last_activity', db: 'lastActivityAt' }
  ];

  dateFields.forEach(({ query: queryField, db: dbField }) => {
    if (query[`${queryField}_on`]) {
      const date = new Date(query[`${queryField}_on`]);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      where[dbField] = { gte: date, lt: nextDay };
    }
    if (query[`${queryField}_before`]) {
      where[dbField] = { ...where[dbField], lt: new Date(query[`${queryField}_before`]) };
    }
    if (query[`${queryField}_after`]) {
      where[dbField] = { ...where[dbField], gt: new Date(query[`${queryField}_after`]) };
    }
    if (query[`${queryField}_between`]) {
      const [start, end] = query[`${queryField}_between`].split(',');
      where[dbField] = { 
        ...where[dbField], 
        gte: new Date(start), 
        lte: new Date(end) 
      };
    }
  });

  // Boolean filter (isQualified)
  if (query.is_qualified !== undefined) {
    where.isQualified = query.is_qualified === 'true';
  }

  return where;
};

// Validation helper
const validateLeadData = (data) => {
  const errors = [];
  
  if (!data.firstName?.trim()) errors.push('firstName is required');
  if (!data.lastName?.trim()) errors.push('lastName is required');
  if (!data.email?.trim()) errors.push('email is required');
  if (!data.phone?.trim()) errors.push('phone is required');
  if (!data.company?.trim()) errors.push('company is required');
  if (!data.city?.trim()) errors.push('city is required');
  if (!data.state?.trim()) errors.push('state is required');
  
  if (!['website', 'facebook_ads', 'google_ads', 'referral', 'events', 'other'].includes(data.source)) {
    errors.push('source must be one of: website, facebook_ads, google_ads, referral, events, other');
  }
  
  if (!['new', 'contacted', 'qualified', 'lost', 'won'].includes(data.status)) {
    errors.push('status must be one of: new, contacted, qualified, lost, won');
  }
  
  if (data.score !== undefined && (isNaN(data.score) || data.score < 0 || data.score > 100)) {
    errors.push('score must be a number between 0 and 100');
  }
  
  if (data.leadValue !== undefined && (isNaN(data.leadValue) || data.leadValue < 0)) {
    errors.push('leadValue must be a positive number');
  }

  // Email format validation
  if (data.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      errors.push('Please provide a valid email address');
    }
  }
  
  return errors;
};

// GET /api/leads - List leads with pagination and filters
router.get('/', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const where = buildWhereClause(req.query);

    // Get total count
    const total = await prisma.lead.count({ where });

    // Get leads with pagination
    const leads = await prisma.lead.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' }
    });

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      data: leads,
      page,
      limit,
      total,
      totalPages
    });

  } catch (error) {
    console.error('List leads error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch leads'
    });
  }
});

// GET /api/leads/:id - Get single lead
router.get('/:id', async (req, res) => {
  try {
    const leadId = parseInt(req.params.id);

    if (isNaN(leadId)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Invalid lead ID'
      });
    }

    const lead = await prisma.lead.findUnique({
      where: { id: leadId }
    });

    if (!lead) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Lead not found'
      });
    }

    res.status(200).json(lead);

  } catch (error) {
    console.error('Get lead error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch lead'
    });
  }
});

// POST /api/leads - Create new lead
router.post('/', async (req, res) => {
  try {
    const leadData = req.body;

    // Validation
    const errors = validateLeadData(leadData);
    if (errors.length > 0) {
      return res.status(400).json({
        error: 'Validation Error',
        message: errors.join(', ')
      });
    }

    // Check for duplicate email
    const existingLead = await prisma.lead.findUnique({
      where: { email: leadData.email.toLowerCase() }
    });

    if (existingLead) {
      return res.status(400).json({
        error: 'Duplicate Lead',
        message: 'Lead with this email already exists'
      });
    }

    const lead = await prisma.lead.create({
      data: {
        firstName: leadData.firstName.trim(),
        lastName: leadData.lastName.trim(),
        email: leadData.email.toLowerCase().trim(),
        phone: leadData.phone.trim(),
        company: leadData.company.trim(),
        city: leadData.city.trim(),
        state: leadData.state.trim(),
        source: leadData.source,
        status: leadData.status,
        score: leadData.score || 0,
        leadValue: leadData.leadValue || 0,
        lastActivityAt: leadData.lastActivityAt ? new Date(leadData.lastActivityAt) : null,
        isQualified: leadData.isQualified || false
      }
    });

    res.status(201).json(lead);

  } catch (error) {
    console.error('Create lead error:', error);
    
    if (error.code === 'P2002') {
      return res.status(400).json({
        error: 'Duplicate Lead',
        message: 'Lead with this email already exists'
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create lead'
    });
  }
});

// PUT /api/leads/:id - Update lead
router.put('/:id', async (req, res) => {
  try {
    const leadId = parseInt(req.params.id);
    const leadData = req.body;

    if (isNaN(leadId)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Invalid lead ID'
      });
    }

    // Check if lead exists
    const existingLead = await prisma.lead.findUnique({
      where: { id: leadId }
    });

    if (!existingLead) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Lead not found'
      });
    }

    // Validation
    const errors = validateLeadData(leadData);
    if (errors.length > 0) {
      return res.status(400).json({
        error: 'Validation Error',
        message: errors.join(', ')
      });
    }

    // Check for duplicate email (excluding current lead)
    if (leadData.email && leadData.email.toLowerCase() !== existingLead.email) {
      const duplicateLead = await prisma.lead.findUnique({
        where: { email: leadData.email.toLowerCase() }
      });

      if (duplicateLead) {
        return res.status(400).json({
          error: 'Duplicate Lead',
          message: 'Lead with this email already exists'
        });
      }
    }

    const updatedLead = await prisma.lead.update({
      where: { id: leadId },
      data: {
        firstName: leadData.firstName.trim(),
        lastName: leadData.lastName.trim(),
        email: leadData.email.toLowerCase().trim(),
        phone: leadData.phone.trim(),
        company: leadData.company.trim(),
        city: leadData.city.trim(),
        state: leadData.state.trim(),
        source: leadData.source,
        status: leadData.status,
        score: leadData.score || 0,
        leadValue: leadData.leadValue || 0,
        lastActivityAt: leadData.lastActivityAt ? new Date(leadData.lastActivityAt) : null,
        isQualified: leadData.isQualified || false
      }
    });

    res.status(200).json(updatedLead);

  } catch (error) {
    console.error('Update lead error:', error);
    
    if (error.code === 'P2002') {
      return res.status(400).json({
        error: 'Duplicate Lead',
        message: 'Lead with this email already exists'
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update lead'
    });
  }
});

// DELETE /api/leads/:id - Delete lead
router.delete('/:id', async (req, res) => {
  try {
    const leadId = parseInt(req.params.id);

    if (isNaN(leadId)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Invalid lead ID'
      });
    }

    // Check if lead exists
    const existingLead = await prisma.lead.findUnique({
      where: { id: leadId }
    });

    if (!existingLead) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Lead not found'
      });
    }

    await prisma.lead.delete({
      where: { id: leadId }
    });

    res.status(204).send();

  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to delete lead'
    });
  }
});

module.exports = router;