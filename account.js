(function () {
    const config = window.IMANI_SUPABASE_CONFIG || {};
    const form = document.getElementById("account-form");
    const status = document.getElementById("account-status");
    const sessionPanel = document.getElementById("account-session");
    const emailInput = document.getElementById("account-email");
    const passwordInput = document.getElementById("account-password");
    const actionButtons = Array.from(form.querySelectorAll("[data-auth-action]"));
    const logoutButton = document.getElementById("account-logout");
    let authClient;

    function setStatus(message) {
        status.textContent = message;
    }

    function setBusy(isBusy) {
        actionButtons.forEach(function (button) {
            button.disabled = isBusy || !authClient;
        });
        logoutButton.disabled = isBusy;
    }

    function renderSession(session) {
        const signedIn = Boolean(session && session.user);
        form.hidden = signedIn;
        sessionPanel.hidden = !signedIn;
        if (signedIn) {
            document.getElementById("account-email-display").textContent = session.user.email || "Akaunti yako";
            setStatus("Umeingia kwa mafanikio. Maendeleo ya kozi bado yanahifadhiwa kwenye browser hii pekee.");
        }
    }

    function getErrorMessage(error) {
        return error && error.message ? error.message : "Ombi halikufaulu. Jaribu tena.";
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
    });

    const isLocalHost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    if (window.location.protocol !== "https:" && !(isLocalHost && window.location.protocol === "http:")) {
        setStatus("Fungua tovuti kupitia localhost au host ya HTTPS; file:// haiwezi kutumia akaunti salama.");
    } else if (!config.projectUrl || !config.anonKey) {
        setStatus("Akaunti haijaunganishwa bado. Weka Project URL na public anon/publishable key kwenye supabase-config.js, kisha ruhusu URL ya tovuti kwenye mipangilio ya Supabase Auth.");
    } else if (!window.supabase || typeof window.supabase.createClient !== "function") {
        setStatus("Maktaba ya Supabase haikupatikana. Angalia muunganisho wa intaneti na upakie ukurasa upya.");
    } else {
        try {
            authClient = window.supabase.createClient(config.projectUrl, config.anonKey);
            setBusy(false);
            authClient.auth.onAuthStateChange(function (_event, session) {
                renderSession(session);
            });
            authClient.auth.getSession().then(function (result) {
                if (result.error) {
                    setStatus("Imeshindikana kuthibitisha akaunti: " + getErrorMessage(result.error));
                    return;
                }
                renderSession(result.data.session);
            }).catch(function (error) {
                setStatus("Imeshindikana kusoma hali ya akaunti: " + getErrorMessage(error));
            });
        } catch (error) {
            setStatus("Mipangilio ya Supabase si sahihi: " + getErrorMessage(error));
        }
    }

    actionButtons.forEach(function (button) {
        button.addEventListener("click", async function () {
            if (!authClient || !form.reportValidity()) return;

            const action = button.dataset.authAction;
            const email = emailInput.value.trim();
            const password = passwordInput.value;
            passwordInput.autocomplete = action === "signup" ? "new-password" : "current-password";
            setBusy(true);
            setStatus(action === "signup" ? "Akaunti inafunguliwa..." : "Unaingia...");

            try {
                const result = action === "signup"
                    ? await authClient.auth.signUp({
                        email: email,
                        password: password,
                        options: { emailRedirectTo: window.location.href.split("#")[0] }
                    })
                    : await authClient.auth.signInWithPassword({ email: email, password: password });

                if (result.error) throw result.error;
                passwordInput.value = "";
                if (action === "signup" && !result.data.session) {
                    setStatus("Usajili umeanza. Angalia barua pepe yako kuthibitisha akaunti kabla ya kuingia.");
                } else {
                    renderSession(result.data.session);
                    setStatus(action === "signup" ? "Akaunti imefunguliwa na umeingia." : "Umeingia kwa mafanikio.");
                }
            } catch (error) {
                setStatus("Imeshindikana " + (action === "signup" ? "kufungua akaunti: " : "kuingia: ") + getErrorMessage(error));
            } finally {
                setBusy(false);
            }
        });
    });

    logoutButton.addEventListener("click", async function () {
        if (!authClient) return;
        logoutButton.disabled = true;
        try {
            const result = await authClient.auth.signOut();
            if (result.error) throw result.error;
            renderSession(null);
            setStatus("Umetoka kwenye akaunti.");
        } catch (error) {
            setStatus("Imeshindikana kutoka kwenye akaunti: " + getErrorMessage(error));
        } finally {
            logoutButton.disabled = false;
        }
    });
})();
