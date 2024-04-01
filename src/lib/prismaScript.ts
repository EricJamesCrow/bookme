/** @format */

// scripts/analyzeColors.ts

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  await prisma.eventType.updateMany({
    where: {
      color: "VIOLET", // The color you want to change
    },
    data: {
      color: "#7A5AF8", // The new color value
    },
  });

  console.log("Migration completed successfully.");
}

main()
  .catch((e) => {
    console.error("Error during migration", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
