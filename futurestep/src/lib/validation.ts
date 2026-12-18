import { z } from "zod";

export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Counselling",
  "Shortlisted",
  "Applied",
  "Enrolled",
  "Closed",
  "Lost",
] as const;

export const LEAD_PRIORITIES = ["Low", "Medium", "High", "Urgent"] as const;
export const ADMIN_ROLES = ["super_admin", "counsellor", "content_editor"] as const;

export const loginSchema = z.object({
  username: z.string().trim().min(2, "Username is required.").max(64),
  password: z.string().min(1, "Password is required.").max(200),
});

export const leadPatchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(LEAD_STATUSES).optional(),
  lostReason: z.string().trim().max(300).optional(),
  assignedTo: z.string().trim().max(64).optional(),
  priority: z.enum(LEAD_PRIORITIES).optional(),
  tags: z.array(z.string().trim().max(40)).max(20).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export const leadCreateSchema = z.object({
  type: z.enum(["student", "partner"]).default("student"),
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  phone: z.string().trim().min(7, "Valid phone number is required.").max(24),
  email: z.string().trim().email("Invalid email address.").or(z.literal("")).default(""),
  course: z.string().trim().max(120).default(""),
  college: z.string().trim().max(200).default(""),
  city: z.string().trim().max(100).default(""),
  state: z.string().trim().max(100).default(""),
  marks: z.string().trim().max(20).default(""),
  organisation: z.string().trim().max(160).default(""),
  partnerType: z.string().trim().max(100).default(""),
  experience: z.string().trim().max(20).default(""),
  message: z.string().trim().max(2000).default(""),
  priority: z.enum(LEAD_PRIORITIES).default("Medium"),
  assignedTo: z.string().trim().max(64).default(""),
  consent: z.boolean().default(true),
});

export const leadNoteSchema = z.object({
  leadId: z.string().min(1),
  note: z.string().trim().min(1, "Note cannot be empty.").max(2000),
});

export const leadFollowupSchema = z.object({
  leadId: z.string().min(1),
  dueAt: z.string().min(4, "Due date is required."),
  note: z.string().trim().max(500).default(""),
});

export const leadFollowupToggleSchema = z.object({
  id: z.string().min(1),
  done: z.boolean(),
});

export const bulkLeadSchema = z.object({
  ids: z.array(z.string().min(1)).min(1, "Select at least one lead."),
  action: z.enum(["status", "assign", "delete"]),
  status: z.enum(LEAD_STATUSES).optional(),
  assignedTo: z.string().trim().max(64).optional(),
});

export const collegeUpsertSchema = z.object({
  id: z.string().optional(),
  bucketKey: z.string().min(1),
  name: z.string().trim().min(2, "College name is required.").max(220),
  city: z.string().trim().min(1, "City is required.").max(120),
  state: z.string().trim().min(1).max(120).default("Tamil Nadu"),
  type: z.string().trim().min(1).max(80).default("Private"),
  category: z.string().trim().max(140).default(""),
  counselling: z.string().trim().max(200).default(""),
  fees: z.string().trim().max(160).default(""),
  feePdfUrl: z.string().trim().max(500).default(""),
  logo: z.string().trim().max(500).default(""),
  photo: z.string().trim().max(500).default(""),
  note: z.string().trim().max(3000).default(""),
  active: z.boolean().default(true),
  programmes: z.array(z.string().trim().min(1).max(160)).max(120).default([]),
});

export const courseCreateSchema = z.object({
  slug: z.string().trim().max(120).optional(),
  name: z.string().trim().min(2, "Course name is required.").max(120),
  category: z.string().trim().min(2, "Category is required.").max(120),
  duration: z.string().trim().max(120).default("3 to 4 Years"),
  eligibility: z.string().trim().max(300).default("10+2 or equivalent"),
  entrance: z.string().trim().max(300).default("Merit / Entrance Counselling"),
  summary: z.string().trim().max(1000).default(""),
  "sub-programmes": z.array(z.string().trim().min(1).max(160)).max(100).default([]),
});

export const coursePatchSchema = z.object({
  slug: z.string().min(1),
  name: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(2).max(120).optional(),
  duration: z.string().trim().max(120).optional(),
  eligibility: z.string().trim().max(300).optional(),
  entrance: z.string().trim().max(300).optional(),
  summary: z.string().trim().max(1000).optional(),
  "sub-programmes": z.array(z.string().trim().min(1).max(160)).max(100).optional(),
});

export const blogUpsertSchema = z.object({
  slug: z.string().trim().max(160).optional(),
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(220),
  category: z.string().trim().min(1).max(80).default("Admissions"),
  date: z.string().trim().max(80).default(""),
  excerpt: z.string().trim().min(5, "Excerpt is required.").max(600),
  body: z.string().trim().min(10, "Article body is required.").max(40000),
  coverImage: z.string().trim().max(500).default(""),
  status: z.enum(["draft", "published"]).default("published"),
  publishedAt: z.string().trim().max(80).optional(),
});

export const settingsPatchSchema = z.object({
  brand: z.string().trim().min(2).max(160).optional(),
  logoUrl: z.string().trim().max(500).optional(),
  emblemUrl: z.string().trim().max(500).optional(),
  aboutVideoUrl: z.string().trim().max(500).optional(),
  abroadCommonFeePdfUrl: z.string().trim().max(500).optional(),
  courseFeePdfs: z.record(z.string(), z.string().trim().max(500)).optional(),
  homeBanners: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(80),
        title: z.string().trim().max(160).optional().default(""),
        subtitle: z.string().trim().max(300).optional().default(""),
        imageUrl: z.string().trim().min(1).max(500),
        href: z.string().trim().max(400).optional().default(""),
      }),
    )
    .max(20)
    .optional(),
  branches: z
    .array(
      z.object({
        id: z.string().trim().max(80).optional(),
        city: z.string().trim().min(1, "City is required.").max(80),
        label: z.string().trim().max(40).optional().default("Branch"),
        address: z.string().trim().min(1, "Address is required.").max(300),
        phone: z.string().trim().max(40).optional().default(""),
      }),
    )
    .max(30)
    .optional(),
  contact: z
    .object({
      phone: z.string().trim().max(40).optional(),
      email: z.string().trim().max(140).optional(),
      whatsapp: z.string().trim().max(40).optional(),
      instagram: z.string().trim().max(300).optional(),
      facebook: z.string().trim().max(300).optional(),
      website: z.string().trim().max(300).optional(),
      address: z.string().trim().max(500).optional(),
    })
    .optional(),
});

export const adminUserCreateSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .regex(/^[a-zA-Z0-9_.-]+$/, "Username can only contain letters, numbers, ., _, and -."),
  name: z.string().trim().min(2).max(100),
  role: z.enum(ADMIN_ROLES),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

export const adminUserPatchSchema = z.object({
  id: z.string().min(1),
  role: z.enum(ADMIN_ROLES).optional(),
  active: z.boolean().optional(),
  newPassword: z.string().min(8).max(128).optional(),
  name: z.string().trim().min(2).max(100).optional(),
});

export const changeOwnPasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "New password must be at least 8 characters.").max(128),
});
