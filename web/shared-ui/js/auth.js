(function () {
    "use strict";

    const SESSION_KEY = "jp_session";
    const PENDING_OTP_KEY = "jp_pending_otp";

    function generateOtpCode() {
        return String(Math.floor(100000 + Math.random() * 900000));
    }

    function getSession() {
        try {
            const raw = localStorage.getItem(SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (err) {
            return null;
        }
    }

    function setSession(user) {
        const sessionData = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            companyId: user.companyId || null,
            companyName: user.companyName || null,
            loggedInAt: new Date().toISOString()
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
        return sessionData;
    }

    function logout(redirectUrl) {
        localStorage.removeItem(SESSION_KEY);
        if (redirectUrl) {
            window.location.href = redirectUrl;
        }
    }

    function getDashboardUrlForRole(role) {
        switch (role) {
            case "candidate":
                return "../candidate-panel/dashboard.html";
            case "employer":
                return "../employer-panel/dashboard.html";
            case "admin":
                return "../web-admin/dashboard.html";
            default:
                return "../public-website/index.html";
        }
    }

    function setPendingOtp(payload) {
        localStorage.setItem(PENDING_OTP_KEY, JSON.stringify(payload));
    }

    function getPendingOtp() {
        try {
            const raw = localStorage.getItem(PENDING_OTP_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (err) {
            return null;
        }
    }

    function clearPendingOtp() {
        localStorage.removeItem(PENDING_OTP_KEY);
    }

    function login(email, password, expectedRole) {
        const cleanEmail = String(email || "").trim().toLowerCase();
        const user = window.JobsvaiData.findUserByEmail(cleanEmail);

        if (!user || user.password !== password) {
            return { ok: false, error: "Invalid email or password." };
        }

        if (expectedRole && user.role !== expectedRole) {
            return {
                ok: false,
                error: `Access denied: this account is registered as "${user.role}". Please sign in via the ${user.role} portal.`
            };
        }

        if (user.role === "candidate" && !user.otpVerified) {
            const otp = generateOtpCode();
            setPendingOtp({
                email: user.email,
                role: "candidate",
                purpose: "register",
                code: otp,
                verified: false,
                createdAt: new Date().toISOString()
            });
            return {
                ok: false,
                needsOtp: true,
                email: user.email,
                otp: otp,
                error: "Please complete OTP verification before logging in."
            };
        }

        const session = setSession(user);
        return { ok: true, user: session };
    }

    function registerCandidate({ name, email, phone, skills, password }) {
        const cleanEmail = String(email || "").trim().toLowerCase();
        if (!name || !cleanEmail || !password) {
            return { ok: false, error: "Please fill in all required fields." };
        }
        if (window.JobsvaiData.findUserByEmail(cleanEmail)) {
            return { ok: false, error: "An account with this email already exists." };
        }

        const users = window.JobsvaiData.getUsers();
        const newUser = {
            id: `user-cand-${Date.now()}`,
            name: String(name).trim(),
            email: cleanEmail,
            password: password,
            role: "candidate",
            phone: String(phone || "").trim(),
            skills: String(skills || "").trim(),
            bio: "",
            resumeName: "",
            otpVerified: false,
            createdAt: new Date().toISOString()
        };
        users.push(newUser);
        window.JobsvaiData.saveUsers(users);

        const otp = generateOtpCode();
        setPendingOtp({
            email: cleanEmail,
            role: "candidate",
            purpose: "register",
            code: otp,
            verified: false,
            createdAt: new Date().toISOString()
        });

        return { ok: true, email: cleanEmail, otp: otp };
    }

    function registerEmployer({ name, companyName, email, phone, industry, website, location, password }) {
        const cleanEmail = String(email || "").trim().toLowerCase();
        if (!name || !companyName || !cleanEmail || !password) {
            return { ok: false, error: "Please fill in all required fields." };
        }
        if (window.JobsvaiData.findUserByEmail(cleanEmail)) {
            return { ok: false, error: "An account with this email already exists." };
        }

        const companyId = `comp-${Date.now()}`;
        const companies = window.JobsvaiData.getCompanies();
        const newCompany = {
            id: companyId,
            name: String(companyName).trim(),
            industry: String(industry || "Technology").trim(),
            location: String(location || "India").trim(),
            website: String(website || "").trim(),
            size: "10-50 Employees",
            description: `${String(companyName).trim()} is hiring talented professionals via JobsvaiPortal.`,
            verificationStatus: "pending",
            registrationNo: "",
            gstNo: "",
            address: String(location || "").trim(),
            documentName: "",
            createdAt: new Date().toISOString()
        };
        companies.unshift(newCompany);
        window.JobsvaiData.saveCompanies(companies);

        const users = window.JobsvaiData.getUsers();
        const newUser = {
            id: `user-emp-${Date.now()}`,
            name: String(name).trim(),
            email: cleanEmail,
            password: password,
            role: "employer",
            companyId: companyId,
            companyName: newCompany.name,
            phone: String(phone || "").trim(),
            otpVerified: true,
            createdAt: new Date().toISOString()
        };
        users.push(newUser);
        window.JobsvaiData.saveUsers(users);

        const session = setSession(newUser);
        return { ok: true, user: session, company: newCompany };
    }

    function requestPasswordReset(email, expectedRole) {
        const cleanEmail = String(email || "").trim().toLowerCase();
        const user = window.JobsvaiData.findUserByEmail(cleanEmail);
        if (!user) {
            return { ok: false, error: "No account found with this email address." };
        }
        if (expectedRole && user.role !== expectedRole) {
            return {
                ok: false,
                error: `This email belongs to a "${user.role}" account, not ${expectedRole}.`
            };
        }

        const otp = generateOtpCode();
        setPendingOtp({
            email: cleanEmail,
            role: user.role,
            purpose: "reset",
            code: otp,
            verified: false,
            createdAt: new Date().toISOString()
        });
        return { ok: true, email: cleanEmail, otp: otp };
    }

    function resendOtp() {
        const pending = getPendingOtp();
        if (!pending) {
            return { ok: false, error: "No active verification request found." };
        }
        const otp = generateOtpCode();
        pending.code = otp;
        pending.createdAt = new Date().toISOString();
        setPendingOtp(pending);
        return { ok: true, otp: otp, email: pending.email };
    }

    function verifyOtp(email, code) {
        const pending = getPendingOtp();
        const cleanEmail = String(email || (pending && pending.email) || "").trim().toLowerCase();
        const cleanCode = String(code || "").trim();

        if (!pending || pending.email !== cleanEmail) {
            return { ok: false, error: "No pending OTP found for this email. Please request a new code." };
        }
        if (pending.code !== cleanCode) {
            return { ok: false, error: "Invalid OTP code. Please check and try again." };
        }

        if (pending.purpose === "register") {
            const users = window.JobsvaiData.getUsers();
            const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
            if (!user) {
                return { ok: false, error: "User record not found." };
            }
            user.otpVerified = true;
            window.JobsvaiData.saveUsers(users);
            clearPendingOtp();
            const session = setSession(user);
            return { ok: true, purpose: "register", user: session };
        }

        pending.verified = true;
        setPendingOtp(pending);
        return { ok: true, purpose: "reset", email: cleanEmail };
    }

    function resetPassword(email, code, newPassword) {
        const pending = getPendingOtp();
        const cleanEmail = String(email || (pending && pending.email) || "").trim().toLowerCase();
        const cleanCode = String(code || "").trim();

        if (!pending || pending.email !== cleanEmail || pending.purpose !== "reset") {
            return { ok: false, error: "Password reset session expired. Please request a new OTP." };
        }
        if (pending.code !== cleanCode) {
            return { ok: false, error: "Invalid OTP code." };
        }
        if (!newPassword || newPassword.length < 6) {
            return { ok: false, error: "Password must be at least 6 characters long." };
        }

        const users = window.JobsvaiData.getUsers();
        const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
        if (!user) {
            return { ok: false, error: "User record not found." };
        }

        user.password = newPassword;
        window.JobsvaiData.saveUsers(users);
        clearPendingOtp();
        return { ok: true };
    }

    function submitCompanyVerification(companyId, { registrationNo, gstNo, address, documentName }) {
        if (!companyId) {
            return { ok: false, error: "Company record missing." };
        }
        const updated = window.JobsvaiData.updateCompanyVerification(companyId, "under_review", {
            registrationNo: String(registrationNo || "").trim(),
            gstNo: String(gstNo || "").trim(),
            address: String(address || "").trim(),
            documentName: String(documentName || "Business_Verification_Doc.pdf").trim()
        });
        if (!updated) {
            return { ok: false, error: "Company not found." };
        }
        return { ok: true, company: updated };
    }

    function requireRole(requiredRole, loginPath) {
        const session = getSession();
        if (!session) {
            sessionStorage.setItem(
                "jp_flash",
                JSON.stringify({
                    message: "Please log in to access this dashboard.",
                    type: "error"
                })
            );
            window.location.href = loginPath || "login.html";
            return null;
        }

        if (session.role !== requiredRole) {
            sessionStorage.setItem(
                "jp_flash",
                JSON.stringify({
                    message: `Role access restricted: "${session.role}" cannot open the ${requiredRole} panel.`,
                    type: "error"
                })
            );
            window.location.href = getDashboardUrlForRole(session.role);
            return null;
        }

        return session;
    }

    window.JobsvaiAuth = {
        getSession,
        setSession,
        logout,
        getDashboardUrlForRole,
        getPendingOtp,
        clearPendingOtp,
        login,
        registerCandidate,
        registerEmployer,
        requestPasswordReset,
        resendOtp,
        verifyOtp,
        resetPassword,
        submitCompanyVerification,
        requireRole
    };
})();
