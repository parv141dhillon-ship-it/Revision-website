import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const pw = await bcrypt.hash("password123", 10);

  const educator = await prisma.user.upsert({
    where: { email: "ada@example.com" },
    update: {},
    create: {
      email: "ada@example.com",
      name: "Ada Lovelace",
      password: pw,
      role: "EDUCATOR",
      bio: "Maths and computing educator.",
    },
  });

  const student = await prisma.user.upsert({
    where: { email: "sam@example.com" },
    update: {},
    create: {
      email: "sam@example.com",
      name: "Sam Student",
      password: pw,
      role: "STUDENT",
    },
  });

  const resources = [
    {
      title: "Quadratic Equations — Complete Notes",
      description: "Clear, worked-example notes covering factoring, the quadratic formula, discriminants, and applications.",
      subject: "Mathematics",
      level: "GCSE",
      type: "notes",
      tags: "algebra, quadratics, formula",
      body: "A quadratic takes the form ax^2 + bx + c = 0…",
    },
    {
      title: "Forces and Motion Worksheet",
      description: "Practice problems covering Newton's laws, free-body diagrams, and kinematic equations with full solutions.",
      subject: "Physics",
      level: "A-Level",
      type: "worksheet",
      tags: "mechanics, forces, newton",
      body: "Problem 1: A block of mass 2 kg slides down a frictionless incline…",
    },
    {
      title: "Cell Biology Past Paper Pack",
      description: "A curated set of past paper questions on cell structure, membranes, and transport, with mark schemes.",
      subject: "Biology",
      level: "A-Level",
      type: "pastpaper",
      tags: "cells, membranes, transport",
      url: "https://example.com/cell-biology-pack",
    },
    {
      title: "Shakespeare: Macbeth Revision Flashcards",
      description: "50 flashcards covering characters, themes, key quotes, and contextual notes.",
      subject: "English",
      level: "GCSE",
      type: "flashcards",
      tags: "shakespeare, macbeth, quotes",
      body: "Theme: Ambition — 'Vaulting ambition which o'erleaps itself'…",
    },
    {
      title: "Introduction to Big-O Notation",
      description: "A gentle walkthrough of algorithmic complexity with examples in pseudocode.",
      subject: "Computer Science",
      level: "A-Level",
      type: "notes",
      tags: "algorithms, complexity, bigo",
      body: "Big-O describes how an algorithm scales as input size grows…",
    },
    {
      title: "Organic Chemistry: Functional Groups Map",
      description: "A visual cheatsheet summarising the major functional groups and their reactions.",
      subject: "Chemistry",
      level: "A-Level",
      type: "notes",
      tags: "organic, functional-groups, reactions",
      url: "https://example.com/organic-map",
    },
  ];

  for (const r of resources) {
    const existing = await prisma.resource.findFirst({ where: { title: r.title } });
    if (existing) continue;
    const created = await prisma.resource.create({
      data: { ...r, uploaderId: educator.id },
    });
    await prisma.review.create({
      data: {
        resourceId: created.id,
        userId: student.id,
        rating: 4 + Math.round(Math.random()),
        comment: "Really helpful, thanks!",
      },
    });
  }

  console.log("Seeded with users:");
  console.log(" educator: ada@example.com / password123");
  console.log(" student : sam@example.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
