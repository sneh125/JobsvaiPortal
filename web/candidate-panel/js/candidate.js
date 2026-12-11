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

    function initCandidateLogin() {
        const session = window.JobsvaiAuth.getSession();
        if (session && session.role === "candidate") {
            window.location.href = "dashboard.html";
            return;
        }

        const form = document.getElementById("candidate-login-form");
        const fillDemoBtn = document.getElementById("fill-demo-candidate");
        const emailInput = document.getElementById("login-email");
        const passwordInput = document.getElementById("login-password");

        if (fillDemoBtn) {
            fillDemoBtn.addEventListener("click", () => {
                emailInput.value = "candidate@jobsvai.com";
                passwordInput.value = "Candidate@123";
            });
        }

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            showError("login-error", "");

            const res = window.JobsvaiAuth.login(emailInput.value, passwordInput.value, "candidate");
            if (!res.ok) {
                if (res.needsOtp) {
                    sessionStorage.setItem(
                        "jp_flash",
                        JSON.stringify({
                            message: "OTP verification required before logging in.",
                            type: "warning"
                        })
                    );
                    window.location.href = "otp-verify.html";
                    return;
                }
                showError("login-error", res.error);
                return;
            }

            window.location.href = "dashboard.html";
        });
    }

    function initCandidateRegister() {
        const form = document.getElementById("candidate-register-form");
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            showError("register-error", "");

            const name = document.getElementById("reg-name").value.trim();
            const email = document.getElementById("reg-email").value.trim();
            const phone = document.getElementById("reg-phone").value.trim();
            const skills = document.getElementById("reg-skills").value.trim();
            const password = document.getElementById("reg-password").value;
            const confirmPassword = document.getElementById("reg-confirm-password").value;

            if (password.length < 6) {
                showError("register-error", "Password must be at least 6 characters long.");
                return;
            }
            if (password !== confirmPassword) {
                showError("register-error", "Passwords do not match.");
                return;
            }

            const res = window.JobsvaiAuth.registerCandidate({ name, email, phone, skills, password });
            if (!res.ok) {
                showError("register-error", res.error);
                return;
            }

            window.location.href = "otp-verify.html";
        });
    }

    function initOtpVerify() {
        const emailDisplay = document.getElementById("otp-target-email");
        const demoBanner = document.getElementById("otp-demo-banner");
        const demoCodeEl = document.getElementById("otp-demo-code");
        const otpInput = document.getElementById("otp-code");
        const form = document.getElementById("otp-verify-form");
        const resendBtn = document.getElementById("resend-otp-btn");

        function syncBanner() {
            const current = window.JobsvaiAuth.getPendingOtp();
            if (!current || current.role !== "candidate") {
                emailDisplay.textContent = "No active verification request";
                demoBanner.classList.add("hidden");
                return;
            }
            emailDisplay.textContent = current.email;
            demoCodeEl.textContent = current.code;
            demoBanner.classList.remove("hidden");
        }

        syncBanner();

        if (resendBtn) {
            resendBtn.addEventListener("click", () => {
                const res = window.JobsvaiAuth.resendOtp();
                if (!res.ok) {
                    showError("otp-error", res.error);
                    return;
                }
                syncBanner();
                window.JobsvaiUI.showToast("New OTP generated!", "info");
            });
        }

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            showError("otp-error", "");

            const current = window.JobsvaiAuth.getPendingOtp();
            const targetEmail = current ? current.email : "";
            const res = window.JobsvaiAuth.verifyOtp(targetEmail, otpInput.value);
            if (!res.ok) {
                showError("otp-error", res.error);
                return;
            }

            sessionStorage.setItem(
                "jp_flash",
                JSON.stringify({
                    message: "OTP verified! Welcome to your Candidate Dashboard.",
                    type: "success"
                })
            );
            window.location.href = "dashboard.html";
        });
    }

    function initForgotPassword() {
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
            const res = window.JobsvaiAuth.requestPasswordReset(email, "candidate");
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
                    message: "Password reset successful. Please sign in with your new password.",
                    type: "success"
                })
            );
            window.location.href = "login.html";
        });
    }

    function initCandidateDashboard() {
        const session = window.JobsvaiAuth.requireRole("candidate", "login.html");
        if (!session) return;

        const userNameEl = document.getElementById("cand-user-name");
        const userEmailEl = document.getElementById("cand-user-email");
        const userAvatarEl = document.getElementById("cand-user-avatar");
        const logoutBtns = document.querySelectorAll('[data-action="candidate-logout"]');
        const navButtons = document.querySelectorAll("[data-tab-target]");
        const tabSections = document.querySelectorAll("[data-tab-panel]");

        function getFreshCandidate() {
            return window.JobsvaiData.findUserByEmail(session.email) || session;
        }

        function refreshHeaderInfo() {
            const current = getFreshCandidate();
            if (userNameEl) userNameEl.textContent = current.name;
            if (userEmailEl) userEmailEl.textContent = current.email;
            if (userAvatarEl) userAvatarEl.textContent = (current.name || "C").trim().charAt(0).toUpperCase();
        }

        logoutBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
                window.JobsvaiAuth.logout("login.html");
            });
        });

        function switchTab(tabId) {
            navButtons.forEach((btn) => {
                const isActive = btn.dataset.tabTarget === tabId;
                btn.className = isActive
                    ? "w-full flex items-center gap-3 text-left px-4 py-2.5 rounded-xl bg-teal-50 text-teal-800 ring-1 ring-teal-700/20 font-semibold text-sm cursor-pointer transition"
                    : "w-full flex items-center gap-3 text-left px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium text-sm cursor-pointer transition";
            });
            tabSections.forEach((panel) => {
                panel.classList.toggle("hidden", panel.dataset.tabPanel !== tabId);
            });
        }

        navButtons.forEach((btn) => {
            btn.addEventListener("click", () => switchTab(btn.dataset.tabTarget));
        });

        function renderAll() {
            refreshHeaderInfo();
            const currentUser = getFreshCandidate();
            const applications = window.JobsvaiData.getApplications().filter(
                (a) => a.candidateEmail.toLowerCase() === session.email.toLowerCase()
            );
            const savedIds = window.JobsvaiData.getSavedJobIds(session.email);
            const allActiveJobs = window.JobsvaiData.getJobs().filter((j) => j.status === "active");
            const shortlistedCount = applications.filter(
                (a) => a.status === "Shortlisted" || a.status === "Hired"
            ).length;

            const kpiApplied = document.getElementById("kpi-applied");
            const kpiShortlisted = document.getElementById("kpi-shortlisted");
            const kpiSaved = document.getElementById("kpi-saved");
            const kpiOpenJobs = document.getElementById("kpi-open-jobs");

            if (kpiApplied) kpiApplied.textContent = String(applications.length);
            if (kpiShortlisted) kpiShortlisted.textContent = String(shortlistedCount);
            if (kpiSaved) kpiSaved.textContent = String(savedIds.length);
            if (kpiOpenJobs) kpiOpenJobs.textContent = String(allActiveJobs.length);

            const appsBody = document.getElementById("candidate-applications-body");
            const overviewAppsBody = document.getElementById("overview-applications-body");

            const buildAppRows = (list) => {
                if (!list.length) {
                    return `
                        <tr>
                            <td colspan="5" class="py-10 text-center text-slate-500 text-sm">
                                You haven't applied to any jobs yet. <a href="../public-website/jobs.html" class="text-teal-700 font-semibold underline">Browse Jobs</a>
                            </td>
                        </tr>
                    `;
                }
                return list
                    .map(
                        (app) => `
                        <tr class="border-t border-slate-100 hover:bg-slate-50/70 transition">
                            <td class="py-3.5 px-5 font-semibold text-slate-900">${esc(app.jobTitle)}</td>
                            <td class="py-3.5 px-5 text-slate-600">${esc(app.companyName)}</td>
                            <td class="py-3.5 px-5 text-slate-500 text-xs">${esc(window.JobsvaiUI.formatDate(app.appliedAt))}</td>
                            <td class="py-3.5 px-5">
                                <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${window.JobsvaiUI.getStatusBadgeClass(app.status)}">
                                    ${esc(app.status)}
                                </span>
                            </td>
                            <td class="py-3.5 px-5 text-xs text-slate-500 max-w-xs truncate">${esc(app.coverNote || "-")}</td>
                        </tr>
                    `
                    )
                    .join("");
            };

            if (appsBody) appsBody.innerHTML = buildAppRows(applications);
            if (overviewAppsBody) overviewAppsBody.innerHTML = buildAppRows(applications.slice(0, 4));

            const savedGrid = document.getElementById("candidate-saved-jobs-grid");
            if (savedGrid) {
                const savedJobs = allActiveJobs.filter((j) => savedIds.includes(j.id));
                const appliedJobIds = applications.map((a) => a.jobId);

                if (!savedJobs.length) {
                    savedGrid.innerHTML = `
                        <div class="col-span-full bento-card p-10 text-center text-sm text-slate-500">
                            No saved jobs yet. Bookmark roles from <a href="../public-website/jobs.html" class="text-teal-700 font-semibold underline">Find Jobs</a>.
                        </div>
                    `;
                } else {
                    savedGrid.innerHTML = savedJobs
                        .map((job) => {
                            const isApplied = appliedJobIds.includes(job.id);
                            return `
                                <div class="bento-card p-5 flex flex-col justify-between">
                                    <div>
                                        <span class="inline-block px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 ring-1 ring-teal-700/15 text-xs font-semibold mb-2">${esc(job.type)}</span>
                                        <h3 class="font-bold text-slate-950">${esc(job.title)}</h3>
                                        <p class="text-sm text-teal-700 font-medium">${esc(job.companyName)}</p>
                                        <p class="text-xs text-slate-500 mt-1 mb-4">${esc(job.location)} &bull; ${esc(job.salary)}</p>
                                    </div>
                                    <div class="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                                        <button type="button" data-action="unsave-job" data-job-id="${esc(job.id)}" class="text-xs font-semibold text-rose-600 hover:underline cursor-pointer">
                                            Remove
                                        </button>
                                        ${
                                            isApplied
                                                ? `<span class="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20 text-xs font-semibold">Applied</span>`
                                                : `<button type="button" data-action="quick-apply" data-job-id="${esc(job.id)}" class="btn-gradient px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">Quick Apply</button>`
                                        }
                                    </div>
                                </div>
                            `;
                        })
                        .join("");
                }
            }

            const recGrid = document.getElementById("candidate-recommended-grid");
            if (recGrid) {
                const appliedJobIds = applications.map((a) => a.jobId);
                const recommended = allActiveJobs.filter((j) => !appliedJobIds.includes(j.id)).slice(0, 3);
                if (!recommended.length) {
                    recGrid.innerHTML = `<p class="text-sm text-slate-500 col-span-full">You have applied to all currently active roles!</p>`;
                } else {
                    recGrid.innerHTML = recommended
                        .map(
                            (job) => `
                            <div class="bento-card p-5 flex flex-col justify-between">
                                <div>
                                    <span class="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold mb-2">${esc(job.type)}</span>
                                    <h4 class="font-bold text-slate-950">${esc(job.title)}</h4>
                                    <p class="text-sm text-teal-700 font-medium">${esc(job.companyName)}</p>
                                    <p class="text-xs text-slate-500 mt-1 mb-4">${esc(job.location)} &bull; ${esc(job.salary)}</p>
                                </div>
                                <button type="button" data-action="quick-apply" data-job-id="${esc(job.id)}" class="btn-gradient w-full py-2 rounded-xl text-xs font-semibold cursor-pointer">
                                    Apply in 1 Click
                                </button>
                            </div>
                        `
                        )
                        .join("");
                }
            }

            document.getElementById("prof-name").value = currentUser.name || "";
            document.getElementById("prof-email").value = currentUser.email || "";
            document.getElementById("prof-phone").value = currentUser.phone || "";
            document.getElementById("prof-skills").value = currentUser.skills || "";
            document.getElementById("prof-resume").value = currentUser.resumeName || "";
            document.getElementById("prof-bio").value = currentUser.bio || "";
        }

        document.body.addEventListener("click", (e) => {
            const btn = e.target.closest("button[data-action]");
            if (!btn) return;
            const action = btn.dataset.action;
            const jobId = btn.dataset.jobId;

            if (action === "unsave-job") {
                window.JobsvaiData.toggleSaveJob(session.email, jobId);
                window.JobsvaiUI.showToast("Removed from saved jobs.", "info");
                renderAll();
            } else if (action === "quick-apply") {
                const fresh = getFreshCandidate();
                const res = window.JobsvaiData.applyToJob({
                    jobId,
                    candidateEmail: fresh.email,
                    candidateName: fresh.name,
                    coverNote: fresh.bio || "Applied directly from Candidate Dashboard."
                });
                if (!res.ok) {
                    window.JobsvaiUI.showToast(res.error, "error");
                } else {
                    window.JobsvaiUI.showToast("Application submitted!", "success");
                    renderAll();
                }
            }
        });

        const profileForm = document.getElementById("candidate-profile-form");
        if (profileForm) {
            profileForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const users = window.JobsvaiData.getUsers();
                const idx = users.findIndex((u) => u.email.toLowerCase() === session.email.toLowerCase());
                if (idx === -1) return;

                users[idx].name = document.getElementById("prof-name").value.trim() || users[idx].name;
                users[idx].phone = document.getElementById("prof-phone").value.trim();
                users[idx].skills = document.getElementById("prof-skills").value.trim();
                users[idx].resumeName = document.getElementById("prof-resume").value.trim();
                users[idx].bio = document.getElementById("prof-bio").value.trim();

                window.JobsvaiData.saveUsers(users);
                window.JobsvaiAuth.setSession(users[idx]);
                window.JobsvaiUI.showToast("Profile updated successfully!", "success");
                renderAll();
            });
        }

        switchTab("overview");
        renderAll();
    }

    document.addEventListener("DOMContentLoaded", () => {
        const page = document.body.dataset.page;
        if (page === "candidate-login") initCandidateLogin();
        if (page === "candidate-register") initCandidateRegister();
        if (page === "candidate-otp") initOtpVerify();
        if (page === "candidate-forgot") initForgotPassword();
        if (page === "candidate-dashboard") initCandidateDashboard();
    });
})();
