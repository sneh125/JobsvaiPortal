(function () {
    "use strict";

    function escapeHtml(value) {
        return String(value === null || value === undefined ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function ensureToastContainer() {
        let container = document.getElementById("jp-toast-container");
        if (!container) {
            container = document.createElement("div");
            container.id = "jp-toast-container";
            container.className = "fixed top-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none px-4 sm:px-0";
            document.body.appendChild(container);
        }
        return container;
    }

    function showToast(message, type) {
        const toastType = type || "info";
        const container = ensureToastContainer();
        const toast = document.createElement("div");

        let palette = "bg-slate-950/95 text-white border-slate-800";
        let iconColor = "text-teal-400";
        let iconPath = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z" />';

        if (toastType === "success") {
            palette = "bg-slate-950/95 text-white border-emerald-500/40";
            iconColor = "text-emerald-400";
            iconPath = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />';
        } else if (toastType === "error") {
            palette = "bg-slate-950/95 text-white border-rose-500/40";
            iconColor = "text-rose-400";
            iconPath = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />';
        } else if (toastType === "warning") {
            palette = "bg-slate-950/95 text-white border-amber-500/40";
            iconColor = "text-amber-400";
            iconPath = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />';
        }

        toast.className = `pointer-events-auto backdrop-blur-md rounded-2xl border px-4 py-3.5 shadow-2xl text-sm font-medium flex items-start justify-between gap-3 ${palette}`;
        toast.innerHTML = `
            <div class="flex items-start gap-2.5">
                <svg class="w-5 h-5 shrink-0 mt-0.5 ${iconColor}" fill="none" stroke="currentColor" viewBox="0 0 24 24">${iconPath}</svg>
                <span class="leading-snug">${escapeHtml(message)}</span>
            </div>
            <button type="button" class="text-slate-400 hover:text-white font-bold leading-none cursor-pointer text-lg" aria-label="Close">&times;</button>
        `;

        const closeBtn = toast.querySelector("button");
        closeBtn.addEventListener("click", () => toast.remove());

        container.appendChild(toast);
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 4000);
    }

    function formatDate(isoString) {
        if (!isoString) return "-";
        const date = new Date(isoString);
        if (Number.isNaN(date.getTime())) return "-";
        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function getStatusBadgeClass(status) {
        const s = String(status || "").toLowerCase();
        if (s === "verified" || s === "active" || s === "hired" || s === "shortlisted") {
            return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20";
        }
        if (s === "under_review" || s === "pending" || s === "applied" || s === "paused") {
            return "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20";
        }
        if (s === "rejected") {
            return "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20";
        }
        return "bg-slate-100 text-slate-700 ring-1 ring-slate-300/60";
    }

    function formatStatusLabel(status) {
        return String(status || "")
            .replace(/_/g, " ")
            .replace(/\b\w/g, (ch) => ch.toUpperCase());
    }

    function initPublicNavbar() {
        const desktopArea = document.getElementById("nav-auth-area");
        const mobileArea = document.getElementById("mobile-nav-auth-area");
        const menuBtn = document.getElementById("mobile-menu-btn");
        const mobileMenu = document.getElementById("mobile-menu");

        if (menuBtn && mobileMenu) {
            menuBtn.addEventListener("click", () => {
                mobileMenu.classList.toggle("hidden");
            });
        }

        if (!desktopArea && !mobileArea) return;

        const session = window.JobsvaiAuth ? window.JobsvaiAuth.getSession() : null;
        let desktopHtml = "";
        let mobileHtml = "";

        if (session) {
            const dashUrl = window.JobsvaiAuth.getDashboardUrlForRole(session.role);
            const initial = (session.name || "U").trim().charAt(0).toUpperCase();
            desktopHtml = `
                <div class="flex items-center gap-2.5">
                    <span class="hidden lg:inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 ring-1 ring-slate-200">
                        <span class="w-5 h-5 rounded-full bg-teal-700 text-white flex items-center justify-center text-[11px] font-bold">${escapeHtml(initial)}</span>
                        <span>${escapeHtml(session.name)} &bull; ${escapeHtml(formatStatusLabel(session.role))}</span>
                    </span>
                    <a href="${dashUrl}" class="btn-gradient px-4 py-2 rounded-xl text-sm font-semibold">
                        Dashboard
                    </a>
                    <button type="button" data-action="public-logout" class="border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 px-3.5 py-2 rounded-xl text-sm font-medium cursor-pointer transition">
                        Logout
                    </button>
                </div>
            `;
            mobileHtml = `
                <div class="flex flex-col gap-2 pt-3 border-t border-slate-200">
                    <div class="text-xs font-semibold text-slate-500">
                        Signed in as ${escapeHtml(session.name)} (${escapeHtml(formatStatusLabel(session.role))})
                    </div>
                    <a href="${dashUrl}" class="btn-gradient px-4 py-2.5 rounded-xl text-sm font-semibold text-center">
                        Go to Dashboard
                    </a>
                    <button type="button" data-action="public-logout" class="border border-slate-200 bg-white text-slate-700 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer">
                        Logout
                    </button>
                </div>
            `;
        } else {
            desktopHtml = `
                <div class="flex items-center gap-2.5">
                    <a href="login.html" class="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-xl text-sm font-semibold transition">
                        Sign In
                    </a>
                    <a href="../candidate-panel/register.html" class="btn-gradient px-4 py-2 rounded-xl text-sm font-semibold">
                        Get Started
                    </a>
                </div>
            `;
            mobileHtml = `
                <div class="flex flex-col gap-2 pt-3 border-t border-slate-200">
                    <a href="login.html" class="border border-slate-200 bg-white text-slate-800 px-4 py-2.5 rounded-xl text-sm font-semibold text-center">
                        Sign In (All Portals)
                    </a>
                    <a href="../candidate-panel/register.html" class="btn-gradient px-4 py-2.5 rounded-xl text-sm font-semibold text-center">
                        Get Started
                    </a>
                </div>
            `;
        }

        if (desktopArea) desktopArea.innerHTML = desktopHtml;
        if (mobileArea) mobileArea.innerHTML = mobileHtml;

        document.querySelectorAll('[data-action="public-logout"]').forEach((btn) => {
            btn.addEventListener("click", () => {
                window.JobsvaiAuth.logout("index.html");
            });
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        initPublicNavbar();

        const rawFlash = sessionStorage.getItem("jp_flash");
        if (rawFlash) {
            sessionStorage.removeItem("jp_flash");
            try {
                const flash = JSON.parse(rawFlash);
                if (flash && flash.message) {
                    showToast(flash.message, flash.type || "info");
                }
            } catch (err) {
                // Ignore malformed flash payload
            }
        }
    });

    window.JobsvaiUI = {
        escapeHtml,
        showToast,
        formatDate,
        getStatusBadgeClass,
        formatStatusLabel,
        initPublicNavbar
    };
})();
