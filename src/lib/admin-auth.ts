/**
 * Admin Authentication Service
 */

import { prisma } from './prisma';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  fullName: string | null;
  role: string;
  isActive: boolean;
  lastLogin: Date | null;
}

/**
 * Hash password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

/**
 * Verify password against hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generate secure session token
 */
function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Create admin user
 */
export async function createAdmin(
  username: string,
  email: string,
  password: string,
  fullName?: string
): Promise<AdminUser> {
  const passwordHash = await hashPassword(password);
  
  const admin = await prisma.admin.create({
    data: {
      username,
      email,
      passwordHash,
      fullName,
    },
  });
  
  return {
    id: admin.id,
    username: admin.username,
    email: admin.email,
    fullName: admin.fullName,
    role: admin.role,
    isActive: admin.isActive,
    lastLogin: admin.lastLogin,
  };
}

/**
 * Authenticate admin and create session
 */
export async function loginAdmin(
  username: string,
  password: string,
  ipAddress?: string,
  userAgent?: string
): Promise<{ admin: AdminUser; token: string } | null> {
  const admin = await prisma.admin.findUnique({
    where: { username },
  });
  
  if (!admin || !admin.isActive) {
    return null;
  }
  
  const isValid = await verifyPassword(password, admin.passwordHash);
  if (!isValid) {
    return null;
  }
  
  // Update last login
  await prisma.admin.update({
    where: { id: admin.id },
    data: { lastLogin: new Date() },
  });
  
  // Create session
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION);
  
  await prisma.adminSession.create({
    data: {
      adminId: admin.id,
      token,
      ipAddress,
      userAgent,
      expiresAt,
    },
  });
  
  return {
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      fullName: admin.fullName,
      role: admin.role,
      isActive: admin.isActive,
      lastLogin: admin.lastLogin,
    },
    token,
  };
}

/**
 * Verify session token and get admin
 */
export async function verifyAdminSession(token: string): Promise<AdminUser | null> {
  const session = await prisma.adminSession.findUnique({
    where: { token },
    include: { admin: true },
  });
  
  if (!session || session.expiresAt < new Date() || !session.admin.isActive) {
    return null;
  }
  
  return {
    id: session.admin.id,
    username: session.admin.username,
    email: session.admin.email,
    fullName: session.admin.fullName,
    role: session.admin.role,
    isActive: session.admin.isActive,
    lastLogin: session.admin.lastLogin,
  };
}

/**
 * Logout admin (delete session)
 */
export async function logoutAdmin(token: string): Promise<boolean> {
  const result = await prisma.adminSession.delete({
    where: { token },
  });
  
  return !!result;
}

/**
 * Clean up expired sessions
 */
export async function cleanupExpiredSessions(): Promise<number> {
  const result = await prisma.adminSession.deleteMany({
    where: {
      expiresAt: {
        lt: new Date(),
      },
    },
  });
  
  return result.count;
}

/**
 * Get admin by ID
 */
export async function getAdminById(id: string): Promise<AdminUser | null> {
  const admin = await prisma.admin.findUnique({
    where: { id },
  });
  
  if (!admin) {
    return null;
  }
  
  return {
    id: admin.id,
    username: admin.username,
    email: admin.email,
    fullName: admin.fullName,
    role: admin.role,
    isActive: admin.isActive,
    lastLogin: admin.lastLogin,
  };
}

/**
 * Update admin password
 */
export async function updateAdminPassword(
  adminId: string,
  newPassword: string
): Promise<boolean> {
  const passwordHash = await hashPassword(newPassword);
  
  await prisma.admin.update({
    where: { id: adminId },
    data: { passwordHash },
  });
  
  return true;
}

/**
 * List all admins
 */
export async function listAdmins(): Promise<AdminUser[]> {
  const admins = await prisma.admin.findMany({
    orderBy: { createdAt: 'desc' },
  });
  
  return admins.map(admin => ({
    id: admin.id,
    username: admin.username,
    email: admin.email,
    fullName: admin.fullName,
    role: admin.role,
    isActive: admin.isActive,
    lastLogin: admin.lastLogin,
  }));
}

/**
 * Deactivate admin
 */
export async function deactivateAdmin(adminId: string): Promise<boolean> {
  await prisma.admin.update({
    where: { id: adminId },
    data: { isActive: false },
  });
  
  // Delete all sessions
  await prisma.adminSession.deleteMany({
    where: { adminId },
  });
  
  return true;
}

