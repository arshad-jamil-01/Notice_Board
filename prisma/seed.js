const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  await prisma.notice.createMany({
    data: [
      {
        title: "Mid-semester exam schedule released",
        body: "The mid-semester examination timetable for all departments has been published. Please check your department portal for your specific slot and report to the exam hall 15 minutes early.",
        category: "Exam",
        priority: "Urgent",
        publishDate: new Date(),
      },
      {
        title: "Annual tech fest - registrations open",
        body: "Registrations for this year's tech fest are now open. Events include coding contests, robotics, and a 24-hour hackathon. Register through the student portal before the deadline.",
        category: "Event",
        priority: "Normal",
        publishDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
      },
      {
        title: "Library hours extended for finals week",
        body: "The central library will remain open until midnight throughout finals week. Please carry your ID card for after-hours entry.",
        category: "General",
        priority: "Normal",
        publishDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
      },
    ],
  });
}

main()
  .then(async () => {
    console.log("Seed data created.");
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
