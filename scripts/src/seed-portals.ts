import { db, schoolsTable, studentsTable, staffTable, studentAccountsTable, subjectsTable, parentsTable, studentParentsTable, academicYearsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import bcrypt from "bcrypt";

const CLASSES = [
  "Grade 1", "Grade 2", "Grade 3", "Grade 4",
  "Grade 5", "Grade 6", "Grade 7", "Grade 8",
];

const KENYAN_NAMES = [
  "Amina Wanjiku", "Brian Kamau", "Cynthia Akinyi", "David Njoroge", "Elizabeth Otieno",
  "Francis Mwangi", "Grace Chebet", "Henry Odhiambo", "Isabella Ndung'u", "James Kariuki",
  "Karin Mutua", "Lilian Adhiambo", "Michael Gitahi", "Nancy Wairimu", "Oscar Maina",
  "Patricia Moraa", "Quincy Omollo", "Rachel Njeri", "Samuel Kirwa", "Teresa Auma",
  "Uwais Baraza", "Vera Musyoka", "Walter Ndungu", "Xenia Owino", "Yasmin Chege",
  "Zachary Ngetich", "Abigael Rotich", "Bernard Simiyu", "Caroline Kerubo", "Dennis Kiplimo",
  "Esther Wambui", "Felix Onyango", "Gloria Chelimo", "Hassan Kamote", "Irene Nyambura",
  "Joel Tanui", "Kessy Abdi", "Lydia Mwenda", "Mark Okello", "Naomi Wameru",
  "Oliver Koech", "Purity Chepkemoi", "Rashid Ahmed", "Sharon Muli", "Timothy Keter",
  "Usha Patel", "Viola Nekesa", "William Ruto", "Xolani Ochieng", "Yusuf Abdalla",
  "Zainab Mohamed", "Alice Wanjala", "Ben Cheruiyot", "Charity Ndeto", "Derek Ouma",
  "Emily Wekesa", "Fred Kibiwott", "Harriet Anyango", "Ian Sang", "Joyce Mukiri",
  "Kevin Kipchoge", "Lucy Awino", "Martin Ngotho", "Nina Kiptoo", "Paul Mbugua",
  "Queen Adhiambo", "Robert Mwas", "Sophia Nyambura", "Tom Kuria", "Uma Cherop",
  "Victor Oduor", "Winnie Chebet", "Xavier Mulwa", "Yvette Atieno", "Zephania Muema",
  "Aisha Mwangi", "Collins Opiyo", "Diana Chepkoech", "Emmanuel Ngugi", "Faith Korir",
  "George Ochieng", "Hilda Muthoni", "Isaac Maritim", "Janet Achieng", "Kelvin Mutai",
  "Linda Wangechi", "Moses Kiplangat", "Nora Chepkurui", "Patience Auma", "Rodgers Ng'ang'a",
  "Stella Kimani", "Trevor Omondi", "Ursula Cheptoo", "Vincent Ndegwa", "Wendy Chesang",
  "Xavier Ochieng", "Yolande Muthii", "Ahmed Hassan", "Bertha Achieng", "Cyprian Kosgei",
  "Doreen Chelagat", "Edwin Ambani", "Fatuma Baraza", "Gideon Sang", "Hanna Kamau",
  "Ivan Ogot", "Judith Ronoh", "Kobus Kiprotich", "Leah Cheptanui", "Maureen Njoki",
  "Nathan Ochieng", "Olivia Chebet", "Philip Waweru", "Rose Cheptoo", "Steve Karanja",
  "Tabitha Mwangi", "Umar Juma", "Vivian Cheruiyot", "Wellington Sigei", "Ximena Mwaka",
  "Yusra Abdirahman", "Zena Kisilu", "Aaron Rotich", "Betty Ndegwa", "Cleophas Nzomo",
];

const TEACHER_DATA = [
  { name: "Mr. James Waweru", email: "jwaweru@school.edu", subject: "Mathematics, Physics", employeeNumber: "T001" },
  { name: "Mrs. Sarah Akinyi", email: "sakinyi@school.edu", subject: "English, Literature", employeeNumber: "T002" },
  { name: "Mr. Peter Kamau", email: "pkamau@school.edu", subject: "Biology, Chemistry", employeeNumber: "T003" },
  { name: "Ms. Grace Muthoni", email: "gmuthoni@school.edu", subject: "Kiswahili, Social Studies", employeeNumber: "T004" },
  { name: "Mr. Daniel Otieno", email: "dotieno@school.edu", subject: "History, CRE", employeeNumber: "T005" },
  { name: "Mrs. Esther Chebet", email: "echebet@school.edu", subject: "Home Science, Art", employeeNumber: "T006" },
  { name: "Mr. Francis Omollo", email: "fomollo@school.edu", subject: "Geography, Agriculture", employeeNumber: "T007" },
  { name: "Ms. Mercy Ndungu", email: "mndungu@school.edu", subject: "Music, Physical Education", employeeNumber: "T008" },
  { name: "Mr. George Kiprop", email: "gkiprop@school.edu", subject: "Computer Studies, Mathematics", employeeNumber: "T009" },
  { name: "Mrs. Jane Wanjiku", email: "jwanjiku@school.edu", subject: "Science, Environmental Activities", employeeNumber: "T010" },
  { name: "Mr. Isaac Odhiambo", email: "iodhiambo@school.edu", subject: "Business Studies, Economics", employeeNumber: "T011" },
];

const SUBJECTS = [
  { name: "Mathematics", code: "MAT", category: "core" },
  { name: "English", code: "ENG", category: "core" },
  { name: "Kiswahili", code: "KIS", category: "core" },
  { name: "Science", code: "SCI", category: "core" },
  { name: "Social Studies", code: "SST", category: "core" },
  { name: "CRE/IRE", code: "CRE", category: "core" },
  { name: "Physical Education", code: "PE", category: "optional" },
  { name: "Art & Craft", code: "ART", category: "optional" },
  { name: "Music", code: "MUS", category: "optional" },
  { name: "Home Science", code: "HSC", category: "optional" },
  { name: "Agriculture", code: "AGR", category: "optional" },
  { name: "Computer Studies", code: "CST", category: "optional" },
  { name: "Business Studies", code: "BST", category: "optional" },
  { name: "Biology", code: "BIO", category: "core" },
  { name: "Chemistry", code: "CHE", category: "core" },
  { name: "Physics", code: "PHY", category: "core" },
  { name: "History", code: "HIS", category: "core" },
  { name: "Geography", code: "GEO", category: "core" },
];

async function main() {
  console.log("🌱 Starting portal seed...");

  // Get first school
  const [school] = await db.select().from(schoolsTable).limit(1);
  if (!school) {
    console.error("❌ No school found. Please register a school first.");
    process.exit(1);
  }
  console.log(`✅ Using school: ${school.name} (ID: ${school.id})`);

  // Seed subjects
  console.log("\n📚 Seeding subjects...");
  const existingSubjects = await db.select({ code: subjectsTable.code }).from(subjectsTable).where(eq(subjectsTable.schoolId, school.id));
  const existingCodes = new Set(existingSubjects.map((s) => s.code));

  for (const subject of SUBJECTS) {
    if (!existingCodes.has(subject.code)) {
      await db.insert(subjectsTable).values({ schoolId: school.id, ...subject });
      console.log(`  ✓ Added subject: ${subject.name}`);
    }
  }

  // Seed teachers
  console.log("\n👨‍🏫 Seeding 11 teachers...");
  const defaultPassword = await bcrypt.hash("Teacher@123", 10);
  const seededTeachers: Array<{ id: number; name: string; classes: string[] }> = [];

  for (let i = 0; i < TEACHER_DATA.length; i++) {
    const t = TEACHER_DATA[i];
    const existing = await db.select({ id: staffTable.id })
      .from(staffTable)
      .where(and(eq(staffTable.schoolId, school.id), eq(staffTable.email, t.email)));

    let teacherId: number;
    if (existing.length > 0) {
      teacherId = existing[0].id;
      console.log(`  ⏭ Teacher already exists: ${t.name}`);
    } else {
      const [inserted] = await db.insert(staffTable).values({
        schoolId: school.id,
        name: t.name,
        email: t.email,
        phone: `07${String(10000000 + i).slice(1)}`,
        role: "teacher",
        subject: t.subject,
        employeeNumber: t.employeeNumber,
        status: "active",
        passwordHash: defaultPassword,
      }).returning({ id: staffTable.id });
      teacherId = inserted.id;
      console.log(`  ✓ Added teacher: ${t.name} (${t.subject})`);
    }

    // Assign 1-2 classes per teacher (round-robin)
    const assignedClasses = [CLASSES[i % CLASSES.length]];
    if (i < 3) assignedClasses.push(CLASSES[(i + 4) % CLASSES.length]);
    seededTeachers.push({ id: teacherId, name: t.name, classes: assignedClasses });
  }

  // Update staff classes (add class field to subject)
  for (const teacher of seededTeachers) {
    await db.update(staffTable).set({ updatedAt: new Date() }).where(eq(staffTable.id, teacher.id));
  }

  // Seed 15 students per class
  console.log("\n🎓 Seeding 15 students per class...");
  let nameIndex = 0;
  const admPrefix = "ADM2024";
  let admCounter = 1;

  for (const cls of CLASSES) {
    const existing = await db.select({ id: studentsTable.id })
      .from(studentsTable)
      .where(and(eq(studentsTable.schoolId, school.id), eq(studentsTable.class, cls)));

    const toAdd = 15 - existing.length;
    if (toAdd <= 0) {
      console.log(`  ⏭ ${cls} already has ${existing.length} students`);
      admCounter += existing.length;
      nameIndex += toAdd < 0 ? 0 : existing.length;
      continue;
    }

    console.log(`  Adding ${toAdd} students to ${cls}...`);
    for (let i = 0; i < toAdd; i++) {
      const studentName = KENYAN_NAMES[nameIndex % KENYAN_NAMES.length];
      nameIndex++;
      const admNo = `${admPrefix}${String(admCounter).padStart(3, "0")}`;
      admCounter++;

      const gender = Math.random() > 0.5 ? "male" : "female";
      const gradeNum = parseInt(cls.replace("Grade ", ""));
      const birthYear = new Date().getFullYear() - (5 + gradeNum);

      const [student] = await db.insert(studentsTable).values({
        schoolId: school.id,
        name: studentName,
        admissionNumber: admNo,
        class: cls,
        stream: ["A", "B"][Math.floor(Math.random() * 2)],
        gender,
        dateOfBirth: `${birthYear}-${String(Math.ceil(Math.random() * 12)).padStart(2, "0")}-${String(Math.ceil(Math.random() * 28)).padStart(2, "0")}`,
        admissionDate: "2024-01-10",
        parentPhone: `07${String(10000000 + admCounter).slice(1)}`,
        parentName: `Parent of ${studentName}`,
        parentEmail: `parent.${admNo.toLowerCase()}@mail.com`,
      }).returning();

      // Create student account
      const pwHash = await bcrypt.hash("Student@123", 10);
      await db.insert(studentAccountsTable).values({
        schoolId: school.id,
        studentId: student.id,
        admissionNumber: admNo,
        passwordHash: pwHash,
      }).onConflictDoNothing();

      // Create/link parent
      const [parent] = await db.insert(parentsTable).values({
        schoolId: school.id,
        name: `Parent of ${studentName}`,
        phone: student.parentPhone,
        email: student.parentEmail ?? undefined,
        passwordHash: pwHash,
      }).returning();

      await db.insert(studentParentsTable).values({
        studentId: student.id,
        parentId: parent.id,
      }).onConflictDoNothing();
    }
    console.log(`  ✅ ${cls}: ${existing.length + toAdd} students total`);
  }

  // Ensure an academic year exists
  console.log("\n📅 Checking academic year...");
  const existingYear = await db.select().from(academicYearsTable)
    .where(and(eq(academicYearsTable.schoolId, school.id), eq(academicYearsTable.isCurrent, 1)));
  if (existingYear.length === 0) {
    await db.insert(academicYearsTable).values({
      schoolId: school.id,
      year: "2024",
      term: "Term 1",
      isCurrent: 1,
    });
    console.log("  ✓ Created academic year: 2024 Term 1");
  } else {
    console.log(`  ✅ Academic year already exists: ${existingYear[0].year} ${existingYear[0].term}`);
  }

  const totalStudents = await db.select().from(studentsTable).where(eq(studentsTable.schoolId, school.id));
  const totalStaff = await db.select().from(staffTable).where(eq(staffTable.schoolId, school.id));

  console.log(`\n🎉 Seed complete!`);
  console.log(`   📊 Total students: ${totalStudents.length} (${CLASSES.length} classes × ~15)`);
  console.log(`   👨‍🏫 Total staff: ${totalStaff.length}`);
  console.log(`\n🔑 Default credentials:`);
  console.log(`   Teachers:  email as above, password = Teacher@123`);
  console.log(`   Students:  admission number (e.g. ADM2024001), password = Student@123`);
  console.log(`   Parents:   phone number as email, password = Student@123`);

  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
