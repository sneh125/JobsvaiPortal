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

    function initAdminLogin() {
        const session = window.JobsvaiAuth.getSession();
        if (session && session.role === "admin") {
            window.location.href = "dashboard.html";
            return;
        }

        const form = document.getElementById("admin-login-form");
        const emailInput = document.getElementById("login-email");
        const passwordInput = document.getElementById("login-password");
        const fillDemoBtn = document.getElementById("fill-demo-admin");

        if (fillDemoBtn) {
            fillDemoBtn.addEventListener("click", () => {
                emailInput.value = "admin@jobsvai.com";
                passwordInput.value = "Admin@123";
            });
        }

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            showError("login-error", "");

            const res = window.JobsvaiAuth.login(emailInput.value, passwordInput.value, "admin");
            if (!res.ok) {
                showError("login-error", res.error);
                return;
            }

            window.location.href = "dashboard.html";
        });
    }

    function initAdminDashboard() {
        const session = window.JobsvaiAuth.requireRole("admin", "login.html");
        if (!session) return;

        document.getElementById("admin-user-name").textContent = session.name;
        document.getElementById("admin-user-email").textContent = session.email;

        document.querySelectorAll('[data-action="admin-logout"]').forEach((btn) => {
            btn.addEventListener("click", () => {
                window.JobsvaiAuth.logout("login.html");
            });
        });

        const navButtons = document.querySelectorAll("[data-tab-target]");
        const tabPanels = document.querySelectorAll("[data-tab-panel]");
        const userRoleFilter = document.getElementById("admin-user-role-filter");

        function switchTab(tabId) {
            navButtons.forEach((btn) => {
                const isActive = btn.dataset.tabTarget === tabId;
                btn.className = isActive
                    ? "w-full flex items-center gap-3 text-left px-4 py-2.5 rounded-xl bg-teal-700 text-white font-semibold text-sm cursor-pointer shadow-sm transition"
                    : "w-full flex items-center gap-3 text-left px-4 py-2.5 rounded-xl text-slate-400 hover:bg-slate-900 hover:text-white font-medium text-sm cursor-pointer transition";
            });
            tabPanels.forEach((panel) => {
                panel.classList.toggle("hidden", panel.dataset.tabPanel !== tabId);
            });
        }

        navButtons.forEach((btn) => {
            btn.addEventListener("click", () => switchTab(btn.dataset.tabTarget));
        });

        function renderPermissions() {
            const perms = window.JobsvaiData.getRolePermissions();
            const container = document.getElementById("admin-permissions-grid");
            if (!container) return;

            const roles = ["candidate", "employer", "admin"];
            container.innerHTML = roles
                .map((role) => {
                    const rolePerms = perms[role] || {};
                    const items = Object.keys(rolePerms)
                        .map((key) => {
                            const label = key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
                            const checked = rolePerms[key] ? "checked" : "";
                            return `
                                <label class="flex items-center justify-between gap-3 py-2.5 border-b border-slate-100 last:border-b-0 text-sm cursor-pointer">
                                    <span class="text-slate-700 font-medium">${esc(label)}</span>
                                    <input type="checkbox" data-perm-role="${esc(role)}" data-perm-key="${esc(key)}" ${checked} class="w-4 h-4 accent-teal-700 cursor-pointer">
                                </label>
                            `;
                        })
                        .join("");

                    return `
                        <div class="bento-card p-6">
                            <h3 class="text-lg font-bold text-slate-950 mb-3 capitalize">${esc(role)} Role</h3>
                            <div>${items}</div>
                        </div>
                    `;
                })
                .join("");
        }

        function renderAll() {
            const users = window.JobsvaiData.getUsers();
            const companies = window.JobsvaiData.getCompanies();
            const jobs = window.JobsvaiData.getJobs();
            const applications = window.JobsvaiData.getApplications();
            const contacts = window.JobsvaiData.getContacts();

            const pendingCompanies = companies.filter(
                (c) => c.verificationStatus === "pending" || c.verificationStatus === "under_review"
            );

            document.getElementById("kpi-admin-users").textContent = String(users.length);
            document.getElementById("kpi-admin-pending-verifications").textContent = String(pendingCompanies.length);
            document.getElementById("kpi-admin-jobs").textContent = String(jobs.length);
            document.getElementById("kpi-admin-apps").textContent = String(applications.length);

            const verifBody = document.getElementById("admin-verifications-body");
            verifBody.innerHTML = companies
                .map(
                    (comp) => `
                    <tr class="border-t border-slate-100 hover:bg-slate-50/70 transition">
                        <td class="py-3.5 px-5">
                            <div class="font-semibold text-slate-900">${esc(comp.name)}</div>
                            <div class="text-xs text-slate-500">${esc(comp.industry)} &bull; ${esc(comp.location)}</div>
                        </td>
                        <td class="py-3.5 px-5 text-xs text-slate-600 space-y-0.5">
                            <div>CIN: ${esc(comp.registrationNo || "-")}</div>
                            <div>GST: ${esc(comp.gstNo || "-")}</div>
                            <div class="text-teal-700 font-medium">${esc(comp.documentName || "No document uploaded")}</div>
                        </td>
                        <td class="py-3.5 px-5">
                            <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${window.JobsvaiUI.getStatusBadgeClass(comp.verificationStatus)}">
                                ${esc(window.JobsvaiUI.formatStatusLabel(comp.verificationStatus))}
                            </span>
                        </td>
                        <td class="py-3.5 px-5">
                            <div class="flex flex-wrap gap-2">
                                <button type="button" data-action="verify-company" data-company-id="${esc(comp.id)}" data-status="verified" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
                                    Approve
                                </button>
                                <button type="button" data-action="verify-company" data-company-id="${esc(comp.id)}" data-status="rejected" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer">
                                    Reject
                                </button>
                            </div>
                        </td>
                    </tr>
                `
                )
                .join("");

            const jobsBody = document.getElementById("admin-jobs-body");
            jobsBody.innerHTML = jobs
                .map(
                    (job) => `
                    <tr class="border-t border-slate-100 hover:bg-slate-50/70 transition">
                        <td class="py-3.5 px-5">
                            <div class="font-semibold text-slate-900">${esc(job.title)}</div>
                            <div class="text-xs text-slate-500">${esc(job.companyName)} &bull; ${esc(job.location)}</div>
                        </td>
                        <td class="py-3.5 px-5 text-slate-600">${esc(job.category)}</td>
                        <td class="py-3.5 px-5 text-slate-500 text-xs">${esc(window.JobsvaiUI.formatDate(job.postedAt))}</td>
                        <td class="py-3.5 px-5">
                            <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${window.JobsvaiUI.getStatusBadgeClass(job.status)}">
                                ${esc(window.JobsvaiUI.formatStatusLabel(job.status))}
                            </span>
                        </td>
                        <td class="py-3.5 px-5">
                            <div class="flex gap-2">
                                <button type="button" data-action="admin-toggle-job" data-job-id="${esc(job.id)}" class="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-semibold cursor-pointer">
                                    ${job.status === "active" ? "Pause" : "Activate"}
                                </button>
                                <button type="button" data-action="admin-delete-job" data-job-id="${esc(job.id)}" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer">
                                    Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                `
                )
                .join("");

            const selectedRole = userRoleFilter ? userRoleFilter.value : "";
            const filteredUsers = selectedRole ? users.filter((u) => u.role === selectedRole) : users;
            const usersBody = document.getElementById("admin-users-body");
            usersBody.innerHTML = filteredUsers
                .map(
                    (u) => `
                    <tr class="border-t border-slate-100 hover:bg-slate-50/70 transition">
                        <td class="py-3.5 px-5 font-semibold text-slate-900">${esc(u.name)}</td>
                        <td class="py-3.5 px-5 text-slate-600">${esc(u.email)}</td>
                        <td class="py-3.5 px-5">
                            <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 ring-1 ring-teal-700/15 capitalize">
                                ${esc(u.role)}
                            </span>
                        </td>
                        <td class="py-3.5 px-5 text-xs text-slate-500">${esc(u.companyName || u.skills || "-")}</td>
                        <td class="py-3.5 px-5">
                            <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${u.otpVerified ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20" : "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20"}">
                                ${u.otpVerified ? "Verified" : "Pending OTP"}
                            </span>
                        </td>
                    </tr>
                `
                )
                .join("");

            const contactsList = document.getElementById("admin-contacts-list");
            if (!contacts.length) {
                contactsList.innerHTML = `<div class="bento-card p-8 text-center text-sm text-slate-500">No contact inquiries yet.</div>`;
            } else {
                contactsList.innerHTML = contacts
                    .map(
                        (msg) => `
                        <div class="bento-card p-5">
                            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                                <div class="flex items-center gap-2">
                                    <h3 class="font-bold text-slate-950">${esc(msg.subject || "General Inquiry")}</h3>
                                    ${msg.ticketId ? `<span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono text-[11px] font-semibold">${esc(msg.ticketId)}</span>` : ""}
                                </div>
                                <span class="text-xs text-slate-400">${esc(window.JobsvaiUI.formatDate(msg.submittedAt))}</span>
                            </div>
                            <p class="text-xs font-semibold text-teal-700 mb-2">
                                ${esc(msg.name)} &bull; ${esc(msg.email)}${msg.mobile ? ` &bull; ${esc(msg.mobile)}` : ""}
                            </p>
                            <p class="text-sm text-slate-600">${esc(msg.message)}</p>
                        </div>
                    `
                    )
                    .join("");
            }

            renderPermissions();
        }

        if (userRoleFilter) {
            userRoleFilter.addEventListener("change", renderAll);
        }

        document.body.addEventListener("click", (e) => {
            const btn = e.target.closest("button[data-action]");
            if (!btn) return;
            const action = btn.dataset.action;

            if (action === "verify-company") {
                const status = btn.dataset.status;
                window.JobsvaiData.updateCompanyVerification(btn.dataset.companyId, status);
                window.JobsvaiUI.showToast(`Company verification updated to ${status}.`, "success");
                renderAll();
            } else if (action === "admin-toggle-job") {
                window.JobsvaiData.toggleJobStatus(btn.dataset.jobId);
                window.JobsvaiUI.showToast("Job status updated.", "info");
                renderAll();
            } else if (action === "admin-delete-job") {
                window.JobsvaiData.deleteJob(btn.dataset.jobId);
                window.JobsvaiUI.showToast("Job deleted from platform.", "warning");
                renderAll();
            }
        });

        document.body.addEventListener("change", (e) => {
            const checkbox = e.target.closest("input[data-perm-role]");
            if (!checkbox) return;
            const role = checkbox.dataset.permRole;
            const key = checkbox.dataset.permKey;
            const perms = window.JobsvaiData.getRolePermissions();
            if (!perms[role]) perms[role] = {};
            perms[role][key] = checkbox.checked;
            window.JobsvaiData.saveRolePermissions(perms);
            window.JobsvaiUI.showToast("Role permission updated.", "success");
        });

        switchTab("overview");
        renderAll();
    }

    document.addEventListener("DOMContentLoaded", () => {
        const page = document.body.dataset.page;
        if (page === "admin-login") initAdminLogin();
        if (page === "admin-dashboard") initAdminDashboard();
    });
})();
