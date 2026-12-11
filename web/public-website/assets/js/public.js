(function () {
    "use strict";

    const esc = (v) => window.JobsvaiUI.escapeHtml(v);

    function getActiveJobs() {
        return window.JobsvaiData.getJobs().filter((j) => j.status === "active");
    }

    function getVerifiedCompanies() {
        return window.JobsvaiData.getCompanies().filter((c) => c.verificationStatus === "verified");
    }

    function getCategoryMeta(cat) {
        const map = {
            "Software Development": {
                bg: "bg-teal-50 text-teal-700 ring-teal-700/15",
                svg: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />'
            },
            "Design & Creative": {
                bg: "bg-slate-100 text-slate-700 ring-slate-700/15",
                svg: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />'
            },
            "Data & Analytics": {
                bg: "bg-sky-50 text-sky-700 ring-sky-700/15",
                svg: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />'
            },
            "Cloud & DevOps": {
                bg: "bg-zinc-100 text-zinc-700 ring-zinc-700/15",
                svg: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />'
            },
            "Finance": {
                bg: "bg-emerald-50 text-emerald-600 ring-emerald-600/15",
                svg: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />'
            },
            "Marketing": {
                bg: "bg-amber-50 text-amber-600 ring-amber-600/15",
                svg: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />'
            }
        };
        return map[cat] || map["Software Development"];
    }

    function renderJobCard(job, savedIds, appliedJobIds) {
        const isSaved = savedIds.includes(job.id);
        const isApplied = appliedJobIds.includes(job.id);
        const compInitial = (job.companyName || "J").trim().charAt(0).toUpperCase();

        const skillBadges = (job.skills || [])
            .slice(0, 4)
            .map(
                (skill) =>
                    `<span class="px-2.5 py-1 rounded-lg bg-slate-100/90 text-slate-700 text-xs font-medium ring-1 ring-slate-200/80">${esc(skill)}</span>`
            )
            .join("");

        return `
            <article class="bento-card p-6 flex flex-col justify-between group">
                <div>
                    <div class="flex items-start justify-between gap-3 mb-4">
                        <div class="flex items-center gap-3 min-w-0">
                            <div class="w-11 h-11 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center shrink-0 shadow-sm text-base">
                                ${esc(compInitial)}
                            </div>
                            <div class="min-w-0">
                                <p class="text-xs font-semibold text-teal-700 truncate">${esc(job.companyName)}</p>
                                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-800 ring-1 ring-teal-700/15 mt-0.5">
                                    ${esc(job.type)}
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            data-action="toggle-save"
                            data-job-id="${esc(job.id)}"
                            title="${isSaved ? "Remove from saved" : "Save job"}"
                            class="p-2 rounded-xl border cursor-pointer transition shrink-0 ${
                                isSaved
                                    ? "bg-amber-50 text-amber-600 border-amber-200"
                                    : "bg-white text-slate-400 border-slate-200 hover:text-teal-700 hover:border-teal-300"
                            }"
                        >
                            <svg class="w-4 h-4" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                            </svg>
                        </button>
                    </div>

                    <h3 class="text-lg font-bold text-slate-900 leading-snug mb-2 group-hover:text-teal-700 transition">${esc(job.title)}</h3>

                    <div class="flex flex-wrap gap-2 text-xs text-slate-600 mb-3">
                        <span class="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/70">
                            <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            ${esc(job.location)}
                        </span>
                        <span class="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/70">
                            ${esc(job.experience)}
                        </span>
                        <span class="inline-flex items-center gap-1 bg-emerald-50/70 text-emerald-800 font-semibold px-2.5 py-1 rounded-lg border border-emerald-200/70">
                            ${esc(job.salary)}
                        </span>
                    </div>

                    <p class="text-sm text-slate-600 mb-4 line-clamp-2 leading-relaxed">${esc(job.description)}</p>

                    <div class="flex flex-wrap gap-1.5 mb-5">
                        ${skillBadges}
                    </div>
                </div>

                <div class="flex items-center justify-between pt-4 border-t border-slate-100">
                    <span class="text-xs text-slate-400 font-medium">${esc(window.JobsvaiUI.formatDate(job.postedAt))}</span>
                    ${
                        isApplied
                            ? `<span class="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20">
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
                                Applied
                               </span>`
                            : `<button
                                type="button"
                                data-action="open-apply"
                                data-job-id="${esc(job.id)}"
                                class="btn-gradient px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                            >
                                Apply Now
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                            </button>`
                    }
                </div>
            </article>
        `;
    }

    function getCandidateContext() {
        const session = window.JobsvaiAuth.getSession();
        if (!session || session.role !== "candidate") {
            return { session, savedIds: [], appliedJobIds: [] };
        }
        const savedIds = window.JobsvaiData.getSavedJobIds(session.email);
        const appliedJobIds = window.JobsvaiData.getApplications()
            .filter((a) => a.candidateEmail.toLowerCase() === session.email.toLowerCase())
            .map((a) => a.jobId);
        return { session, savedIds, appliedJobIds };
    }

    function setupApplyModal(onSuccess) {
        const modal = document.getElementById("apply-modal");
        if (!modal) return { open: () => {} };

        const titleEl = document.getElementById("apply-modal-job-title");
        const companyEl = document.getElementById("apply-modal-company");
        const jobIdInput = document.getElementById("apply-job-id");
        const coverNoteInput = document.getElementById("apply-cover-note");
        const form = document.getElementById("apply-modal-form");
        const closeBtns = modal.querySelectorAll('[data-action="close-apply-modal"]');

        function close() {
            modal.classList.add("hidden");
            modal.classList.remove("flex");
        }

        function open(jobId) {
            const session = window.JobsvaiAuth.getSession();
            if (!session) {
                window.JobsvaiUI.showToast("Please log in as a Candidate to apply for jobs.", "warning");
                setTimeout(() => {
                    window.location.href = "../candidate-panel/login.html";
                }, 900);
                return;
            }
            if (session.role !== "candidate") {
                window.JobsvaiUI.showToast(
                    `Logged in as ${session.role}. Only Candidate accounts can apply for jobs.`,
                    "error"
                );
                return;
            }

            const job = window.JobsvaiData.getJobById(jobId);
            if (!job) return;

            jobIdInput.value = job.id;
            titleEl.textContent = job.title;
            companyEl.textContent = `${job.companyName} • ${job.location}`;
            coverNoteInput.value = "";
            modal.classList.remove("hidden");
            modal.classList.add("flex");
        }

        closeBtns.forEach((btn) => btn.addEventListener("click", close));

        modal.addEventListener("click", (e) => {
            if (e.target === modal) close();
        });

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const session = window.JobsvaiAuth.getSession();
            if (!session || session.role !== "candidate") {
                window.JobsvaiUI.showToast("Candidate login required.", "error");
                return;
            }
            const result = window.JobsvaiData.applyToJob({
                jobId: jobIdInput.value,
                candidateEmail: session.email,
                candidateName: session.name,
                coverNote: coverNoteInput.value
            });

            if (!result.ok) {
                window.JobsvaiUI.showToast(result.error, "error");
                return;
            }

            close();
            window.JobsvaiUI.showToast("Application submitted successfully!", "success");
            if (typeof onSuccess === "function") onSuccess();
        });

        return { open, close };
    }

    function bindJobCardActions(container, rerender) {
        const modalController = setupApplyModal(rerender);
        container.addEventListener("click", (e) => {
            const btn = e.target.closest("button[data-action]");
            if (!btn) return;
            const action = btn.dataset.action;
            const jobId = btn.dataset.jobId;

            if (action === "open-apply") {
                modalController.open(jobId);
            } else if (action === "toggle-save") {
                const session = window.JobsvaiAuth.getSession();
                if (!session || session.role !== "candidate") {
                    window.JobsvaiUI.showToast("Log in as a Candidate to save jobs.", "warning");
                    return;
                }
                const res = window.JobsvaiData.toggleSaveJob(session.email, jobId);
                window.JobsvaiUI.showToast(res.saved ? "Job saved to your dashboard." : "Removed from saved jobs.", "info");
                rerender();
            }
        });
    }

    function initHomePage() {
        const activeJobs = getActiveJobs();
        const verifiedCompanies = getVerifiedCompanies();
        const candidates = window.JobsvaiData.getUsers().filter((u) => u.role === "candidate");

        const statJobs = document.getElementById("stat-jobs-count");
        const statCompanies = document.getElementById("stat-companies-count");
        const statCandidates = document.getElementById("stat-candidates-count");
        if (statJobs) statJobs.textContent = `${activeJobs.length}+`;
        if (statCompanies) statCompanies.textContent = `${verifiedCompanies.length}+`;
        if (statCandidates) statCandidates.textContent = `${candidates.length}+`;

        const categoriesGrid = document.getElementById("home-categories-grid");
        if (categoriesGrid) {
            const categories = window.JobsvaiData.CATEGORIES || [
                { id: "cat-1", name: "Software Development" },
                { id: "cat-2", name: "Design & Creative" },
                { id: "cat-3", name: "Data & Analytics" },
                { id: "cat-4", name: "Cloud & DevOps" },
                { id: "cat-5", name: "Finance" },
                { id: "cat-6", name: "Marketing" }
            ];
            categoriesGrid.innerHTML = categories
                .map((cat) => {
                    const count = activeJobs.filter((j) => j.categoryId === cat.id || j.category === cat.name).length;
                    const meta = getCategoryMeta(cat.name);
                    return `
                        <a href="jobs.html?categoryId=${encodeURIComponent(cat.id)}" class="bento-card p-6 flex items-center justify-between gap-4 group">
                            <div class="flex items-center gap-4">
                                <div class="w-12 h-12 rounded-2xl flex items-center justify-center ring-1 shrink-0 ${meta.bg}">
                                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">${meta.svg}</svg>
                                </div>
                                <div>
                                    <h3 class="font-bold text-slate-900 group-hover:text-teal-700 transition">${esc(cat.name)}</h3>
                                    <p class="text-sm text-slate-500 mt-0.5">${count} Open Role${count === 1 ? "" : "s"}</p>
                                </div>
                            </div>
                            <span class="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-teal-700 text-slate-500 group-hover:text-white flex items-center justify-center transition shrink-0">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
                            </span>
                        </a>
                    `;
                })
                .join("");
        }

        const featuredGrid = document.getElementById("featured-jobs-grid");
        if (featuredGrid) {
            const renderFeatured = () => {
                const { savedIds, appliedJobIds } = getCandidateContext();
                const topJobs = getActiveJobs().slice(0, 6);
                featuredGrid.innerHTML = topJobs
                    .map((job) => renderJobCard(job, savedIds, appliedJobIds))
                    .join("");
            };
            renderFeatured();
            bindJobCardActions(featuredGrid, renderFeatured);
        }

        const companiesGrid = document.getElementById("home-companies-grid");
        if (companiesGrid) {
            const allJobs = getActiveJobs();
            companiesGrid.innerHTML = verifiedCompanies
                .slice(0, 4)
                .map((comp) => {
                    const openCount = allJobs.filter((j) => j.companyId === comp.id || j.companyName === comp.name).length;
                    return `
                        <div class="bento-card p-6 flex flex-col justify-between">
                            <div>
                                <div class="flex items-center justify-between gap-2 mb-4">
                                    <span class="w-11 h-11 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-lg shadow-sm">
                                        ${esc(comp.name.charAt(0))}
                                    </span>
                                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20">
                                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        Verified
                                    </span>
                                </div>
                                <h3 class="font-bold text-slate-900 text-lg">${esc(comp.name)}</h3>
                                <p class="text-xs font-semibold text-teal-700 mt-0.5 mb-2">${esc(comp.industry)} &bull; ${esc(comp.location)}</p>
                                <p class="text-sm text-slate-600 mb-5 leading-relaxed">${esc(comp.description)}</p>
                            </div>
                            <a href="jobs.html?company=${encodeURIComponent(comp.name)}" class="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-teal-700 transition">
                                View ${openCount} Open Job${openCount === 1 ? "" : "s"}
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                            </a>
                        </div>
                    `;
                })
                .join("");
        }
    }

    function initJobsPage() {
        const keywordInput = document.getElementById("filter-keyword");
        const divisionSelect = document.getElementById("filter-division");
        const categoryBox = document.getElementById("filter-category-checkboxes");
        const salaryMinInput = document.getElementById("filter-salary-min");
        const salaryMaxInput = document.getElementById("filter-salary-max");
        const salaryMinLabel = document.getElementById("salary-min-label");
        const salaryMaxLabel = document.getElementById("salary-max-label");
        const salaryRangeFill = document.getElementById("salary-range-fill");
        const typeSelect = document.getElementById("filter-type");
        const sortSelect = document.getElementById("filter-sort");
        const clearBtn = document.getElementById("clear-filters-btn");
        const mobileFiltersBtn = document.getElementById("mobile-filters-toggle");
        const sidebarEl = document.getElementById("jobs-filter-sidebar");
        const activeChipsEl = document.getElementById("active-filter-chips");
        const activeFilterBanner = document.getElementById("active-company-banner");
        const countEl = document.getElementById("jobs-result-count");
        const pageIndicatorEl = document.getElementById("jobs-page-indicator");
        const grid = document.getElementById("jobs-list-grid");
        const paginationEl = document.getElementById("jobs-pagination");
        const resultsSection = document.getElementById("jobs-results-section");

        const CATEGORIES = window.JobsvaiData.CATEGORIES || [];
        const DIVISIONS = window.JobsvaiData.DIVISIONS || [];
        const SALARY_MAX_LIMIT = 25;
        const PAGE_SIZE = 6;

        const state = {
            keyword: "",
            categoryIds: [],
            division: "",
            salaryMin: 0,
            salaryMax: SALARY_MAX_LIMIT,
            type: "",
            company: "",
            sort: "newest",
            page: 1
        };

        if (mobileFiltersBtn && sidebarEl) {
            mobileFiltersBtn.addEventListener("click", () => {
                sidebarEl.classList.toggle("hidden");
            });
        }

        if (divisionSelect) {
            divisionSelect.innerHTML = `<option value="">All Divisions</option>` +
                DIVISIONS.map((div) => `<option value="${esc(div)}">${esc(div)}</option>`).join("");
        }

        function hydrateStateFromUrl() {
            const params = new URLSearchParams(window.location.search);
            state.keyword = params.get("keyword") || "";
            state.company = params.get("company") || "";
            state.type = params.get("type") || "";
            state.sort = params.get("sort") || "newest";

            const divParam = params.get("division") || params.get("location") || "";
            state.division = divParam;

            const catIds = [];
            params.getAll("categoryId").forEach((val) => {
                val.split(",").map((s) => s.trim()).filter(Boolean).forEach((id) => {
                    if (!catIds.includes(id)) catIds.push(id);
                });
            });
            const catName = params.get("category");
            if (catName && window.JobsvaiData.getCategoryIdByName) {
                const mappedId = window.JobsvaiData.getCategoryIdByName(catName);
                if (mappedId && !catIds.includes(mappedId)) catIds.push(mappedId);
            }
            state.categoryIds = catIds;

            const minVal = parseFloat(params.get("salaryMin"));
            const maxVal = parseFloat(params.get("salaryMax"));
            state.salaryMin = Number.isFinite(minVal) ? Math.max(0, Math.min(SALARY_MAX_LIMIT, minVal)) : 0;
            state.salaryMax = Number.isFinite(maxVal) ? Math.max(state.salaryMin, Math.min(SALARY_MAX_LIMIT, maxVal)) : SALARY_MAX_LIMIT;

            const pageParam = parseInt(params.get("page"), 10);
            state.page = Number.isFinite(pageParam) && pageParam >= 1 ? pageParam : 1;
        }

        function syncControlsFromState() {
            if (keywordInput) keywordInput.value = state.keyword;
            if (divisionSelect) divisionSelect.value = state.division;
            if (typeSelect) typeSelect.value = state.type;
            if (sortSelect) sortSelect.value = state.sort;
            if (salaryMinInput) salaryMinInput.value = String(state.salaryMin);
            if (salaryMaxInput) salaryMaxInput.value = String(state.salaryMax);
            updateSalarySliderUI();
        }

        function syncUrlFromState() {
            const params = new URLSearchParams();
            if (state.keyword.trim()) params.set("keyword", state.keyword.trim());
            if (state.categoryIds.length) params.set("categoryId", state.categoryIds.join(","));
            if (state.division) params.set("division", state.division);
            if (state.salaryMin > 0) params.set("salaryMin", String(state.salaryMin));
            if (state.salaryMax < SALARY_MAX_LIMIT) params.set("salaryMax", String(state.salaryMax));
            if (state.type) params.set("type", state.type);
            if (state.company) params.set("company", state.company);
            if (state.sort !== "newest") params.set("sort", state.sort);
            if (state.page > 1) params.set("page", String(state.page));

            const qs = params.toString();
            window.history.replaceState({}, "", qs ? `jobs.html?${qs}` : "jobs.html");
        }

        function updateSalarySliderUI() {
            if (salaryMinLabel) salaryMinLabel.textContent = `₹${state.salaryMin} LPA`;
            if (salaryMaxLabel) {
                salaryMaxLabel.textContent = state.salaryMax >= SALARY_MAX_LIMIT ? `₹${SALARY_MAX_LIMIT}+ LPA` : `₹${state.salaryMax} LPA`;
            }
            if (salaryRangeFill) {
                const leftPct = (state.salaryMin / SALARY_MAX_LIMIT) * 100;
                const widthPct = ((state.salaryMax - state.salaryMin) / SALARY_MAX_LIMIT) * 100;
                salaryRangeFill.style.left = `${leftPct}%`;
                salaryRangeFill.style.width = `${widthPct}%`;
            }
        }

        function matchesBaseFilters(job, includeCategoryFilter) {
            const kw = state.keyword.trim().toLowerCase();
            const matchesKw =
                !kw ||
                job.title.toLowerCase().includes(kw) ||
                job.companyName.toLowerCase().includes(kw) ||
                job.description.toLowerCase().includes(kw) ||
                (job.division || "").toLowerCase().includes(kw) ||
                (job.category || "").toLowerCase().includes(kw) ||
                (job.skills || []).some((s) => s.toLowerCase().includes(kw));

            const matchesDiv =
                !state.division ||
                (job.division || "").toLowerCase() === state.division.toLowerCase() ||
                job.location.toLowerCase().includes(state.division.toLowerCase());

            const jobMin = typeof job.salaryMin === "number" ? job.salaryMin : 0;
            const jobMax = typeof job.salaryMax === "number" ? job.salaryMax : SALARY_MAX_LIMIT;
            const matchesSalary = jobMax >= state.salaryMin && jobMin <= state.salaryMax;

            const matchesType = !state.type || job.type === state.type;
            const matchesComp = !state.company || job.companyName.toLowerCase() === state.company.toLowerCase();
            const matchesCat =
                !includeCategoryFilter ||
                !state.categoryIds.length ||
                state.categoryIds.includes(job.categoryId);

            return matchesKw && matchesDiv && matchesSalary && matchesType && matchesComp && matchesCat;
        }

        function renderCategoryCheckboxes(activeJobs) {
            if (!categoryBox) return;
            categoryBox.innerHTML = CATEGORIES.map((cat) => {
                const count = activeJobs.filter(
                    (job) => job.categoryId === cat.id && matchesBaseFilters(job, false)
                ).length;
                const checked = state.categoryIds.includes(cat.id) ? "checked" : "";
                return `
                    <label class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border cursor-pointer transition ${
                        checked
                            ? "border-teal-300 bg-teal-50/70 text-teal-900"
                            : "border-slate-200/80 hover:bg-slate-50 text-slate-700"
                    }">
                        <span class="flex items-center gap-2.5 min-w-0">
                            <input type="checkbox" value="${esc(cat.id)}" data-filter-cat="${esc(cat.id)}" ${checked} class="w-4 h-4 accent-teal-700 rounded cursor-pointer shrink-0">
                            <span class="text-xs font-semibold truncate">${esc(cat.name)}</span>
                        </span>
                        <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            checked ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600"
                        }">${count}</span>
                    </label>
                `;
            }).join("");
        }

        function renderActiveFilterChips() {
            if (!activeChipsEl) return;
            const chips = [];

            if (state.keyword.trim()) {
                chips.push({ type: "keyword", label: `Keyword: "${state.keyword.trim()}"` });
            }
            state.categoryIds.forEach((cid) => {
                const cat = CATEGORIES.find((c) => c.id === cid);
                chips.push({
                    type: "category",
                    value: cid,
                    label: `${cat ? cat.name : cid} (${cid})`
                });
            });
            if (state.division) {
                chips.push({ type: "division", label: `Division: ${state.division}` });
            }
            if (state.salaryMin > 0 || state.salaryMax < SALARY_MAX_LIMIT) {
                chips.push({ type: "salary", label: `Salary: ₹${state.salaryMin}–${state.salaryMax} LPA` });
            }
            if (state.type) {
                chips.push({ type: "type", label: `Type: ${state.type}` });
            }

            if (!chips.length) {
                activeChipsEl.classList.add("hidden");
                activeChipsEl.innerHTML = "";
                return;
            }

            activeChipsEl.classList.remove("hidden");
            activeChipsEl.classList.add("flex");
            activeChipsEl.innerHTML = chips
                .map(
                    (chip) => `
                    <button type="button" data-remove-chip="${esc(chip.type)}" data-chip-value="${esc(chip.value || "")}" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-teal-200 text-teal-800 text-xs font-semibold hover:bg-teal-50 cursor-pointer transition">
                        <span>${esc(chip.label)}</span>
                        <span class="text-teal-600 font-bold">&times;</span>
                    </button>
                `
                )
                .join("");
        }

        function renderPagination(totalItems, totalPages) {
            if (!paginationEl) return;
            if (totalItems === 0 || totalPages <= 1) {
                paginationEl.innerHTML = "";
                return;
            }

            const prevDisabled = state.page <= 1;
            const nextDisabled = state.page >= totalPages;

            let pagesHtml = "";
            for (let p = 1; p <= totalPages; p++) {
                const active = p === state.page;
                pagesHtml += `
                    <button type="button" data-page-num="${p}" class="w-9 h-9 rounded-xl text-xs font-bold cursor-pointer transition ${
                        active
                            ? "btn-gradient"
                            : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                    }">
                        ${p}
                    </button>
                `;
            }

            paginationEl.innerHTML = `
                <div class="text-xs font-semibold text-slate-500">
                    Page ${state.page} of ${totalPages}
                </div>
                <div class="flex items-center gap-2">
                    <button type="button" data-page-num="${state.page - 1}" ${prevDisabled ? "disabled" : ""} class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                        &larr; Previous
                    </button>
                    <div class="flex items-center gap-1.5">${pagesHtml}</div>
                    <button type="button" data-page-num="${state.page + 1}" ${nextDisabled ? "disabled" : ""} class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                        Next &rarr;
                    </button>
                </div>
            `;
        }

        function renderList() {
            const activeJobs = getActiveJobs();
            renderCategoryCheckboxes(activeJobs);
            renderActiveFilterChips();

            if (activeFilterBanner) {
                if (state.company) {
                    activeFilterBanner.classList.remove("hidden");
                    activeFilterBanner.innerHTML = `
                        <span>Filtering openings at <strong>${esc(state.company)}</strong></span>
                        <button type="button" id="clear-company-filter" class="underline font-semibold cursor-pointer">Show All Companies</button>
                    `;
                    document.getElementById("clear-company-filter").addEventListener("click", () => {
                        state.company = "";
                        state.page = 1;
                        renderList();
                    });
                } else {
                    activeFilterBanner.classList.add("hidden");
                    activeFilterBanner.innerHTML = "";
                }
            }

            let filtered = activeJobs.filter((job) => matchesBaseFilters(job, true));

            if (state.sort === "salary_desc") {
                filtered.sort((a, b) => (b.salaryMax || 0) - (a.salaryMax || 0));
            } else if (state.sort === "salary_asc") {
                filtered.sort((a, b) => (a.salaryMin || 0) - (b.salaryMin || 0));
            } else {
                filtered.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));
            }

            const total = filtered.length;
            const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
            if (state.page > totalPages) state.page = totalPages;

            const startIdx = (state.page - 1) * PAGE_SIZE;
            const endIdx = Math.min(startIdx + PAGE_SIZE, total);
            const pagedJobs = filtered.slice(startIdx, endIdx);

            syncUrlFromState();

            if (countEl) {
                countEl.textContent = total
                    ? `Showing ${startIdx + 1}–${endIdx} of ${total} open role${total === 1 ? "" : "s"}`
                    : "0 open roles matching your filters";
            }
            if (pageIndicatorEl) {
                pageIndicatorEl.textContent = total ? `Page ${state.page} of ${totalPages}` : "";
            }

            if (!pagedJobs.length) {
                grid.innerHTML = `
                    <div class="col-span-full bento-card p-12 text-center">
                        <h3 class="text-lg font-bold text-slate-900 mb-2">No matching jobs found</h3>
                        <p class="text-sm text-slate-500 mb-4">Try clearing some category checkboxes, expanding the salary slider, or switching division.</p>
                    </div>
                `;
                renderPagination(0, 1);
                return;
            }

            const { savedIds, appliedJobIds } = getCandidateContext();
            grid.innerHTML = pagedJobs.map((job) => renderJobCard(job, savedIds, appliedJobIds)).join("");
            renderPagination(total, totalPages);
        }

        if (keywordInput) {
            keywordInput.addEventListener("input", () => {
                state.keyword = keywordInput.value;
                state.page = 1;
                renderList();
            });
        }

        if (divisionSelect) {
            divisionSelect.addEventListener("change", () => {
                state.division = divisionSelect.value;
                state.page = 1;
                renderList();
            });
        }

        if (typeSelect) {
            typeSelect.addEventListener("change", () => {
                state.type = typeSelect.value;
                state.page = 1;
                renderList();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener("change", () => {
                state.sort = sortSelect.value;
                state.page = 1;
                renderList();
            });
        }

        if (categoryBox) {
            categoryBox.addEventListener("change", (e) => {
                const cb = e.target.closest("input[data-filter-cat]");
                if (!cb) return;
                const cid = cb.value;
                if (cb.checked) {
                    if (!state.categoryIds.includes(cid)) state.categoryIds.push(cid);
                } else {
                    state.categoryIds = state.categoryIds.filter((id) => id !== cid);
                }
                state.page = 1;
                renderList();
            });
        }

        if (salaryMinInput && salaryMaxInput) {
            salaryMinInput.addEventListener("input", () => {
                let val = parseFloat(salaryMinInput.value);
                if (val > state.salaryMax) {
                    val = state.salaryMax;
                    salaryMinInput.value = String(val);
                }
                state.salaryMin = val;
                state.page = 1;
                updateSalarySliderUI();
                renderList();
            });

            salaryMaxInput.addEventListener("input", () => {
                let val = parseFloat(salaryMaxInput.value);
                if (val < state.salaryMin) {
                    val = state.salaryMin;
                    salaryMaxInput.value = String(val);
                }
                state.salaryMax = val;
                state.page = 1;
                updateSalarySliderUI();
                renderList();
            });
        }

        document.querySelectorAll("button[data-salary-preset]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const [minP, maxP] = btn.dataset.salaryPreset.split(",").map(Number);
                state.salaryMin = minP;
                state.salaryMax = maxP;
                state.page = 1;
                syncControlsFromState();
                renderList();
            });
        });

        if (activeChipsEl) {
            activeChipsEl.addEventListener("click", (e) => {
                const chipBtn = e.target.closest("button[data-remove-chip]");
                if (!chipBtn) return;
                const kind = chipBtn.dataset.removeChip;
                const val = chipBtn.dataset.chipValue;
                if (kind === "keyword") state.keyword = "";
                if (kind === "category") state.categoryIds = state.categoryIds.filter((id) => id !== val);
                if (kind === "division") state.division = "";
                if (kind === "salary") {
                    state.salaryMin = 0;
                    state.salaryMax = SALARY_MAX_LIMIT;
                }
                if (kind === "type") state.type = "";
                state.page = 1;
                syncControlsFromState();
                renderList();
            });
        }

        if (paginationEl) {
            paginationEl.addEventListener("click", (e) => {
                const pageBtn = e.target.closest("button[data-page-num]");
                if (!pageBtn || pageBtn.disabled) return;
                const nextPage = parseInt(pageBtn.dataset.pageNum, 10);
                if (!Number.isFinite(nextPage) || nextPage < 1 || nextPage === state.page) return;
                state.page = nextPage;
                renderList();
                if (resultsSection) {
                    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener("click", () => {
                state.keyword = "";
                state.categoryIds = [];
                state.division = "";
                state.salaryMin = 0;
                state.salaryMax = SALARY_MAX_LIMIT;
                state.type = "";
                state.company = "";
                state.sort = "newest";
                state.page = 1;
                syncControlsFromState();
                renderList();
            });
        }

        hydrateStateFromUrl();
        syncControlsFromState();
        renderList();
        bindJobCardActions(grid, renderList);
    }

    function initCompaniesPage() {
        const searchInput = document.getElementById("company-search");
        const industrySelect = document.getElementById("company-industry");
        const sortSelect = document.getElementById("company-sort");
        const hiringOnlyCheckbox = document.getElementById("company-hiring-only");
        const grid = document.getElementById("companies-list-grid");
        const countEl = document.getElementById("companies-count");
        const kpiVerified = document.getElementById("companies-kpi-verified");
        const kpiVacancies = document.getElementById("companies-kpi-vacancies");
        const kpiHiring = document.getElementById("companies-kpi-hiring");

        const renderCompanies = () => {
            const q = String(searchInput ? searchInput.value : "").trim().toLowerCase();
            const ind = industrySelect ? industrySelect.value : "";
            const sortBy = sortSelect ? sortSelect.value : "vacancies_desc";
            const hiringOnly = Boolean(hiringOnlyCheckbox && hiringOnlyCheckbox.checked);

            const activeJobs = getActiveJobs();
            const allVerified = getVerifiedCompanies().map((comp) => {
                const companyJobs = activeJobs.filter(
                    (j) => j.companyId === comp.id || j.companyName === comp.name
                );
                return {
                    comp,
                    companyJobs,
                    openCount: companyJobs.length
                };
            });

            const totalActiveVacancies = allVerified.reduce((sum, item) => sum + item.openCount, 0);
            const activelyHiringCount = allVerified.filter((item) => item.openCount > 0).length;

            if (kpiVerified) kpiVerified.textContent = String(allVerified.length);
            if (kpiVacancies) kpiVacancies.textContent = String(totalActiveVacancies);
            if (kpiHiring) kpiHiring.textContent = String(activelyHiringCount);

            let list = allVerified.filter(({ comp, openCount }) => {
                const matchQ =
                    !q ||
                    comp.name.toLowerCase().includes(q) ||
                    comp.location.toLowerCase().includes(q) ||
                    comp.industry.toLowerCase().includes(q) ||
                    comp.description.toLowerCase().includes(q);
                const matchInd = !ind || comp.industry === ind;
                const matchHiring = !hiringOnly || openCount > 0;
                return matchQ && matchInd && matchHiring;
            });

            if (sortBy === "name_asc") {
                list.sort((a, b) => a.comp.name.localeCompare(b.comp.name));
            } else {
                list.sort((a, b) => b.openCount - a.openCount || a.comp.name.localeCompare(b.comp.name));
            }

            if (countEl) {
                countEl.textContent = `Showing ${list.length} verified employer${list.length === 1 ? "" : "s"}`;
            }

            if (!list.length) {
                grid.innerHTML = `
                    <div class="col-span-full bento-card p-10 text-center text-slate-500">
                        No verified employers match your current filters.
                    </div>
                `;
                return;
            }

            grid.innerHTML = list
                .map(({ comp, companyJobs, openCount }) => {
                    const previewRoles = companyJobs
                        .slice(0, 2)
                        .map(
                            (j) => `
                            <a href="jobs.html?company=${encodeURIComponent(comp.name)}&keyword=${encodeURIComponent(j.title)}" class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 hover:bg-teal-50/70 border border-slate-200/70 text-xs transition">
                                <span class="font-semibold text-slate-800 truncate">${esc(j.title)}</span>
                                <span class="text-teal-700 font-semibold shrink-0">${esc(j.salary)}</span>
                            </a>
                        `
                        )
                        .join("");

                    return `
                        <article class="bento-card p-6 flex flex-col justify-between">
                            <div>
                                <div class="flex items-start justify-between gap-3 mb-4">
                                    <div class="w-12 h-12 rounded-2xl bg-slate-900 text-white font-bold text-xl flex items-center justify-center shadow-sm">
                                        ${esc(comp.name.charAt(0))}
                                    </div>
                                    <div class="flex flex-col items-end gap-1.5">
                                        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20">
                                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                            Verified
                                        </span>
                                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 ring-1 ring-teal-700/15">
                                            ${openCount} Active Vacanc${openCount === 1 ? "y" : "ies"}
                                        </span>
                                    </div>
                                </div>
                                <h3 class="text-xl font-bold text-slate-900 mb-1">${esc(comp.name)}</h3>
                                <p class="text-xs font-semibold text-teal-700 mb-2">${esc(comp.industry)}</p>
                                <p class="text-xs text-slate-500 mb-3">${esc(comp.location)} &bull; ${esc(comp.size || "Growing Team")}</p>
                                <p class="text-sm text-slate-600 mb-4 leading-relaxed">${esc(comp.description)}</p>
                                ${previewRoles ? `<div class="space-y-2 mb-5">${previewRoles}</div>` : ""}
                            </div>
                            <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
                                <span class="text-xs font-semibold text-slate-500">${openCount} Open Role${openCount === 1 ? "" : "s"}</span>
                                <a href="jobs.html?company=${encodeURIComponent(comp.name)}" class="btn-gradient px-4 py-2 rounded-xl text-xs font-semibold">
                                    View ${openCount} Vacanc${openCount === 1 ? "y" : "ies"} &rarr;
                                </a>
                            </div>
                        </article>
                    `;
                })
                .join("");
        };

        if (searchInput) searchInput.addEventListener("input", renderCompanies);
        if (industrySelect) industrySelect.addEventListener("change", renderCompanies);
        if (sortSelect) sortSelect.addEventListener("change", renderCompanies);
        if (hiringOnlyCheckbox) hiringOnlyCheckbox.addEventListener("change", renderCompanies);
        renderCompanies();
    }

    function initAboutPage() {
        const employersEl = document.getElementById("about-stat-employers");
        const vacanciesEl = document.getElementById("about-stat-vacancies");
        const candidatesEl = document.getElementById("about-stat-candidates");

        const verifiedEmployers = getVerifiedCompanies().length;
        const activeVacancies = getActiveJobs().length;
        const candidates = window.JobsvaiData.getUsers().filter((u) => u.role === "candidate").length;

        if (employersEl) employersEl.textContent = `${verifiedEmployers}+`;
        if (vacanciesEl) vacanciesEl.textContent = `${activeVacancies}+`;
        if (candidatesEl) candidatesEl.textContent = `${candidates}+`;
    }

    function initContactPage() {
        const form = document.getElementById("contact-form");
        const feedbackEl = document.getElementById("contact-feedback");
        const ticketIdEl = document.getElementById("contact-ticket-id");
        const errorEl = document.getElementById("contact-error");
        if (!form) return;

        function showContactError(msg) {
            if (!errorEl) return;
            if (!msg) {
                errorEl.classList.add("hidden");
                errorEl.textContent = "";
                return;
            }
            errorEl.textContent = msg;
            errorEl.classList.remove("hidden");
        }

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            showContactError("");
            if (feedbackEl) feedbackEl.classList.add("hidden");

            const name = document.getElementById("contact-name").value.trim();
            const email = document.getElementById("contact-email").value.trim();
            const mobileEl = document.getElementById("contact-mobile");
            const mobile = mobileEl ? mobileEl.value.trim() : "";
            const subject = document.getElementById("contact-subject").value.trim();
            const message = document.getElementById("contact-message").value.trim();

            if (!name || !email || !mobile || !message) {
                showContactError("Please enter your name, email, mobile number, and inquiry message.");
                return;
            }

            const digitsOnly = mobile.replace(/\D/g, "");
            if (digitsOnly.length < 8) {
                showContactError("Please enter a valid mobile number (at least 8 digits).");
                return;
            }

            if (message.length < 10) {
                showContactError("Please provide a slightly more detailed inquiry message (at least 10 characters).");
                return;
            }

            const entry = window.JobsvaiData.submitContactMessage({
                name,
                email,
                mobile,
                subject,
                message
            });

            form.reset();
            if (ticketIdEl) ticketIdEl.textContent = entry.ticketId || entry.id;
            if (feedbackEl) feedbackEl.classList.remove("hidden");
            window.JobsvaiUI.showToast(`Inquiry ${entry.ticketId} submitted to Dhaka Support Desk!`, "success");
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        const page = document.body.dataset.page;
        if (page === "home") initHomePage();
        if (page === "jobs") initJobsPage();
        if (page === "companies") initCompaniesPage();
        if (page === "about") initAboutPage();
        if (page === "contact") initContactPage();
    });
})();
