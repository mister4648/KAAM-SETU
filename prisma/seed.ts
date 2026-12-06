import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding KAAM-SETU demo database...");

  // Clean existing demo records to keep seed idempotent while preserving non-demo user data
  await prisma.review.deleteMany({ where: { isDemo: true } });
  await prisma.jobRequest.deleteMany({ where: { isDemo: true } });
  await prisma.workProof.deleteMany({ where: { isDemo: true } });
  await prisma.workerProfile.deleteMany({ where: { isDemo: true } });
  await prisma.user.deleteMany({ where: { isDemo: true } });

  const demoPasswordHash = await bcrypt.hash("demo1234", 10);

  // Demo Customers
  const ananya = await prisma.user.create({
    data: {
      name: "Ananya Deshmukh",
      phone: "9800020001",
      email: "ananya.demo@kaamsetu.in",
      passwordHash: demoPasswordHash,
      role: "CUSTOMER",
      city: "Bengaluru",
      isDemo: true,
    },
  });

  const vikram = await prisma.user.create({
    data: {
      name: "Vikram Mehta",
      phone: "9800020002",
      email: "vikram.demo@kaamsetu.in",
      passwordHash: demoPasswordHash,
      role: "CUSTOMER",
      city: "Pune",
      isDemo: true,
    },
  });

  // Demo Workers
  const workersSeed = [
    {
      name: "Ramesh Kumar",
      phone: "9800010001",
      email: "ramesh.demo@kaamsetu.in",
      city: "Bengaluru",
      area: "Indiranagar",
      publicCode: "KS-EL-101",
      trade: "ELECTRICIAN",
      experienceYears: 9,
      dailyRateMin: 800,
      dailyRateMax: 1200,
      bio: "Experienced residential and commercial electrician specializing in MCB distribution boards, inverter backups, fault tracing, and safe copper earthing across East Bengaluru.",
      skills: "House Wiring, MCB Panel, Inverter Setup, Copper Earthing, Fan & Lighting",
      languages: "Hindi, Kannada, English",
      isAvailable: true,
      sharePhoneWithHiredClients: true,
      trustScore: 88,
      avgRating: 4.8,
      totalRatings: 2,
      completedJobsCount: 18,
      proof: {
        title: "8-Circuit MCB Panel & Inverter Backup",
        description: "Rewired main distribution box with RCCB safety breaker and clean inverter changeover for a 3BHK flat.",
        location: "Indiranagar, Bengaluru",
        imageUrl: "/demo/electrical-panel.svg",
      },
    },
    {
      name: "Suresh Yadav",
      phone: "9800010002",
      email: "suresh.demo@kaamsetu.in",
      city: "Bengaluru",
      area: "Koramangala",
      publicCode: "KS-PL-102",
      trade: "PLUMBER",
      experienceYears: 7,
      dailyRateMin: 700,
      dailyRateMax: 1100,
      bio: "Reliable plumbing specialist for concealed leak detection, CPVC/UPVC pipe replacement, overhead tank motor wiring, and modern bathroom fittings.",
      skills: "Leak Repair, CPVC Piping, Bathroom Fittings, Water Motor, Sink & Drain",
      languages: "Hindi, Kannada",
      isAvailable: true,
      sharePhoneWithHiredClients: true,
      trustScore: 84,
      avgRating: 4.7,
      totalRatings: 1,
      completedJobsCount: 14,
      proof: {
        title: "CPVC Bathroom Pressure Line Retrofit",
        description: "Replaced corroded GI lines with pressure-tested CPVC piping and installed diverter mixer taps.",
        location: "Koramangala 4th Block, Bengaluru",
        imageUrl: "/demo/plumbing-work.svg",
      },
    },
    {
      name: "Imran Ansari",
      phone: "9800010003",
      email: "imran.demo@kaamsetu.in",
      city: "Pune",
      area: "Kothrud",
      publicCode: "KS-CA-103",
      trade: "CARPENTER",
      experienceYears: 11,
      dailyRateMin: 900,
      dailyRateMax: 1400,
      bio: "Master carpenter crafting modular wardrobes, kitchen cabinets, solid teak door frames, and precision soft-close hardware installations.",
      skills: "Modular Wardrobe, Kitchen Cabinets, Door Hinges & Locks, Laminate Work, Furniture Repair",
      languages: "Hindi, Marathi, Urdu",
      isAvailable: true,
      sharePhoneWithHiredClients: false,
      trustScore: 91,
      avgRating: 4.9,
      totalRatings: 1,
      completedJobsCount: 22,
      proof: {
        title: "Sliding Teak Laminate Wardrobe",
        description: "Built 7ft custom plywood wardrobe with soft-close channels and moisture-resistant edge banding.",
        location: "Kothrud, Pune",
        imageUrl: "/demo/carpentry-wardrobe.svg",
      },
    },
    {
      name: "Prakash Verma",
      phone: "9800010004",
      email: "prakash.demo@kaamsetu.in",
      city: "Delhi NCR",
      area: "Noida Sector 62",
      publicCode: "KS-PA-104",
      trade: "PAINTER",
      experienceYears: 6,
      dailyRateMin: 650,
      dailyRateMax: 950,
      bio: "Clean and punctual interior/exterior painter focused on damp-proofing, smooth 2-coat wall putty, washable emulsions, and dust-free furniture masking.",
      skills: "Interior Emulsion, Damp Proofing, Wall Putty, Texture Paint, Wood Polish",
      languages: "Hindi",
      isAvailable: true,
      sharePhoneWithHiredClients: true,
      trustScore: 79,
      avgRating: 4.5,
      totalRatings: 1,
      completedJobsCount: 11,
      proof: {
        title: "2BHK Damp-Proof & Emulsion Repaint",
        description: "Treated monsoon dampness with waterproof primer and finished two coats of matte washable emulsion.",
        location: "Noida Sector 62, Delhi NCR",
        imageUrl: "/demo/painting-interior.svg",
      },
    },
    {
      name: "Mahesh Chauhan",
      phone: "9800010005",
      email: "mahesh.demo@kaamsetu.in",
      city: "Jaipur",
      area: "Vaishali Nagar",
      publicCode: "KS-MA-105",
      trade: "MASON",
      experienceYears: 14,
      dailyRateMin: 850,
      dailyRateMax: 1300,
      bio: "Senior civil mason experienced in vitrified floor tiling, granite kitchen countertops, bathroom waterproofing, and brick plaster renovations.",
      skills: "Tile & Granite Laying, Epoxy Grouting, Brick Masonry, Plastering, Bathroom Waterproofing",
      languages: "Hindi, Rajasthani",
      isAvailable: true,
      sharePhoneWithHiredClients: false,
      trustScore: 86,
      avgRating: 4.8,
      totalRatings: 1,
      completedJobsCount: 19,
      proof: {
        title: "Laser-Leveled Vitrified Tile Flooring",
        description: "Installed 600sq ft vitrified tiles with waterproof epoxy grouting and zero hollow spots.",
        location: "Vaishali Nagar, Jaipur",
        imageUrl: "/demo/masonry-tile.svg",
      },
    },
    {
      name: "Karthik Nair",
      phone: "9800010006",
      email: "karthik.demo@kaamsetu.in",
      city: "Hyderabad",
      area: "Madhapur",
      publicCode: "KS-AC-106",
      trade: "AC_TECHNICIAN",
      experienceYears: 5,
      dailyRateMin: 750,
      dailyRateMax: 1200,
      bio: "Split & window AC technician trained in inverter PCB troubleshooting, jet-pump deep cleaning, copper flare joints, and R32/R410A refrigerant charging.",
      skills: "Split AC Service, Gas Refill, Copper Piping, PCB Repair, Uninstallation & Mounting",
      languages: "Hindi, Telugu, Malayalam, English",
      isAvailable: true,
      sharePhoneWithHiredClients: true,
      trustScore: 82,
      avgRating: 4.6,
      totalRatings: 1,
      completedJobsCount: 15,
      proof: {
        title: "Inverter Split AC Jet Service & Copper Line",
        description: "Completed deep coil jet-wash, drain line unclogging, and nitrogen pressure leak check.",
        location: "Madhapur, Hyderabad",
        imageUrl: "/demo/ac-service.svg",
      },
    },
    {
      name: "Deepak Sharma",
      phone: "9800010007",
      email: "deepak.demo@kaamsetu.in",
      city: "Delhi NCR",
      area: "Dwarka",
      publicCode: "KS-EL-107",
      trade: "ELECTRICIAN",
      experienceYears: 8,
      dailyRateMin: 750,
      dailyRateMax: 1150,
      bio: "Licensed-grade residential electrician handling EV home charger sockets, 3-phase load balancing, smart Wi-Fi switches, and voltage surge protection.",
      skills: "EV Charger Socket, 3-Phase Load, Smart Switches, Earthing, MCB Troubleshooting",
      languages: "Hindi, English",
      isAvailable: false,
      sharePhoneWithHiredClients: true,
      trustScore: 76,
      avgRating: 4.5,
      totalRatings: 0,
      completedJobsCount: 9,
      proof: {
        title: "Dedicated 16A EV Charging Point Setup",
        description: "Installed separate 4sq mm armored line with dedicated MCB and weatherproof socket in parking bay.",
        location: "Dwarka Sector 12, Delhi NCR",
        imageUrl: "/demo/electrical-panel.svg",
      },
    },
    {
      name: "Lakshmi Devi",
      phone: "9800010008",
      email: "lakshmi.demo@kaamsetu.in",
      city: "Pune",
      area: "Baner",
      publicCode: "KS-PA-108",
      trade: "PAINTER",
      experienceYears: 5,
      dailyRateMin: 700,
      dailyRateMax: 1000,
      bio: "Detail-oriented painter known for neat edging, kids' room accent walls, low-VOC eco paints, and clean post-work site handover.",
      skills: "Accent Walls, Stencil Art, Low-VOC Interior Paint, Ceiling Putty, Masking & Cleanup",
      languages: "Hindi, Marathi",
      isAvailable: true,
      sharePhoneWithHiredClients: true,
      trustScore: 81,
      avgRating: 4.9,
      totalRatings: 1,
      completedJobsCount: 12,
      proof: {
        title: "Living Room Accent Wall & Putty Finish",
        description: "Delivered two-tone geometric accent wall with zero paint drips on skirting or switchboards.",
        location: "Baner, Pune",
        imageUrl: "/demo/painting-interior.svg",
      },
    },
  ];

  const createdWorkers: Record<string, { profileId: string; userId: string }> = {};

  for (const w of workersSeed) {
    const user = await prisma.user.create({
      data: {
        name: w.name,
        phone: w.phone,
        email: w.email,
        passwordHash: demoPasswordHash,
        role: "WORKER",
        city: w.city,
        isDemo: true,
      },
    });

    const profile = await prisma.workerProfile.create({
      data: {
        userId: user.id,
        publicCode: w.publicCode,
        trade: w.trade,
        experienceYears: w.experienceYears,
        city: w.city,
        area: w.area,
        dailyRateMin: w.dailyRateMin,
        dailyRateMax: w.dailyRateMax,
        bio: w.bio,
        skills: w.skills,
        languages: w.languages,
        isAvailable: w.isAvailable,
        sharePhoneWithHiredClients: w.sharePhoneWithHiredClients,
        credentialStatus: "DEMO_SAMPLE",
        trustScore: w.trustScore,
        avgRating: w.avgRating,
        totalRatings: w.totalRatings,
        completedJobsCount: w.completedJobsCount,
        isDemo: true,
      },
    });

    await prisma.workProof.create({
      data: {
        workerId: profile.id,
        title: w.proof.title,
        description: w.proof.description,
        location: w.proof.location,
        imageUrl: w.proof.imageUrl,
        isDemo: true,
      },
    });

    createdWorkers[w.publicCode] = { profileId: profile.id, userId: user.id };
  }

  // Seed sample completed jobs with verified demo reviews
  const completedJob1 = await prisma.jobRequest.create({
    data: {
      customerId: ananya.id,
      workerId: createdWorkers["KS-EL-101"].profileId,
      title: "Inverter & MCB Tripping Repair",
      tradeNeeded: "ELECTRICIAN",
      description: "Main MCB trips whenever geyser and kitchen chimney run together; need load balancing and inverter socket check.",
      city: "Bengaluru",
      area: "Indiranagar",
      budgetEstimate: 1200,
      preferredDate: "2026-11-20",
      urgency: "URGENT",
      status: "COMPLETED",
      isDemo: true,
    },
  });

  await prisma.review.create({
    data: {
      jobId: completedJob1.id,
      workerId: createdWorkers["KS-EL-101"].profileId,
      customerId: ananya.id,
      rating: 5,
      comment: "Ramesh arrived on time, quickly traced the neutral fault, and labeled all MCB switches neatly. Transparent rate.",
      isDemo: true,
    },
  });

  const completedJob2 = await prisma.jobRequest.create({
    data: {
      customerId: vikram.id,
      workerId: createdWorkers["KS-EL-101"].profileId,
      title: "Bedroom Ceiling Fan & Dimmer Wiring",
      tradeNeeded: "ELECTRICIAN",
      description: "Install 2 BLDC ceiling fans and replace burnt regulator switchboard.",
      city: "Bengaluru",
      area: "Domlur",
      budgetEstimate: 900,
      preferredDate: "2026-11-28",
      urgency: "NORMAL",
      status: "COMPLETED",
      isDemo: true,
    },
  });

  await prisma.review.create({
    data: {
      jobId: completedJob2.id,
      workerId: createdWorkers["KS-EL-101"].profileId,
      customerId: vikram.id,
      rating: 5,
      comment: "Clean work, checked earthing voltage before leaving.",
      isDemo: true,
    },
  });

  const completedJob3 = await prisma.jobRequest.create({
    data: {
      customerId: ananya.id,
      workerId: createdWorkers["KS-PL-102"].profileId,
      title: "Kitchen Sink Trap & Tap Leakage Fix",
      tradeNeeded: "PLUMBER",
      description: "Water dripping under kitchen sink trap and angle valve needs replacement.",
      city: "Bengaluru",
      area: "Koramangala",
      budgetEstimate: 750,
      preferredDate: "2026-12-01",
      urgency: "URGENT",
      status: "COMPLETED",
      isDemo: true,
    },
  });

  await prisma.review.create({
    data: {
      jobId: completedJob3.id,
      workerId: createdWorkers["KS-PL-102"].profileId,
      customerId: ananya.id,
      rating: 5,
      comment: "Fixed in 45 minutes with proper Teflon sealing. No more leakage.",
      isDemo: true,
    },
  });

  const completedJob4 = await prisma.jobRequest.create({
    data: {
      customerId: vikram.id,
      workerId: createdWorkers["KS-CA-103"].profileId,
      title: "Main Door Mortise Lock Replacement",
      tradeNeeded: "CARPENTER",
      description: "Replace jammed main teak door lock and align hinges.",
      city: "Pune",
      area: "Kothrud",
      budgetEstimate: 1100,
      preferredDate: "2026-11-25",
      urgency: "NORMAL",
      status: "COMPLETED",
      isDemo: true,
    },
  });

  await prisma.review.create({
    data: {
      jobId: completedJob4.id,
      workerId: createdWorkers["KS-CA-103"].profileId,
      customerId: vikram.id,
      rating: 5,
      comment: "Precision chisel fitting, door closes effortlessly now.",
      isDemo: true,
    },
  });

  // Pending & Open demo jobs so dashboards are immediately interactive
  await prisma.jobRequest.create({
    data: {
      customerId: ananya.id,
      workerId: createdWorkers["KS-EL-101"].profileId,
      title: "Install Balcony Outdoor Waterproof Light",
      tradeNeeded: "ELECTRICIAN",
      description: "Need weatherproof LED bulkhead light wired from living room switchboard.",
      city: "Bengaluru",
      area: "Indiranagar",
      budgetEstimate: 850,
      preferredDate: "2026-12-08",
      urgency: "NORMAL",
      status: "PENDING",
      isDemo: true,
    },
  });

  await prisma.jobRequest.create({
    data: {
      customerId: ananya.id,
      workerId: null,
      title: "Bathroom Pipe Leakage & Tap Replacement",
      tradeNeeded: "PLUMBER",
      description: "Hot water mixer tap leaking continuously; looking for a nearby plumber tomorrow morning.",
      city: "Bengaluru",
      area: "Koramangala",
      budgetEstimate: 900,
      preferredDate: "2026-12-07",
      urgency: "URGENT",
      status: "OPEN",
      isDemo: true,
    },
  });

  await prisma.jobRequest.create({
    data: {
      customerId: vikram.id,
      workerId: null,
      title: "2-Room Wall Putty & Repaint Touch-up",
      tradeNeeded: "PAINTER",
      description: "Need minor damp putty patch and single coat repaint before tenant move-in.",
      city: "Pune",
      area: "Baner",
      budgetEstimate: 2800,
      preferredDate: "2026-12-10",
      urgency: "NORMAL",
      status: "OPEN",
      isDemo: true,
    },
  });

  console.log("KAAM-SETU demo seed complete: 8 workers, 2 customers, sample work proofs, jobs & reviews.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
