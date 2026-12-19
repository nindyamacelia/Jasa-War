import type { PayloadRequest } from "payload";

const allowedEmails = new Set([
  "nindya.nova25@mhs.uinjkt.ac.id",
  "nindyanv06@gmail.com",
]);

export const isAllowedAdminUser = (
  user: { collection?: string; email?: string | null } | null | undefined,
) =>
  user?.collection === "admins" &&
  allowedEmails.has(user.email?.trim().toLowerCase() ?? "");

export const cmsAdminOnly = ({ req }: { req: PayloadRequest }) =>
  isAllowedAdminUser(req.user);

export const privateCmsCollection = {
  read: cmsAdminOnly,
  create: cmsAdminOnly,
  update: cmsAdminOnly,
  delete: cmsAdminOnly,
};
