import prisma from "@/lib/prisma";
import { validateNotice } from "@/lib/validateNotice";

export default async function handler(req, res) {
  const { id } = req.query;
  const noticeId = Number(id);

  if (!Number.isInteger(noticeId) || noticeId <= 0) {
    return res.status(400).json({ error: "Invalid notice id." });
  }

  if (req.method === "GET") {
    return handleGet(req, res, noticeId);
  }
  if (req.method === "PUT") {
    return handlePut(req, res, noticeId);
  }
  if (req.method === "DELETE") {
    return handleDelete(req, res, noticeId);
  }
  res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
  return res.status(405).json({ error: `Method ${req.method} not allowed.` });
}

async function handleGet(req, res, noticeId) {
  try {
    const notice = await prisma.notice.findUnique({ where: { id: noticeId } });
    if (!notice) {
      return res.status(404).json({ error: "Notice not found." });
    }
    return res.status(200).json(notice);
  } catch (err) {
    console.error(`GET /api/notices/${noticeId} failed:`, err);
    return res.status(500).json({ error: "Could not load notice." });
  }
}

async function handlePut(req, res, noticeId) {
  const { errors, data } = validateNotice(req.body ?? {});

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const existing = await prisma.notice.findUnique({ where: { id: noticeId } });
    if (!existing) {
      return res.status(404).json({ error: "Notice not found." });
    }

    const updated = await prisma.notice.update({
      where: { id: noticeId },
      data,
    });
    return res.status(200).json(updated);
  } catch (err) {
    console.error(`PUT /api/notices/${noticeId} failed:`, err);
    return res.status(500).json({ error: "Could not update notice." });
  }
}

async function handleDelete(req, res, noticeId) {
  try {
    const existing = await prisma.notice.findUnique({ where: { id: noticeId } });
    if (!existing) {
      return res.status(404).json({ error: "Notice not found." });
    }

    await prisma.notice.delete({ where: { id: noticeId } });
    return res.status(204).end();
  } catch (err) {
    console.error(`DELETE /api/notices/${noticeId} failed:`, err);
    return res.status(500).json({ error: "Could not delete notice." });
  }
}
