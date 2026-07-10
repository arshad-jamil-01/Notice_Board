import prisma from "@/lib/prisma";
import { validateNotice } from "@/lib/validateNotice";

export default async function handler(req, res) {
  if (req.method === "GET") {
    return handleGet(req, res);
  }
  if (req.method === "POST") {
    return handlePost(req, res);
  }
  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ error: `Method ${req.method} not allowed.` });
}

async function handleGet(req, res) {
  try {
    // Urgent-first ordering happens here, in the database query itself.
    // Priority enum is declared [Urgent, Normal] in schema.prisma, so
    // ascending order already puts every Urgent notice above every Normal
    // one. Within each priority group, newest publishDate first.
    const notices = await prisma.notice.findMany({
      orderBy: [{ priority: "asc" }, { publishDate: "desc" }],
    });
    return res.status(200).json(notices);
  } catch (err) {
    console.error("GET /api/notices failed:", err);
    return res.status(500).json({ error: "Could not load notices." });
  }
}

async function handlePost(req, res) {
  const { errors, data } = validateNotice(req.body ?? {});

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const notice = await prisma.notice.create({ data });
    return res.status(201).json(notice);
  } catch (err) {
    console.error("POST /api/notices failed:", err);
    return res.status(500).json({ error: "Could not create notice." });
  }
}
