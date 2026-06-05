import {
  db,
  usersTable,
  categoriesTable,
  techniciansTable,
  serviceRequestsTable,
  reviewsTable,
  quotesTable,
} from "@workspace/db";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("🌱 Seeding FixMate database...");

  // Categories
  const categories = await db
    .insert(categoriesTable)
    .values([
      { nameAr: "السباكة", nameEn: "Plumbing", icon: "droplets", description: "إصلاح وصيانة شبكات المياه والصرف الصحي" },
      { nameAr: "الكهرباء", nameEn: "Electrical", icon: "zap", description: "تركيب وصيانة الأعمال الكهربائية" },
      { nameAr: "التكييف", nameEn: "AC & Cooling", icon: "wind", description: "تركيب وصيانة أجهزة التكييف" },
      { nameAr: "النجارة", nameEn: "Carpentry", icon: "hammer", description: "أعمال النجارة والأثاث" },
      { nameAr: "الدهانات", nameEn: "Painting", icon: "paintbrush", description: "دهانات ديكور وأعمال الطلاء" },
      { nameAr: "صيانة الأجهزة", nameEn: "Appliance Repair", icon: "tv", description: "صيانة الأجهزة المنزلية" },
      { nameAr: "تركيب الستالايت", nameEn: "Satellite", icon: "satellite", description: "تركيب وضبط أطباق الاستقبال" },
      { nameAr: "الإنترنت والشبكات", nameEn: "Internet & Networks", icon: "wifi", description: "تركيب وصيانة الشبكات" },
      { nameAr: "الأمن والكاميرات", nameEn: "Security & CCTV", icon: "camera", description: "تركيب أنظمة الأمان والكاميرات" },
      { nameAr: "أعمال المنزل العامة", nameEn: "General Home", icon: "home", description: "أعمال المنزل العامة والصيانة" },
      { nameAr: "خدمات أخرى", nameEn: "Other Services", icon: "wrench", description: "خدمات متنوعة أخرى" },
    ])
    .onConflictDoNothing()
    .returning();

  console.log(`✅ ${categories.length} categories seeded`);

  const hash = await bcrypt.hash("password123", 10);

  // Admin user
  const [admin] = await db
    .insert(usersTable)
    .values({
      name: "مدير المنصة",
      email: "admin@fixmate.eg",
      passwordHash: hash,
      phone: "01000000000",
      role: "admin",
      city: "القاهرة",
    })
    .onConflictDoNothing()
    .returning();

  // Customer users
  const customers = await db
    .insert(usersTable)
    .values([
      { name: "محمد أحمد", email: "customer1@fixmate.eg", passwordHash: hash, phone: "01111111111", role: "customer", city: "القاهرة" },
      { name: "فاطمة علي", email: "customer2@fixmate.eg", passwordHash: hash, phone: "01222222222", role: "customer", city: "الإسكندرية" },
      { name: "أحمد سامي", email: "customer3@fixmate.eg", passwordHash: hash, phone: "01333333333", role: "customer", city: "الجيزة" },
    ])
    .onConflictDoNothing()
    .returning();

  // Technician users
  const techUsers = await db
    .insert(usersTable)
    .values([
      { name: "علي حسن", email: "tech1@fixmate.eg", passwordHash: hash, phone: "01444444444", role: "technician", city: "القاهرة" },
      { name: "خالد محمود", email: "tech2@fixmate.eg", passwordHash: hash, phone: "01555555555", role: "technician", city: "القاهرة" },
      { name: "محمود إبراهيم", email: "tech3@fixmate.eg", passwordHash: hash, phone: "01666666666", role: "technician", city: "الإسكندرية" },
      { name: "سامي العلي", email: "tech4@fixmate.eg", passwordHash: hash, phone: "01777777777", role: "technician", city: "الجيزة" },
      { name: "كريم مصطفى", email: "tech5@fixmate.eg", passwordHash: hash, phone: "01888888888", role: "technician", city: "القاهرة" },
    ])
    .onConflictDoNothing()
    .returning();

  if (techUsers.length === 0 || categories.length === 0) {
    console.log("⚠️ Skipping technicians (already seeded)");
    return;
  }

  // Technicians
  const technicians = await db
    .insert(techniciansTable)
    .values([
      {
        userId: techUsers[0].id,
        categoryId: categories[0].id, // سباكة
        bio: "فني سباكة محترف بخبرة ١٥ عامًا في القاهرة. متخصص في إصلاح التسريبات وتركيب سخانات المياه.",
        yearsOfExperience: 15,
        basePricePerHour: 150,
        isAvailable: true,
        isVerified: true,
        city: "القاهرة",
        rating: 4.8,
        reviewCount: 127,
        jobCount: 342,
        responseTimeMinutes: 30,
        specialties: ["إصلاح تسريبات", "تركيب سخانات", "شبكات مياه"],
        coverageAreas: ["مدينة نصر", "المعادي", "الزمالك", "التجمع الخامس"],
        certifications: ["شهادة فني سباكة معتمد", "دورة السلامة المهنية"],
      },
      {
        userId: techUsers[1].id,
        categoryId: categories[1].id, // كهرباء
        bio: "كهربائي معتمد من النقابة. أعمل في التمديدات الكهربائية وإصلاح الأعطال منذ ١٠ سنوات.",
        yearsOfExperience: 10,
        basePricePerHour: 200,
        isAvailable: true,
        isVerified: true,
        city: "القاهرة",
        rating: 4.9,
        reviewCount: 89,
        jobCount: 215,
        responseTimeMinutes: 45,
        specialties: ["تمديدات كهربائية", "لوحات كهرباء", "إضاءة LED"],
        coverageAreas: ["مدينة نصر", "هليوبوليس", "عين شمس", "شبرا"],
        certifications: ["عضو نقابة الكهربائيين", "شهادة سلامة كهربائية"],
      },
      {
        userId: techUsers[2].id,
        categoryId: categories[2].id, // تكييف
        bio: "متخصص في تركيب وصيانة جميع أنواع التكييفات. خبرة ٨ سنوات مع ضمان على جميع الأعمال.",
        yearsOfExperience: 8,
        basePricePerHour: 180,
        isAvailable: false,
        isVerified: true,
        city: "الإسكندرية",
        rating: 4.7,
        reviewCount: 64,
        jobCount: 189,
        responseTimeMinutes: 60,
        specialties: ["تكييف سبليت", "تكييف مركزي", "شحن فريون"],
        coverageAreas: ["سموحة", "المنتزه", "العجمي", "سيدي بشر"],
        certifications: ["معتمد LG", "معتمد Samsung"],
      },
      {
        userId: techUsers[3].id,
        categoryId: categories[3].id, // نجارة
        bio: "نجار محترف متخصص في تصنيع وتركيب الأثاث المنزلي والمطابخ. جودة عالية وأسعار مناسبة.",
        yearsOfExperience: 12,
        basePricePerHour: 120,
        isAvailable: true,
        isVerified: false,
        city: "الجيزة",
        rating: 4.5,
        reviewCount: 43,
        jobCount: 98,
        responseTimeMinutes: 90,
        specialties: ["مطابخ خشبية", "غرف نوم", "أبواب", "خزائن"],
        coverageAreas: ["الدقي", "المهندسين", "الشيخ زايد", "6 أكتوبر"],
        certifications: [],
      },
      {
        userId: techUsers[4].id,
        categoryId: categories[8].id, // أمن وكاميرات
        bio: "متخصص في أنظمة الأمان والمراقبة. نوفر أحدث كاميرات المراقبة مع ضمان عام.",
        yearsOfExperience: 6,
        basePricePerHour: 250,
        isAvailable: true,
        isVerified: true,
        city: "القاهرة",
        rating: 4.6,
        reviewCount: 35,
        jobCount: 87,
        responseTimeMinutes: 120,
        specialties: ["كاميرات مراقبة", "إنتركوم", "أجهزة إنذار"],
        coverageAreas: ["القاهرة الجديدة", "التجمع", "مدينة نصر", "المعادي"],
        certifications: ["معتمد Hikvision", "شهادة أمن المعلومات"],
      },
    ])
    .onConflictDoNothing()
    .returning();

  console.log(`✅ ${technicians.length} technicians seeded`);

  if (customers.length === 0 || technicians.length === 0) return;

  // Service requests
  const requests = await db
    .insert(serviceRequestsTable)
    .values([
      {
        customerId: customers[0].id,
        categoryId: categories[0].id,
        title: "تسريب مياه في الحمام",
        description: "يوجد تسريب في أنبوب الصرف تحت الحوض، يحتاج إصلاح عاجل",
        city: "القاهرة",
        address: "مدينة نصر، شارع عباس العقاد",
        status: "completed",
      },
      {
        customerId: customers[1].id,
        categoryId: categories[1].id,
        title: "عطل في الكهرباء الرئيسية",
        description: "انقطع الكهرباء عن جزء من الشقة، الوحة الرئيسية تحتاج فحص",
        city: "الإسكندرية",
        status: "pending",
      },
      {
        customerId: customers[2].id,
        categoryId: categories[2].id,
        title: "صيانة تكييف مركزي",
        description: "التكييف لا يبرد بكفاءة، يحتاج شحن فريون وتنظيف فلاتر",
        city: "الجيزة",
        status: "negotiating",
      },
    ])
    .onConflictDoNothing()
    .returning();

  console.log(`✅ ${requests.length} service requests seeded`);

  // Reviews
  if (requests.length > 0 && technicians.length > 0) {
    await db
      .insert(reviewsTable)
      .values([
        {
          technicianId: technicians[0].id,
          customerId: customers[0].id,
          requestId: requests[0].id,
          rating: 5,
          comment: "فني ممتاز، سريع ومحترف. حل المشكلة في وقت قياسي. أنصح به بشدة.",
        },
        {
          technicianId: technicians[0].id,
          customerId: customers[1].id,
          requestId: requests[0].id,
          rating: 5,
          comment: "عمل رائع ونظيف. الأسعار معقولة جدًا وفي الوقت المحدد.",
        },
      ])
      .onConflictDoNothing();

    // Quotes
    if (requests[2]) {
      await db
        .insert(quotesTable)
        .values([
          {
            requestId: requests[2].id,
            technicianId: technicians[2].id,
            inspectionPrice: 100,
            estimatedRepairPrice: 350,
            estimatedArrivalHours: 2,
            estimatedDurationHours: 3,
            notes: "سيشمل العمل شحن الفريون وتنظيف الفلاتر وفحص الدارة الكهربائية",
            status: "pending",
          },
        ])
        .onConflictDoNothing();
    }
  }

  console.log("✅ Seed completed successfully!");
  process.exit(0);
}

seed().catch((e) => {
  console.error("❌ Seed failed:", e);
  process.exit(1);
});
