(function () {
    "use strict";

    const KEYS = {
        SEED_VERSION: "jp_seed_version",
        USERS: "jp_users",
        COMPANIES: "jp_companies",
        JOBS: "jp_jobs",
        APPLICATIONS: "jp_applications",
        SAVED_JOBS: "jp_saved_jobs",
        CONTACTS: "jp_contacts",
        ROLE_PERMISSIONS: "jp_role_permissions"
    };

    const CURRENT_SEED_VERSION = "v3";

    const CATEGORIES = [
        { id: "cat-1", name: "Software Development" },
        { id: "cat-2", name: "Design & Creative" },
        { id: "cat-3", name: "Data & Analytics" },
        { id: "cat-4", name: "Cloud & DevOps" },
        { id: "cat-5", name: "Finance" },
        { id: "cat-6", name: "Marketing" }
    ];

    const DIVISIONS = [
        "Dhaka",
        "Ahmedabad",
        "Surat",
        "Vadodara",
        "Bengaluru",
        "Mumbai",
        "Pune",
        "Remote"
    ];

    function getCategoryIdByName(name) {
        const clean = String(name || "").trim().toLowerCase();
        const found = CATEGORIES.find((c) => c.name.toLowerCase() === clean);
        return found ? found.id : "cat-1";
    }

    function extractDivision(location) {
        const loc = String(location || "").trim();
        const lower = loc.toLowerCase();
        const matched = DIVISIONS.find((d) => lower.includes(d.toLowerCase()));
        if (matched) return matched;
        return loc.split(",")[0].trim() || "Ahmedabad";
    }

    function parseSalaryRange(salaryStr) {
        const text = String(salaryStr || "").trim();
        if (!text) return { salaryMin: 3, salaryMax: 8 };

        if (/month/i.test(text)) {
            const nums = text.replace(/,/g, "").match(/\d+(?:\.\d+)?/g);
            if (nums && nums.length) {
                const monthly = Number(nums[0]);
                const lpa = Math.max(1, Math.round((monthly * 12 / 100000) * 10) / 10);
                return { salaryMin: lpa, salaryMax: Math.round((lpa + 0.5) * 10) / 10 };
            }
            return { salaryMin: 2, salaryMax: 3 };
        }

        const matches = text.replace(/,/g, "").match(/\d+(?:\.\d+)?/g);
        if (!matches || !matches.length) {
            return { salaryMin: 4, salaryMax: 10 };
        }
        const first = Number(matches[0]);
        const second = matches.length > 1 ? Number(matches[1]) : first;
        return {
            salaryMin: Math.min(first, second),
            salaryMax: Math.max(first, second)
        };
    }

    function enrichJob(job) {
        const category = job.category || "Software Development";
        const categoryId = job.categoryId || getCategoryIdByName(category);
        const division = job.division || extractDivision(job.location);
        const parsed = parseSalaryRange(job.salary);
        const salaryMin = typeof job.salaryMin === "number" ? job.salaryMin : parsed.salaryMin;
        const salaryMax = typeof job.salaryMax === "number" ? job.salaryMax : parsed.salaryMax;

        return Object.assign({}, job, {
            category,
            categoryId,
            division,
            salaryMin,
            salaryMax
        });
    }

    function migrateJobsSchema() {
        const jobs = readJson(KEYS.JOBS, []);
        if (!Array.isArray(jobs) || !jobs.length) return;
        let changed = false;
        const migrated = jobs.map((j) => {
            if (!j.categoryId || !j.division || typeof j.salaryMin !== "number" || typeof j.salaryMax !== "number") {
                changed = true;
                return enrichJob(j);
            }
            return j;
        });
        if (changed) {
            writeJson(KEYS.JOBS, migrated);
        }
    }

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (err) {
            return fallback;
        }
    }

    function writeJson(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function generateId(prefix) {
        return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    }

    function initData() {
        if (localStorage.getItem(KEYS.SEED_VERSION) === CURRENT_SEED_VERSION) {
            migrateJobsSchema();
            return;
        }

        const users = [
            {
                id: "user-cand-1",
                name: "Aarav Patel",
                email: "candidate@jobsvai.com",
                password: "Candidate@123",
                role: "candidate",
                phone: "+91 98765 43210",
                skills: "HTML, Tailwind CSS, JavaScript, React",
                bio: "Frontend developer seeking modern web roles.",
                resumeName: "Aarav_Patel_Resume.pdf",
                otpVerified: true,
                createdAt: "2026-11-10T09:30:00.000Z"
            },
            {
                id: "user-emp-1",
                name: "Priya Shah",
                email: "employer@jobsvai.com",
                password: "Employer@123",
                role: "employer",
                companyId: "comp-1",
                companyName: "TechNova Solutions",
                phone: "+91 98250 11223",
                otpVerified: true,
                createdAt: "2026-11-05T10:15:00.000Z"
            },
            {
                id: "user-emp-2",
                name: "Rohan Mehta",
                email: "hr@brightwave.in",
                password: "Employer@123",
                role: "employer",
                companyId: "comp-6",
                companyName: "BrightWave Digital",
                phone: "+91 98250 44556",
                otpVerified: true,
                createdAt: "2026-12-01T14:20:00.000Z"
            },
            {
                id: "user-admin-1",
                name: "Super Admin",
                email: "admin@jobsvai.com",
                password: "Admin@123",
                role: "admin",
                phone: "+91 99000 00001",
                otpVerified: true,
                createdAt: "2026-10-01T08:00:00.000Z"
            }
        ];

        const companies = [
            {
                id: "comp-1",
                name: "TechNova Solutions",
                industry: "Software Development",
                location: "Ahmedabad, Gujarat",
                website: "https://technova.example.com",
                size: "120+ Employees",
                description: "Building scalable SaaS products, enterprise portals, and cloud-native web apps.",
                verificationStatus: "verified",
                registrationNo: "U72200GJ2020PTC091234",
                gstNo: "24AABCT1234A1Z9",
                address: "Prahlad Nagar, Ahmedabad, Gujarat",
                documentName: "TechNova_Incorporation_Cert.pdf",
                createdAt: "2026-10-15T10:00:00.000Z"
            },
            {
                id: "comp-2",
                name: "CloudPeak Systems",
                industry: "Cloud & DevOps",
                location: "Bengaluru, Karnataka",
                website: "https://cloudpeak.example.com",
                size: "250+ Employees",
                description: "Cloud infrastructure automation, Kubernetes platforms, and site reliability engineering.",
                verificationStatus: "verified",
                registrationNo: "U72900KA2019PTC084410",
                gstNo: "29AABCC5678B1Z2",
                address: "Indiranagar, Bengaluru, Karnataka",
                documentName: "CloudPeak_Registry.pdf",
                createdAt: "2026-10-18T11:30:00.000Z"
            },
            {
                id: "comp-3",
                name: "FinEdge India",
                industry: "Finance & FinTech",
                location: "Mumbai, Maharashtra",
                website: "https://finedge.example.com",
                size: "500+ Employees",
                description: "Next-generation digital payments, lending analytics, and compliance technology.",
                verificationStatus: "verified",
                registrationNo: "U65990MH2018PTC073321",
                gstNo: "27AABCF9012C1Z4",
                address: "BKC, Mumbai, Maharashtra",
                documentName: "FinEdge_SEBI_License.pdf",
                createdAt: "2026-10-20T09:45:00.000Z"
            },
            {
                id: "comp-4",
                name: "PixelCraft Studio",
                industry: "Design & Creative",
                location: "Surat, Gujarat",
                website: "https://pixelcraft.example.com",
                size: "45 Employees",
                description: "Product design studio crafting accessible web interfaces, design systems, and brand identities.",
                verificationStatus: "verified",
                registrationNo: "U74999GJ2021PTC112200",
                gstNo: "24AABCP3344D1Z8",
                address: "Vesu, Surat, Gujarat",
                documentName: "PixelCraft_MSME.pdf",
                createdAt: "2026-10-25T16:10:00.000Z"
            },
            {
                id: "comp-5",
                name: "MedCore Labs",
                industry: "Data & Analytics",
                location: "Pune, Maharashtra",
                website: "https://medcore.example.com",
                size: "180 Employees",
                description: "Healthcare data engineering, predictive diagnostics, and clinical workflow tools.",
                verificationStatus: "verified",
                registrationNo: "U73100PN2020PTC066789",
                gstNo: "27AABCM7788E1Z1",
                address: "Hinjewadi Phase 2, Pune, Maharashtra",
                documentName: "MedCore_Compliance.pdf",
                createdAt: "2026-11-02T12:00:00.000Z"
            },
            {
                id: "comp-6",
                name: "BrightWave Digital",
                industry: "Digital Marketing",
                location: "Ahmedabad, Gujarat",
                website: "https://brightwave.example.in",
                size: "30 Employees",
                description: "Performance marketing, SEO growth campaigns, and B2B demand generation.",
                verificationStatus: "under_review",
                registrationNo: "U72900GJ2024PTC104921",
                gstNo: "24AABCB1234F1Z5",
                address: "SG Highway, Ahmedabad, Gujarat",
                documentName: "BrightWave_Registration.pdf",
                createdAt: "2026-12-01T14:25:00.000Z"
            },
            {
                id: "comp-7",
                name: "DhakaTech Systems",
                industry: "Software Development",
                location: "Gulshan-2, Dhaka, Bangladesh",
                website: "https://dhakatech.example.bd",
                size: "150+ Employees",
                description: "Enterprise web platforms, mobile banking integrations, and cloud modernization built in Dhaka.",
                verificationStatus: "verified",
                registrationNo: "C-148920/2021",
                gstNo: "BIN-004129810-0101",
                address: "Road 71, Gulshan-2, Dhaka 1212",
                documentName: "DhakaTech_RJSC_Cert.pdf",
                createdAt: "2026-11-12T09:00:00.000Z"
            },
            {
                id: "comp-8",
                name: "Padma FinServ Ltd",
                industry: "Finance & FinTech",
                location: "Banani, Dhaka, Bangladesh",
                website: "https://padmafinserv.example.bd",
                size: "300+ Employees",
                description: "Digital wallet infrastructure, SME credit analytics, and financial inclusion services across Bangladesh.",
                verificationStatus: "verified",
                registrationNo: "C-162310/2020",
                gstNo: "BIN-003881204-0102",
                address: "Kemal Ataturk Ave, Banani, Dhaka 1213",
                documentName: "PadmaFinServ_License.pdf",
                createdAt: "2026-11-15T11:20:00.000Z"
            }
        ];

        const jobs = [
            {
                id: "job-1",
                title: "Frontend Web Developer (Tailwind & JS)",
                companyId: "comp-1",
                companyName: "TechNova Solutions",
                employerEmail: "employer@jobsvai.com",
                location: "Ahmedabad, Gujarat",
                division: "Ahmedabad",
                categoryId: "cat-1",
                category: "Software Development",
                type: "Full-Time",
                experience: "1-3 Years",
                salary: "₹5.5 - 8.5 LPA",
                salaryMin: 5.5,
                salaryMax: 8.5,
                skills: ["HTML5", "Tailwind CSS", "JavaScript", "REST APIs"],
                description: "Build responsive, accessible user interfaces for enterprise SaaS portals using Tailwind CSS and modern JavaScript.",
                status: "active",
                postedAt: "2026-12-04T09:00:00.000Z"
            },
            {
                id: "job-2",
                title: "Backend Node.js Engineer",
                companyId: "comp-1",
                companyName: "TechNova Solutions",
                employerEmail: "employer@jobsvai.com",
                location: "Ahmedabad, Gujarat (Hybrid)",
                division: "Ahmedabad",
                categoryId: "cat-1",
                category: "Software Development",
                type: "Full-Time",
                experience: "2-4 Years",
                salary: "₹8 - 12 LPA",
                salaryMin: 8,
                salaryMax: 12,
                skills: ["Node.js", "Express", "PostgreSQL", "JWT"],
                description: "Design scalable REST APIs, role-based authentication services, and background job queues.",
                status: "active",
                postedAt: "2026-12-05T11:30:00.000Z"
            },
            {
                id: "job-3",
                title: "UI/UX Product Designer",
                companyId: "comp-4",
                companyName: "PixelCraft Studio",
                employerEmail: "design@pixelcraft.example.com",
                location: "Surat, Gujarat",
                division: "Surat",
                categoryId: "cat-2",
                category: "Design & Creative",
                type: "Full-Time",
                experience: "1-3 Years",
                salary: "₹4.5 - 7 LPA",
                salaryMin: 4.5,
                salaryMax: 7,
                skills: ["Figma", "Design Systems", "Wireframing", "Prototyping"],
                description: "Create clean user journeys, component libraries, and mobile-first layouts for web products.",
                status: "active",
                postedAt: "2026-12-02T10:00:00.000Z"
            },
            {
                id: "job-4",
                title: "Cloud & DevOps Specialist",
                companyId: "comp-2",
                companyName: "CloudPeak Systems",
                employerEmail: "careers@cloudpeak.example.com",
                location: "Bengaluru, Karnataka",
                division: "Bengaluru",
                categoryId: "cat-4",
                category: "Cloud & DevOps",
                type: "Full-Time",
                experience: "3-5 Years",
                salary: "₹12 - 18 LPA",
                salaryMin: 12,
                salaryMax: 18,
                skills: ["AWS", "Docker", "Kubernetes", "CI/CD"],
                description: "Automate deployment pipelines, monitor production clusters, and optimize cloud security posture.",
                status: "active",
                postedAt: "2026-12-03T15:15:00.000Z"
            },
            {
                id: "job-5",
                title: "Data Analyst (SQL & Python)",
                companyId: "comp-5",
                companyName: "MedCore Labs",
                employerEmail: "talent@medcore.example.com",
                location: "Pune, Maharashtra",
                division: "Pune",
                categoryId: "cat-3",
                category: "Data & Analytics",
                type: "Full-Time",
                experience: "1-2 Years",
                salary: "₹6 - 9 LPA",
                salaryMin: 6,
                salaryMax: 9,
                skills: ["SQL", "Python", "Power BI", "Statistics"],
                description: "Analyze clinical operations datasets and build interactive executive dashboards.",
                status: "active",
                postedAt: "2026-12-06T08:45:00.000Z"
            },
            {
                id: "job-6",
                title: "FinTech Risk & Compliance Associate",
                companyId: "comp-3",
                companyName: "FinEdge India",
                employerEmail: "jobs@finedge.example.com",
                location: "Mumbai, Maharashtra",
                division: "Mumbai",
                categoryId: "cat-5",
                category: "Finance",
                type: "Full-Time",
                experience: "2-4 Years",
                salary: "₹7.5 - 11 LPA",
                salaryMin: 7.5,
                salaryMax: 11,
                skills: ["KYC/AML", "Financial Modeling", "Excel", "Reporting"],
                description: "Oversee merchant onboarding risk reviews and regulatory reporting workflows.",
                status: "active",
                postedAt: "2026-12-01T13:20:00.000Z"
            },
            {
                id: "job-7",
                title: "QA Automation Intern",
                companyId: "comp-1",
                companyName: "TechNova Solutions",
                employerEmail: "employer@jobsvai.com",
                location: "Remote",
                division: "Remote",
                categoryId: "cat-1",
                category: "Software Development",
                type: "Internship",
                experience: "Fresher",
                salary: "₹18,000 / month",
                salaryMin: 2.2,
                salaryMax: 2.5,
                skills: ["Manual Testing", "Playwright", "JavaScript", "Bug Tracking"],
                description: "Write end-to-end browser test scripts and verify releases across public and admin portals.",
                status: "active",
                postedAt: "2026-12-07T09:10:00.000Z"
            },
            {
                id: "job-8",
                title: "Digital Growth & SEO Executive",
                companyId: "comp-6",
                companyName: "BrightWave Digital",
                employerEmail: "hr@brightwave.in",
                location: "Ahmedabad, Gujarat",
                division: "Ahmedabad",
                categoryId: "cat-6",
                category: "Marketing",
                type: "Part-Time",
                experience: "1-2 Years",
                salary: "₹3.5 - 5 LPA",
                salaryMin: 3.5,
                salaryMax: 5,
                skills: ["SEO", "Google Analytics", "Content Strategy", "Meta Ads"],
                description: "Manage search rankings, landing page conversion audits, and monthly campaign reporting.",
                status: "active",
                postedAt: "2026-12-06T12:00:00.000Z"
            },
            {
                id: "job-9",
                title: "React & TypeScript Frontend Engineer",
                companyId: "comp-2",
                companyName: "CloudPeak Systems",
                employerEmail: "careers@cloudpeak.example.com",
                location: "Bengaluru, Karnataka",
                division: "Bengaluru",
                categoryId: "cat-1",
                category: "Software Development",
                type: "Full-Time",
                experience: "2-5 Years",
                salary: "₹14 - 20 LPA",
                salaryMin: 14,
                salaryMax: 20,
                skills: ["React", "TypeScript", "Tailwind CSS", "Vite"],
                description: "Build cloud observability dashboards and real-time cluster telemetry views.",
                status: "active",
                postedAt: "2026-12-08T10:15:00.000Z"
            },
            {
                id: "job-10",
                title: "Brand Motion & Visual Designer",
                companyId: "comp-4",
                companyName: "PixelCraft Studio",
                employerEmail: "design@pixelcraft.example.com",
                location: "Vadodara, Gujarat",
                division: "Vadodara",
                categoryId: "cat-2",
                category: "Design & Creative",
                type: "Contract",
                experience: "1-3 Years",
                salary: "₹5 - 7.5 LPA",
                salaryMin: 5,
                salaryMax: 7.5,
                skills: ["Illustrator", "Figma", "Motion UI", "Branding"],
                description: "Craft product launch visuals, SaaS icons, and micro-interaction prototypes.",
                status: "active",
                postedAt: "2026-12-08T14:00:00.000Z"
            },
            {
                id: "job-11",
                title: "Senior Machine Learning & BI Engineer",
                companyId: "comp-5",
                companyName: "MedCore Labs",
                employerEmail: "talent@medcore.example.com",
                location: "Remote",
                division: "Remote",
                categoryId: "cat-3",
                category: "Data & Analytics",
                type: "Full-Time",
                experience: "4-6 Years",
                salary: "₹16 - 22 LPA",
                salaryMin: 16,
                salaryMax: 22,
                skills: ["Python", "PyTorch", "BigQuery", "dbt"],
                description: "Architect healthcare forecasting models and automated data quality pipelines.",
                status: "active",
                postedAt: "2026-12-09T09:30:00.000Z"
            },
            {
                id: "job-12",
                title: "Site Reliability Engineer (SRE)",
                companyId: "comp-2",
                companyName: "CloudPeak Systems",
                employerEmail: "careers@cloudpeak.example.com",
                location: "Pune, Maharashtra",
                division: "Pune",
                categoryId: "cat-4",
                category: "Cloud & DevOps",
                type: "Full-Time",
                experience: "3-6 Years",
                salary: "₹15 - 21 LPA",
                salaryMin: 15,
                salaryMax: 21,
                skills: ["Terraform", "Linux", "Prometheus", "AWS"],
                description: "Maintain 99.99% platform uptime, automate incident runbooks, and optimize infrastructure costs.",
                status: "active",
                postedAt: "2026-12-09T11:45:00.000Z"
            },
            {
                id: "job-13",
                title: "Corporate Treasury & FP&A Analyst",
                companyId: "comp-3",
                companyName: "FinEdge India",
                employerEmail: "jobs@finedge.example.com",
                location: "Mumbai, Maharashtra",
                division: "Mumbai",
                categoryId: "cat-5",
                category: "Finance",
                type: "Full-Time",
                experience: "2-3 Years",
                salary: "₹9 - 13 LPA",
                salaryMin: 9,
                salaryMax: 13,
                skills: ["FP&A", "Tally", "Excel", "Forecasting"],
                description: "Own quarterly cashflow forecasting, unit economics reporting, and investor deck metrics.",
                status: "active",
                postedAt: "2026-12-09T15:20:00.000Z"
            },
            {
                id: "job-14",
                title: "B2B Performance Marketing Lead",
                companyId: "comp-6",
                companyName: "BrightWave Digital",
                employerEmail: "hr@brightwave.in",
                location: "Surat, Gujarat",
                division: "Surat",
                categoryId: "cat-6",
                category: "Marketing",
                type: "Full-Time",
                experience: "2-5 Years",
                salary: "₹6.5 - 10 LPA",
                salaryMin: 6.5,
                salaryMax: 10,
                skills: ["LinkedIn Ads", "HubSpot", "CRO", "Analytics"],
                description: "Scale B2B SaaS pipeline through paid acquisition, landing page experiments, and funnel analytics.",
                status: "active",
                postedAt: "2026-12-10T08:00:00.000Z"
            },
            {
                id: "job-15",
                title: "Full-Stack Laravel & Tailwind Developer",
                companyId: "comp-7",
                companyName: "DhakaTech Systems",
                employerEmail: "careers@dhakatech.example.bd",
                location: "Gulshan-2, Dhaka",
                division: "Dhaka",
                categoryId: "cat-1",
                category: "Software Development",
                type: "Full-Time",
                experience: "2-4 Years",
                salary: "₹7 - 11 LPA",
                salaryMin: 7,
                salaryMax: 11,
                skills: ["Laravel", "PHP", "Tailwind CSS", "MySQL"],
                description: "Build high-traffic recruitment and fintech web portals for enterprise clients in Dhaka.",
                status: "active",
                postedAt: "2026-12-10T10:30:00.000Z"
            },
            {
                id: "job-16",
                title: "Cloud Infrastructure & Security Engineer",
                companyId: "comp-7",
                companyName: "DhakaTech Systems",
                employerEmail: "careers@dhakatech.example.bd",
                location: "Dhaka (Hybrid)",
                division: "Dhaka",
                categoryId: "cat-4",
                category: "Cloud & DevOps",
                type: "Full-Time",
                experience: "3-5 Years",
                salary: "₹10 - 15 LPA",
                salaryMin: 10,
                salaryMax: 15,
                skills: ["AWS", "Docker", "Nginx", "Linux"],
                description: "Manage production cloud deployments, automated backups, and CI/CD pipelines.",
                status: "active",
                postedAt: "2026-12-10T12:15:00.000Z"
            },
            {
                id: "job-17",
                title: "Digital Banking & Risk Analyst",
                companyId: "comp-8",
                companyName: "Padma FinServ Ltd",
                employerEmail: "hr@padmafinserv.example.bd",
                location: "Banani, Dhaka",
                division: "Dhaka",
                categoryId: "cat-5",
                category: "Finance",
                type: "Full-Time",
                experience: "1-3 Years",
                salary: "₹6 - 9.5 LPA",
                salaryMin: 6,
                salaryMax: 9.5,
                skills: ["Risk Analysis", "SQL", "Excel", "FinTech Ops"],
                description: "Monitor digital payment transactions, merchant compliance, and portfolio risk metrics.",
                status: "active",
                postedAt: "2026-12-11T09:00:00.000Z"
            }
        ];

        const applications = [
            {
                id: "app-1",
                jobId: "job-1",
                jobTitle: "Frontend Web Developer (Tailwind & JS)",
                companyName: "TechNova Solutions",
                employerEmail: "employer@jobsvai.com",
                candidateEmail: "candidate@jobsvai.com",
                candidateName: "Aarav Patel",
                coverNote: "I have built responsive portals with Tailwind CSS and vanilla JavaScript.",
                status: "Shortlisted",
                appliedAt: "2026-12-06T10:30:00.000Z"
            },
            {
                id: "app-2",
                jobId: "job-7",
                jobTitle: "QA Automation Intern",
                companyName: "TechNova Solutions",
                employerEmail: "employer@jobsvai.com",
                candidateEmail: "candidate@jobsvai.com",
                candidateName: "Aarav Patel",
                coverNote: "Excited to contribute to automated UI testing and bug verification.",
                status: "Applied",
                appliedAt: "2026-12-07T14:15:00.000Z"
            }
        ];

        const savedJobs = {
            "candidate@jobsvai.com": ["job-3", "job-5"]
        };

        const contacts = [
            {
                id: "msg-1",
                ticketId: "JP-INQ-104201",
                name: "Kiran Joshi",
                email: "kiran.joshi@example.com",
                mobile: "+880 1711-223344",
                subject: "Bulk Employer Onboarding Inquiry",
                message: "We would like to onboard 5 regional hiring managers in Dhaka to JobsvaiPortal.",
                submittedAt: "2026-12-05T16:40:00.000Z"
            }
        ];

        const rolePermissions = {
            candidate: {
                browseJobs: true,
                applyJobs: true,
                saveJobs: true,
                editProfile: true,
                postJobs: false,
                moderatePlatform: false
            },
            employer: {
                browseJobs: true,
                postJobs: true,
                manageApplicants: true,
                companyVerification: true,
                applyJobs: false,
                moderatePlatform: false
            },
            admin: {
                approveEmployers: true,
                moderateJobs: true,
                manageUsers: true,
                configureRoles: true,
                viewContactMessages: true
            }
        };

        writeJson(KEYS.USERS, users);
        writeJson(KEYS.COMPANIES, companies);
        writeJson(KEYS.JOBS, jobs);
        writeJson(KEYS.APPLICATIONS, applications);
        writeJson(KEYS.SAVED_JOBS, savedJobs);
        writeJson(KEYS.CONTACTS, contacts);
        writeJson(KEYS.ROLE_PERMISSIONS, rolePermissions);
        localStorage.setItem(KEYS.SEED_VERSION, CURRENT_SEED_VERSION);
    }

    function getUsers() {
        return readJson(KEYS.USERS, []);
    }

    function saveUsers(users) {
        writeJson(KEYS.USERS, users);
    }

    function findUserByEmail(email) {
        const target = String(email || "").trim().toLowerCase();
        return getUsers().find((u) => u.email.toLowerCase() === target) || null;
    }

    function getCompanies() {
        return readJson(KEYS.COMPANIES, []);
    }

    function saveCompanies(companies) {
        writeJson(KEYS.COMPANIES, companies);
    }

    function getCompanyById(id) {
        return getCompanies().find((c) => c.id === id) || null;
    }

    function updateCompanyVerification(companyId, status, extraFields) {
        const companies = getCompanies();
        const index = companies.findIndex((c) => c.id === companyId);
        if (index === -1) return null;
        companies[index] = Object.assign({}, companies[index], extraFields || {}, {
            verificationStatus: status,
            updatedAt: new Date().toISOString()
        });
        saveCompanies(companies);
        return companies[index];
    }

    function getJobs() {
        return readJson(KEYS.JOBS, []);
    }

    function saveJobs(jobs) {
        writeJson(KEYS.JOBS, jobs);
    }

    function getJobById(id) {
        return getJobs().find((j) => j.id === id) || null;
    }

    function addJob(jobInput) {
        const jobs = getJobs();
        const skillsArray = Array.isArray(jobInput.skills)
            ? jobInput.skills
            : String(jobInput.skills || "")
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);

        const category = String(jobInput.category || "Software Development").trim();
        const location = String(jobInput.location || "").trim();
        const salary = String(jobInput.salary || "Competitive").trim();

        const newJob = enrichJob({
            id: generateId("job"),
            title: String(jobInput.title || "").trim(),
            companyId: jobInput.companyId || "",
            companyName: String(jobInput.companyName || "").trim(),
            employerEmail: String(jobInput.employerEmail || "").trim(),
            location,
            division: jobInput.division || extractDivision(location),
            categoryId: jobInput.categoryId || getCategoryIdByName(category),
            category,
            type: String(jobInput.type || "Full-Time").trim(),
            experience: String(jobInput.experience || "1-3 Years").trim(),
            salary,
            skills: skillsArray.length ? skillsArray : ["General"],
            description: String(jobInput.description || "").trim(),
            status: "active",
            postedAt: new Date().toISOString()
        });

        jobs.unshift(newJob);
        saveJobs(jobs);
        return newJob;
    }

    function toggleJobStatus(jobId) {
        const jobs = getJobs();
        const job = jobs.find((j) => j.id === jobId);
        if (!job) return null;
        job.status = job.status === "active" ? "paused" : "active";
        saveJobs(jobs);
        return job;
    }

    function deleteJob(jobId) {
        const jobs = getJobs().filter((j) => j.id !== jobId);
        saveJobs(jobs);
    }

    function getApplications() {
        return readJson(KEYS.APPLICATIONS, []);
    }

    function saveApplications(applications) {
        writeJson(KEYS.APPLICATIONS, applications);
    }

    function applyToJob({ jobId, candidateEmail, candidateName, coverNote }) {
        const job = getJobById(jobId);
        if (!job) {
            return { ok: false, error: "Job not found." };
        }
        if (job.status !== "active") {
            return { ok: false, error: "This job is currently paused and not accepting applications." };
        }

        const apps = getApplications();
        const alreadyApplied = apps.some(
            (a) =>
                a.jobId === jobId &&
                a.candidateEmail.toLowerCase() === String(candidateEmail || "").toLowerCase()
        );
        if (alreadyApplied) {
            return { ok: false, error: "You have already applied for this job." };
        }

        const application = {
            id: generateId("app"),
            jobId: job.id,
            jobTitle: job.title,
            companyName: job.companyName,
            employerEmail: job.employerEmail,
            candidateEmail: candidateEmail,
            candidateName: candidateName,
            coverNote: String(coverNote || "").trim() || "Interested in this opportunity.",
            status: "Applied",
            appliedAt: new Date().toISOString()
        };

        apps.unshift(application);
        saveApplications(apps);
        return { ok: true, application };
    }

    function updateApplicationStatus(appId, status) {
        const apps = getApplications();
        const app = apps.find((a) => a.id === appId);
        if (!app) return null;
        app.status = status;
        app.updatedAt = new Date().toISOString();
        saveApplications(apps);
        return app;
    }

    function getSavedJobIds(email) {
        const map = readJson(KEYS.SAVED_JOBS, {});
        const key = String(email || "").toLowerCase();
        return Array.isArray(map[key]) ? map[key] : [];
    }

    function toggleSaveJob(email, jobId) {
        const key = String(email || "").toLowerCase();
        if (!key) return { saved: false, ids: [] };
        const map = readJson(KEYS.SAVED_JOBS, {});
        const current = Array.isArray(map[key]) ? map[key] : [];
        const exists = current.includes(jobId);
        const updated = exists ? current.filter((id) => id !== jobId) : [jobId, ...current];
        map[key] = updated;
        writeJson(KEYS.SAVED_JOBS, map);
        return { saved: !exists, ids: updated };
    }

    function getContacts() {
        return readJson(KEYS.CONTACTS, []);
    }

    function submitContactMessage({ name, email, mobile, subject, message }) {
        const contacts = getContacts();
        const entry = {
            id: generateId("msg"),
            ticketId: `JP-INQ-${String(Date.now()).slice(-6)}`,
            name: String(name || "").trim(),
            email: String(email || "").trim(),
            mobile: String(mobile || "").trim(),
            subject: String(subject || "").trim() || "General Inquiry",
            message: String(message || "").trim(),
            submittedAt: new Date().toISOString()
        };
        contacts.unshift(entry);
        writeJson(KEYS.CONTACTS, contacts);
        return entry;
    }

    function getRolePermissions() {
        return readJson(KEYS.ROLE_PERMISSIONS, {});
    }

    function saveRolePermissions(perms) {
        writeJson(KEYS.ROLE_PERMISSIONS, perms);
    }

    initData();

    window.JobsvaiData = {
        CATEGORIES,
        DIVISIONS,
        getCategoryIdByName,
        parseSalaryRange,
        initData,
        getUsers,
        saveUsers,
        findUserByEmail,
        getCompanies,
        saveCompanies,
        getCompanyById,
        updateCompanyVerification,
        getJobs,
        saveJobs,
        getJobById,
        addJob,
        toggleJobStatus,
        deleteJob,
        getApplications,
        saveApplications,
        applyToJob,
        updateApplicationStatus,
        getSavedJobIds,
        toggleSaveJob,
        getContacts,
        submitContactMessage,
        getRolePermissions,
        saveRolePermissions
    };
})();
