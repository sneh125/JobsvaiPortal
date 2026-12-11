(function () {
    "use strict";

    const esc = (v) => window.JobsvaiUI.escapeHtml(v);

    function showError(boxId, message) {
        const el = document.getElementById(boxId);
        if (!el) return;
        if (!message) {
            el.classList.add("hidden");
            el.textContent = "";
            return;
        }
        el.textContent = message;
        el.classList.remove("hidden");
    }

    function initEmployerLogin() {
        const session = window.JobsvaiAuth.getSession();
        if (session && session.role === "employer") {
            window.location.href = "dashboard.html";
            return;
        }

        const form = document.getElementById("employer-login-form");
        const emailInput = document.getElementById("login-email");
        const passwordInput = document.getElementById("login-password");
        const fillVerifiedBtn = document.getElementById("fill-demo-employer");
        const fillPendingBtn = document.getElementById("fill-pending-employer");

        if (fillVerifiedBtn) {
            fillVerifiedBtn.addEventListener("click", () => {
                emailInput.value = "employer@jobsvai.com";
                passwordInput.value = "Employer@123";
            });
        }
        if (fillPendingBtn) {
            fillPendingBtn.addEventListener("click", () => {
                emailInput.value = "hr@brightwave.in";
                passwordInput.value = "Employer@123";
            });
        }

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            showError("login-error", "");

            const res = window.JobsvaiAuth.login(emailInput.value, passwordInput.value, "employer");
            if (!res.ok) {
                showError("login-error", res.error);
                return;
            }

            window.location.href = "dashboard.html";
        });
    }

    function initEmployerRegister() {
        const form = document.getElementById("employer-register-form");
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            showError("register-error", "");

            const name = document.getElementById("emp-name").value.trim();
            const companyName = document.getElementById("emp-company").value.trim();
            const email = document.getElementById("emp-email").value.trim();
            const phone = document.getElementById("emp-phone").value.trim();
            const industry = document.getElementById("emp-industry").value;
            const location = document.getElementById("emp-location").value.trim();
            const website = document.getElementById("emp-website").value.trim();
            const password = document.getElementById("emp-password").value;
            const confirmPassword = document.getElementById("emp-confirm-password").value;

            if (password.length < 6) {
                showError("register-error", "Password must be at least 6 characters long.");
                return;
            }
            if (password !== confirmPassword) {
                showError("register-error", "Passwords do not match.");
                return;
            }

            const res = window.JobsvaiAuth.registerEmployer({
                name,
                companyName,
                email,
                phone,
                industry,
                website,
                location,
                password
            });

            if (!res.ok) {
                showError("register-error", res.error);
                return;
            }

            sessionStorage.setItem(
                "jp_flash",
                JSON.stringify({
                    message: "Employer account created! Submit company verification documents next.",
                    type: "success"
                })
            );
            window.location.href = "company-verify.html";
        });
    }

    function initCompanyVerify() {
        const session = window.JobsvaiAuth.requireRole("employer", "login.html");
        if (!session) return;

        const companyNameEl = document.getElementById("verify-company-name");
        const statusBadgeEl = document.getElementById("verify-status-badge");
        const regInput = document.getElementById("verify-reg-no");
        const gstInput = document.getElementById("verify-gst-no");
        const addrInput = document.getElementById("verify-address");
        const docInput = document.getElementById("verify-doc-name");
        const form = document.getElementById("company-verify-form");

        function renderCompanyState() {
            const comp = window.JobsvaiData.getCompanyById(session.companyId);
            if (!comp) return;
            companyNameEl.textContent = comp.name;
            statusBadgeEl.textContent = window.JobsvaiUI.formatStatusLabel(comp.verificationStatus);
            statusBadgeEl.className = `px-3 py-1 rounded-full text-xs font-semibold ${window.JobsvaiUI.getStatusBadgeClass(comp.verificationStatus)}`;
            regInput.value = comp.registrationNo || "";
            gstInput.value = comp.gstNo || "";
            addrInput.value = comp.address || comp.location || "";
            docInput.value = comp.documentName || "";
        }

        renderCompanyState();

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            showError("verify-error", "");

            const res = window.JobsvaiAuth.submitCompanyVerification(session.companyId, {
                registrationNo: regInput.value,
                gstNo: gstInput.value,
                address: addrInput.value,
                documentName: docInput.value
            });

            if (!res.ok) {
                showError("verify-error", res.error);
                return;
            }

            renderCompanyState();
            window.JobsvaiUI.showToast(
                "Verification submitted! Status is now Under Review for Admin approval.",
                "success"
            );
        });
    }

    function initEmployerForgot() {
        const step1 = document.getElementById("forgot-step-1");
        const step2 = document.getElementById("forgot-step-2");
        const demoBox = document.getElementById("reset-otp-demo-box");
        const demoCodeEl = document.getElementById("reset-otp-demo-code");
        const emailLabel = document.getElementById("reset-target-email");

        let activeEmail = "";

        step1.addEventListener("submit", (e) => {
            e.preventDefault();
            showError("forgot-error", "");

            const email = document.getElementById("forgot-email").value.trim();
            const res = window.JobsvaiAuth.requestPasswordReset(email, "employer");
            if (!res.ok) {
                showError("forgot-error", res.error);
                return;
            }

            activeEmail = res.email;
            emailLabel.textContent = activeEmail;
            demoCodeEl.textContent = res.otp;
            demoBox.classList.remove("hidden");
            step1.classList.add("hidden");
            step2.classList.remove("hidden");
            window.JobsvaiUI.showToast("Reset OTP sent!", "info");
        });

        step2.addEventListener("submit", (e) => {
            e.preventDefault();
            showError("forgot-error", "");

            const code = document.getElementById("reset-otp").value.trim();
            const newPassword = document.getElementById("reset-new-password").value;
            const confirmPassword = document.getElementById("reset-confirm-password").value;

            if (newPassword !== confirmPassword) {
                showError("forgot-error", "New passwords do not match.");
                return;
            }

            const res = window.JobsvaiAuth.resetPassword(activeEmail, code, newPassword);
            if (!res.ok) {
                showError("forgot-error", res.error);
                return;
            }

            sessionStorage.setItem(
                "jp_flash",
                JSON.stringify({
                    message: "Password updated! Sign in with your new employer password.",
                    type: "success"
                })
            );
            window.location.href = "login.html";
        });
    }

    function initEmployerDashboard() {
        const session = window.JobsvaiAuth.requireRole("employer", "login.html");
        if (!session) return;

        document.getElementById("emp-user-name").textContent = session.name;
        document.getElementById("emp-company-name").textContent = session.companyName || "Employer";
        const avatarEl = document.getElementById("emp-company-avatar");
        if (avatarEl) {
            avatarEl.textContent = (session.companyName || "E").trim().charAt(0).toUpperCase();
        }

        document.querySelectorAll('[data-action="employer-logout"]').forEach((btn) => {
            btn.addEventListener("click", () => {
                window.JobsvaiAuth.logout("login.html");
            });
        });

        const navButtons = document.querySelectorAll("[data-tab-target]");
        const tabPanels = document.querySelectorAll("[data-tab-panel]");

        function switchTab(tabId) {
            navButtons.forEach((btn) => {
                const isActive = btn.dataset.tabTarget === tabId;
                btn.className = isActive
                    ? "w-full flex items-center gap-3 text-left px-4 py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-sm cursor-pointer shadow-sm transition"
                    : "w-full flex items-center gap-3 text-left px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium text-sm cursor-pointer transition";
            });
            tabPanels.forEach((panel) => {
                panel.classList.toggle("hidden", panel.dataset.tabPanel !== tabId);
            });
        }

        navButtons.forEach((btn) => {
            btn.addEventListener("click", () => switchTab(btn.dataset.tabTarget));
        });

        function getEmployerJobs() {
            return window.JobsvaiData
                .getJobs()
                .filter(
                    (j) =>
                        (session.companyId && j.companyId === session.companyId) ||
                        j.employerEmail.toLowerCase() === session.email.toLowerCase()
                );
        }

        function renderAll() {
            const comp = window.JobsvaiData.getCompanyById(session.companyId);
            const verifyStatus = comp ? comp.verificationStatus : "pending";
            const banner = document.getElementById("emp-verification-banner");

            if (banner) {
                if (verifyStatus === "verified") {
                    banner.className = "rounded-2xl border border-emerald-200 bg-emerald-50/90 text-emerald-900 px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-sm";
                    banner.innerHTML = `
                        <div class="text-sm">
                            <strong class="font-bold">Company Verified:</strong>
                            <span>${esc(session.companyName)} is approved and visible in the Public Verified Companies directory.</span>
                        </div>
                        <a href="company-verify.html" class="text-xs font-semibold underline">View Details</a>
                    `;
                } else {
                    banner.className = "rounded-2xl border border-amber-200 bg-amber-50/90 text-amber-900 px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-sm";
                    banner.innerHTML = `
                        <div class="text-sm">
                            <strong class="font-bold">Verification Status: ${esc(window.JobsvaiUI.formatStatusLabel(verifyStatus))}</strong>
                            <span class="block sm:inline sm:ml-1">Submit your company documents so Admin can approve your Verified badge.</span>
                        </div>
                        <a href="company-verify.html" class="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold">
                            Complete Verification
                        </a>
                    `;
                }
            }

            const myJobs = getEmployerJobs();
            const myJobIds = myJobs.map((j) => j.id);
            const myApps = window.JobsvaiData
                .getApplications()
                .filter(
                    (a) =>
                        myJobIds.includes(a.jobId) ||
                        (a.employerEmail && a.employerEmail.toLowerCase() === session.email.toLowerCase())
                );

            const activeCount = myJobs.filter((j) => j.status === "active").length;
            const shortlistedCount = myApps.filter(
                (a) => a.status === "Shortlisted" || a.status === "Hired"
            ).length;

            document.getElementById("kpi-total-jobs").textContent = String(myJobs.length);
            document.getElementById("kpi-active-jobs").textContent = String(activeCount);
            document.getElementById("kpi-total-applicants").textContent = String(myApps.length);
            document.getElementById("kpi-shortlisted").textContent = String(shortlistedCount);

            const jobsBody = document.getElementById("employer-jobs-body");
            if (!myJobs.length) {
                jobsBody.innerHTML = `
                    <tr>
                        <td colspan="5" class="py-10 text-center text-slate-500 text-sm">
                            No jobs posted yet. Use the <strong>Post a Job</strong> tab to create your first opening.
                        </td>
                    </tr>
                `;
            } else {
                jobsBody.innerHTML = myJobs
                    .map((job) => {
                        const applicantCount = myApps.filter((a) => a.jobId === job.id).length;
                        return `
                            <tr class="border-t border-slate-100 hover:bg-slate-50/70 transition">
                                <td class="py-3.5 px-5">
                                    <div class="font-semibold text-slate-900">${esc(job.title)}</div>
                                    <div class="text-xs text-slate-500">${esc(job.location)} &bull; ${esc(job.type)}</div>
                                </td>
                                <td class="py-3.5 px-5 text-slate-600">${esc(job.category)}</td>
                                <td class="py-3.5 px-5 font-semibold text-slate-700">${applicantCount}</td>
                                <td class="py-3.5 px-5">
                                    <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${window.JobsvaiUI.getStatusBadgeClass(job.status)}">
                                        ${esc(window.JobsvaiUI.formatStatusLabel(job.status))}
                                    </span>
                                </td>
                                <td class="py-3.5 px-5">
                                    <div class="flex items-center gap-2">
                                        <button type="button" data-action="toggle-job" data-job-id="${esc(job.id)}" class="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold cursor-pointer">
                                            ${job.status === "active" ? "Pause" : "Activate"}
                                        </button>
                                        <button type="button" data-action="delete-job" data-job-id="${esc(job.id)}" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer">
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `;
                    })
                    .join("");
            }

            const appsBody = document.getElementById("employer-applicants-body");
            if (!myApps.length) {
                appsBody.innerHTML = `
                    <tr>
                        <td colspan="5" class="py-10 text-center text-slate-500 text-sm">
                            No candidate applications received yet.
                        </td>
                    </tr>
                `;
            } else {
                appsBody.innerHTML = myApps
                    .map(
                        (app) => `
                        <tr class="border-t border-slate-100 hover:bg-slate-50/70 transition">
                            <td class="py-3.5 px-5">
                                <div class="font-semibold text-slate-900">${esc(app.candidateName)}</div>
                                <div class="text-xs text-slate-500">${esc(app.candidateEmail)}</div>
                            </td>
                            <td class="py-3.5 px-5 text-slate-700 font-medium">${esc(app.jobTitle)}</td>
                            <td class="py-3.5 px-5 text-xs text-slate-500 max-w-xs truncate">${esc(app.coverNote || "-")}</td>
                            <td class="py-3.5 px-5">
                                <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${window.JobsvaiUI.getStatusBadgeClass(app.status)}">
                                    ${esc(app.status)}
                                </span>
                            </td>
                            <td class="py-3.5 px-5">
                                <div class="flex flex-wrap items-center gap-1.5">
                                    <button type="button" data-action="app-status" data-app-id="${esc(app.id)}" data-status="Shortlisted" class="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold cursor-pointer">
                                        Shortlist
                                    </button>
                                    <button type="button" data-action="app-status" data-app-id="${esc(app.id)}" data-status="Hired" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold cursor-pointer">
                                        Hire
                                    </button>
                                    <button type="button" data-action="app-status" data-app-id="${esc(app.id)}" data-status="Rejected" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer">
                                        Reject
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `
                    )
                    .join("");
            }
        }

        const postJobForm = document.getElementById("post-job-form");
        if (postJobForm) {
            postJobForm.addEventListener("submit", (e) => {
                e.preventDefault();
                window.JobsvaiData.addJob({
                    title: document.getElementById("job-title").value,
                    companyId: session.companyId,
                    companyName: session.companyName,
                    employerEmail: session.email,
                    location: document.getElementById("job-location").value,
                    category: document.getElementById("job-category").value,
                    type: document.getElementById("job-type").value,
                    experience: document.getElementById("job-experience").value,
                    salary: document.getElementById("job-salary").value,
                    skills: document.getElementById("job-skills").value,
                    description: document.getElementById("job-description").value
                });
                postJobForm.reset();
                window.JobsvaiUI.showToast("Job published! It is now live on Find Jobs.", "success");
                renderAll();
                switchTab("manage-jobs");
            });
        }

        document.body.addEventListener("click", (e) => {
            const btn = e.target.closest("button[data-action]");
            if (!btn) return;
            const action = btn.dataset.action;

            if (action === "toggle-job") {
                window.JobsvaiData.toggleJobStatus(btn.dataset.jobId);
                window.JobsvaiUI.showToast("Job status updated.", "info");
                renderAll();
            } else if (action === "delete-job") {
                window.JobsvaiData.deleteJob(btn.dataset.jobId);
                window.JobsvaiUI.showToast("Job deleted.", "warning");
                renderAll();
            } else if (action === "app-status") {
                window.JobsvaiData.updateApplicationStatus(btn.dataset.appId, btn.dataset.status);
                window.JobsvaiUI.showToast(`Applicant marked as ${btn.dataset.status}.`, "success");
                renderAll();
            }
        });

        switchTab("overview");
        renderAll();
    }

    document.addEventListener("DOMContentLoaded", () => {
        const page = document.body.dataset.page;
        if (page === "employer-login") initEmployerLogin();
        if (page === "employer-register") initEmployerRegister();
        if (page === "employer-verify") initCompanyVerify();
        if (page === "employer-forgot") initEmployerForgot();
        if (page === "employer-dashboard") initEmployerDashboard();
    });
})();
